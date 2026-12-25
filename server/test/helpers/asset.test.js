const { hasGitSegment } = require('../../helpers/asset')

describe('helpers/asset/hasGitSegment', () => {
  test.each([
    '.git', '.GIT', '.git/config', 'uploads/.git/config', 'uploads\\.git\\config',
    '.git.', '.git ', 'git~1', 'GIT~1/config', '.git::$INDEX_ALLOCATION/config', '.g\u200cit/config'
  ])('rejects %j', p => {
    expect(hasGitSegment(p)).toBe(true)
  })

  test.each([
    'config', 'git/config', '.github/logo.png', '.gitignore', '.gitattributes', 'project.git', 'git~10', 'uploads/my.git.png'
  ])('allows %j', p => {
    expect(hasGitSegment(p)).toBe(false)
  })
})
