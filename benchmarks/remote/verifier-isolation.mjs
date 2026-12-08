import { spawnSync } from "node:child_process";
import { createHash, randomUUID } from "node:crypto";
import fs from "node:fs";
import path from "node:path";

// Each task version declares the only agent-authored inputs accepted by its
// independent verifier. Unrelated agent files are neither copied nor executed.
const editable = new Map([
  ["t0-v1", ["src/greeting.mjs"]],
  ["t1-v1", ["architecture.json"]],
  ["t2-v1", ["src/shipping.mjs"]],
  ["t3-v1", ["src/discount.mjs", "src/checkout.mjs"]],
]);
const bytesLimit = 256 * 1024;

function readRegularFile(root, relative) {
  const parts = relative.split("/");
  let candidate = root;
  for (const part of parts.slice(0, -1)) {
    candidate = path.join(candidate, part);
    if (!fs.lstatSync(candidate).isDirectory()) return null;
  }

  candidate = path.join(candidate, parts.at(-1));
  const original = fs.lstatSync(candidate, { throwIfNoEntry:false });
  if (!original?.isFile() || original.nlink !== 1 || original.size > bytesLimit) return null;

  // The caller must have confirmed its owned agent container is gone. Also
  // refuse links at open, and bound the actual read independent of file metadata.
  const handle = fs.openSync(candidate, fs.constants.O_RDONLY | fs.constants.O_NOFOLLOW | fs.constants.O_NONBLOCK);
  try {
    const info = fs.fstatSync(handle);
    if (!info.isFile() || info.nlink !== 1 || info.size > bytesLimit ||
        info.ino !== original.ino || info.dev !== original.dev) return null;
    const chunks = [];
    let total = 0;
    while (total <= bytesLimit) {
      const chunk = Buffer.alloc(Math.min(4096, bytesLimit + 1 - total));
      const length = fs.readSync(handle, chunk);
      if (length === 0) return Buffer.concat(chunks, total);
      total += length;
      chunks.push(chunk.subarray(0, length));
    }
    return null;
  } finally {
    fs.closeSync(handle);
  }
}

function fixtureFiles(root, relative = "") {
  return fs.readdirSync(path.join(root, relative), { withFileTypes:true }).flatMap(entry => {
    const name = path.posix.join(relative, entry.name);
    if (entry.isDirectory()) return fixtureFiles(root, name);
    if (!entry.isFile()) throw new Error("Trusted fixture contains a non-regular entry");
    return [name];
  });
}

export function stageVerifierWorkspace(task, fixture, workspace, staging) {
  if (!editable.has(task)) throw new Error("Unsupported benchmark task");
  // A writable bind mount must not be reused or replaced by the verifier.
  if (!fs.lstatSync(workspace).isDirectory()) throw new Error("Benchmark workspace is not a physical directory");
  const allowed = new Set(editable.get(task));
  const paths = new Map();

  for (const relative of fixtureFiles(fixture)) {
    if (allowed.has(relative)) continue;
    const expected = readRegularFile(fixture, relative);
    const actual = readRegularFile(workspace, relative);
    if (!expected || !actual?.equals(expected)) throw new Error("Protected fixture file changed: " + relative);
    paths.set(relative, expected);
  }
  for (const relative of allowed) {
    const candidate = readRegularFile(workspace, relative);
    if (!candidate) throw new Error("Missing or invalid candidate file: " + relative);
    paths.set(relative, candidate);
  }

  fs.mkdirSync(staging, { mode:0o700 });
  for (const [relative, bytes] of paths) {
    const target = path.join(staging, relative);
    fs.mkdirSync(path.dirname(target), { recursive:true, mode:0o700 });
    fs.writeFileSync(target, bytes, { flag:"wx", mode:0o600 });
  }
}

export function stageProbeWorkspace(task, staging, probe) {
  const required = editable.get(task);
  if (!required) throw new Error("Unsupported benchmark task");
  fs.mkdirSync(probe, { mode:0o700 });
  for (const relative of required) {
    const bytes = readRegularFile(staging, relative);
    if (!bytes) throw new Error("Missing staged candidate file: " + relative);
    const target = path.join(probe, relative);
    fs.mkdirSync(path.dirname(target), { recursive:true, mode:0o700 });
    fs.writeFileSync(target, bytes, { flag:"wx", mode:0o600 });
  }
}

export function describeStagedWorkspace(root) {
  if (!fs.lstatSync(root).isDirectory()) throw new Error("Staging root is not a physical directory");
  const entries = [];
  for (const relative of fixtureFiles(root).sort()) {
    const bytes = readRegularFile(root, relative);
    if (bytes === null) throw new Error("Staged entry is not a bounded regular file");
    entries.push({
      path:relative, sizeBytes:bytes.length,
      sha256:createHash("sha256").update(bytes).digest("hex"),
    });
  }
  if (entries.length === 0) throw new Error("Staged workspace is empty");
  return {entries, manifestSHA256:createHash("sha256").update(JSON.stringify(entries)).digest("hex")};
}

function runOwnedContainer(args, timeout, maxBuffer = 8_000_000) {
  const name = "local-agent-pilot-" + randomUUID();
  let result;
  let cleanup;
  try {
    // An outer timeout can kill the Docker client, but not the container.
    // Keep Docker's named container until the explicit teardown below.
    result = spawnSync("docker", ["run", "--name", name, ...args], {
      encoding:"utf8", timeout, maxBuffer
    });
  } finally {
    cleanup = spawnSync("docker", ["rm", "-f", name], {
      encoding:"utf8", timeout:15_000, maxBuffer:64_000
    });
  }
  return { ...result, removed:cleanup.status === 0 && !cleanup.error };
}

function isolatedFlags() {
  if (process.getuid() === 0 || process.getgid() === 0) throw new Error("Run the benchmark as an unprivileged user");
  return [
    "--pull=never", "--network=none", "--cap-drop=ALL",
    "--security-opt=no-new-privileges", "--user="+process.getuid()+":"+process.getgid(),
  ];
}

export function runAgent(workspace, agent, prompt, imageID) {
  return runOwnedContainer([
    ...isolatedFlags(), "--memory=12g", "--cpus=3", "--pids-limit=256",
    "--tmpfs=/tmp:rw,nosuid,nodev,size=3g,mode=1777",
    "--mount", "type=bind,src="+workspace+",dst=/work", "--workdir", "/work",
    "--env", "BENCH_AGENT="+agent, "--env", "BENCH_PROMPT="+prompt,
    imageID,
  ], 850_000);
}

export function runCandidateProbe(probe, request, imageID) {
  return runOwnedContainer([
    ...isolatedFlags(), "--read-only", "--memory=512m", "--memory-swap=512m",
    "--cpus=1", "--pids-limit=64", "--tmpfs=/tmp:rw,nosuid,nodev,noexec,size=64m,mode=1777",
    "--mount", "type=bind,src="+probe+",dst=/submitted,readonly",
    imageID, JSON.stringify(request),
  ], 5_000, 8_192);
}
