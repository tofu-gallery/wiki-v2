const crypto = require('crypto')
const path = require('path')

const ignoredCharsRegex = /[\u200c-\u200f\u202a-\u202e\u206a-\u206f\ufeff]/g

module.exports = {
  /**
   * Generate unique hash from page
   */
  generateHash(assetPath) {
    return crypto.createHash('sha1').update(assetPath).digest('hex')
  },

  getPathInfo(assetPath) {
    return path.parse(assetPath.toLowerCase())
  },

  /**
   * Check if any segment of a path refers to a .git entry, including the
   * alternate spellings that Windows (git~1, .git., .git::$DATA) and
   * macOS (ignored unicode characters) resolve to .git
   */
  hasGitSegment(rawPath) {
    return rawPath.split(/[\\/]/).some(segment => {
      const name = segment.replace(ignoredCharsRegex, '').replace(/:.*$/, '').replace(/[. ]+$/, '').toLowerCase()
      return name === '.git' || name === 'git~1'
    })
  }
}
