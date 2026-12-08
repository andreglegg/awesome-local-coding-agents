import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { pathToFileURL } from "node:url";

const repo = path.resolve(process.argv[2] ?? ".");
const image = process.argv[3] ?? "";
assert.match(image, /^sha256:[0-9a-f]{64}$/, "Pass the immutable local image ID of the benchmark-probe target");
if (process.platform !== "linux" || process.getuid() === 0 || process.getgid() === 0) {
  console.error("Needs an unprivileged Linux runner.");
  process.exit(78);
}
const preflight = spawnSync("docker", ["image", "inspect", image], { encoding: "utf8", timeout: 5000 });
if (preflight.status !== 0) {
  console.error("No usable Docker daemon or exact local probe image; actual smoke UNRUN.");
  process.exit(78);
}
const [info] = JSON.parse(preflight.stdout);
assert.equal(info.Id, image);
assert.deepEqual(info.Config.Entrypoint, ["/usr/local/bin/node","/app/candidate-probe.mjs"]);
const from = f => import(pathToFileURL(path.join(repo,"benchmarks/remote",f)).href);
const { assertOriginalFixture, gradeCandidate } = await from("protected-grader.mjs");
const { describeStagedWorkspace, stageVerifierWorkspace, stageProbeWorkspace, runCandidateProbe } = await from("verifier-isolation.mjs");
const task = "t0-v1";
const original = path.join(repo,"benchmarks/fixtures",task,"project");
const fixture = assertOriginalFixture(task, original);
const scratch = fs.mkdtempSync(path.join(os.tmpdir(),"issue7-benign-proof-"));
const cases = [];
let uncertainCleanup = false;
try {
  for (const [label, expect] of [["unchanged fixture", 1], ["source-owned known-good", 0]]) {
    const dir = fs.mkdtempSync(path.join(scratch, "control-"));
    const work = path.join(dir,"work"), stage = path.join(dir,"stage"), probe = path.join(dir,"probe");
    fs.cpSync(original,work,{recursive:true});
    if (expect === 0) fs.writeFileSync(path.join(work,"src/greeting.mjs"),
      'export function greeting(name) { return "Hello, " + name + "!"; }\n');
    stageVerifierWorkspace(task,original,work,stage);
    stageProbeWorkspace(task,stage,probe);
    const before = describeStagedWorkspace(probe);
    assert.deepEqual(before.entries.map(e=>e.path),["src/greeting.mjs"]);
    const receipts=[];
    const grade=gradeCandidate(task,original,stage,request=>{
      let run;
      try { run=runCandidateProbe(probe,request,image); }
      catch(e) { uncertainCleanup=true; throw e; }
      uncertainCleanup ||= run.removed !== true;
      receipts.push({id:request.id,status:run.status,removed:run.removed,error:run.error?.code??null});
      return run;
    });
    assert.equal(grade.status,expect, label);
    assert.ok(receipts.length > 0 && receipts.every(r=>r.status===0 && r.removed && !r.error),"Each real probe must complete and clean up");
    assert.deepEqual(describeStagedWorkspace(probe),before);
    cases.push({label,expectedGrade:expect,actualGrade:grade.status,receipts,stagedInputUnchanged:true});
  }
  assert.equal(assertOriginalFixture(task,original),fixture);
  console.log(JSON.stringify({kind:"issue7-no-model-docker-smoke",image,fixture,cases,modelRan:false},null,2));
} finally {
  if (!uncertainCleanup) fs.rmSync(scratch,{recursive:true,force:true});
}
