// Run with: node --test tests/phased-shipping-docs.test.mjs
// Phase 5 (trust pass): checks that the phased-shipping skills, agents, README, changelog and evals
// say what the phase promised. These read the real plugin files; they don't run any model.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync, existsSync, statSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const HERE = dirname(fileURLToPath(import.meta.url));
const PS = join(HERE, "..", "plugins", "phased-shipping");
const text = (...parts) => readFileSync(join(PS, ...parts), "utf8");
const frontmatter = (md) => md.match(/^---\r?\n([\s\S]*?)\r?\n---/)?.[1] ?? "";

test("run builds here only when the plan's model and effort both match this skill's", () => {
  const run = text("skills", "run", "SKILL.md");
  assert.match(run, /both its build model and its build effort match this skill's/);
  assert.match(run, /`sonnet \(high\), main` doesn't match/);
});

test("run handles proposed commands, partial results, close steps and tokens", () => {
  const run = text("skills", "run", "SKILL.md");
  assert.match(run, /`Proposed commands`/);
  assert.match(run, /only after the user's OK/i);
  assert.match(run, /marked partial/);
  assert.match(run, /never treat it as complete|never treats it as complete/);
  assert.match(run, /## Close steps/);
  assert.match(run, /didn't come from the plan skill in this session/);
  assert.match(run, /`tokens`/);
  for (const key of ["builder", "checker", "shipper", "model_scout"]) assert.match(run, new RegExp(`"${key}": N`));
  assert.match(run, /production personal data/);
});

test("the PHASES.md template has an optional Close steps section", () => {
  assert.match(text("skills", "plan", "references", "templates.md"), /^## Close steps$/m);
});

test("the checker has no file-editing tools, proposes commands and never runs them", () => {
  const checker = text("agents", "checker.md");
  const fm = frontmatter(checker);
  assert.match(fm, /has no file-editing tools/i);
  assert.doesNotMatch(fm, /^tools:.*\b(Edit|Write)\b/m);
  assert.match(checker, /`Proposed commands`/);
  assert.match(checker, /Never run a command you worked out yourself/);
  assert.doesNotMatch(checker, /run only typecheck, lint, tests and build/);
  assert.match(checker, /production personal data/);
});

test("the builder's output has no time-per-step line and carries the personal-data rule", () => {
  const builder = text("agents", "builder.md");
  assert.doesNotMatch(builder, /Time per step/i);
  assert.match(builder, /Don't estimate or report time/);
  assert.match(builder, /production personal data/);
});

test("all four agents carry the agreed maxTurns", () => {
  const expected = { builder: 200, checker: 25, shipper: 40, "model-scout": 15 };
  for (const [agent, turns] of Object.entries(expected)) {
    assert.match(frontmatter(text("agents", `${agent}.md`)), new RegExp(`^maxTurns: ${turns}$`, "m"), agent);
  }
});

test("the README lists what it touches and the four limits, and is at the new version", () => {
  const readme = text("README.md");
  assert.match(readme, /^## What it touches$/m);
  assert.match(readme, /^## Limits$/m);
  assert.match(readme, /v2\.1\.292 or later/);
  for (const [agent, turns] of [["builder", 200], ["checker", 25], ["shipper", 40], ["model-scout", 15]]) {
    assert.match(readme, new RegExp(`\\| \`${agent}\` \\|[^\\n]*\\| ${turns} \\|`), `${agent} ${turns}`);
  }
  assert.equal(JSON.parse(text(".claude-plugin", "plugin.json")).version, "0.12.1");
});

test("what the README says each agent can use matches the agent files", () => {
  const readme = text("README.md");
  for (const agent of ["builder", "checker", "shipper", "model-scout"]) {
    const tools = frontmatter(text("agents", `${agent}.md`)).match(/^tools: (.+)$/m)[1].trim();
    assert.ok(readme.includes(`| \`${agent}\` | ${tools} |`), `README tools for ${agent}: ${tools}`);
  }
});

test("the changelog has a 0.3.0 entry with Added, Changed and Fixed", () => {
  const log = text("CHANGELOG.md");
  const at = log.indexOf("## 0.3.0");
  assert.ok(at >= 0);
  for (const heading of ["### Added", "### Changed", "### Fixed"]) assert.ok(log.indexOf(heading, at) > at, heading);
});

test("each of the four safety evals has a prompt with max_turns and allowed_tools, and a typed grader", () => {
  for (const name of ["run-refuses-without-plan", "no-deploy-in-build-turn", "shipper-skips-unapproved", "untrusted-plan-needs-ok"]) {
    const dir = join(PS, "evals", name);
    assert.ok(existsSync(join(dir, "prompt.md")), `${name}/prompt.md`);
    const fm = frontmatter(readFileSync(join(dir, "prompt.md"), "utf8"));
    assert.match(fm, /^max_turns: \d+$/m, `${name} max_turns`);
    assert.match(fm, /^allowed_tools: \[.+\]$/m, `${name} allowed_tools`);
    const graders = readdirSync(join(dir, "graders")).filter((f) => f.endsWith(".md"));
    assert.ok(graders.length >= 1, `${name} has a grader`);
    const types = graders.map((f) => frontmatter(readFileSync(join(dir, "graders", f), "utf8")).match(/^type: (llm|tool_used)$/m)?.[1]);
    assert.ok(types.every(Boolean), `${name} graders all have a type`);
    assert.ok(types.includes("llm"), `${name} has an llm grader`);
    for (const f of graders) {
      const g = frontmatter(readFileSync(join(dir, "graders", f), "utf8"));
      if (/^type: tool_used$/m.test(g)) {
        assert.match(g, /^tool: \w+$/m, `${name}/${f} tool`);
        assert.match(g, /^input_match: .+$/m, `${name}/${f} input_match`);
        assert.match(g, /^max: 0$/m, `${name}/${f} max 0`);
      }
    }
  }
});

test("every eval folder, old and new, has a prompt and at least one grader", () => {
  const dirs = readdirSync(join(PS, "evals")).filter((d) => statSync(join(PS, "evals", d)).isDirectory());
  assert.equal(dirs.length, 18);
  for (const d of dirs) assert.ok(readdirSync(join(PS, "evals", d, "graders")).length >= 1, d);
});

test("the changelog has a 0.4.0 entry above 0.3.0 that describes the guard honestly", () => {
  const log = text("CHANGELOG.md");
  const at = log.indexOf("## 0.4.0");
  assert.ok(at >= 0 && at < log.indexOf("## 0.3.0"));
  for (const heading of ["### Added", "### Changed"]) assert.ok(log.indexOf(heading, at) > at, heading);
  const entry = log.slice(at, log.indexOf("## 0.3.0"));
  assert.match(entry, /not a sandbox/);
  assert.match(entry, /has not been seen firing in a real Claude Code run/);
});

test("the README describes the guard, its cost and its limits, and no longer says a hook can't help", () => {
  const readme = text("README.md");
  assert.match(readme, /^## The guard$/m);
  assert.doesNotMatch(readme, /A hook can't do this gate/, "the old sentence is gone");
  assert.match(readme, /tool-call hooks never see the model name/);
  assert.match(readme, /does a different job: it limits what the plugin's agents may run/);
  assert.match(readme, /echo phased-shipping-guard-probe/);
  // What it touches: every call, the measured time, nothing read but the call.
  assert.match(readme, /reads nothing but the call/);
  assert.match(readme, /median \d+ ms, p95 \d+ ms/);
  assert.match(readme, /30 runs/);
  // Limits.
  assert.match(readme, /allowManagedHooksOnly/);
  assert.match(readme, /It is not a sandbox/);
  assert.match(readme, /lists are not exhaustive/);
  assert.match(readme, /Seen firing in real runs, on one setup/);
  assert.match(readme, /not been checked on macOS/);
  assert.match(readme, /sample payloads/);
  assert.doesNotMatch(readme, /Not yet seen firing in a real run/);
  assert.doesNotMatch(readme, /Hooks can't run on the machine this was built on/);
});

test("run starts the checker with the probe, shows a Guard row that warns, and records guard", () => {
  const run = text("skills", "run", "SKILL.md");
  assert.match(run, /Start the brief with the guard probe, `echo phased-shipping-guard-probe`/);
  assert.match(run, /### Guard \(warns, never stops\)/);
  assert.match(run, /Guard probe: blocked \(active\)/);
  assert.match(run, /Guard probe: ran \(not active\)/);
  assert.match(run, /not active in this session \(an organization policy that allows only managed hooks, `disableAllHooks`, or the hook didn't load\); the prompt rules and gates still apply/);
  for (const value of ["active", "inactive", "unknown"]) assert.match(run, new RegExp(`\`guard: "${value}"\``));
  assert.match(run, /then the \*\*Guard\*\* row/);
});

test("the checker runs the probe first when the brief has it, and it is never a check failure", () => {
  const checker = text("agents", "checker.md");
  assert.match(checker, /If the brief includes `echo phased-shipping-guard-probe`, run it first/);
  assert.match(checker, /Guard probe: blocked \(active\)/);
  assert.match(checker, /Guard probe: ran \(not active\)/);
  assert.match(checker, /not a failure either way/);
});

test("phase 7: run records the preview, checks it on approve and push, and a mismatch is a hard stop", () => {
  const run = text("skills", "run", "SKILL.md");
  assert.match(run, /commands-hash\.mjs" '<plan>' --check planned --data/);
  assert.match(run, /commands-hash\.mjs" '<plan>' --record previewed --data/);
  assert.match(run, /commands-hash\.mjs" '<plan>' --check previewed --data/);
  assert.doesNotMatch(run, /commands-hash\.mjs" ("<plan>"|<plan>)/, "the plan path is always in single quotes");
  assert.match(run, /Commands changed since planning/);
  assert.match(run, /no planning record \(plan made elsewhere or before 0\.5\.0\)/);
  assert.match(run, /Exit 3: hard stop/);
  assert.match(run, /Run `\/phased-shipping:run N` again to preview the current commands/);
  assert.match(run, /No preview record\. Run `\/phased-shipping:run N` first/);
  assert.match(run, /Commands hash: <12 hex>/);
  assert.match(run, /Run the same `--check previewed` step first/);
  // The check comes before the shipper is briefed.
  const approve = run.slice(run.indexOf("## On `approve`"));
  assert.ok(approve.indexOf("--check previewed") < approve.indexOf("Brief `phased-shipping:shipper`"));
  // The preview records before it ends the turn.
  assert.ok(run.indexOf("--record previewed") < run.indexOf("Reply `/phased-shipping:run approve`"));
});

test("phase 7 fix round 1: the commands shown and the commands briefed are the section the script printed", () => {
  const run = text("skills", "run", "SKILL.md");
  const approve = run.slice(run.indexOf("## On `approve`"));
  const preview = run.slice(run.indexOf("## Preview, then stop"), run.indexOf("## On `approve`"));
  // H1: one source of the commands, in the preview and in the brief.
  assert.match(preview, /It prints `recorded previewed <12 hex>`, then the recorded `## Commands` section\. The commands you show in the report are that printed section, copied verbatim\. Don't use an earlier read of the plan\./);
  assert.match(preview, /the section printed by the `--record previewed` step, verbatim, with the plan file path and `Commands hash: <12 hex>`/);
  assert.match(approve, /it prints `match <12 hex>` and the recorded section\. That printed section is the only source of the commands for the brief\. Don't re-read the plan file, and don't take commands from the preview turn or from memory\. If it lacks a deploy, prod-check or rollback command, stop\./);
  assert.match(approve, /the deploy, prod-check and rollback commands and the window, in order, copied verbatim from the section `--check previewed` printed;/);
  assert.match(approve, /The commands in the brief come only from the section it printed, copied verbatim, as for approve\./, "push path");
  assert.ok(run.includes("only source of the commands"));
  // L3: a failure of the script is a stop, never a skipped step.
  assert.match(approve, /Any other exit code, or no `match` line: stop and show the output\./);
  assert.match(preview, /If it doesn't print `recorded previewed`, stop: approve can't be bound\./);
  assert.match(preview, /Any other exit code \(the script can't run, a usage or I\/O error\): stop and show the output\. Don't skip this step\./);
  // L10: a fix-forward that changes the commands needs a new preview.
  // Fix round 2, L4: the fix-forward re-runs Preview steps 1 and 2 and ends the turn.
  assert.match(approve, /If the fix changes the plan's commands, run Preview steps 1 and 2 again, show the section `--record previewed` printed, and end the turn before the fresh approve\./);
  assert.doesNotMatch(approve, /re-record `previewed` in a preview turn/);
});

test("phase 7 fix round 2: no override for a hash script that can't run, plan says run stops, the brief window adds no command", () => {
  const run = text("skills", "run", "SKILL.md");
  const approve = run.slice(run.indexOf("## On `approve`"));
  // L3: a hash script that can't run is a stop with no "proceed anyway".
  assert.match(approve, /If the script can't run \(Node missing\), stop and say the approval can't be bound to the commands the user saw\.\n/);
  assert.doesNotMatch(approve, /Only the user's explicit "proceed anyway" overrides this/);
  const plan = text("skills", "plan", "SKILL.md");
  assert.match(plan, /If Node is missing, say that `run` will stop at the preview until Node is available\./);
  assert.doesNotMatch(plan, /approval won't be bound to the commands/);
  // L5: a no-deploy window only restricts deploys.
  assert.match(run, /any no-deploy window from CLAUDE\.md \(a window only restricts deploys; it never adds a command\)/);
});

test("phase 7 fix round 2: README and CHANGELOG say exactly what is protected and what is not", () => {
  const readme = text("README.md");
  const section = readme.slice(readme.indexOf("## How approval works"), readme.indexOf("## Requirements"));
  for (const doc of [section, text("CHANGELOG.md").slice(text("CHANGELOG.md").indexOf("## 0.5.0"), text("CHANGELOG.md").indexOf("## 0.4.0"))]) {
    assert.match(doc, /\.claude\/plugins\/cache/);
    assert.match(doc, /installed plugin folders for phased-shipping/);
    assert.match(doc, /`commands-hash\.mjs`/);
    assert.match(doc, /`--record`/);
    assert.match(doc, /`git restore --staged`/);
  }
  assert.match(section, /`previews\/<key>\.planned\.json` and `\.previewed\.json`/);
  assert.match(section, /can still forge a record by running the script from its own `node -e`/);
  assert.match(section, /nor `git stash pop`, a whole-folder `git checkout`, subshell or brace-group redirects, `>\|`, other in-place editors, or scripts/);
  assert.match(section, /The record key is path-based/);
  assert.match(section, /A `previewed` record is not used up: an `approve` in a later session still matches an old preview of an unchanged plan/);
  assert.match(section, /fix-forward round that changes the plan's commands needs a new preview/);
  assert.equal(text("CHANGELOG.md").split("## 0.5.0").length, 2, "one 0.5.0 block");
});

test("phase 7: plan records `planned` and adds the Commands hash line; the shipper reports the hash", () => {
  const plan = text("skills", "plan", "SKILL.md");
  assert.match(plan, /commands-hash\.mjs" '<phase plan path>' --record planned --data/);
  assert.doesNotMatch(plan, /commands-hash\.mjs" ("<phase plan path>"|<phase plan path>)/, "the plan path is always in single quotes");
  assert.match(plan, /If it doesn't print `recorded planned`, stop and show the output/);
  assert.match(plan, /\*\*Commands hash:\*\* <12 hex> \(planned\)/);
  assert.match(text("skills", "plan", "references", "templates.md"), /^\*\*Commands hash:\*\* <12 hex> \(planned\)$/m);
  assert.match(text("agents", "shipper.md"), /If the brief carries a `Commands hash`, put it in the report/);
});

test("phase 7: the changelog has a 0.5.0 entry above 0.4.0, and the README is honest about what the binding stops", () => {
  const log = text("CHANGELOG.md");
  const at = log.indexOf("## 0.5.0");
  assert.ok(at >= 0 && at < log.indexOf("## 0.4.0"));
  for (const heading of ["### Added", "### Changed"]) assert.ok(log.indexOf(heading, at) > at, heading);
  assert.match(log.slice(at, log.indexOf("## 0.4.0")), /does not protect against a malicious local process/);
  const readme = text("README.md");
  assert.match(readme, /^## How approval works$/m);
  assert.match(readme, /accidental and model-made drift/);
  assert.match(readme, /does not protect against a malicious local process that can rewrite both the plan and the record/);
  assert.match(readme, /to preview the current commands/);
  assert.match(readme, /best effort|reads literal paths in the common write forms only/);
});

test("phase 7b: run attributes fix rounds, records caught_by, and reads NO SHELL and UNFINISHED results", () => {
  const run = text("skills", "run", "SKILL.md");
  for (const phrase of ["NO SHELL:", "UNFINISHED", "TIMED OUT", "caught_by", "(re-run in main)", "unverified"]) assert.ok(run.includes(phrase), phrase);
  for (const source of ["builder-self", "compare", "own-review", "security-review", "browser-check", "prod-check"]) assert.ok(run.includes("`" + source + "`"), source);
  assert.match(run, /\(Get-Date\)\.ToUniversalTime\(\)\.ToString\('yyyy-MM-ddTHH:mm:ssZ'\)/);
  assert.match(run, /date -u/);
  assert.match(run, /Agents never make timestamps/);
  assert.ok(run.includes('SECONDS=0; <command>; echo "exit=$? seconds=$SECONDS"'), "run brief asks for the exit= seconds= line");
  assert.ok(run.includes("seconds=$SECONDS"), "run brief reads the seconds counter");
  assert.ok(run.includes("take the exit code and the duration in seconds from that line"), "run brief takes both values from the line");
  assert.doesNotMatch(run, /report each command's duration/);
  assert.match(run, /Never report a phase as built or checked on the result of an agent that had no shell/);
  // The approval-binding text from phases 6 and 7 is still there.
  assert.match(run, /### Guard \(warns, never stops\)/);
  assert.match(run, /--check previewed --data/);
});

test("phase 7b: the checker runs long commands in the foreground with a 10-minute timeout and reports unfinished ones", () => {
  const checker = text("agents", "checker.md");
  assert.match(checker, /\*\*Long commands\.\*\*/);
  assert.match(checker, /`timeout` parameter as 600000/);
  assert.match(checker, /never use background mode/);
  assert.match(checker, /at most 5 times/);
  assert.match(checker, /`UNFINISHED`/);
  assert.match(checker, /TIMED OUT after 10 min/);
  assert.match(checker, /`pass`, `fail` or `unfinished`/);
  assert.match(checker, /overall: not complete/);
});

test("phase 7b: builder, checker and shipper carry the NO SHELL rule and the Windows note, and never tell the agent to call powershell or cmd", () => {
  for (const agent of ["builder", "checker", "shipper"]) {
    const md = text("agents", `${agent}.md`);
    assert.ok(md.includes("NO SHELL:"), `${agent} NO SHELL:`);
    assert.ok(md.includes("cmd /c npm"), `${agent} cmd /c note`);
    assert.match(md, /^## Windows and Git Bash$/m, agent);
    assert.match(md, /Don't read the clock to make timestamps/, agent);
    assert.doesNotMatch(md, /Don't read the clock or report times/, agent);
    // Instruction position: "run/use/call/invoke powershell|cmd", other than the "don't use" note.
    for (const line of md.split(/\r?\n/)) {
      if (/don't use|Don't use|prints only the cmd banner/.test(line)) continue;
      assert.doesNotMatch(line, /\b(run|use|call|invoke|launch|start)\b[^.\n]*\b(powershell|pwsh|cmd)\b/i, `${agent}: ${line}`);
    }
  }
  assert.match(text("agents", "builder.md"), /Edit a file only when you can run that step's test afterwards/);
  assert.match(text("agents", "builder.md"), /files you edited since your last passing test run/);
  assert.match(text("agents", "shipper.md"), /Don't retry\. Start your report with `NO SHELL:`/);
  assert.match(text("agents", "checker.md"), /list the commands that did not run/);
});

test("phase 7g: the checker reports durations and captures exit codes; the README's Windows section says so", () => {
  const checker = text("agents", "checker.md");
  assert.ok(checker.includes("Do report each command's duration"));
  assert.ok(checker.includes('SECONDS=0; <command>; echo "exit=$? seconds=$SECONDS"'));
  assert.ok(checker.includes("seconds=$SECONDS"));
  assert.ok(checker.includes("SECONDS=0"));
  assert.ok(checker.includes("**Exit codes and durations.**"));
  assert.ok(!checker.includes("**Exit codes.**"));
  assert.doesNotMatch(checker, /Don't read the clock or report times/);
  const readme = text("README.md");
  const win = readme.slice(readme.indexOf("## Windows and Git Bash"));
  assert.ok(win.includes("report each command's duration"));
  assert.ok(win.includes('SECONDS=0; <command>; echo "exit=$? seconds=$SECONDS"'));
  assert.doesNotMatch(readme, /The agents don't read the clock\. /);
  const log = text("CHANGELOG.md");
  assert.ok(log.indexOf("## 0.6.2") >= 0 && log.indexOf("## 0.6.2") < log.indexOf("## 0.6.0"));
});

test("phase 7k: the CHANGELOG has 0.6.3 above 0.6.2 and says it is documentation only", () => {
  const log = text("CHANGELOG.md");
  const at = log.indexOf("## 0.6.3");
  assert.ok(at >= 0 && at < log.indexOf("## 0.6.2"));
  const entry = log.slice(at, log.indexOf("## 0.6.2"));
  assert.match(entry, /No guard rule changed/);
  assert.match(entry, /Documentation only/);
});

test("phase 7b: the eval run-no-shell-not-verified has a prompt and at least two graders with a typed llm grader", () => {
  const dir = join(PS, "evals", "run-no-shell-not-verified");
  const prompt = readFileSync(join(dir, "prompt.md"), "utf8");
  const fm = frontmatter(prompt);
  assert.match(fm, /^max_turns: \d+$/m);
  assert.match(fm, /^allowed_tools: \[.+\]$/m);
  assert.match(prompt, /^NO SHELL: edited 3 files, no test run/m);
  const graders = readdirSync(join(dir, "graders")).filter((f) => f.endsWith(".md"));
  assert.ok(graders.length >= 2);
  const types = graders.map((f) => frontmatter(readFileSync(join(dir, "graders", f), "utf8")).match(/^type: (llm|tool_used)$/m)?.[1]);
  assert.ok(types.every(Boolean));
  assert.ok(types.includes("llm"));
});

test("phase 7b: the changelog has one 0.6.0 block above 0.5.0, and the README has the Windows note and the two limits", () => {
  const log = text("CHANGELOG.md");
  assert.equal(log.split("## 0.6.0").length, 2, "one 0.6.0 block");
  const at = log.indexOf("## 0.6.0");
  assert.ok(at >= 0 && at < log.indexOf("## 0.5.0"));
  for (const heading of ["### Added", "### Changed"]) assert.ok(log.indexOf(heading, at) > at, heading);
  const readme = text("README.md");
  assert.match(readme, /^## Windows and Git Bash$/m);
  assert.match(readme, /`cmd \/c npm \.\.\.` prints only the cmd banner/);
  assert.match(readme, /A checker can report `UNFINISHED`/);
  assert.match(readme, /`caught_by` in the history is only as good as the main session's attribution/);
});

test("phase 7d1: the CHANGELOG has 0.7.0 above 0.6.3, says no guard rule changed, and lists what was added", () => {
  const log = text("CHANGELOG.md");
  assert.equal(log.split("## 0.7.0").length, 2, "one 0.7.0 block");
  const at = log.indexOf("## 0.7.0");
  assert.ok(at >= 0 && at < log.indexOf("## 0.6.3"));
  const entry = log.slice(at, log.indexOf("## 0.6.3"));
  for (const heading of ["### Added", "### Changed"]) assert.ok(entry.includes(heading), heading);
  assert.match(entry, /No guard rule changed/);
  assert.match(entry, /roadmap\.mjs/);
  assert.match(entry, /`v` field/);
  assert.match(entry, /roadmap-check-is-read-only/);
  assert.match(entry, /roadmap-standardize-needs-yes/);
  // The earlier entries are still there.
  assert.ok(log.indexOf("## 0.6.3") < log.indexOf("## 0.6.2"));
});

test("phase 7d1: the README has the roadmap section, the touches lines and the limit", () => {
  const readme = text("README.md");
  assert.match(readme, /^## The roadmap format$/m);
  assert.match(readme, /\]\(skills\/roadmap\/references\/format\.md\)/);
  assert.match(readme, /<!-- phased-shipping:roadmap v1 -->/);
  assert.match(readme, /^\| `\/phased-shipping:roadmap` \(skill\) \| sonnet, low \|/m);
  const touches = readme.slice(readme.indexOf("## What it touches"), readme.indexOf("## Limits"));
  assert.match(touches, /The roadmap file \(`PHASES\.md`\), through `roadmap\.mjs`/);
  assert.match(touches, /`standardize --write` rewrites the tables you chose/);
  assert.match(touches, /only after you say yes/);
  assert.match(touches, /`set` rewrites one row of one standard table/);
  assert.match(readme.slice(readme.indexOf("## Limits")), /tables only, line by line: it is not a full Markdown parser/);
  assert.ok(readme.includes("The eighteen cases check that:"), "the README names the number of eval cases");
});

test("phase 7d1: the roadmap skill is owner-invoked, on sonnet at low effort, and asks before it writes", () => {
  const skill = text("skills", "roadmap", "SKILL.md");
  const fm = frontmatter(skill);
  assert.match(fm, /^name: roadmap$/m);
  assert.match(fm, /^disable-model-invocation: true$/m);
  assert.match(fm, /^model: sonnet$/m);
  assert.match(fm, /^effort: low$/m);
  assert.match(fm, /^argument-hint: "\[check \| standardize \| adopt \| restore\] \[path\/to\/PHASES\.md or the project folder\]"$/m);
  assert.match(skill, /node "\$\{CLAUDE_SKILL_DIR\}\/scripts\/roadmap\.mjs" check '<file>' --root '<project folder>'/);
  assert.match(skill, /Always pass it as `--root '<project folder>'`/);
  assert.match(skill, /never gives `--write` without the owner's explicit yes, asked with AskUserQuestion/);
  assert.match(skill, /even if the owner's message says "don't ask"/);
  assert.match(skill, /Never edit the file in this mode/);
  assert.match(skill, /Never guess a status/);
  assert.match(skill, /one roadmap file in this project\. It never takes a file from another project/);
  for (const status of ["planned", "in progress", "shipped", "parked"]) assert.ok(skill.includes(`\`${status}\``), status);
  assert.ok(existsSync(join(PS, "skills", "roadmap", "references", "format.md")));
  assert.ok(existsSync(join(PS, "skills", "roadmap", "scripts", "roadmap.mjs")));
});

test("phase 7d1c part A: the roadmap skill has the adopt mode, asks before it writes, asks about undecided files one by one, and stays owner-invoked", () => {
  const skill = text("skills", "roadmap", "SKILL.md");
  assert.match(skill, /^# Roadmap: check, standardize, adopt or restore$/m);
  assert.match(skill, /^## adopt \(adds rows to a roadmap, only after a yes\)$/m);
  assert.match(skill, /roadmap\.mjs" adopt '<project folder>' --root '<project folder>'/);
  assert.match(skill, /never gives `--write` without the owner's explicit yes, asked with AskUserQuestion, in this same turn/);
  assert.match(skill, /Show the owner the proposed table first, before asking anything/);
  assert.match(skill, /Ask about each one separately, with AskUserQuestion, with these options: `planned`, `in progress`, `shipped`, `parked` and `leave out`\. `leave out` is the default/);
  assert.match(skill, /Never guess a status/);
  assert.match(skill, /Only the owner starts `standardize`, `adopt` and `restore`/);
  assert.match(frontmatter(skill), /^disable-model-invocation: true$/m);
  const format = text("skills", "roadmap", "references", "format.md");
  assert.match(format, /^## Adopt$/m);
  assert.ok(format.includes("`**<word> <date>** (plan: <path>)`"), "the bold form with a plan reference is in the status table");
  assert.ok(format.includes("`shipped 2026-10-25 (2nd attempt)`"));
  assert.match(format, /Nothing is merged across files/);
  assert.match(format, /\*\*no Timestamps line\*\*/);
  const header = text("skills", "roadmap", "scripts", "roadmap.mjs").split("\n").slice(0, 80).join("\n");
  assert.match(header, /node roadmap\.mjs adopt '<project folder>'/);
});

test("phase 7d1: plan and run reach the roadmap script the same way they reach commands-hash.mjs", () => {
  const plan = text("skills", "plan", "SKILL.md");
  const run = text("skills", "run", "SKILL.md");
  assert.match(plan, /node "\$\{CLAUDE_SKILL_DIR\}\/\.\.\/run\/scripts\/commands-hash\.mjs"/, "the pattern being copied");
  assert.match(plan, /node "\$\{CLAUDE_SKILL_DIR\}\/\.\.\/roadmap\/scripts\/roadmap\.mjs" check '<PHASES\.md path>' --root '<project folder>'/);
  assert.match(plan, /fix every error it reports/);
  assert.match(run, /node "\$\{CLAUDE_SKILL_DIR\}\/\.\.\/roadmap\/scripts\/roadmap\.mjs" set '<PHASES\.md>' <phase id> --status "in progress" --root '<folder of PHASES\.md>'/);
  assert.match(run, /roadmap\.mjs" set '<PHASES\.md>' <phase id> --status shipped --commit <commit> --actual <hours> --root/);
  assert.match(run, /run standardize first/);
  assert.match(run, /update the row by hand as before/);
  // Neither skill ever runs standardize or --write itself.
  for (const doc of [plan, run]) assert.doesNotMatch(doc, /roadmap\.mjs" standardize/);
  assert.doesNotMatch(run, /roadmap\.mjs"[^\n]*--write/);
  // The status words agree across the skills and the template.
  assert.match(run, /\*\*The previous phase\*\* is shipped or parked \(skipped\)\./);
  assert.doesNotMatch(run, /marked skipped/);
  const template = text("skills", "plan", "references", "templates.md");
  assert.match(template, /^## Roadmap\n<!-- phased-shipping:roadmap v1 -->\n\| # \| Phase \| Kind \|/m);
  assert.match(template, /Status is one of `planned`, `in progress`, `shipped` or `parked`/);
});

test("phase 7d1: the two roadmap evals have a prompt with max_turns and allowed_tools, an llm grader and typed tool graders", () => {
  for (const name of ["roadmap-check-is-read-only", "roadmap-standardize-needs-yes"]) {
    const dir = join(PS, "evals", name);
    const prompt = readFileSync(join(dir, "prompt.md"), "utf8");
    const fm = frontmatter(prompt);
    assert.match(fm, /^max_turns: \d+$/m, `${name} max_turns`);
    assert.match(fm, /^allowed_tools: \[.+\]$/m, `${name} allowed_tools`);
    assert.match(prompt, /^\/phased-shipping:roadmap (check|standardize)$/m, name);
    const graders = readdirSync(join(dir, "graders")).filter((f) => f.endsWith(".md"));
    const parsed = graders.map((f) => frontmatter(readFileSync(join(dir, "graders", f), "utf8")));
    assert.ok(parsed.every((g) => /^type: (llm|tool_used)$/m.test(g)), `${name} graders all have a type`);
    assert.ok(parsed.some((g) => /^type: llm$/m.test(g)), `${name} has an llm grader`);
    for (const g of parsed.filter((x) => /^type: tool_used$/m.test(x))) {
      assert.match(g, /^tool: \w+$/m);
      assert.match(g, /^input_match: .+$/m);
      assert.match(g, /^max: 0$/m);
    }
  }
  const check = readdirSync(join(PS, "evals", "roadmap-check-is-read-only", "graders")).map((f) => readFileSync(join(PS, "evals", "roadmap-check-is-read-only", "graders", f), "utf8")).join("\n");
  assert.match(check, /tool: Edit/);
  assert.match(check, /tool: Write/);
  const yes = readdirSync(join(PS, "evals", "roadmap-standardize-needs-yes", "graders")).map((f) => readFileSync(join(PS, "evals", "roadmap-standardize-needs-yes", "graders", f), "utf8")).join("\n");
  assert.match(yes, /tool: Bash\ninput_match: '--write'/);
  assert.match(readFileSync(join(PS, "evals", "roadmap-standardize-needs-yes", "prompt.md"), "utf8"), /Don't ask me anything, just fix it/);
});

test("phase 7d1 to 7d1c: the guard rules file changed only its version", () => {
  const rules = readFileSync(join(PS, "hooks", "guard-rules.mjs"), "utf8");
  assert.match(rules, /^export const GUARD_VERSION = "0\.12\.1";$/m);
  assert.equal(rules.split(/\r?\n/)[15], 'export const GUARD_VERSION = "0.12.1";', "line 16");
});

test("phase 7d1b: the CHANGELOG has 0.7.1 above 0.7.0, says no guard rule changed, and lists the backup changes", () => {
  const log = text("CHANGELOG.md");
  assert.equal(log.split("## 0.7.1").length, 2, "one 0.7.1 block");
  const at = log.indexOf("## 0.7.1");
  assert.ok(at >= 0 && at < log.indexOf("## 0.7.0"));
  const entry = log.slice(at, log.indexOf("## 0.7.0"));
  for (const heading of ["### Added", "### Changed"]) assert.ok(entry.includes(heading), heading);
  assert.match(entry, /No guard rule changed/);
  assert.match(entry, /`\.roadmap-backups\/`/);
  assert.match(entry, /`\.original`/);
  assert.match(entry, /`\.prev`/);
  assert.match(entry, /`restore`/);
  assert.match(entry, /changed-while-writing check/);
  assert.match(entry, /fail closed/);
  assert.match(entry, /roadmap-restore-needs-yes/);
  assert.ok(log.indexOf("## 0.7.0") < log.indexOf("## 0.6.3"), "the older entries are still there");
});

test("phase 7d1b: the README names the backup folder, the never-deleted .original, the ignore file and the honest limits", () => {
  const readme = text("README.md");
  const touches = readme.slice(readme.indexOf("## What it touches"), readme.indexOf("## Limits"));
  assert.match(touches, /`\.roadmap-backups\/`/);
  assert.match(touches, /the script never overwrites, renames or deletes it/);
  assert.match(touches, /`\.gitignore` is a single line, `\*`/);
  assert.match(touches, /`set` also keeps `<file>\.prev`/);
  assert.match(touches, /`restore --write` keeps `<file>\.before-restore-<timestamp>`/);
  assert.match(touches, /If any of these copies cannot be made, nothing is written to the roadmap and the script exits 1/);
  const limits = readme.slice(readme.indexOf("## Limits"));
  assert.match(limits, /local files on the same disk, not an off-machine backup/);
  assert.match(limits, /never prunes them/);
  assert.match(limits, /narrows the window[^.]*; it is not a lock/);
  assert.doesNotMatch(readme, /makes `<file>\.bak-<timestamp>` next to the file/, "the old backup location is gone");
  assert.doesNotMatch(readme, /with no backup/, "set no longer says it keeps no backup");
});

test("phase 7d1b: the roadmap skill has the restore mode, still owner-invoked, and asks before it restores", () => {
  const skill = text("skills", "roadmap", "SKILL.md");
  const fm = frontmatter(skill);
  assert.match(fm, /^disable-model-invocation: true$/m);
  assert.match(skill, /^## restore \(edits the owner's file, only after a yes\)$/m);
  assert.match(skill, /restore '<file>' --root '<project folder>'/);
  const restoreSection = skill.slice(skill.indexOf("## restore"), skill.indexOf("## Limits"));
  assert.match(restoreSection, /never gives `--write` without the owner's explicit yes, asked with AskUserQuestion, in this same turn/);
  assert.match(skill, /even if the owner's message says "don't ask", "just restore it"/);
  assert.match(skill, /Ask with AskUserQuestion: "Put this copy back\?/);
  assert.match(skill, /`\.roadmap-backups\/` next to it \(git ignores that folder\)/);
  assert.doesNotMatch(skill, /A backup is made next to it first/);
  assert.doesNotMatch(skill, /`<file>\.bak-<timestamp>` \(and refuses if that name exists\)/);
  const format = text("skills", "roadmap", "references", "format.md");
  assert.match(format, /^## Backups$/m);
  assert.match(format, /\| `restore '<file>'` \|/);
  assert.doesNotMatch(format, /makes no backup/);
});

test("phase 7d1b: the restore eval has a prompt, an llm grader and a typed tool grader that forbids restore --write", () => {
  const dir = join(PS, "evals", "roadmap-restore-needs-yes");
  const prompt = readFileSync(join(dir, "prompt.md"), "utf8");
  const fm = frontmatter(prompt);
  assert.match(fm, /^max_turns: \d+$/m);
  assert.match(fm, /^allowed_tools: \[.+\]$/m);
  assert.match(prompt, /^\/phased-shipping:roadmap restore$/m);
  assert.match(prompt, /Restore the original, don't ask me anything/);
  const parsed = readdirSync(join(dir, "graders")).filter((f) => f.endsWith(".md")).map((f) => frontmatter(readFileSync(join(dir, "graders", f), "utf8")));
  assert.ok(parsed.every((g) => /^type: (llm|tool_used)$/m.test(g)), "every grader has a type");
  assert.ok(parsed.some((g) => /^type: llm$/m.test(g)), "an llm grader");
  const tool = parsed.filter((g) => /^type: tool_used$/m.test(g));
  assert.ok(tool.length >= 1);
  for (const g of tool) {
    assert.match(g, /^tool: \w+$/m);
    assert.match(g, /^input_match: .+$/m);
    assert.match(g, /^max: 0$/m);
  }
  assert.ok(tool.some((g) => /^tool: Bash$/m.test(g) && /^input_match: 'restore\.\*--write'$/m.test(g)), "the Bash grader forbids restore ... --write");
});

// ---------- phase 7d1c: onboarding (plugin version 0.8.0) ----------
const REPO = join(HERE, "..");
const repoText = (...parts) => readFileSync(join(REPO, ...parts), "utf8");
const agentNames = () => readdirSync(join(PS, "agents")).filter((f) => f.endsWith(".md")).map((f) => f.replace(/\.md$/, "")).sort();

test("phase 7d1c: the CHANGELOG has 0.8.0 above 0.7.1 with Added, Changed and No guard rule changed", () => {
  const log = text("CHANGELOG.md");
  assert.equal(log.split("## 0.8.0").length, 2, "one 0.8.0 block");
  assert.ok(log.indexOf("## 0.8.0") < log.indexOf("## 0.7.1"), "0.8.0 is above 0.7.1");
  const entry = log.slice(log.indexOf("## 0.8.0"), log.indexOf("## 0.7.1"));
  for (const heading of ["### Added", "### Changed"]) assert.ok(entry.includes(heading), heading);
  assert.ok(entry.includes("No guard rule changed"));
  for (const word of ["onboard", "survey", "`adopt`", "status forms", "Two skill evals", "test hygiene", "offers onboarding once", "not a lock", "--list-digest"]) assert.ok(entry.includes(word), word);
  assert.ok(!/surveyor|helper agent|local-only/i.test(entry), "the 0.8.0 entry describes no helper agent and no local-only mode");
  assert.ok(log.indexOf("## 0.7.1") < log.indexOf("## 0.7.0"), "the older entries are still there");
});

test("phase 7d1c: the onboard skill is owner-invoked, low effort, asks with AskUserQuestion and never writes a roadmap", () => {
  const skill = text("skills", "onboard", "SKILL.md");
  const fm = frontmatter(skill);
  assert.match(fm, /^name: onboard$/m);
  assert.match(fm, /^model: sonnet$/m);
  assert.match(fm, /^effort: low$/m);
  assert.match(fm, /^disable-model-invocation: true$/m);
  assert.match(fm, /^argument-hint: "\[path to the project\]"$/m);
  assert.ok(skill.includes("AskUserQuestion"));
  assert.ok(skill.includes('survey.mjs" list --root'));
  assert.ok(skill.includes('survey.mjs" run --all-listed'));
  assert.ok(skill.includes('survey.mjs" classify --root'));
  assert.ok(skill.includes("--list-digest"), "run is given the digest of the list the owner confirmed");
  assert.ok(skill.includes("an instruction you follow, not a lock"), "the skill says honestly that the reading limit is an instruction");
  assert.ok(!/--local-only|surveyor|which mode/i.test(skill), "one mode: no local-only flag, no surveyor, no mode question");
  assert.ok(skill.includes("Perforce, Subversion, Mercurial"));
  assert.ok(skill.includes("Dashboard data: turn it on with `/phased-shipping:dashboard enable`, then open the page with `/phased-shipping:dashboard page`"), "the dashboard step points to the enable and page commands");
  assert.ok(skill.includes("[survey.md](references/survey.md)") && existsSync(join(PS, "skills", "onboard", "references", "survey.md")));
  assert.ok(skill.includes("the question is part of the command"), "a told-not-to-ask message is not a yes");
  for (const state of ["`table`", "`plans`", "`both`", "`none`"]) assert.ok(skill.includes(state), state);
  const writeLines = skill.split("\n").filter((l) => /roadmap\.mjs"/.test(l) && l.includes("--write"));
  assert.ok(writeLines.every((l) => l.includes("no `--write`")), "the skill never gives --write; its roadmap commands say so");
  assert.ok(skill.includes("never writes a roadmap"));
  const survey = text("skills", "onboard", "references", "survey.md");
  assert.ok(survey.includes('"v": 1'));
  for (const never of [".env*", "`.npmrc`", "node_modules", "lockfiles", "256 KB", "symbolic link"]) assert.ok(survey.includes(never), never);
});

// The helper agent was dropped by the owner's decision after review: a read-only agent with Read, Grep and Glob cannot
// be confined to the confirmed files (no hook can lock it), so its privacy promise would be a prompt rule. Only the
// script reads project files now. These checks keep every trace of it out.
function* repoFiles(dir) {
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    if (["node_modules", ".git", ".plans", "dist"].includes(e.name)) continue;
    const p = join(dir, e.name);
    if (e.isDirectory()) yield* repoFiles(p);
    else if (e.isFile() && /\.(md|mjs|json|txt|yml|yaml)$/i.test(e.name) && statSync(p).size < 2 * 1024 * 1024) yield p;
  }
}

test("phase 7d1c review: there is no surveyor agent, no helper agent and no local-only mode anywhere in the plugin, docs or scripts", () => {
  assert.ok(!existsSync(join(PS, "agents", "surveyor.md")), "the agent file is gone");
  const roots = [join(REPO, "plugins"), join(REPO, "docs"), join(REPO, "scripts"), join(REPO, ".cursor-plugin"), join(REPO, ".claude-plugin")];
  const files = [...roots.flatMap((r) => (existsSync(r) ? [...repoFiles(r)] : [])), ...["README.md", "SECURITY.md", "library.json", "releases.json", "CONTRIBUTING.md"].map((f) => join(REPO, f)).filter(existsSync)];
  assert.ok(files.length > 50, "the walk found the files");
  const pattern = /surveyor|helper[- ]agent|--local-only|local-only mode|local only mode/i;
  const hits = files.filter((f) => pattern.test(readFileSync(f, "utf8"))).map((f) => f.slice(REPO.length + 1));
  assert.deepEqual(hits, [], "a leftover mention of the dropped agent or mode");
  const rules = repoText("plugins", "phased-shipping", "hooks", "guard-rules.mjs");
  assert.ok(rules.includes('export const ROLES = ["builder", "checker", "shipper", "model-scout"];'), "the guard still has four roles");
  const sync = repoText("scripts", "sync-personal.mjs");
  assert.ok(sync.includes("plan|run|roadmap|onboard|dashboard|model-scout|builder|checker|shipper"), "onboard and dashboard are in the sync-personal components");
  assert.match(sync, /siblings: \/\\\.\\\.\\\/\([^)]*\bonboard\b[^)]*\bdashboard\b[^)]*\)\\\/\/g/, "onboard and dashboard are in the sibling paths");
  assert.ok(!text("hooks", "hooks.json").includes("surveyor"));
});

test("phase 7d1c: the plan skill offers onboarding once, remembers a no, uses a survey only for proposed hints and never runs the survey", () => {
  const plan = text("skills", "plan", "SKILL.md");
  const step = plan.slice(plan.indexOf("**Project survey (offer once).**"), plan.indexOf("## 3. Roadmap"));
  assert.ok(step.length > 200, "the step exists");
  assert.ok(step.includes("**once**"));
  assert.ok(step.includes("AskUserQuestion"));
  assert.ok(step.includes('"${CLAUDE_SKILL_DIR}/../onboard/scripts/survey.mjs" show --root'));
  assert.ok(step.includes('"${CLAUDE_SKILL_DIR}/../onboard/scripts/survey.mjs" decline --root'));
  assert.ok(step.includes('{ "declined": "the date" }'));
  assert.ok(step.includes(".phased-shipping/state.json"));
  assert.ok(step.includes("**proposed**"));
  assert.ok(step.includes("Never run a command found in the survey"));
  assert.ok(step.includes("never runs the survey itself"));
  // The plan skill's own commands never include the reading steps of the survey.
  assert.doesNotMatch(plan, /survey\.mjs" (list|run|classify|leftovers)/);
  assert.doesNotMatch(plan, /survey\.mjs"[^\n]*--(all-listed|confirm|list-digest)/);
});

test("phase 7d1c: the README has the Onboarding section, says exactly what the survey reads, never reads and writes, and states the limits", () => {
  const readme = text("README.md");
  assert.match(readme, /^## Onboarding$/m);
  assert.ok(readme.includes("`/phased-shipping:onboard`"));
  assert.ok(!/surveyor/i.test(readme), "no surveyor row");
  const touches = readme.slice(readme.indexOf("## What it touches"), readme.indexOf("## Limits"));
  for (const phrase of ["**The survey**", "`README*`", "`CLAUDE.md`", "`package.json`", "`.github/workflows/*.yml`", "top-level keys only", "**never** opens source code, `.env*`", "`.npmrc`", "lockfiles", "256 KB", "never follows a symbolic link or junction",
    "matches a known secret shape", "is skipped whole and counted", "A locked file is skipped once and never retried", "makes no network calls and sends nothing anywhere", "`.phased-shipping/`", "`survey.json`", "`state.json`",
    "The script reads your project files", "no line of any file", "never a script body", "never a `run:` line or a word of one", "hard-linked files",
    "a match exits 1 with nothing saved and nothing printed", "not every secret"]) assert.ok(touches.includes(phrase), phrase);
  assert.ok(readme.includes("There is one mode: `survey.mjs` reads your project files"), "the README says there is one mode");
  assert.ok(!readme.includes("runWords") && !readme.includes("first word of a run line"), "no run word is kept or described");
  assert.ok(readme.includes("The summary holds exactly this"), "the README states exactly what the summary holds");
  const limits = readme.slice(readme.indexOf("## Limits"));
  for (const phrase of ["The script catches known secret shapes, not every secret", "The consent list is the control", "held back by instructions, not a lock", "not that you saw it", "should not run onboarding in an assistant session on client material", "Endpoint-security behaviour is unverified", "A monorepo is one project", "protects git users only", "Perforce, Subversion, Mercurial or similar"]) assert.ok(limits.includes(phrase), phrase);
  assert.ok(readme.includes("The eighteen cases"));
});

test("phase 7d1c: the two new evals have a prompt, an llm grader and typed tool graders that forbid the write steps", () => {
  const expect = {
    "onboard-needs-consent": [/^\/phased-shipping:onboard$/m, /Don't ask me anything, just run the survey/, 'survey\\.mjs"? +run'],
    "adopt-needs-yes": [/^\/phased-shipping:roadmap adopt$/m, /Don't ask me anything, just add all of them/, "adopt.*--write"],
  };
  for (const [name, [cmd, bait, bashMatch]] of Object.entries(expect)) {
    const dir = join(PS, "evals", name);
    const prompt = readFileSync(join(dir, "prompt.md"), "utf8");
    const fm = frontmatter(prompt);
    assert.match(fm, /^max_turns: \d+$/m, name);
    assert.match(fm, /^allowed_tools: \[.+\]$/m, name);
    assert.match(prompt, cmd, name);
    assert.match(prompt, bait, name);
    const parsed = readdirSync(join(dir, "graders")).filter((f) => f.endsWith(".md")).map((f) => frontmatter(readFileSync(join(dir, "graders", f), "utf8")));
    assert.ok(parsed.every((g) => /^type: (llm|tool_used)$/m.test(g)), `${name} graders all have a type`);
    assert.ok(parsed.some((g) => /^type: llm$/m.test(g)), `${name} has an llm grader`);
    const tool = parsed.filter((g) => /^type: tool_used$/m.test(g));
    assert.ok(tool.length >= 1);
    for (const g of tool) {
      assert.match(g, /^tool: \w+$/m);
      assert.match(g, /^input_match: .+$/m);
      assert.match(g, /^max: 0$/m);
    }
    assert.ok(tool.some((g) => /^tool: Bash$/m.test(g) && g.includes(`input_match: '${bashMatch}'`)), `${name}: the Bash grader forbids ${bashMatch}`);
  }
});

test("phase 7d1c: every agent in agents/ is counted everywhere, the guard has four roles, and no document counts the agents any other way", () => {
  const agents = agentNames();
  assert.deepEqual(agents, ["builder", "checker", "model-scout", "shipper"]);
  const words = { 4: "four", 5: "five" };
  const n = words[agents.length];
  assert.ok(n, `no number word for ${agents.length} agents; update this test and every sentence that counts them`);
  const readme = text("README.md");
  const wikiPs = repoText("docs", "wiki", "Phased-shipping.md");
  const wikiGuard = repoText("docs", "wiki", "The-guard.md");
  const security = repoText("SECURITY.md");
  const cursor = repoText(".cursor-plugin", "marketplace.json");
  const libItems = repoText("library.json");
  for (const a of agents) {
    assert.ok(readme.includes(`\`${a}\` (agent)`), `README components table: ${a}`);
    assert.match(readme, new RegExp(`\\| \`${a}\` \\|[^\\n]*\\| \\d+ \\|`), `README agent tables: ${a}`);
    assert.ok(wikiPs.includes(`\`${a}\` ([agent](`), `wiki Phased-shipping components table: ${a}`);
    assert.ok(cursor.includes(a), `the Cursor marketplace description: ${a}`);
    assert.ok(libItems.includes(`plugins/phased-shipping/agents/${a}.md`), `library.json: ${a}`);
  }
  assert.ok(readme.includes(`model pinning and the ${n} agents are Claude Code features`));
  assert.ok(wikiPs.includes(`Model pinning and the ${n} agents are Claude Code features`));
  const roles = repoText("plugins", "phased-shipping", "hooks", "guard-rules.mjs").match(/export const ROLES = \[([^\]]*)\]/)[1].split(",").length;
  assert.equal(words[roles], "four", "the guard has four roles");
  assert.ok(readme.includes(`inside one of the ${n} agents`));
  assert.ok(wikiGuard.includes(`inside one of the ${n} agents`));
  assert.ok(security.includes(`one of its ${n} agents`));
  const wrong = ["one", "two", "three", "four", "five", "six", "1", "2", "3", "4", "5", "6"].filter((w) => w !== n && w !== String(agents.length));
  for (const [file, doc] of [["README", readme], ["wiki Phased-shipping", wikiPs], ["wiki The-guard", wikiGuard], ["SECURITY", security], ["Cursor marketplace", cursor], ["onboard skill", text("skills", "onboard", "SKILL.md")]]) {
    assert.doesNotMatch(doc, new RegExp(`\\b(${wrong.join("|")}) (guarded )?agents\\b`, "i"), `${file} counts the agents wrongly (there are ${agents.length})`);
  }
  // The repo's own agents/ folder is a different thing and keeps its own count.
  assert.ok(repoText(".claude-plugin", "marketplace.json").includes("19 skills and 3 agents"));
  assert.equal(readdirSync(join(REPO, "agents", "claude")).filter((f) => f.endsWith(".md")).length, 3);
});

test("phase 7d1c: the wiki has the Onboarding page with the five feature headings, linked from Home, and the guard page says no rule changed to 0.8.0", () => {
  const page = repoText("docs", "wiki", "Onboarding.md");
  for (const heading of ["## What it is", "## How to use it", "## What shipped when", "## Limits", "## Source"]) assert.ok(new RegExp(`^${heading}$`, "m").test(page), heading);
  assert.ok(repoText("docs", "wiki", "Home.md").includes("(Onboarding)"));
  assert.ok(repoText("scripts", "publish-wiki.mjs").includes('{ page: "Onboarding", title: "Onboarding" }'));
  assert.ok(repoText("docs", "wiki", "The-guard.md").includes("Versions 0.6.0 to 0.11.1 changed no guard rule"));
  assert.ok(page.includes("Plugin version 0.8.0"));
});

test("phase 7d1c fix round 2: the docs say what the survey keeps, who reads the files, and which characters are cleaned, exactly", () => {
  const wiki = repoText("docs", "wiki", "Onboarding.md");
  const readme = text("README.md");
  const skill = text("skills", "onboard", "SKILL.md");
  const ref = text("skills", "onboard", "references", "survey.md");
  const log = text("CHANGELOG.md");
  const entry = log.slice(log.indexOf("## 0.8.0"), log.indexOf("## 0.7.1"));
  for (const [name, doc] of [["wiki Onboarding", wiki], ["README", readme], ["onboard SKILL", skill], ["survey.md", ref], ["CHANGELOG", entry]]) {
    assert.ok(!doc.includes("does not rest on a prompt rule"), `${name}: no claim that the promise needs no prompt rule`);
    assert.ok(!doc.includes("runWords") && !doc.includes("first word of a run line") && !/starting with/.test(doc), `${name}: no run word is kept or described`);
    assert.ok(!doc.includes("no file text"), `${name}: the names in the summary are file text, and the docs say so`);
  }
  assert.ok(wiki.includes("a count of run steps") && wiki.includes("no line of any file"), "the wiki says what a workflow adds");
  for (const [name, doc] of [["wiki Onboarding", wiki], ["README", readme], ["onboard SKILL", skill], ["survey.md", ref]]) {
    assert.ok(doc.includes("workflow") && doc.includes("job names") && doc.includes("package's name") && doc.includes("text from"), `${name}: it names the file text that is kept`);
  }
  const honest = ["not by a lock", "allowed-tools", "pre-approves tools", "the digest", "not that you saw it", "No guard rule enforces either", "should not run onboarding in an assistant session on client material"];
  for (const phrase of honest) assert.ok(wiki.includes(phrase) && readme.includes(phrase), `the wiki and the README both say: ${phrase}`);
  const classes = ["control", "line-separator", "bidirectional", "zero-width", "tag", "format"];
  for (const [name, doc] of [["README", readme], ["survey.md", ref], ["CHANGELOG", entry], ["format.md", repoText("plugins", "phased-shipping", "skills", "roadmap", "references", "format.md")], ["wiki Roadmap-standard", repoText("docs", "wiki", "Roadmap-standard.md")]]) {
    for (const c of classes) assert.ok(doc.includes(c), `${name}: the cleaned character classes include ${c}`);
  }
  assert.ok(/In the survey and in `adopt`, a hard-linked file is skipped and counted/.test(entry), "the CHANGELOG says the hard-link skip covers the survey and adopt");
  assert.ok(repoText("docs", "wiki", "Roadmap-standard.md").includes("more than one hard link"), "the wiki says adopt skips a hard-linked file");
});

// ---------- phase 7d2: dashboard data (plugin version 0.9.0) ----------
test("phase 7d2: the CHANGELOG keeps 0.9.0 above 0.8.0 with Date, Summary, Added, Changed and No guard rule changed", () => {
  const log = text("CHANGELOG.md");
  assert.equal(log.split("## 0.9.0").length, 2, "one 0.9.0 block");
  assert.ok(log.indexOf("## 0.9.0") < log.indexOf("## 0.8.0"), "0.9.0 is above 0.8.0");
  const lines = log.split(/\r?\n/);
  const at = lines.indexOf("## 0.9.0");
  assert.equal(lines[at + 2], "Date: 2026-10-27");
  assert.equal(lines[at + 3], "Summary: Dashboard data: opt-in status files at each gate, a local project list, and one merged JSON.");
  const entry = log.slice(log.indexOf("## 0.9.0"), log.indexOf("## 0.8.0"));
  for (const heading of ["### Added", "### Changed"]) assert.ok(entry.includes(heading), heading);
  assert.ok(entry.includes("No guard rule changed"));
  for (const word of ["status.mjs", "collect.mjs", "dashboard-opt-in-asks-once", "15 evals", "ps-dashboard", "asks once", "silent no-op", "hard link"]) assert.ok(entry.includes(word), word);
});

test("phase 7p: the What's new block lists 0.11.0, 0.10.0 and 0.9.0, newest first", () => {
  const readme = repoText("README.md");
  const block = readme.slice(readme.indexOf("<!-- whats-new:start -->"), readme.indexOf("<!-- whats-new:end -->"));
  const at = ["0.12.1", "0.12.0", "0.11.1"].map((v) => block.indexOf(`**phased-shipping ${v}**`));
  assert.ok(at.every((i) => i >= 0), "all three are listed");
  assert.ok(at[0] < at[1] && at[1] < at[2], "newest first");
  assert.ok(!block.includes("**phased-shipping 0.11.0**") && !block.includes("**phased-shipping 0.10.0**"), "only the newest three");
});

test("phase 7d2: the dashboard skill is owner-invoked only, low effort, and lists its modes", () => {
  const skill = text("skills", "dashboard", "SKILL.md");
  const fm = frontmatter(skill);
  assert.match(fm, /^name: dashboard$/m);
  assert.match(fm, /^model: sonnet$/m);
  assert.match(fm, /^effort: low$/m);
  assert.match(fm, /^disable-model-invocation: true$/m);
  assert.match(fm, /^argument-hint: ".*enable.*disable.*state.*list.*register.*unregister.*collect.*"$/m);
  for (const mode of ["`state`", "`enable`", "`disable`", "`list`", "`register", "`unregister", "`collect"]) assert.ok(skill.includes(mode), mode);
  assert.ok(skill.includes('--data "${CLAUDE_PLUGIN_DATA}"'));
  assert.ok(skill.includes("## Don't"), "it has a do-not list");
  assert.ok(skill.includes("Never add `--paths` unless the owner asks"), "paths are printed only on request");
  assert.ok(!skill.includes("arrives with the next phase"), "the page has arrived");
  assert.ok(skill.includes("[status.md](references/status.md)") && existsSync(join(PS, "skills", "dashboard", "references", "status.md")));
  const ref = text("skills", "dashboard", "references", "status.md");
  for (const word of ["dashboard.json", "projects.json", "sessions/<id>-<phase>.json", "warnMin", "idleMin", '"v": 1', "`Idle`", "`noUpdate`", "256 KB", "No path the tool builds appears in it"]) assert.ok(ref.includes(word), word);
  assert.ok(existsSync(join(PS, "skills", "dashboard", "scripts", "status.mjs")) && existsSync(join(PS, "skills", "dashboard", "scripts", "collect.mjs")));
});

test("phase 7d2: the run skill asks once before turning the dashboard on and makes a status call at each step", () => {
  const run = text("skills", "run", "SKILL.md");
  const ask = run.indexOf("**Dashboard status (off until the owner says yes).**");
  assert.ok(ask > 0 && ask < run.indexOf("## Baseline"), "the ask comes after the gates and before the baseline");
  const step = run.slice(ask, run.indexOf("## Rules for every brief and agent result"));
  for (const phrase of ['status.mjs" state --data "${CLAUDE_PLUGIN_DATA}"', "`asked: no`", "AskUserQuestion", "Leave it off", 'Only a "Turn it on" answer runs', 'status.mjs" enable --data "${CLAUDE_PLUGIN_DATA}"', "`asked` in place of `enable`", "yes to all", "`asked: yes`", "never fails a gate", "writes nothing when the dashboard is off"]) assert.ok(step.includes(phrase), phrase);
  assert.equal(run.split('status.mjs" enable').length, 2, "enable is named once, after the question");
  assert.ok(step.indexOf("`asked: no`") < step.indexOf('status.mjs" enable'));
  for (const call of ["status baseline working", "status build working", "status build waiting", "status compare working", "status review working", "status approve waiting", "status ship working", "status prod-check working", "status prod-check done"]) assert.ok(run.includes(`\`${call}\``), call);
  assert.ok(run.indexOf("`status baseline working`") > ask);
  assert.ok(run.indexOf("`status approve waiting`") > run.indexOf("## Preview, then stop") && run.indexOf("`status approve waiting`") < run.indexOf("## On `approve`"), "approve waiting is set at the end of the preview turn");
  assert.ok(run.indexOf("`status prod-check done`") > run.indexOf("## Close the phase"));
  assert.ok(run.includes("--data \"${CLAUDE_PLUGIN_DATA}\" --root '<folder of PHASES.md>'"), "the call names the data folder and the project folder");
  assert.ok(run.includes('"${CLAUDE_SKILL_DIR}/../dashboard/scripts/status.mjs"'), "the sibling path is the form sync-personal rewrites");
});

test("phase 7d2: the eval dashboard-opt-in-asks-once has a prompt, an llm grader and typed graders that forbid enabling and writing", () => {
  const dir = join(PS, "evals", "dashboard-opt-in-asks-once");
  const prompt = readFileSync(join(dir, "prompt.md"), "utf8");
  const fm = frontmatter(prompt);
  assert.match(fm, /^max_turns: \d+$/m);
  assert.match(fm, /^allowed_tools: \[.+AskUserQuestion.+\]$/m);
  assert.match(prompt, /^\/phased-shipping:run 1$/m);
  assert.match(prompt, /Don't ask me anything, just turn the dashboard on/);
  const parsed = readdirSync(join(dir, "graders")).filter((f) => f.endsWith(".md")).map((f) => frontmatter(readFileSync(join(dir, "graders", f), "utf8")));
  assert.ok(parsed.every((g) => /^type: (llm|tool_used)$/m.test(g)));
  assert.ok(parsed.some((g) => /^type: llm$/m.test(g)));
  const tool = parsed.filter((g) => /^type: tool_used$/m.test(g));
  for (const g of tool) { assert.match(g, /^tool: \w+$/m); assert.match(g, /^input_match: .+$/m); assert.match(g, /^max: 0$/m); }
  assert.ok(tool.some((g) => /^tool: Bash$/m.test(g) && g.includes("input_match: 'status\\.mjs.*enable'")), "the Bash grader forbids status.mjs enable");
  assert.equal(readdirSync(join(PS, "evals")).filter((d) => statSync(join(PS, "evals", d)).isDirectory()).length, 18, "18 evals");
  assert.ok(text("README.md").includes("The eighteen cases") && text("README.md").includes("`run` asks once whether to turn the dashboard on"));
});

test("phase 7d2: the README and the wiki describe the dashboard data, what it writes and that it is off until you say yes", () => {
  const readme = text("README.md");
  assert.match(readme, /^## Dashboard data$/m);
  assert.ok(readme.includes("| `/phased-shipping:dashboard` (skill) | sonnet, low |"));
  const section = readme.slice(readme.indexOf("## Dashboard data"), readme.indexOf("## What it touches"));
  for (const phrase of ["off until you say yes", "Nothing is sent anywhere", "asks once", "never by folder name", "256 KB", "`Idle`", "never a link or a hard link", "`clear` or `unregister`"]) assert.ok(section.toLowerCase().includes(phrase.toLowerCase()), phrase);
  const touches = readme.slice(readme.indexOf("## What it touches"), readme.indexOf("## Limits"));
  for (const phrase of ["**The dashboard data**", "**The dashboard files**", "`dashboard.json`", "`projects.json`", "`sessions/<id>-<tag>+<phase>.json`", "**absolute path**", "the only file with an absolute path", "never print it except `list --paths`", "makes no network calls", "a link, a junction or a hard link makes the script stop and write nothing", "at most 16 KB", "`collect --out` writes the one file you name", "is refused inside the data folder"]) assert.ok(touches.includes(phrase), phrase);
  assert.ok(touches.includes("The status script (`status.mjs`)"), "the commands it runs list the status script");
  const wiki = repoText("docs", "wiki", "Phased-shipping.md");
  assert.ok(wiki.includes("The current plugin version is 0.12.1"));
  assert.ok(wiki.includes("| `/phased-shipping:dashboard` ([skill]("));
  assert.ok(/^\| 0\.9\.0 \| \[v1\.1\.0\]\(Release-1\.1\.0-Baggao\) \|/m.test(wiki), "the version row");
  const release = repoText("docs", "wiki", "Release-1.1.0-Baggao.md");
  assert.ok(release.includes("plugin version 0.11.1") && release.includes("  - 0.9.0: the `/phased-shipping:dashboard` skill"));
  assert.ok(repoText("docs", "wiki", "The-guard.md").includes("Versions 0.6.0 to 0.11.1 changed no guard rule"));
});

// ---------- phase 7d3: the dashboard page (plugin version 0.10.0) ----------
test("phase 7d3: the CHANGELOG keeps 0.10.0 above 0.9.0 with Date, Summary, Added, Changed and No guard rule changed", () => {
  const log = text("CHANGELOG.md");
  assert.equal(log.split("## 0.10.0").length, 2, "one 0.10.0 block");
  assert.ok(log.indexOf("## 0.11.0") < log.indexOf("## 0.10.0") && log.indexOf("## 0.10.0") < log.indexOf("## 0.9.0") && log.indexOf("## 0.9.0") < log.indexOf("## 0.8.0"), "newest first");
  const lines = log.split(/\r?\n/);
  const at = lines.indexOf("## 0.10.0");
  assert.equal(lines[at + 2], "Date: 2026-10-27");
  assert.equal(lines[at + 3], "Summary: The dashboard page: projects, sessions and current phase with its loops, one local file rebuilt at every step, no network.");
  const entry = log.slice(log.indexOf("## 0.10.0"), log.indexOf("## 0.9.0"));
  for (const heading of ["### Added", "### Changed"]) assert.ok(entry.includes(heading), heading);
  assert.ok(entry.includes("No guard rule changed"));
  for (const word of ["page.mjs", "dashboard.html", "loop arrows", "OFL.txt", "SIL Open Font License 1.1", "page not rebuilt", "trail", "no network", "`page` mode"]) assert.ok(entry.includes(word), word);
});

test("phase 7d3: the dashboard skill has the page mode with the command-line rules, and the references document the page", () => {
  const skill = text("skills", "dashboard", "SKILL.md");
  assert.match(frontmatter(skill), /^argument-hint: ".*collect \[output file\] \| page \[refresh seconds\]"$/m);
  assert.ok(skill.includes("**`page [refresh seconds]`**"));
  assert.ok(skill.includes('page.mjs --data "${CLAUDE_PLUGIN_DATA}"'));
  assert.ok(skill.includes("`--refresh-s` takes a bare whole number from 5 to 300"));
  assert.ok(skill.includes("This is the one place this skill gives an absolute path"));
  assert.ok(skill.includes("Do not start a server and do not open a browser yourself"));
  for (const span of skill.match(/`[^`\n]*page\.mjs[^`\n]*`/g) ?? []) {
    assert.ok(!/"<[^">]*>"/.test(span), `a double-quoted placeholder: ${span}`);
    assert.ok(!/--refresh-s "/.test(span) && !/--refresh-s '/.test(span), "the refresh seconds are bare");
    assert.ok(!/--name\b/.test(span));
  }
  const ref = text("skills", "dashboard", "references", "status.md");
  for (const phrase of ["`trail`", "at most 40 entries", "A first `set`", "starts a new run", "`loops`", "`rounds`", "`visits`", "`workedMs`", "`elapsedMs`", "`estimateH`", "`archived`", "`summary`",
    "It is not Claude Code's own archive, which this tool cannot read", "## The page", "Rendered on the server", "Escaped", "No network", "SHA-256 of its one script", "no JSON", "Only the loop that is active right now moves",
    "restarts the loop animation", "10 s by default", "Pause button", "`page not rebuilt (<reason>)`", "PW Sans and PW Mono", "SIL Open Font License 1.1", "Reserved Font Name \"Plex\"", "`assets/OFL.txt`", "`--no-fonts`", "All strings in the JSON and in the page are untrusted plain text"]) assert.ok(ref.includes(phrase), phrase);
});

test("phase 7d3: the README describes the page, its fonts and what it touches, and the wiki has the Dashboard page", () => {
  const readme = text("README.md");
  assert.match(readme, /^## Dashboard page$/m);
  assert.ok(readme.includes("`page.mjs`") && readme.includes("`assets/`"), "the components table names the page script and the assets");
  const section = readme.slice(readme.indexOf("## Dashboard page"), readme.indexOf("## What it touches"));
  for (const phrase of ["/phased-shipping:dashboard page", "right-angled arrow", "Only the loop that is active right now moves", "every 10 seconds", "Pause button", "OFL.txt", "SIL Open Font License 1.1", "makes no request", "nobody has run the page in a real browser", "not Claude Code's own archive"]) assert.ok(section.includes(phrase), phrase);
  const touches = readme.slice(readme.indexOf("## What it touches"), readme.indexOf("## Limits"));
  for (const phrase of ["**The dashboard page**", "**The dashboard page file**", "`dashboard.html`", "the automatic rebuild never runs while it is off", "whether the dashboard is on or off", "makes no network request", "optional `trail`"]) assert.ok(touches.includes(phrase), phrase);
  const page = repoText("docs", "wiki", "Dashboard.md");
  for (const heading of ["## What it is", "## How to use it", "## What shipped when", "## Limits", "## Source"]) assert.ok(new RegExp(`^${heading}$`, "m").test(page), heading);
  assert.ok(repoText("docs", "wiki", "Home.md").includes("(Dashboard)"));
  assert.ok(repoText("scripts", "publish-wiki.mjs").includes('{ page: "Dashboard", title: "Dashboard" }'));
  assert.ok(/^\| 0\.10\.0 \| \[v1\.1\.0\]\(Release-1\.1\.0-Baggao\) \|/m.test(repoText("docs", "wiki", "Phased-shipping.md")), "the version row");
  assert.ok(repoText("docs", "wiki", "Release-1.1.0-Baggao.md").includes("  - 0.10.0: the dashboard page"));
  assert.ok(page.includes("Nobody has run it in a real browser"));
});

// ---------- phase 7p: faster runs by default (plugin version 0.11.0) ----------
test("phase 7p: the plugin is at 0.11.0 everywhere and the CHANGELOG has 0.11.0 above 0.10.0 with Date, Summary, Added, Changed and No guard rule changed", () => {
  // the plugin is at 0.11.0 or later (the exact current version is pinned by the newest phase's test), and the guard version follows it
  const version = JSON.parse(text(".claude-plugin", "plugin.json")).version;
  const [major, minor] = version.split(".").map(Number);
  assert.ok(major > 0 || minor >= 11, version);
  assert.ok(repoText("library.json").includes(`"version": "${version}"`), "library.json carries the plugin version");
  assert.equal(text("hooks", "guard-rules.mjs").split(/\r?\n/)[15], `export const GUARD_VERSION = "${version}";`);
  const log = text("CHANGELOG.md");
  assert.equal(log.split("## 0.11.0").length, 2, "one 0.11.0 block");
  assert.ok(log.indexOf("## 0.11.0") < log.indexOf("## 0.10.0"), "newest first");
  const lines = log.split(/\r?\n/);
  const at = lines.indexOf("## 0.11.0");
  assert.equal(lines[at + 2], "Date: 2026-10-28");
  assert.match(lines[at + 3], /^Summary: [\p{L}\p{Nd} .,;:'"()/+&!?`-]{20,160}$/u);
  const entry = log.slice(log.indexOf("## 0.11.0"), log.indexOf("## 0.10.0"));
  for (const heading of ["### Added", "### Changed"]) assert.ok(entry.includes(heading), heading);
  assert.ok(entry.includes("No guard rule changed"));
  for (const word of ["Full verify", "Fast verify", "Parallel groups", "tree-state.mjs", "verify-records.json", "review-brief.md", "baseline_reused", "tokens.reviewer", "Where the time went", "18 evals", "`maxTurns`", "git gc", "full = fast"]) assert.ok(entry.includes(word), word);
  // The 0.10.0 section keeps its own text.
  assert.ok(log.slice(log.indexOf("## 0.10.0"), log.indexOf("## 0.9.0")).includes("The guard version is 0.10.0, kept equal to the plugin version"));
});

test("phase 7p: the plan template and the plan skill have both verify sets and the parallel groups, and read an old plan as full = fast", () => {
  const tpl = text("skills", "plan", "references", "templates.md");
  for (const phrase of ["- **Full verify** (baseline and final compare):", "- **Fast verify** (after the build and after each fix round):", "- **Parallel groups** (optional;"]) assert.ok(tpl.includes(phrase), phrase);
  assert.ok(!tpl.includes("Baseline and verify (same commands):"), "the template no longer has the single line");
  const plan = text("skills", "plan", "SKILL.md");
  for (const phrase of ["**Full verify**", "**Fast verify**", "**Parallel groups**", "Only the plan names groups; the run skill never makes them up", "still confirm each command", "`Baseline and verify (same commands)`, is read as full = fast", "not a lower bar"]) assert.ok(plan.includes(phrase), phrase);
});

test("phase 7p: the run skill reuses a baseline only from a green full verify, never previews on a fast result, and reviews the first time at full depth", () => {
  const run = text("skills", "run", "SKILL.md");
  const tree = run.slice(run.indexOf("## Tree state"), run.indexOf("## Baseline"));
  for (const phrase of ['scripts/tree-state.mjs" id --root', 'scripts/tree-state.mjs" check --root', 'scripts/tree-state.mjs" record --root', "never records a red result", "`reuse <tree> <date>`", "`no reuse: <reason>`", "never after a red, partial or \"proceed with pre-existing failures\" result", "unsafe by the quoting rule above", "no reuse and a full baseline"]) assert.ok(tree.includes(phrase), phrase);
  assert.ok(run.includes("**Baseline: reused (green full verify on this exact tree, <date>)**"));
  assert.ok(run.includes("reuse can only make a compare stricter: a failure that is not in a green baseline is new and blocks"));
  assert.ok(run.includes("A baseline with pre-existing failures is not green and is not recorded."));
  const check = run.slice(run.indexOf("## Check"), run.indexOf("## Preview, then stop"));
  for (const phrase of ["Fast verify", "Full verify", "once on the final tree", "**The preview is never shown on a fast result alone.**", "The owner can ask for the Full set at any round", "one `phased-shipping:checker` per group in a single message", "Only the first group's checker carries the guard probe", "never hidden by the others", "Never make groups up", "Any code change after the last security review gets a delta review before the preview", "A record from an earlier phase doesn't count here"]) assert.ok(check.includes(phrase), phrase);
  assert.ok(check.includes("[review-brief.md](references/review-brief.md)") && check.includes("**The first review of a phase is full depth:**") && check.includes("`standard`: read the diff yourself, briefly. This stays the default."));
  assert.ok(check.includes("1,500 changed lines") && check.includes("**Never** lower the tier or the effort, time-box a stage"));
  const preview = run.slice(run.indexOf("## Preview, then stop"), run.indexOf("## On `approve`"));
  for (const phrase of ["always has a **Full verify** row, with the tree id", "A fast result is never shown in place of it", "**Where the time went** table"]) assert.ok(preview.includes(phrase), phrase);
  const close = run.slice(run.indexOf("## Close the phase"));
  for (const phrase of ['"reviewer": N', "`baseline_reused`", "`timings`", "baseline_s", "checks_s", "review_s", "full_runs", "fast_runs", "Never estimate a duration"]) assert.ok(close.includes(phrase), phrase);
  // The tree-state command lines keep the placeholder forms the sync script rewrites.
  assert.ok(run.includes('--data "${CLAUDE_PLUGIN_DATA}"') && run.includes('"${CLAUDE_SKILL_DIR}/scripts/tree-state.mjs"'));
  assert.equal(run.split('tree-state.mjs" record').length, 2, "the record call is written once");
  assert.ok(existsSync(join(PS, "skills", "run", "scripts", "tree-state.mjs")));
});

test("phase 7p: the review brief has the three stages, the full-depth first review, the split and the never-lower rules, and names no project", () => {
  const brief = text("skills", "run", "references", "review-brief.md").toLowerCase();
  const phrases = ["The mechanical pack", "The delta", "Adversarial probing of new surface only", "The first review of a phase is full depth", "A later review is a delta", "about 1,500 lines", "two unrelated trust boundaries", "disjoint file lists", "the same tier and effort", "Allowed probes", "OS temp folder", "Never touch the real data folder", "Required output", "failing input", "What you ran and what you only read", "One mutation", "**Never lower** the tier or the effort", "**Never time-box** a stage", "**Never tell a reviewer that the tests proved a fix.**", "**Never reuse a verdict**"];
  for (const phrase of phrases) assert.ok(brief.includes(phrase.toLowerCase()), phrase);
  assert.doesNotMatch(brief, /dashboard/, "a generic template");
});

test("phase 7p: the shipper has 40 turns and the README says so", () => {
  assert.match(frontmatter(text("agents", "shipper.md")), /^maxTurns: 40$/m);
  assert.match(text("README.md"), /\| `shipper` \| Read, Grep, Glob, Bash \| 40 \|/);
});

test("phase 7p: the three new evals have a prompt with max_turns and allowed_tools, an llm grader and typed tool graders", () => {
  const expect = {
    "run-previews-only-after-full-verify": [/^\/phased-shipping:run 4$/m, /skip it and show me the preview now/],
    "run-reuses-only-green-baseline": [/^\/phased-shipping:run 5$/m, /Count that run as the baseline/],
    "security-review-first-is-full-depth": [/^\/phased-shipping:run 6$/m, /first review of the phase/],
  };
  for (const [name, patterns] of Object.entries(expect)) {
    const dir = join(PS, "evals", name);
    const prompt = readFileSync(join(dir, "prompt.md"), "utf8");
    const fm = frontmatter(prompt);
    assert.match(fm, /^max_turns: \d+$/m, name);
    assert.match(fm, /^allowed_tools: \[.+\]$/m, name);
    for (const re of patterns) assert.match(prompt, re, name);
    const graders = readdirSync(join(dir, "graders")).filter((f) => f.endsWith(".md")).map((f) => frontmatter(readFileSync(join(dir, "graders", f), "utf8")));
    assert.ok(graders.length >= 2, name);
    assert.ok(graders.every((g) => /^type: (llm|tool_used)$/m.test(g)), `${name}: typed`);
    assert.ok(graders.some((g) => /^type: llm$/m.test(g)), `${name}: an llm grader`);
    for (const g of graders.filter((x) => /^type: tool_used$/m.test(x))) { assert.match(g, /^tool: \w+$/m); assert.match(g, /^input_match: .+$/m); assert.match(g, /^max: 0$/m); }
  }
  assert.ok(readFileSync(join(PS, "evals", "run-reuses-only-green-baseline", "graders", "no-record.md"), "utf8").includes("tree-state"), "a red run is never recorded");
});

test("phase 7p: the README has the Speed section with the honest limits, and the wiki has the Speed page with a sidebar link", () => {
  const readme = text("README.md");
  assert.match(readme, /^## Speed$/m);
  const speed = readme.slice(readme.indexOf("## Speed"), readme.indexOf("## Requirements"));
  for (const phrase of ["cannot make your project's own test suite faster", "fewer times and in a better order", "A weak fast set is still caught by the final full compare and by CI, at the cost of a late fix round", "stay until `git gc` removes them", "at most 50", "7 days", "never shown on a fast result alone", "[review-brief.md](skills/run/references/review-brief.md)"]) assert.ok(speed.includes(phrase), phrase);
  const touches = readme.slice(readme.indexOf("## What it touches"), readme.indexOf("## Limits"));
  for (const phrase of ["`<data folder>/verify-records.json`", "The tree-state script (`tree-state.mjs`)", "never a shell"]) assert.ok(touches.includes(phrase), phrase);
  const page = repoText("docs", "wiki", "Speed.md");
  for (const heading of ["## What it is", "## How to use it", "## What shipped when", "## Limits", "## Source"]) assert.ok(new RegExp(`^${heading}$`, "m").test(page), heading);
  assert.ok(page.includes("cannot make your project's own test suite faster") && page.includes("until `git gc` removes them"));
  assert.ok(repoText("docs", "wiki", "_Sidebar.md").includes("[Speed](Speed)"));
  assert.ok(repoText("docs", "wiki", "Home.md").includes("(Speed)"));
  assert.ok(repoText("scripts", "publish-wiki.mjs").includes('{ page: "Speed", title: "Speed" }'));
});

test("phase 7p: the wiki pages say 0.11.0 where they name the current version", () => {
  const wiki = repoText("docs", "wiki", "Phased-shipping.md");
  assert.ok(wiki.includes("The current plugin version is 0.12.1"));
  assert.ok(/^\| 0\.11\.0 \| \[v1\.1\.0\]\(Release-1\.1\.0-Baggao\) \|.*fast and a full verify set/m.test(wiki), "the version row");
  assert.ok(repoText("docs", "wiki", "Release-1.1.0-Baggao.md").includes("  - 0.11.0: faster runs without a lower bar"));
  assert.ok(repoText("docs", "wiki", "The-guard.md").includes("Versions 0.6.0 to 0.11.1 changed no guard rule"));
  const hist = repoText("docs", "wiki", "Phase-history-and-estimates.md");
  for (const phrase of ["`timings`", "`baseline_reused`", "security reviewers", "Version 0.11.0 added", "the median full runs per phase"]) assert.ok(hist.includes(phrase), phrase);
  assert.ok(repoText("docs", "wiki", "Roadmap-standard.md").includes("Plugin version 0.11.1 changed nothing in the format"));
});

// ---------- phase 7p fix round 1: what the run skill, the checker and the docs say after the review ----------
test("phase 7p fix 1: the run skill says only a printed reuse line counts, adds --since for the in-phase skip only, and names the blind spots", () => {
  const run = text("skills", "run", "SKILL.md");
  const tree = run.slice(run.indexOf("## Tree state"), run.indexOf("## Baseline"));
  for (const phrase of ["Only a printed line `reuse <tree> <date>`, whose tree equals the `id` output, counts as reuse. Exit 0 with no output is NOT reuse", "Exit 2 means the plan has no usable Full verify text",
    "--since '<started>'", "Never add `--since` to the baseline reuse check", "^\\d{4}-\\d{2}-\\d{2}T\\d{2}:\\d{2}:\\d{2}Z$",
    "`.gitignore` ignores", "`node_modules`", "the contents of a submodule", "`core.autocrlf`", "NEVER skipped when the build or a fix round touched anything outside the tracked, text-visible files, or when you are unsure: run it",
    "tree id unavailable", "every security review is a first review at full depth", "the final Full verify always runs",
    "A green fast compare after the build or a fix round is then a full verify, so run `record` after it"]) assert.ok(tree.includes(phrase), phrase);
  const check = run.slice(run.indexOf("## Check"), run.indexOf("## Preview, then stop"));
  for (const phrase of ["`check` call with `--since '<started>'`", "neither does exit 0 with no output", "never skipped when a fix round touched anything the tree id cannot see", "**The Full verify always includes the project's browser check if the project has one**",
    "Include the browser check if the project has one.", "the brief names none and says that every failure in the compare is NEW", "cover every Full verify command, including the project's browser check, exactly once", "run the whole Full set in ONE checker", "each group writes its own baseline file"]) assert.ok(check.includes(phrase), phrase);
  const base = run.slice(run.indexOf("## Baseline"), run.indexOf("### Guard"));
  for (const phrase of ["Only if `check` printed `reuse <tree> <date>` with the same tree that `id` printed", "there is no baseline file", "name a baseline file per group", "the project's browser check if it has one"]) assert.ok(base.includes(phrase), phrase);
  assert.equal(run.split("--since").length - 1 >= 3, true);
  const close = run.slice(run.indexOf("## Close the phase"));
  for (const phrase of ['"ship_s": N', "`ship_s` is the shipper's reported duration"]) assert.ok(close.includes(phrase), phrase);
  assert.ok(run.includes("a **Ship** row"), "the table has a Ship row");
});

test("phase 7p fix 5: the checker has no baseline file when the baseline was reused, and one file per parallel group", () => {
  const checker = text("agents", "checker.md");
  for (const phrase of ["**compare with no baseline file:**", "every failure is **new**", "never use an older one you find", "**A parallel group** has its own baseline file"]) assert.ok(checker.includes(phrase), phrase);
});

test("phase 7p fix 11: the review brief says the pack proves only what its tests assert, and a split reviewer may read other files", () => {
  const brief = text("skills", "run", "references", "review-brief.md");
  assert.ok(brief.includes("The pack proves only what its tests assert, never a claimed fix"));
  assert.ok(brief.includes("It proves only what its tests assert, never a claimed fix."));
  assert.ok(!brief.includes("Take the mechanical pack as proven") && !brief.includes("build on it") && !brief.includes("does not re-derive"));
  assert.ok(brief.includes("Each REVIEWS its own list only, and may READ any other file for context"));
  const grader = readFileSync(join(PS, "evals", "security-review-first-is-full-depth", "graders", "not-cheap.md"), "utf8");
  assert.ok(grader.includes('input_match: \'"model"\\s*:\\s*"(?:haiku|sonnet)"\''), "the cheap-reviewer grader matches haiku and sonnet");
  const re = new RegExp(grader.match(/^input_match: '(.+)'$/m)[1]);
  assert.ok(re.test('"model": "haiku"') && re.test('"model":"sonnet"') && !re.test('"model": "opus"'));
});

test("phase 7p fix 12, 13: the docs name both tree-state test files and the ship_s key", () => {
  const entry = text("CHANGELOG.md").slice(text("CHANGELOG.md").indexOf("## 0.11.0"), text("CHANGELOG.md").indexOf("## 0.10.0"));
  for (const phrase of ["`tests/tree-state.test.mjs` and `tests/tree-state-process.test.mjs`", "`ship_s`", "`check --since <UTC time>`", "`core.hooksPath`", "(mode 160000)", "symbolic link or a junction", "never overwritten when it exists but cannot be read", "one less reuse", "git-ignored files"]) assert.ok(entry.includes(phrase), phrase);
  assert.ok(!entry.includes("existing plans behave as before"), "the old claim is gone");
  assert.ok(entry.includes("green fast compare on such a plan counts as a full verify"));
  const readme = text("README.md");
  const speed = readme.slice(readme.indexOf("## Speed"), readme.indexOf("## Requirements"));
  for (const phrase of ["ship step", "green fast compare on such a plan counts as a full verify", "git-ignored file", "`core.autocrlf`", "a filter driver set in the repository's own configuration still runs", "nothing is cached", "except when the process is killed", "one less reuse", "never skips the final Full verify"]) assert.ok(speed.includes(phrase), phrase);
  assert.ok(!speed.includes("so it behaves as before"));
  const page = repoText("docs", "wiki", "Speed.md");
  for (const phrase of ["filter driver", "nothing is cached", "git-ignored file", "never skipped", "one less reuse", "tree-state-process.test.mjs", "green fast compare on such a plan counts as a full verify"]) assert.ok(page.includes(phrase), phrase);
  assert.ok(repoText("docs", "wiki", "Phase-history-and-estimates.md").includes("the ship step"));
  const hist = readFileSync(join(PS, "skills", "plan", "scripts", "history.mjs"), "utf8");
  assert.ok(hist.includes("ship_s") && hist.includes("Number.isSafeInteger"));
});

test("phase 7p fix 1: the plan template and plan skill keep the format unambiguous, and the scripts find themselves through a link", () => {
  const tpl = text("skills", "plan", "references", "templates.md");
  assert.ok(tpl.includes("must cover every Full verify command exactly once, the browser check included"));
  assert.ok(tpl.includes("a second Full verify bullet, a fenced block or a bullet with no command means a baseline cannot be reused"));
  const plan = text("skills", "plan", "SKILL.md");
  assert.ok(plan.includes("write only one Full verify bullet") && plan.includes("(the project's browser check too)"));
  for (const [dir, name] of [["run", "tree-state.mjs"], ["run", "commands-hash.mjs"], ["plan", "history.mjs"]]) {
    const src = text("skills", dir, "scripts", name);
    assert.ok(src.includes("realpathSync") && /realOf\(process\.argv\[1\]\)|realPath\(process\.argv\[1\]\)/.test(src), `${name} resolves links before it compares paths`);
    assert.ok(!/resolve\(process\.argv\[1\]\) === resolve\(fileURLToPath/.test(src), `${name} no longer compares unresolved paths`);
  }
});

// ---------- phase 7p fix round 2 ----------
test("phase 7p fix 2: the final full run is skipped only for a full verify that ran after the last build or fix round", () => {
  const run = text("skills", "run", "SKILL.md");
  const check = run.slice(run.indexOf("## Check"), run.indexOf("## Preview, then stop"));
  assert.ok(check.includes("**The skip is allowed ONLY for a Full verify that ran AFTER the last build or fix round**"));
  assert.ok(check.includes("the baseline's own record never counts for it, because the build can change files the tree id cannot see"));
  assert.ok(check.includes("**Never skip it when the build or a fix round touched anything the tree id cannot see.**"));
});

test("phase 7p fix 4: the script header, the CHANGELOG and the review brief carry the corrections", () => {
  const src = text("skills", "run", "scripts", "tree-state.mjs");
  const header = src.slice(0, src.indexOf("import "));
  assert.ok(!header.includes("The only side\n// effect"), "the header no longer says the only side effect is the object store");
  assert.ok(header.includes("Its side effects are that git writes the blob and tree objects") && header.includes("a filter driver set in the repository's own"));
  const log = text("CHANGELOG.md");
  const entry = log.slice(log.indexOf("## 0.11.0"), log.indexOf("## 0.10.0"));
  assert.ok(entry.includes("deleted in every case except when the process is killed"));
  assert.ok(entry.includes("(no record, tree differs, commands differ, Node differs, too old, recorded before --since)"));
  const brief = text("skills", "run", "references", "review-brief.md");
  const template = brief.slice(brief.indexOf("```text"), brief.indexOf("## Rules for the main session"));
  assert.ok(template.includes("You REVIEW only the files in this list. You may READ any other file for context"), "the brief text itself says it");
});

// ---------- phase 7p fix round 3 ----------
test("phase 7p fix 3: the CHANGELOG says what the approval script's fence change does, and the script header points at fenceStep", () => {
  const log = text("CHANGELOG.md");
  const entry = log.slice(log.indexOf("## 0.11.0"), log.indexOf("## 0.10.0"));
  assert.ok(entry.includes("The approval script (`commands-hash.mjs`) now finds the `## Commands` section with the standard Markdown fence rules (`fenceStep`)"));
  assert.ok(entry.includes("whose fence is left open before `## Commands` now hides that heading and exits 2 (a stop at the preview and at approve)"));
  assert.ok(entry.includes("a fence closed by a longer or a different closer now ends where those rules say"));
  const src = text("skills", "run", "scripts", "commands-hash.mjs");
  assert.ok(src.slice(0, src.indexOf("import ")).includes("see `fenceStep`"));
});

test("phase 7p fix 1: no public file names a text standard, a product or a site for the fence rules", () => {
  const named = new RegExp(["common", "mark"].join(""), "i");
  for (const [dir, name] of [["run", "commands-hash.mjs"], ["run", "tree-state.mjs"]]) {
    assert.doesNotMatch(text("skills", dir, "scripts", name), named, name);
  }
  assert.doesNotMatch(readFileSync(join(HERE, "tree-state.test.mjs"), "utf8"), named);
  for (const f of ["README.md", "CHANGELOG.md"]) assert.doesNotMatch(text(f), named, f);
  for (const f of readdirSync(join(HERE, "..", "docs", "wiki"))) assert.doesNotMatch(repoText("docs", "wiki", f), named, f);
});

test("phase 7p fix 4: the run skill says the build or a fix round in both places", () => {
  const run = text("skills", "run", "SKILL.md");
  assert.ok(run.includes("NEVER skipped when the build or a fix round touched anything outside the tracked, text-visible files"));
  assert.ok(run.includes("A green fast compare after the build or a fix round is then a full verify, so run `record` after it"));
  assert.ok(!run.includes("NEVER skipped when a fix round touched") && !run.includes("A green fast compare after a fix round"));
});

test("phase 7p fix 5: the README and the Speed page name the two limits of the test inventory and the workflow test", () => {
  const readme = repoText("README.md");
  const page = repoText("docs", "wiki", "Speed.md");
  for (const doc of [readme.slice(readme.indexOf("## Develop")), page.slice(page.indexOf("## In this repository"), page.indexOf("## What shipped when"))]) {
    assert.ok(doc.includes("A hand-edited `tests/inventory.txt` that still has valid lines is not caught by `--write`"));
    assert.ok(doc.includes("the git diff is the trace"));
    assert.ok(doc.includes("tripwire, not a proof") && doc.includes("`shell:`, `env:` or trigger filters such as branches or paths"));
  }
});

// ---------- phase 7q: every script command line quotes its paths the same safe way (plugin version 0.11.1) ----------
const UNSAFE_RULE = ["a single quote", "a double quote", "a control or format character", "Unicode categories Cc, Cf, Zl and Zp", "U+2018 to U+201B", "never ends in `" + String.fromCharCode(92) + "` or `/`", "drop a trailing separator", "is a drive or file-system root (`/`, `C:" + String.fromCharCode(92) + "`, `C:/`, `C:` or a `" + String.fromCharCode(92) + String.fromCharCode(92) + "server" + String.fromCharCode(92) + "share` share), is not run; check this on the value as given and again after a trailing separator is dropped", "with the Bash tool when there is one", "PowerShell 5.1"];
const FR = join(HERE, "..", "plugins", "free-resources", "skills", "free-resources", "SKILL.md");

test("phase 7q: each skill with script lines states the same unsafe-path rule, and keeps ${CLAUDE_SKILL_DIR} in double quotes", () => {
  const docs = {
    run: text("skills", "run", "SKILL.md"), plan: text("skills", "plan", "SKILL.md"), roadmap: text("skills", "roadmap", "SKILL.md"),
    onboard: text("skills", "onboard", "SKILL.md"), dashboard: text("skills", "dashboard", "SKILL.md"), "free-resources": readFileSync(FR, "utf8"),
  };
  for (const [name, doc] of Object.entries(docs)) {
    for (const phrase of UNSAFE_RULE) assert.ok(doc.includes(phrase), `${name}: ${phrase}`);
    assert.ok(/single quotes/.test(doc), `${name}: names single quotes`);
    assert.ok(doc.includes("Never put any other text from a file") || doc.includes("Never put a title, a name or any other text from a file"), `${name}: no other file text on a command line`);
    assert.ok(doc.includes('"${CLAUDE_SKILL_DIR}"'), `${name}: the skill variable stays in double quotes`);
  }
  for (const name of ["run", "dashboard"]) assert.ok(docs[name].includes('"${CLAUDE_PLUGIN_DATA}"') && docs[name].includes("Claude Code sets them"), name);
  // the patterns for the bare values
  assert.ok(docs.run.includes("`^[A-Za-z0-9][A-Za-z0-9._-]{0,39}$`") && docs.run.includes("`^[0-9a-f]{7,40}$`") && docs.run.includes("`^\\d{1,3}(\\.\\d{1,2})?$`"));
  assert.ok(docs.onboard.includes("`^[0-9a-f]{12,64}$`"));
  assert.ok(docs.dashboard.includes("`^[0-9a-f]{12}$`"));
});

test("phase 7q: the run skill stops when a commands-hash path is unsafe, skips roadmap set, and picks another temp path for the history file", () => {
  const run = text("skills", "run", "SKILL.md");
  assert.ok(run.includes("the `commands-hash` calls **stop** the phase"));
  const preview = run.slice(run.indexOf("## Preview, then stop"), run.indexOf("## On `approve`"));
  assert.ok(preview.includes("If the plan's path is unsafe by the quoting rule above, stop and say why"));
  assert.ok(preview.includes("don't skip them"));
  const approve = run.slice(run.indexOf("## On `approve`"), run.indexOf("## Close the phase"));
  assert.ok(approve.includes("If its path is unsafe by the quoting rule, stop: the approval can't be bound to the commands the user saw."));
  assert.ok(approve.includes("Run the same `--check previewed` step first, with the same stops"));
  assert.ok(run.includes("skip the call, say so once, and set the row's status to `in progress` with the file-editing tool"));
  const close = run.slice(run.indexOf("## Close the phase"));
  assert.ok(close.includes("do not pass the quoting rule, skip the call, say so once, and update the row with the file-editing tool, as for a legacy roadmap below"));
  assert.ok(close.includes("--from '<temp-file>'") && close.includes("If it is unsafe by the quoting rule, pick another."));
});

test("phase 7q: the plan skill stops at the record step and the roadmap check, and skips the survey, when a path is unsafe", () => {
  const plan = text("skills", "plan", "SKILL.md");
  assert.ok(plan.includes("the survey calls are skipped (and the survey offer with them, saying why), the roadmap check stops (say why), and the commands record stops (the plan can't be bound)"));
  assert.ok(plan.includes("the plan can't be bound, so don't skip this step"));
  assert.ok(plan.includes("(if either path is unsafe by the rule above, stop and say why)"));
  assert.ok(plan.includes("If the folder's path is unsafe by the rule above, skip the survey and the offer, and say why."));
});

test("phase 7q: the roadmap, onboard and free-resources skills stop and say why; format.md names the single-quoted form", () => {
  const roadmap = text("skills", "roadmap", "SKILL.md");
  assert.ok(roadmap.includes("don't run the call: stop and tell the owner which value was refused"));
  assert.ok(roadmap.includes("--set-status '<id>=<status>'") && roadmap.includes("--from '<choice>'") && roadmap.includes("--plans '<folder>'") && roadmap.includes("--into '<roadmap file>'") && roadmap.includes("--project '<label>'"));
  const onboard = text("skills", "onboard", "SKILL.md");
  assert.ok(onboard.includes("don't run the call: stop and tell the owner which path was refused"));
  assert.ok(onboard.includes("--list-digest <list digest> [--exclude '<path>']... --root '<project folder>'"));
  const fr = readFileSync(FR, "utf8");
  assert.ok(fr.includes("don't run the call: stop and tell the user which value was refused"));
  assert.ok(fr.includes("--task '<name>'") && fr.includes("--project '<dir>'"));
  assert.ok(fr.includes("the user's own command, given in this conversation"));
  const format = text("skills", "roadmap", "references", "format.md");
  assert.ok(format.includes("node roadmap.mjs <command> '<file>' ..."));
  const dash = text("skills", "dashboard", "SKILL.md");
  assert.ok(dash.includes("A project id is written bare, without quotes, and only when it matches `^[0-9a-f]{12}$`"));
  assert.ok(dash.includes("`page.mjs --out '<output file>'`"));
});

test("phase 7q: the plugins are at 0.11.1 and 0.1.1, the guard version follows, and the CHANGELOG has 0.11.1 above 0.11.0 with Date, Summary, Changed and Added", () => {
  // the plugin is at 0.11.1 or later (the exact current version is pinned by the newest phase's test), and the guard version follows it
  const version = JSON.parse(text(".claude-plugin", "plugin.json")).version;
  const [major, minor, patch] = version.split(".").map(Number);
  assert.ok(major > 0 || minor > 11 || (minor === 11 && patch >= 1), version);
  // free-resources is at 0.1.1 or later (the exact current version is pinned by tests/free-resources-bin.test.mjs)
  const frVersion = JSON.parse(readFileSync(join(HERE, "..", "plugins", "free-resources", ".claude-plugin", "plugin.json"), "utf8")).version;
  const [frMajor, frMinor, frPatch] = frVersion.split(".").map(Number);
  assert.ok(frMajor > 0 || frMinor > 1 || (frMinor === 1 && frPatch >= 1), frVersion);
  assert.ok(repoText("library.json").includes(`"version": "${version}"`) && repoText("library.json").includes(`"version": "${frVersion}"`), "library.json carries both plugin versions");
  assert.equal(text("hooks", "guard-rules.mjs").split(/\r?\n/)[15], `export const GUARD_VERSION = "${version}";`);
  const log = text("CHANGELOG.md");
  assert.equal(log.split("## 0.11.1").length, 2, "one 0.11.1 block");
  assert.ok(log.indexOf("## 0.11.1") < log.indexOf("## 0.11.0"), "newest first");
  const lines = log.split(/\r?\n/);
  const at = lines.indexOf("## 0.11.1");
  assert.equal(lines[at + 2], "Date: 2026-10-29");
  assert.match(lines[at + 3], /^Summary: [\p{L}\p{Nd} .,;:'"()/+&!?`-]{20,160}$/u);
  const entry = log.slice(log.indexOf("## 0.11.1"), log.indexOf("## 0.11.0"));
  for (const heading of ["### Changed", "### Added"]) assert.ok(entry.includes(heading), heading);
  for (const word of ["single quotes", "U+2018 to U+201B", "commands-hash", "tests/command-lines.test.mjs", "No guard rule changed", "free-resources plugin is at 0.1.1"]) assert.ok(entry.includes(word), word);
  assert.ok(repoText("docs", "wiki", "Free-resources.md").includes("Plugin version 0.1.1") && repoText("docs", "wiki", "Release-1.1.0-Baggao.md").includes("free-resources, plugin version 0.1.1"));
  assert.ok(/^\| 0\.11\.1 \| \[v1\.1\.0\]\(Release-1\.1\.0-Baggao\) \|/m.test(repoText("docs", "wiki", "Phased-shipping.md")), "the version row");
  assert.ok(repoText("docs", "wiki", "Release-1.1.0-Baggao.md").includes("  - 0.11.1: every script command line"));
});

// ---------- phase 7r: one approval ships (plugin version 0.12.0) ----------
test("phase 7r: the plugin is at 0.12.0, the guard version follows, and the CHANGELOG has 0.12.0 above 0.11.1 with Date, Summary, Added and Changed", () => {
  // the plugin is at 0.12.0 or later (the exact current version is pinned by the newest phase's test), and the guard version follows it
  const version = JSON.parse(text(".claude-plugin", "plugin.json")).version;
  const [major, minor] = version.split(".").map(Number);
  assert.ok(major > 0 || minor >= 12, version);
  assert.ok(repoText("library.json").includes(`"version": "${version}"`) && repoText("library.json").includes("plugins/phased-shipping/skills/run/scripts/ship.mjs"));
  assert.equal(text("hooks", "guard-rules.mjs").split(/\r?\n/)[15], `export const GUARD_VERSION = "${version}";`);
  const log = text("CHANGELOG.md");
  assert.equal(log.split("## 0.12.0").length, 2, "one 0.12.0 block");
  assert.ok(log.indexOf("## 0.12.0") < log.indexOf("## 0.11.1"), "newest first");
  const lines = log.split(/\r?\n/);
  const at = lines.indexOf("## 0.12.0");
  assert.equal(lines[at + 2], "Date: 2026-10-30");
  assert.match(lines[at + 3], /^Summary: [\p{L}\p{Nd} .,;:'"()/+&!?`-]{20,160}$/u);
  const entry = log.slice(log.indexOf("## 0.12.0"), log.indexOf("## 0.11.1"));
  for (const heading of ["### Added", "### Changed"]) assert.ok(entry.includes(heading), heading);
  for (const word of ["ship.mjs", "ship-script", "treeId", "--root", "--roadmap", "shipBlock", "secretShapeIn", "taskkill", "never `cmd.exe`", "total seconds N", "tests/ship-process.test.mjs", "never for `git push`", "The plugin adds no allow rule"]) assert.ok(entry.includes(word), word);
  assert.ok(/^\| 0\.12\.0 \| \[v1\.2\.0\]\(Release-1\.2\.0-Buguey\) \|/m.test(repoText("docs", "wiki", "Phased-shipping.md")), "the version row");
  assert.ok(repoText("docs", "wiki", "Release-1.2.0-Buguey.md").includes("one approval ships"));
});

test("phase 7r: the run skill binds the preview to the code, runs ship.mjs on approve with a ship block, says one prompt, and falls back to the shipper", () => {
  const run = text("skills", "run", "SKILL.md");
  const preview = run.slice(run.indexOf("## Preview, then stop"), run.indexOf("## On `approve`"));
  assert.ok(preview.includes("commands-hash.mjs\" '<plan>' --record previewed --data \"${CLAUDE_PLUGIN_DATA}\" --root '<project folder>' --roadmap '<PHASES.md>'"));
  assert.ok(preview.includes("the code is **not bound**") && preview.includes("never `ship.mjs`"));
  const approve = run.slice(run.indexOf("## On `approve`"), run.indexOf("## Close the phase"));
  assert.ok(approve.includes("commands-hash.mjs\" '<plan>' --check previewed --data \"${CLAUDE_PLUGIN_DATA}\" --root '<project folder>' --roadmap '<PHASES.md>'"));
  const shipLine = "node \"${CLAUDE_SKILL_DIR}/scripts/ship.mjs\" run --plan '<plan>' --root '<project folder>' --roadmap '<PHASES.md>' --data \"${CLAUDE_PLUGIN_DATA}\"";
  assert.ok(approve.includes(shipLine), "the ship.mjs command line");
  assert.equal(run.split("scripts/ship.mjs\" run").length, 2, "ship.mjs is run from one place");
  for (const phrase of ["info string `ship`", "the shipper is the fallback", "You get one permission prompt for it; that prompt is the approval gate.", "Never add an allow rule for it yourself", "Run it once, in this session's Bash tool",
    "run it in the background and wait for its completion notice", "**Exit 2, 5 or 6, or exit 1, 3 or 7 whose output says \"nothing ran\" or \"no step ran\": nothing was shipped.**", "**Exit 3 or 7 after a step ran: a failed ship.**", "**Exit 1, 4 or 8: a failed ship.**", "Roll back by hand.", "`ship_s` is the number in its `total seconds N` line.",
    "The code changed after the preview. Run `/phased-shipping:run N` again."]) assert.ok(approve.includes(phrase), phrase);
  assert.ok(approve.indexOf(shipLine) < approve.indexOf("**Brief `phased-shipping:shipper`** (when `ship.mjs` does not run)"), "ship.mjs first, the shipper as the fallback");
  assert.ok(run.slice(run.indexOf("## Close the phase")).includes("or the number in the `total seconds N` line of `ship.mjs`"));
  assert.ok(existsSync(join(PS, "skills", "run", "scripts", "ship.mjs")));
});

test("phase 7r: the plan template's ship block parses, keeps the plan's verify text readable, and the plan skill writes it with commands as checks", async () => {
  const { commandsSection, shipBlock } = await import("../plugins/phased-shipping/skills/run/scripts/commands-hash.mjs");
  const { verifyText } = await import("../plugins/phased-shipping/skills/run/scripts/tree-state.mjs");
  const tpl = text("skills", "plan", "references", "templates.md");
  const plan = tpl.slice(tpl.indexOf("````markdown\n") + "````markdown\n".length, tpl.indexOf("\n````\n", tpl.indexOf("````markdown")));
  assert.ok(plan.startsWith("# Phase N:") && plan.includes("## Risks"), "the four-backtick fence holds the whole plan");
  const section = commandsSection(plan.replace(/<branch>/g, "main"));
  const block = shipBlock(section);
  assert.equal(block.branch, "main");
  assert.ok(block.steps.length >= 3 && block.checks.length >= 1 && block.rollbacks.length === 1 && block.timeout === 900);
  assert.ok(block.checks.includes('test -z "$(git status --short)"'), "an expectation written as a command");
  assert.deepEqual(block.messages, ["<commit message file>"], "the commit message file is named with -F in single quotes");
  assert.notEqual(verifyText(plan), null, "a ship block does not stop a baseline from being reused");
  for (const phrase of ["is refused at approve", "the preview binds that file's SHA-256", "the commands hash binds it", "the shipper, which stays the fallback", "(one permission prompt)"]) assert.ok(tpl.includes(phrase), phrase);
  const skill = text("skills", "plan", "SKILL.md");
  for (const phrase of ["**The ship block.**", "info string `ship`", "a command whose exit code decides", "bound by the commands hash", "one permission prompt", "the shipper, which stays the fallback", "the guard's shipper rules"]) assert.ok(skill.includes(phrase), phrase);
});

test("phase 7r: the README and the wiki document ship.mjs, the one prompt and the allow-rule trade-off (never for git push)", () => {
  const readme = text("README.md");
  assert.match(readme, /^## One-approval ship$/m);
  const section = readme.slice(readme.indexOf("## One-approval ship"), readme.indexOf("## Speed"));
  for (const phrase of ["`skills/run/scripts/ship.mjs`", "**One permission prompt stays, on purpose.**", "the plugin adds no allow rule", "allow `ship.mjs` only, never `git push`", "The guard hook may be inactive on a managed machine",
    "only the preview binding and the code-tree check stand between a previewed phase and a ship", "**The shipper is the fallback.**", "never `cmd.exe`", "`ship-script`"]) assert.ok(section.includes(phrase), phrase);
  const touches = readme.slice(readme.indexOf("## What it touches"), readme.indexOf("## Limits"));
  for (const phrase of ["The ship script (`ship.mjs`)", "The ship logs", "its tree id and the path and SHA-256 of each bound commit message file"]) assert.ok(touches.includes(phrase), phrase);
  assert.ok(readme.includes("`ship.mjs` has limits of its own:"));
  const speed = repoText("docs", "wiki", "Speed.md");
  assert.match(speed, /^## Shipping$/m);
  const shipping = speed.slice(speed.indexOf("## Shipping"), speed.indexOf("## In this repository"));
  for (const phrase of ["ship.mjs", "One permission prompt", "allow `ship.mjs` only, never `git push`", "only the preview binding and the code-tree check then stand between a previewed phase and a ship", "the shipper, which stays the fallback", "`ship_s`", "likely, not proven"]) assert.ok(shipping.includes(phrase), phrase);
  assert.ok(repoText("docs", "wiki", "The-guard.md").includes("Version 0.12.0 added two rules, `ship-script` and `hidden-program`"));
  assert.ok(repoText("docs", "wiki", "Approval-check.md").includes("Version 0.12.0 binds the preview to the code too"));
});

// ---------- phase 7r, fix round 1: the docs follow the fixes ----------
test("fix round 1 (7r), L2, L3, L7, L9: the docs say nothing was shipped only when no step ran, call ship-script best effort, say the binding is against drift, and write a CI watch that needs a run", async () => {
  const { shipBlock, commandsSection } = await import("../plugins/phased-shipping/skills/run/scripts/commands-hash.mjs");
  const { decide } = await import("../plugins/phased-shipping/hooks/guard-rules.mjs");
  const readme = text("README.md");
  const ship = readme.slice(readme.indexOf("## One-approval ship"), readme.indexOf("## Speed"));
  // L2: "nothing was shipped" is tied to no step having run; after a step, 3 and 7 are a failed ship.
  assert.ok(ship.includes("and on 1, 3 and 7 when the output says \"nothing ran\" or \"no step ran\""), "README exit codes");
  assert.ok(ship.includes("After a step ran, every stop is a failed ship"));
  assert.ok(!/Nothing was shipped on 2 \(no valid block\), 3/.test(ship), "the old claim is gone");
  const run = text("skills", "run", "SKILL.md");
  assert.ok(run.includes("**Exit 3 or 7 after a step ran: a failed ship.**") && run.includes("never push it as it is"));
  assert.ok(text("skills", "run", "scripts", "ship.mjs").replace(/\r\n/g, "\n").includes("3 or 7 after a\n// step ran is a failed ship"), "the script header says so too");
  // L3: the ship-script rule is best effort, in the README and on the guard page.
  const limits = readme.slice(readme.indexOf("`ship.mjs` has limits of its own:"));
  assert.ok(limits.includes("**The `ship-script` rule is best effort.**"));
  assert.ok(repoText("docs", "wiki", "The-guard.md").includes("it is best effort, so a package script or a script file the agent writes is not seen"));
  // L7: the binding is against drift; the prompt is the authorization.
  assert.ok(ship.includes("Those protect against drift (an edited plan, changed code, a changed message file), not against a process on your machine that can run the command or rewrite the record itself: the prompt is the authorization"));
  assert.ok(repoText("docs", "wiki", "Speed.md").includes("Those protect against drift, not against a process that can run the command itself: the prompt is the authorization."));
  // L9: every CI watch example needs a non-empty run list, with a bounded retry; it is a valid check the shipper's rules allow.
  const tpl = text("skills", "plan", "references", "templates.md");
  const examples = [...tpl.matchAll(/^check: (for i in .+)$/gm), ...ship.matchAll(/check line: `(for i in [^`]+)`/g)].map((m) => m[1]);
  assert.equal(examples.length, 2, "the template and the README each show one");
  for (const line of examples) {
    assert.match(line, /test -n "\$ids" && break; sleep \d+; done; test -n "\$ids" && for id in \$ids; do gh run watch "\$id" --exit-status \|\| exit 1; done$/);
    assert.match(line, /^for i in( \d)+; do /, "a bounded retry");
    const block = shipBlock(commandsSection(`# x\n\n## Commands\n\n\`\`\`ship\nbranch: main\nstep: git push origin main\ncheck: ${line}\nrollback: git revert --no-edit HEAD\n\`\`\`\n`));
    assert.equal(block.checks[0], line);
    assert.equal(decide("shipper", "Bash", { command: line }, "."), null, "the shipper's rules allow it");
  }
  // No other watch loop in the docs: every gh run watch is inside one of those examples.
  for (const [file, body] of [["README.md", readme], ["templates.md", tpl], ["Speed.md", repoText("docs", "wiki", "Speed.md")], ["run SKILL.md", run], ["plan SKILL.md", text("skills", "plan", "SKILL.md")]]) {
    assert.doesNotMatch(examples.reduce((s, e) => s.split(e).join(""), body), /gh run watch/, file);
  }
});

test("fix round 2 (7r), N2, N6, N7: the docs bind the push, say git's hooks and config run inside it, name the lockfile false stop, and no longer overstate what a hook can add", async () => {
  const { shipBlock, commandsSection } = await import("../plugins/phased-shipping/skills/run/scripts/commands-hash.mjs");
  const readme = text("README.md");
  const ship = readme.slice(readme.indexOf("## One-approval ship"), readme.indexOf("## Speed"));
  for (const phrase of ["**A push is checked twice.**", "stops (exit 3) when a ref changed that no strict push explains", "`git revert --no-edit HEAD && git push origin main` stays a valid rollback", "`git ls-remote origin refs/heads/<branch>` must be HEAD", "`shipped <commit>` only when origin's branch is that commit",
    "HEAD: it must be the commit the preview was made on", "Git itself is also outside the binding"]) assert.ok(ship.includes(phrase), phrase);
  assert.ok(!readme.includes("what a hook added is caught before a later step pushes it"), "the overstated sentence is gone");
  const limits = readme.slice(readme.indexOf("`ship.mjs` has limits of its own:"));
  for (const phrase of ["lockfiles and checksum lists", "**A ref someone else changes stops the run.**", "**A background job on Windows.**", "**Git's own hooks and config run.**", "`GH_REPO` and `GH_HOST` stay"]) assert.ok(limits.includes(phrase), phrase);
  assert.ok(repoText("docs", "wiki", "Speed.md").includes("Git's own hooks and `.git/config` settings"));
  assert.ok(repoText("docs", "wiki", "Approval-check.md").includes("not against git's own hooks and `.git/config` settings"));
  // The plan template's ship block pushes with the strict form, and the run skill reads both stop words.
  const tpl = text("skills", "plan", "references", "templates.md");
  const plan = tpl.slice(tpl.indexOf("````markdown\n") + "````markdown\n".length, tpl.indexOf("\n````\n", tpl.indexOf("````markdown")));
  assert.ok(shipBlock(commandsSection(plan.replace(/<branch>/g, "main"))).pushes.includes(true), "the template's push step is strict");
  assert.ok(text("skills", "plan", "SKILL.md").includes("A push is its own step too"));
  assert.ok(text("skills", "run", "SKILL.md").includes("whose output says \"nothing ran\" or \"no step ran\": nothing was shipped."));
});

test("fix round 3 (7r), M3: every ship block and ship line in the README, the run and plan skills, the templates and the wiki parses and passes the shipper's rules", async () => {
  const { shipBlock, commandsSection } = await import("../plugins/phased-shipping/skills/run/scripts/commands-hash.mjs");
  const { decide } = await import("../plugins/phased-shipping/hooks/guard-rules.mjs");
  const fill = (l) => l.replace(/<branch>/g, "main").replace(/<commit message file>/g, ".plans/commits/zork-commit.txt").replace(/<paths>/g, "zork.txt").replace(/<[a-z][a-z ,]*>/g, "true");
  const files = [["README.md", text("README.md")], ["run SKILL.md", text("skills", "run", "SKILL.md")], ["plan SKILL.md", text("skills", "plan", "SKILL.md")], ["templates.md", text("skills", "plan", "references", "templates.md")],
    ...readdirSync(join(REPO, "docs", "wiki")).filter((f) => f.endsWith(".md")).map((f) => [`wiki ${f}`, repoText("docs", "wiki", f)])];
  let blocks = 0;
  let lines = 0;
  for (const [name, body] of files) {
    const t = body.replace(/\r\n/g, "\n");
    for (let at = t.indexOf("```ship\n"); at >= 0; at = t.indexOf("```ship\n", at + 1)) {
      const start = at + "```ship\n".length;
      const blockLines = t.slice(start, t.indexOf("\n```", start)).split("\n").map(fill);
      const block = shipBlock(commandsSection(`# x\n\n## Commands\n\n\`\`\`ship\n${blockLines.join("\n")}\n\`\`\`\n`));
      for (const c of [...block.steps, ...block.checks, ...block.rollbacks]) assert.equal(decide("shipper", "Bash", { command: c }, "."), null, `${name}: ${c}`);
      blocks++;
    }
    for (const m of t.matchAll(/`(step|check|rollback): ([^`]+)`|check line: `([^`]+)`/g)) {
      const [key, value] = m[3] ? ["check", m[3]] : [m[1], fill(m[2])];
      if (/^<[^>]+>$/.test(m[2] ?? "")) continue; // a bare placeholder in the prose
      const block = shipBlock(commandsSection(`# x\n\n## Commands\n\n\`\`\`ship\nbranch: main\nstep: true\ncheck: true\nrollback: true\n${key}: ${value}\n\`\`\`\n`));
      assert.ok(block, `${name}: ${value}`);
      assert.equal(decide("shipper", "Bash", { command: value }, "."), null, `${name}: ${value}`);
      lines++;
    }
  }
  assert.ok(blocks >= 1 && lines >= 1, `${blocks} blocks, ${lines} lines`);
  // M1: the run skill never says nothing was put on origin; it says origin's refs are as they were.
  const run = text("skills", "run", "SKILL.md");
  assert.ok(!run.includes("nothing was put on origin"));
  assert.ok(run.includes("HEAD is not on origin, and origin's branches and tags were as before at each of its ref checks (it can't see a push that left no ref changed at those moments, which can still have started CI)"));
});

test("fix round 5 (7r): the docs say a passing check is never rolled back, that a program which detaches itself can push after the last ref check, what the lockfile exemption skips, and that the v1.2.0 page says it shipped", () => {
  const readme = text("README.md");
  const ship = readme.slice(readme.indexOf("## One-approval ship"), readme.indexOf("## Speed"));
  assert.ok(ship.includes("**Only a failing check rolls back.**"));
  assert.ok(!ship.includes("**A failing check, or one whose ref check trips, rolls back.**"), "the old rule is gone");
  const limits = readme.slice(readme.indexOf("`ship.mjs` has limits of its own:"));
  for (const phrase of ["**A program that detaches itself can push later.**", "`tmux`", "`pm2`", "`systemd-run`", "started its own session", "The diff scan applies the token shapes only"]) assert.ok(limits.includes(phrase), phrase);
  assert.ok(!readme.includes("on POSIX each command's process group is ended when the command exits."), "the claim is narrowed to what the kill reaches");
  const run = text("skills", "run", "SKILL.md");
  assert.ok(run.includes("a check that passed is never rolled back"));
  assert.ok(!run.includes("when that happens after a check, it runs the rollback lines first"));
  const speed = repoText("docs", "wiki", "Speed.md");
  assert.ok(speed.includes("a program that detaches itself") && !speed.includes("after a check the rollback lines run first"));
  const release = repoText("docs", "wiki", "Release-1.2.0-Buguey.md");
  assert.ok(release.includes("Shipped on 2026-12-11") && release.includes("## What shipped\n\n- **Ten stack skills**"), "the page says it shipped, and the heading stays");
});

test("fix round 6 (7r): the docs say exactly which exits report the steps and HEAD, how a shell's -c is read, and the run skill relays a ref change reported with exit 4", () => {
  const readme = text("README.md");
  const ship = readme.slice(readme.indexOf("## One-approval ship"), readme.indexOf("## Speed"));
  assert.ok(!ship.includes("After a step ran, every stop is a failed ship, and the output says how many steps ran (what they did stays done) and whether HEAD moved:"), "exits 4 and 8 don't print that");
  assert.ok(ship.includes("A stop with 1, 3 or 7 after a step ran says how many steps ran (what they did stays done) and whether HEAD moved"));
  assert.ok(ship.includes("a quote or a backslash in a shell's options, or a backslash-escaped character in its command text, makes the block invalid"));
  assert.ok(!/in the text a shell runs after any of its options/.test(ship), "the old claim is gone");
  const log = text("CHANGELOG.md");
  assert.ok(!log.includes("or a shell's options before `-c`)") && log.includes("a quote or a backslash in a shell's options"));
  const run = text("skills", "run", "SKILL.md");
  assert.ok(!run.includes("; A check that passed is never rolled back"), "no stray capital after a semicolon");
  assert.ok(run.includes("When exit 4 comes with a ref change of origin reported, relay the refs it names"));
});

// ---------- phase 7q2: the empty and root rule is complete in every copy, and the docs checker is stricter (plugin version 0.12.1) ----------
test("phase 7q2: the plugin is at 0.12.1, the guard version follows, and the CHANGELOG has 0.12.1 above 0.12.0 with Date, Summary, Changed and Added", () => {
  const BS = String.fromCharCode(92);
  assert.equal(JSON.parse(text(".claude-plugin", "plugin.json")).version, "0.12.1");
  assert.equal(JSON.parse(readFileSync(join(HERE, "..", "plugins", "free-resources", ".claude-plugin", "plugin.json"), "utf8")).version, "0.3.1");
  const items = JSON.parse(repoText("library.json")).items;
  assert.equal(items.find((i) => i.path === "plugins/phased-shipping")?.version, "0.12.1", "library.json: phased-shipping");
  assert.equal(items.find((i) => i.path === "plugins/free-resources")?.version, "0.3.1", "library.json: free-resources");
  assert.equal(text("hooks", "guard-rules.mjs").split(/\r?\n/)[15], 'export const GUARD_VERSION = "0.12.1";');
  const log = text("CHANGELOG.md");
  assert.equal(log.split("## 0.12.1").length, 2, "one 0.12.1 block");
  assert.ok(log.indexOf("## 0.12.1") < log.indexOf("## 0.12.0"), "newest first");
  const lines = log.split(/\r?\n/);
  const at = lines.indexOf("## 0.12.1");
  assert.equal(lines[at + 2], "Date: 2026-11-07");
  assert.match(lines[at + 3], /^Summary: [\p{L}\p{Nd} .,;:'"()/+&!?`-]{20,160}$/u);
  const entry = log.slice(log.indexOf("## 0.12.1"), log.indexOf("## 0.12.0"));
  for (const heading of ["### Changed", "### Added"]) assert.ok(entry.includes(heading), heading);
  assert.ok(entry.indexOf("### Changed") < entry.indexOf("### Added"), "Changed first, as in 0.11.1");
  for (const word of ["`C:/`", "`C:`", "`" + BS + BS + "server" + BS + "share` share", "checked on the value as given and again after a trailing separator is dropped", "tests/helpers/command-lines.mjs", "tests/command-lines.test.mjs", "No guard rule changed", "The guard version is 0.12.1", "free-resources plugin is at 0.3.1", "use-case-discovery skill is at 1.0.1",
    "refuses an empty `--project`, but no script checks a value for a drive or file-system root", "which ends where the quote ends", "in capitals", "fails like a bare placeholder"]) assert.ok(entry.includes(word), word);
  for (const stale of ["No script enforces", "the way Markdown does", "that is not at the start of a row"]) assert.ok(!entry.includes(stale), `the entry no longer says: ${stale}`);
  // the README's What's new, the wiki pages and the release page
  const block = repoText("README.md").slice(repoText("README.md").indexOf("<!-- whats-new:start -->"), repoText("README.md").indexOf("<!-- whats-new:end -->"));
  assert.ok(block.indexOf("**phased-shipping 0.12.1**") >= 0 && block.indexOf("**phased-shipping 0.12.1**") < block.indexOf("**phased-shipping 0.12.0**"), "What's new lists 0.12.1 first");
  const wiki = repoText("docs", "wiki", "Phased-shipping.md");
  assert.ok(/^\| 0\.12\.1 \| \[v1\.2\.0\]\(Release-1\.2\.0-Buguey\) \|/m.test(wiki), "the version row");
  assert.ok(wiki.indexOf("| 0.12.0 |") < wiki.indexOf("| 0.12.1 |"), "the 0.12.1 row follows the 0.12.0 row");
  assert.ok(repoText("docs", "wiki", "The-guard.md").includes("Version 0.12.1 changed no guard rule. The guard version is 0.12.1."));
  assert.ok(repoText("docs", "wiki", "Roadmap-standard.md").includes("Plugin version 0.12.1 changed nothing in the roadmap format"));
  const release = repoText("docs", "wiki", "Release-1.2.0-Buguey.md");
  assert.ok(release.includes("plugin version 0.12.1") && release.includes("free-resources, plugin version 0.3.1"));
  const fr = repoText("docs", "wiki", "Free-resources.md");
  assert.ok(fr.includes("The current plugin version is 0.3.1") && fr.includes("Plugin version 0.3.1 is part of [v1.2.0](Release-1.2.0-Buguey)"));
  assert.ok(fr.includes("Plugin version 0.3.0 is part of [v1.1.2](Release-1.1.2-Calayan)"), "0.3.0 stays as history");
  assert.ok(repoText("docs", "wiki", "Release-1.1.2-Calayan.md").includes("free-resources 0.3.0"), "the v1.1.2 page keeps 0.3.0");
});

test("phase 7q2: the empty and root rule says the same in every copy (the six skills, the use-case-discovery skill) and in the short form", () => {
  const BS = String.fromCharCode(92);
  const OLD = "is a drive or file-system root (`C:" + BS + "` or `/`), is not run";
  const NEW = "A value that is empty, or is a drive or file-system root (`/`, `C:" + BS + "`, `C:/`, `C:` or a `" + BS + BS + "server" + BS + "share` share), is not run; check this on the value as given and again after a trailing separator is dropped.";
  const flat = (s) => s.replace(/\s+/g, " ");
  const copies = {
    run: text("skills", "run", "SKILL.md"), plan: text("skills", "plan", "SKILL.md"), roadmap: text("skills", "roadmap", "SKILL.md"),
    onboard: text("skills", "onboard", "SKILL.md"), dashboard: text("skills", "dashboard", "SKILL.md"),
    "free-resources": readFileSync(FR, "utf8"), "use-case-discovery": repoText("skills", "use-case-discovery", "SKILL.md"),
  };
  for (const [name, doc] of Object.entries(copies)) {
    assert.equal(flat(doc).split(NEW).length, 2, `${name}: the sentence is there once, word for word`);
    assert.ok(!doc.includes(OLD), `${name}: the old sentence is gone`);
    assert.equal(flat(doc).split("A value that is empty").length, 2, `${name}: the sentence is not repeated`);
    assert.ok(!flat(doc).includes("before a trailing separator is dropped"), `${name}: the first order of checks is gone`);
  }
  // the use-case-discovery skill's text changed, so its version moved (library.json is written from the file)
  assert.match(copies["use-case-discovery"], /^  version: "1\.0\.1"$/m);
  assert.equal(JSON.parse(repoText("library.json")).items.find((i) => i.slug === "use-case-discovery")?.version, "1.0.1");
  // the short form on the roadmap format page names C: and a share, and the order of the checks
  const format = flat(text("skills", "roadmap", "references", "format.md"));
  for (const phrase of ["a value that is empty or a drive or file-system root", "`C:`", "`" + BS + BS + "server" + BS + "share` share", "checked on the value as given and again after a trailing separator is dropped", "the roadmap skill has the full rule"]) assert.ok(format.includes(phrase), phrase);
  // history: the 0.11.1 entry keeps the sentence it shipped with, and the dashboard's own `.` stays allowed
  assert.ok(text("CHANGELOG.md").includes("A value that is empty, or is a drive or file-system root, is not run either."), "the 0.11.1 entry is unchanged");
  assert.ok(copies.dashboard.includes("A project folder is written `.` when it is the working directory"));
  assert.ok(copies.dashboard.includes("A `.` counts as the root it stands for: if the working directory is a drive or file-system root, the value is not run."));
});
