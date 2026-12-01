#!/usr/bin/env node
// One-command release: checks, tests, build, commit, push, GitHub release.
//
//   npm run release -- --dry-run                 checks + tests + build only
//   npm run release -- -m "v1.2.3: summary..."   commits pending changes with that message
//   npm run release                              when everything is already committed
//
// Prints a short summary; full test/build output only when a step fails.
// Refuses to commit .xer files (client schedules) or anything outside the project's
// source, tests, docs and top-level docs.
import { spawnSync } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const args = process.argv.slice(2);
const dryRun = args.includes("--dry-run");
const mIndex = args.indexOf("-m");
const message = mIndex >= 0 ? args[mIndex + 1] : null;
if (mIndex >= 0 && !message) fail("-m needs a commit message.");

/** Paths a release commit may contain. Everything else (e.g. *.xer, dist/) is refused. */
const ALLOWED = [/^src\//, /^tests\/(?!.*\.xer$)/, /^tests\/fixtures\/sample\.xer$/, /^scripts\//, /^docs\//, /^(CHANGELOG|CLAUDE|README)\.md$/, /^package(-lock)?\.json$/, /^index\.html$/, /^\.claude\/launch\.json$/];

function fail(msg) {
  console.error(`release: ${msg}`);
  process.exit(1);
}

/** Runs a command; returns stdout. On failure prints its output and stops. */
function run(cmd, cmdArgs, { quiet = true, allowFail = false, raw = false } = {}) {
  // npm is a .cmd on Windows, so it needs a shell; its arguments here are fixed words.
  const r =
    process.platform === "win32" && cmd === "npm"
      ? spawnSync(`npm ${cmdArgs.join(" ")}`, { encoding: "utf8", shell: true })
      : spawnSync(cmd, cmdArgs, { encoding: "utf8" });
  if (r.status !== 0 && !allowFail) {
    if (quiet) process.stderr.write((r.stdout ?? "") + (r.stderr ?? ""));
    fail(`${cmd} ${cmdArgs.join(" ")} failed.`);
  }
  if (r.status !== 0) return null;
  return raw ? r.stdout ?? "" : (r.stdout ?? "").trim();
}

const version = JSON.parse(readFileSync("package.json", "utf8")).version;
const tag = `v${version}`;
const asset = `dist/xer-viewer-${tag}.html`;

// 1. Version, changelog and tag.
const changelog = readFileSync("CHANGELOG.md", "utf8").replace(/\r/g, "");
const head = /^## (\d+\.\d+\.\d+)(?: \(([^)]*)\))?/m.exec(changelog);
if (!head || head[1] !== version) fail(`CHANGELOG.md's first section is ${head?.[1] ?? "missing"}, package.json says ${version}.`);
if (!/^\d{4}-\d{2}-\d{2}$/.test(head[2] ?? "")) fail(`CHANGELOG.md's ${version} section needs a date: "## ${version} (yyyy-mm-dd)".`);
const notes = changelog.slice(head.index + head[0].length).split(/^## /m)[0].trim();
if (!notes) fail(`CHANGELOG.md's ${version} section is empty.`);
// A dry run reports these and carries on, so it can be tried at any time.
const warnings = [];
const problem = (msg) => (dryRun ? warnings.push(msg) : fail(msg));
run("git", ["fetch", "-q", "--tags"], { allowFail: true }); // tags made by `gh release create` live on GitHub
if (run("git", ["tag", "-l", tag])) problem(`tag ${tag} already exists: bump the version first.`);
if (run("gh", ["release", "view", tag], { allowFail: true }) !== null) problem(`GitHub already has a ${tag} release.`);
if (run("git", ["rev-parse", "--abbrev-ref", "HEAD"]) !== "main") problem("not on main.");

// 2. What would be committed.
const changed = (run("git", ["status", "--porcelain", "-uall"], { raw: true }) ?? "") // lines start with a space: keep it
  .split("\n")
  .filter(Boolean)
  .map((l) => l.slice(3).replace(/^"|"$/g, "").split(" -> ").pop());
const refused = changed.filter((p) => !ALLOWED.some((re) => re.test(p)));
if (refused.length) fail(`refusing to release with these changes (commit or remove them yourself):\n  ${refused.join("\n  ")}`);
if (changed.length && !message && !dryRun) fail(`there are uncommitted changes; pass -m "<commit message>":\n  ${changed.join("\n  ")}`);

// 3. Tests and build.
const tests = run("npm", ["test"]);
const passed = /Tests\s+(\d+) passed/.exec((tests ?? "").replace(/\x1b\[[\d;]*m/g, ""))?.[1] ?? "?";
run("npm", ["run", "build"]);
if (!existsSync(asset)) fail(`build didn't produce ${asset}.`);
const size = Math.round(readFileSync(asset).length / 1024);

if (dryRun) {
  console.log(`release (dry run): ${tag} ok. ${passed} tests passed, ${asset} ${size} KB.`);
  for (const w of warnings) console.log(`Warning: ${w}`);
  console.log(changed.length ? `Would commit:\n  ${changed.join("\n  ")}` : "Nothing to commit.");
  process.exit(0);
}

// 4. Commit and push.
if (changed.length) {
  run("git", ["add", "--", ...changed]);
  run("git", ["commit", "-q", "-m", message]);
}
run("git", ["push", "-q", "origin", "main"]);
const commit = run("git", ["rev-parse", "--short", "HEAD"]);

// 5. GitHub release, notes from the changelog section.
const notesFile = join(mkdtempSync(join(tmpdir(), "xer-release-")), "notes.md");
writeFileSync(notesFile, notes + "\n");
const url = run("gh", ["release", "create", tag, asset, "--target", run("git", ["rev-parse", "HEAD"]), "--title", tag, "--notes-file", notesFile, "--latest"]);
const latest = run("gh", ["api", "repos/{owner}/{repo}/releases/latest", "-q", ".tag_name"]);
if (latest !== tag) fail(`released, but GitHub's latest is ${latest}, not ${tag}.`);

console.log(`release: ${tag} done. Commit ${commit}, ${passed} tests passed, ${asset} ${size} KB.\n${url}`);
