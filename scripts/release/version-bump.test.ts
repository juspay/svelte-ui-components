import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import {
  bumpForCommit,
  bumpForRange,
  incrementVersion,
  latestReleaseTag,
  MCP_PATHS,
  planRelease,
  versionOfTag
} from './version-bump.js';

const commit = (subject: string, body = '') => ({ subject, body });

describe('a single commit', () => {
  it('reads feat as minor and fix as patch', () => {
    expect(bumpForCommit(commit('feat(chat): add a marker'))).toBe('minor');
    expect(bumpForCommit(commit('fix(chat): stop the flicker'))).toBe('patch');
  });

  it('reads an exclamation mark as breaking, on any type', () => {
    expect(bumpForCommit(commit('feat(events)!: remove the legacy spellings'))).toBe('major');
    expect(bumpForCommit(commit('fix(wc)!: drop the alias'))).toBe('major');
    expect(bumpForCommit(commit('docs(release)!: cut it as 4.0.0'))).toBe('major');
  });

  it('reads a BREAKING CHANGE footer as breaking, whatever the subject', () => {
    expect(
      bumpForCommit(commit('fix(wc): restore the type coverage', 'BREAKING CHANGE: gone.'))
    ).toBe('major');
    expect(bumpForCommit(commit('chore(deps): bump', 'BREAKING CHANGE: gone.'))).toBe('major');
  });

  it('only honours a BREAKING CHANGE footer at the start of a line', () => {
    // Prose mentioning the words mid-sentence is not a footer, and must not
    // silently turn a patch into a major.
    expect(
      bumpForCommit(commit('fix(docs): explain', 'This is not a BREAKING CHANGE: it is prose.'))
    ).toBe('patch');
  });

  it('treats maintenance types as patch, and anything unrecognised as patch', () => {
    expect(bumpForCommit(commit('chore(release): 4.0.0'))).toBe('patch');
    expect(bumpForCommit(commit('docs(readme): fix a typo'))).toBe('patch');
    expect(bumpForCommit(commit('nonsense subject with no type'))).toBe('patch');
  });

  it('tolerates a Jira prefix, which the workflow has always allowed', () => {
    expect(bumpForCommit(commit('BZ-1234: feat(chat): add a marker'))).toBe('minor');
    expect(bumpForCommit(commit('BZ-1234: feat(events)!: remove them'))).toBe('major');
  });
});

describe('a range of commits', () => {
  it('takes the strongest bump in the range, not the newest commit', () => {
    // This is the whole point. 3.5.1 shipped a breaking removal as a patch
    // because the workflow read only `git log -1` -- a `fix:` sitting on top
    // of an unreleased `feat!:` four commits down.
    const range = [
      commit('fix(wc): restore the type coverage the host-reserved rename removed, and gate it'),
      commit('feat(ChatMessage): mark a turn with a leading accent bar via `marker`'),
      commit('feat(ChatMessage): reveal a streamed message progressively via TypewriterText'),
      commit('feat(events)!: remove the 3.x legacy spellings and host-reserved element props'),
      commit('feat(events): make every event prop lowercase, keeping the old spellings as aliases')
    ];
    expect(bumpForRange(range)).toBe('major');
  });

  it('promotes to minor when the range holds a feat under a fix', () => {
    expect(bumpForRange([commit('fix(a): b'), commit('feat(c): d')])).toBe('minor');
  });

  it('stays patch when the range is only fixes and chores', () => {
    expect(bumpForRange([commit('fix(a): b'), commit('chore(c): d')])).toBe('patch');
  });

  it('is patch for an empty range rather than throwing', () => {
    expect(bumpForRange([])).toBe('patch');
  });

  it('ignores the old release commits still in the history', () => {
    // Releases used to commit `chore(release): X` back to the branch. They are
    // still in the log and must never drive a bump.
    expect(bumpForRange([commit('chore(release): 4.0.0'), commit('feat(a): b')])).toBe('minor');
  });
});

describe('release tags', () => {
  it('reads each package’s own tags and ignores the other’s', () => {
    expect(versionOfTag('4.62.2', 'root')).toBe('4.62.2');
    expect(versionOfTag('mcp-4.0.8', 'root')).toBeNull();
    expect(versionOfTag('mcp-4.0.8', 'mcp')).toBe('4.0.8');
    expect(versionOfTag('4.62.2', 'mcp')).toBeNull();
    expect(versionOfTag('v1.34.1', 'root')).toBeNull();
    expect(versionOfTag('4.62.2-rc.1', 'root')).toBeNull();
  });

  it('increments each kind of bump and resets what is below it', () => {
    expect(incrementVersion('4.62.2', 'patch')).toBe('4.62.3');
    expect(incrementVersion('4.62.2', 'minor')).toBe('4.63.0');
    expect(incrementVersion('4.62.2', 'major')).toBe('5.0.0');
  });
});

describe('planning a release from the git history', { timeout: 30_000 }, () => {
  const dirs: string[] = [];
  afterEach(() => {
    for (const dir of dirs.splice(0)) {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  function repo() {
    const dir = mkdtempSync(join(tmpdir(), 'version-bump-'));
    dirs.push(dir);
    const git = (...args: string[]) =>
      execFileSync('git', args, {
        cwd: dir,
        encoding: 'utf8',
        env: {
          ...process.env,
          GIT_AUTHOR_NAME: 't',
          GIT_AUTHOR_EMAIL: 't@example.com',
          GIT_COMMITTER_NAME: 't',
          GIT_COMMITTER_EMAIL: 't@example.com'
        }
      });
    git('init', '-q', '-b', 'release');
    git('config', 'commit.gpgsign', 'false');
    git('config', 'tag.gpgsign', 'false');
    git('config', 'core.hooksPath', '/dev/null');
    let n = 0;
    const commit = (subject: string, file = 'root.txt') => {
      mkdirSync(join(dir, file, '..'), { recursive: true });
      writeFileSync(join(dir, file), String(n++));
      git('add', '-A');
      git('commit', '-q', '-m', subject);
    };
    return { dir, git, commit };
  }

  it('starts from the latest tag and counts only what came after it', () => {
    const { dir, git, commit } = repo();
    commit('feat(old)!: already released, must not count');
    git('tag', '-a', '4.0.0', '-m', 'r');
    commit('feat(a): new');
    commit('fix(b): newer');
    const plan = planRelease('root', { cwd: dir });
    expect(plan.tag).toBe('4.0.0');
    expect(plan.commits.map((entry) => entry.subject)).toEqual(['fix(b): newer', 'feat(a): new']);
    expect(plan.bump).toBe('minor');
    expect(plan.newVersion).toBe('4.1.0');
  });

  it('picks the highest version, not the most recently created tag', () => {
    const { dir, git, commit } = repo();
    commit('fix(a): x');
    git('tag', '-a', '4.10.0', '-m', 'r');
    git('tag', '-a', '4.9.0', '-m', 'r');
    expect(latestReleaseTag('root', { cwd: dir })?.version).toBe('4.10.0');
  });

  it('does not let an MCP tag end the root range, or the reverse', () => {
    const { dir, git, commit } = repo();
    commit('fix(a): root work');
    git('tag', '-a', '4.0.0', '-m', 'r');
    commit('feat(events)!: a breaking change the root package has not released');
    commit('fix(mcp): mcp work', 'mcp/a.txt');
    git('tag', '-a', 'mcp-4.0.2', '-m', 'r');
    expect(planRelease('root', { cwd: dir }).bump).toBe('major');
    expect(planRelease('root', { cwd: dir }).newVersion).toBe('5.0.0');
    const mcp = planRelease('mcp', { cwd: dir });
    expect(mcp.tag).toBe('mcp-4.0.2');
    expect(mcp.commits).toEqual([]);
    expect(mcp.newVersion).toBe('4.0.3');
  });

  it('counts a docs-only commit for the MCP package, which ships docs/', () => {
    const { dir, git, commit } = repo();
    commit('fix(mcp): first', 'mcp/a.txt');
    git('tag', '-a', 'mcp-4.0.0', '-m', 'r');
    commit('feat(skeleton): document it', 'docs/Skeleton.md');
    const plan = planRelease('mcp', { cwd: dir });
    expect(plan.commits.map((entry) => entry.subject)).toEqual(['feat(skeleton): document it']);
    expect(plan.newVersion).toBe('4.1.0');
  });

  it('gates the MCP publish job on the same folders it versions from', () => {
    const workflow = readFileSync(join(process.cwd(), '.github/workflows/release.yml'), 'utf8');
    const gate = /MCP_CHANGES=.*grep -E "\^\(([a-z|]+)\)\/"/.exec(workflow);
    expect(gate?.[1].split('|').sort()).toEqual([...MCP_PATHS].sort());
  });

  it('does not count a src-only commit for the MCP package', () => {
    const { dir, git, commit } = repo();
    commit('fix(mcp): first', 'mcp/a.txt');
    git('tag', '-a', 'mcp-4.0.0', '-m', 'r');
    commit('feat(root): library only', 'src/a.txt');
    const plan = planRelease('mcp', { cwd: dir });
    expect(plan.commits).toEqual([]);
    expect(plan.newVersion).toBe('4.0.1');
  });

  it('counts only commits that touched what the MCP package ships', () => {
    const { dir, git, commit } = repo();
    commit('fix(mcp): first', 'mcp/a.txt');
    git('tag', '-a', 'mcp-4.0.0', '-m', 'r');
    commit('feat(root): not an mcp change');
    commit('fix(mcp): second', 'mcp/a.txt');
    const plan = planRelease('mcp', { cwd: dir });
    expect(plan.commits.map((entry) => entry.subject)).toEqual(['fix(mcp): second']);
    expect(plan.newVersion).toBe('4.0.1');
  });

  it('plans a first release when nothing has been tagged', () => {
    const { dir, commit } = repo();
    commit('feat(a): b');
    expect(planRelease('root', { cwd: dir }).newVersion).toBe('0.1.0');
  });
});
