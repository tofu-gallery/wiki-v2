const fs = require('fs-extra')
const os = require('os')
const path = require('path')
const { resolveRepoPath } = require('../../../modules/storage/git/paths')

describe('storage/git/resolveRepoPath', () => {
  let tmp, repo

  beforeEach(async () => {
    tmp = await fs.mkdtemp(path.join(os.tmpdir(), 'wiki-git-'))
    repo = path.join(tmp, 'repo')
    await fs.outputFile(path.join(repo, '.git/config'), '')
    await fs.outputFile(path.join(repo, 'docs/page.md'), '')
  })
  afterEach(() => fs.remove(tmp))

  test('allows existing and new files', async () => {
    for (const p of ['docs/page.md', 'new.png', 'a/b/c.png', '.gitignore', '..foo/a.png']) {
      expect(await resolveRepoPath(repo, p)).toBe(path.join(repo, p))
    }
  })

  test('rejects git metadata and paths outside of the repository', async () => {
    for (const p of ['.git/config', '.GIT/config', 'docs/.git/config', '.git', '', '.', '..', '../evil', 'a/../../evil']) {
      await expect(resolveRepoPath(repo, p)).rejects.toThrow('Refusing')
    }
  })

  test('rejects symlinks into .git, out of the repository or to nowhere', async () => {
    await fs.symlink('../.git', path.join(repo, 'docs/link'))
    await fs.symlink('.git/config', path.join(repo, 'page.md'))
    await fs.symlink(tmp, path.join(repo, 'out'))
    await fs.symlink('.git/new', path.join(repo, 'dangling.md'))
    for (const p of ['docs/link/config', 'docs/link/new/file', 'page.md', 'out/evil', 'dangling.md']) {
      await expect(resolveRepoPath(repo, p)).rejects.toThrow('Refusing')
    }
  })

  test('allows a repository that is itself behind a symlink', async () => {
    const link = path.join(tmp, 'repo-link')
    await fs.symlink(repo, link)
    expect(await resolveRepoPath(link, 'docs/new.md')).toBe(path.join(link, 'docs/new.md'))
    await expect(resolveRepoPath(link, '.git/config')).rejects.toThrow('Refusing')
  })
})
