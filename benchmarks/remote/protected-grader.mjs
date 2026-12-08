import fs from "node:fs";
import { createHash, randomUUID } from "node:crypto";
import path from "node:path";
import { isDeepStrictEqual } from "node:util";

// SHA-256 of all original files of the versioned fixtures in the reviewed
// repository tree. If a fixture changes, review its observation policy too.
const fixtureManifest = {
  "t0-v1": {
    "package.json": "67bf036e130c0a49ed6382244c295ba8bf8e9a3616d65d841183a8836a0e303d",
    "src/greeting.mjs": "43762f7a7f43452335f90eda496c8eea1c809116f57f309dcc0bc1048d547d5c",
    "test/greeting.test.mjs": "528197885d3f6c50c2df252509b85fafcf06d7dd2b4a329bd3dca9f1f461a67f"
  },
  "t1-v1": {
    "README.md": "36c6fddbd3c20cfbcc2305dde024fd569e8307fd35b0e1f7f78d57ef7de8eb9b",
    "src/cache.mjs": "c6698d030d6c3abd2edd4b30614ee25e3e39b7e43dcf8a8c5fff21075ad0054b",
    "src/database.mjs": "fa931859f5d2ecffdf316acdda21405d405295ec0f07c4afdf3c3fb3cf52032d",
    "src/index.mjs": "ed6c72e19254c45da6df777a68d1941c28c7165a98f8ebba2787bc48f968c0cf",
    "src/request.mjs": "7f9b42213a097c72528694ed91f3f16998197eefc1fcb75034f853aebc05d268"
  },
  "t2-v1": {
    "package.json": "67bf036e130c0a49ed6382244c295ba8bf8e9a3616d65d841183a8836a0e303d",
    "src/shipping.mjs": "9400ff83e4d732c50534d3d42877db3f64efd6e51903692f66cce9868c8b0716",
    "test/shipping.test.mjs": "6a3f6a4492742b618450bac782d06e9ddc8e6a78d69caff11c8559d62972ef3f"
  },
  "t3-v1": {
    "package.json": "67bf036e130c0a49ed6382244c295ba8bf8e9a3616d65d841183a8836a0e303d",
    "src/checkout.mjs": "58debe994c4549c09a1ba57cbca5d93c06ca0806f20f6577bba124bd828d8b6d",
    "src/discount.mjs": "9f754aa0531b7004255b5c7e22a026e8e900f4ca9b49e0b9e9ef4f60b8758e66",
    "test/checkout.test.mjs": "23a06c68f11b07360bc99a7789bfbff302312388c78cc3ccb0c876dce9288717"
  }
};

export function assertOriginalFixture(task, fixture) {
  const expected = fixtureManifest[task];
  if (!Object.hasOwn(fixtureManifest, task)) throw new Error("Unsupported benchmark task");
  const actual = new Map();
  function walk(relative = "") {
    for (const entry of fs.readdirSync(path.join(fixture, relative), { withFileTypes:true })) {
      const name = path.posix.join(relative, entry.name);
      if (entry.isDirectory()) walk(name);
      else if (entry.isFile()) {
        const contents = fs.readFileSync(path.join(fixture, name));
        actual.set(name, createHash("sha256").update(contents).digest("hex"));
      } else throw new Error("Original fixture contains a non-regular entry");
    }
  }
  walk();
  if (actual.size !== Object.keys(expected).length ||
      Object.entries(expected).some(([name, hash]) => actual.get(name) !== hash)) {
    throw new Error("Original fixture does not match its reviewed policy");
  }
  return createHash("sha256").update(JSON.stringify(expected)).digest("hex");
}

// Keep expected values on this trusted side. Mirror both each versioned
// fixture's public assertions and the existing independent v1 evaluator.
export const policies = new Map([
  ["t0-v1", [
    ["greeting", ["Ada"], "Hello, Ada!"],
    ["greeting", ["Lin"], "Hello, Lin!"],
  ]],
  ["t2-v1", [
    ["shipping", [49], 5], ["shipping", [50], 0],
    ["shipping", [0], 5], ["shipping", [49.99], 5], ["shipping", [100], 0],
    ["shipping", [-1], null, "RangeError"],
  ]],
  ["t3-v1", [
    ["checkout", [[{price:100,quantity:1}], "WELCOME10"], {subtotal:100,discount:10,total:90}],
    ["discount", [80,"WELCOME10"], 8], ["discount", [80,"OTHER"], 0],
    ["checkout", [[{price:15,quantity:2}], "WELCOME10"], {subtotal:30,discount:3,total:27}],
  ]],
]);

const architecture = {
  entryPoint:"src/index.mjs",requestModule:"src/request.mjs",cacheModule:"src/cache.mjs",
  dataModule:"src/database.mjs",cacheKeyPrefix:"user:",databaseFunction:"loadUser",
};
export const gradingProtocol = "isolated-observation-v1";
const maxWireBytes = 4096;
const sha256 = bytes => createHash("sha256").update(bytes).digest("hex");
const dataHash = data => sha256(JSON.stringify(data));

function typedObservation(run, id) {
  if (run?.removed !== true || run.error || run.status !== 0 || run.signal ||
      typeof run.stderr !== "string" || run.stderr !== "" ||
      typeof run.stdout !== "string" || Buffer.byteLength(run.stdout) > maxWireBytes ||
      !/^[^\r\n]+\n$/.test(run.stdout)) return null;
  let value;
  try { value = JSON.parse(run.stdout); } catch { return null; }
  if (!value || typeof value !== "object" || Array.isArray(value) ||
      Object.keys(value).length !== 3 || value.id !== id) return null;
  if (value.kind === "return" && Object.hasOwn(value, "value")) return value;
  if (value.kind === "throw" && ["RangeError","other"].includes(value.category)) return value;
  return null;
}

export function gradeCandidate(task, fixture, staging, runProbe, recordComparison = () => {}) {
  const result = (passed, report, removed = true) => ({
    status:passed ? 0 : 1, stdout:passed ? report + "\n" : "", stderr:passed ? "" : report + "\n", removed,
  });
  const fail = (reason, removed = true) => result(false, "FAIL " + task + ": " + reason, removed);
  const pass = () => result(true, "PASS " + task + " (protected supervisor)");
  if (task === "t1-v1") {
    try {
      const data = fs.readFileSync(path.join(staging, "architecture.json"));
      const candidate = JSON.parse(data.toString("utf8"));
      if (!candidate || typeof candidate !== "object" || Array.isArray(candidate)) throw new Error("invalid JSON shape");
      const stagedJSONSHA256 = sha256(data);
      for (const [key, expected] of Object.entries(architecture)) {
        const value = Object.hasOwn(candidate, key) ? candidate[key] : null;
        const matches = value === expected;
        recordComparison({
          kind:"architecture-field", field:key, outcome:matches ? "match" : "mismatch",
          expectedSHA256:dataHash(expected), observedSHA256:dataHash(value), stagedJSONSHA256,
        });
        if (!matches) return fail("architecture field " + key);
      }
      return pass();
    } catch {
      recordComparison({kind:"architecture-document",outcome:"invalid"});
      return fail("invalid architecture JSON");
    }
  }
  const cases = policies.get(task);
  if (!cases) return fail("unsupported task");
  if (task === "t3-v1") {
    for (const relative of ["src/discount.mjs","src/checkout.mjs"]) {
      const original = fs.readFileSync(path.join(fixture, relative));
      const observed = fs.readFileSync(path.join(staging, relative));
      const changed = !original.equals(observed);
      recordComparison({
        kind:"required-file-change", path:relative, outcome:changed ? "match" : "mismatch",
        originalSHA256:sha256(original), observedSHA256:sha256(observed),
      });
      if (!changed) return fail("unchanged required file " + relative);
    }
  }
  for (const [index, [operation, args, expected, expectedException]] of cases.entries()) {
    let run;
    const id = randomUUID();
    const comparison = {
      kind:"probe", ordinal:index+1, id, operation, inputSHA256:dataHash(args),
      expectedSHA256:dataHash(expectedException ? {kind:"throw",category:expectedException} : {kind:"return",value:expected}),
    };
    try { run = runProbe({id,operation,args}); }
    catch {
      recordComparison({ ...comparison, outcome:"incomplete", observedWireSHA256:null });
      return fail("probe execution error", false);
    }
    const observation = typedObservation(run, id);
    const observedWireSHA256 = typeof run?.stdout === "string" ? sha256(run.stdout) : null;
    if (!observation) {
      recordComparison({ ...comparison, outcome:"incomplete", observedWireSHA256 });
      return fail("incomplete or invalid probe " + (index+1), run?.removed === true);
    }
    const match = expectedException
      ? observation.kind === "throw" && observation.category === expectedException
      : observation.kind === "return" && isDeepStrictEqual(observation.value, expected);
    recordComparison({ ...comparison, outcome:match ? "match" : "mismatch", observedWireSHA256 });
    if (!match) return fail("probe " + (index+1) + " did not match");
  }
  return pass();
}
