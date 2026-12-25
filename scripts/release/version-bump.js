#!/usr/bin/env node
// Chooses the next version for a release from EVERY commit since the last
// release, not just the newest one, and prints it.
//
// The newest-commit-only rule shipped a breaking change as a patch. 3.5.1
// carried `feat(events)!: remove the 3.x legacy spellings` four commits down,
// but the workflow read `git log -1`, saw `fix(wc): ...` on top, and computed
// `patch`. Consumers on `^3.5.0` were moved onto it by a routine install, and
// because Svelte drops an unknown prop without erroring, their handlers simply
// stopped running.
//
// The boundary is the most recent release TAG reachable from HEAD, and the
// base version is that tag's version. Releases no longer commit anything back
// to the branch: the org's required-workflow ruleset blocks direct pushes to
// `release`, and a `chore(release):` landmark needed one. A tag needs no branch
// write, and it names the exact commit that was built, so the "commits landed
// while this run was building" race the old landmark had cannot happen.
// `package.json` on the branch is therefore NOT the source of truth for the
// version; the workflow stamps the computed version in at build time.

import { execFileSync } from 'node:child_process';
import { appendFileSync, realpathSync } from 'node:fs';

// These mirror the shell the workflow used, deliberately, so a single commit
// classifies exactly as it always did and only the range is new. Note the
// asymmetry carried over with them: the type is matched case-insensitively but
// the `!` is not, so `FEAT!:` is a feature rather than a breaking one. That is
// preserved rather than fixed here -- widening what counts as breaking is a
// separate change, and this one is about not missing the breaking commits the
// rule already recognises.
const BREAKING_FOOTER = /^BREAKING CHANGE:/im;
const MAINTENANCE = 'build|chore|ci|docs|style|refactor|perf|test';
const FEAT = /(^|: )feat(\(.+\))?!?:/i;
const FEAT_BREAKING = /feat(\(.+\))?!:/;
const FIX = /(^|: )fix(\(.+\))?!?:/i;
const FIX_BREAKING = /fix(\(.+\))?!:/;
const OTHER = new RegExp(`(^|: )(${MAINTENANCE})(\\(.+\\))?!?:`, 'i');
const OTHER_BREAKING = new RegExp(`(${MAINTENANCE})(\\(.+\\))?!:`);

// Two packages release from this branch and each has its own tags: the root
// package `4.0.0`, the MCP package `mcp-4.0.2`. They have to be told apart,
// because either one's tag ending the other's range would hide unreleased
// commits -- the same failure as reading only the newest commit, one level up.
const ROOT_TAG = /^(\d+)\.(\d+)\.(\d+)$/;
const MCP_TAG = /^mcp-(\d+)\.(\d+)\.(\d+)$/;
// Everything the MCP tarball is built from: its build copies `docs/` in, so a
// docs change is a change to what it serves. The `publish-mcp` gate in
// .github/workflows/release.yml matches the same folders.
export const MCP_PATHS = ['mcp', 'docs'];
// Release commits from before the move to tags are still in the history, and
// must never drive a bump.
const ANY_RELEASE = /^chore\(release\):/;
const RANK = { patch: 0, minor: 1, major: 2 };

/**
 * @typedef {{ subject: string, body: string }} Commit
 * @typedef {'major' | 'minor' | 'patch'} Bump
 * @typedef {'root' | 'mcp'} Target
 */

/**
 * @param {Commit} commit
 * @returns {Bump}
 */
export function bumpForCommit({ subject, body }) {
  const breaking = BREAKING_FOOTER.test(body ?? '');
  if (FEAT.test(subject)) {
    return FEAT_BREAKING.test(subject) || breaking ? 'major' : 'minor';
  }
  if (FIX.test(subject)) {
    return FIX_BREAKING.test(subject) || breaking ? 'major' : 'patch';
  }
  if (OTHER.test(subject)) {
    return OTHER_BREAKING.test(subject) || breaking ? 'major' : 'patch';
  }
  return breaking ? 'major' : 'patch';
}

/**
 * The strongest bump anything in the range asks for.
 *
 * @param {readonly Commit[]} commits
 * @returns {Bump}
 */
export function bumpForRange(commits) {
  return commits
    .filter((commit) => !ANY_RELEASE.test(commit.subject))
    .reduce((strongest, commit) => {
      const next = bumpForCommit(commit);
      return RANK[next] > RANK[strongest] ? next : strongest;
    }, /** @type {Bump} */ ('patch'));
}

/**
 * The version a release tag names, or null when the tag belongs to the other
 * package or is not a release tag at all.
 *
 * @param {string} tag
 * @param {Target} target
 * @returns {string | null}
 */
export function versionOfTag(tag, target = 'root') {
  const match = (target === 'mcp' ? MCP_TAG : ROOT_TAG).exec(tag);
  return match === null ? null : `${match[1]}.${match[2]}.${match[3]}`;
}

/**
 * @param {string} version `X.Y.Z`
 * @param {Bump} bump
 * @returns {string}
 */
export function incrementVersion(version, bump) {
  const [major, minor, patch] = version.split('.').map(Number);
  if (bump === 'major') {
    return `${major + 1}.0.0`;
  }
  if (bump === 'minor') {
    return `${major}.${minor + 1}.0`;
  }
  return `${major}.${minor}.${patch + 1}`;
}

/**
 * @param {string[]} args
 * @param {string | undefined} cwd
 */
function git(args, cwd) {
  return execFileSync('git', args, {
    cwd,
    encoding: 'utf8',
    // A range since the last tag is small, but a first release reads the whole
    // history; the default 1 MB is only ~3x this repository's full log.
    maxBuffer: 256 * 1024 * 1024
  });
}

/**
 * The newest release tag for this package that is reachable from HEAD, or null
 * for a repository that has never released. Ordered by version, not by date: a
 * re-run or a backported patch must not be mistaken for the latest release.
 *
 * @param {Target} target
 * @param {{ cwd?: string }} [options]
 * @returns {{ tag: string, version: string } | null}
 */
export function latestReleaseTag(target = 'root', options = {}) {
  const tags = git(['tag', '--merged', 'HEAD', '--sort=-v:refname'], options.cwd)
    .split('\n')
    .map((tag) => tag.trim())
    .filter((tag) => tag !== '');
  for (const tag of tags) {
    const version = versionOfTag(tag, target);
    if (version !== null) {
      return { tag, version };
    }
  }
  return null;
}

/**
 * Every commit after `since` (or the whole history when null), newest first.
 *
 * @param {{ cwd?: string, paths?: readonly string[], since?: string | null }} [options]
 * @returns {readonly Commit[]}
 */
export function readLog(options = {}) {
  // NUL between subject and body, record separator between commits: a commit
  // body contains newlines and can contain almost anything else.
  const args = ['log', '--pretty=format:%s%x00%b%x1e'];
  if (typeof options.since === 'string') {
    args.push(`${options.since}..HEAD`);
  }
  if (options.paths) {
    args.push('--', ...options.paths);
  }
  return git(args, options.cwd)
    .split('\x1e')
    .map((record) => record.replace(/^\n/, ''))
    .filter((record) => record.trim() !== '')
    .map((record) => {
      const [subject, body = ''] = record.split('\x00');
      return { subject, body };
    });
}

/**
 * @param {Target} target
 * @param {{ cwd?: string }} [options]
 * @returns {{ commits: readonly Commit[], bump: Bump, baseVersion: string | null, newVersion: string, tag: string | null }}
 */
export function planRelease(target = 'root', options = {}) {
  const last = latestReleaseTag(target, options);
  // MCP versions only what happened inside MCP_PATHS. The root package versions
  // the whole tree.
  const commits = readLog({
    cwd: options.cwd,
    since: last?.tag ?? null,
    ...(target === 'mcp' ? { paths: MCP_PATHS } : {})
  });
  const bump = bumpForRange(commits);
  const baseVersion = last?.version ?? null;
  return {
    commits,
    bump,
    baseVersion,
    // No tag at all means a first release; there is nothing to increment.
    newVersion: baseVersion === null ? '0.1.0' : incrementVersion(baseVersion, bump),
    tag: last?.tag ?? null
  };
}

function main() {
  /** @type {Target} */
  const target = process.argv.includes('--mcp') ? 'mcp' : 'root';
  const { commits, bump, baseVersion, newVersion, tag } = planRelease(target);

  const label = target === 'mcp' ? 'MCP' : 'root';
  if (commits.length === 0) {
    console.log(`No ${label} commits since ${tag ?? 'the start'}; defaulting to patch.`);
  } else {
    console.log(`Considering ${commits.length} ${label} commit(s) since ${tag ?? 'the start'}:`);
    for (const commit of commits) {
      console.log(`  ${bumpForCommit(commit).padEnd(5)}  ${commit.subject}`);
    }
  }
  console.log(`Version bump: ${bump.toUpperCase()} (${baseVersion ?? 'none'} -> ${newVersion})`);

  const out = process.env.GITHUB_OUTPUT;
  if (typeof out === 'string' && out !== '') {
    appendFileSync(out, `version_type=${bump}\nnew_version=${newVersion}\n`);
  }
}

// Only run as a CLI, so the test can import the pure parts. Compare resolved
// real paths: `process.argv[1]` is the path as invoked and `import.meta.filename`
// is the resolved module path, so a symlink or a differently-normalised
// invocation would make a plain === silently skip main() and emit no version at
// all.
function invokedDirectly() {
  const invoked = process.argv[1];
  if (typeof invoked !== 'string') {
    return false;
  }
  try {
    return realpathSync(invoked) === realpathSync(import.meta.filename);
  } catch {
    return false;
  }
}

if (invokedDirectly()) {
  main();
}
