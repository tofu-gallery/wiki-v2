const path = require('path')
const fs = require('fs-extra')

const assetHelper = require('../../../helpers/asset')

/**
 * Get the real path of a file that may not exist yet,
 * by resolving symlinks on the closest existing parent.
 */
async function realPathOf (target) {
  try {
    return await fs.realpath(target)
  } catch (err) {
    if (err.code !== 'ENOENT') {
      throw err
    }
  }
  // A dangling symlink would still be followed on write
  const isDanglingLink = await fs.lstat(target).then(() => true, err => {
    if (err.code !== 'ENOENT') {
      throw err
    }
    return false
  })
  if (isDanglingLink) {
    throw new Error(`Refusing to follow broken symlink ${target}`)
  }
  return path.join(await realPathOf(path.dirname(target)), path.basename(target))
}

module.exports = {
  /**
   * Resolve a path inside the working copy that is safe to write to.
   * Throws if it lands outside of the repository or inside git metadata (.git),
   * where a crafted file (e.g. .git/config) results in command execution.
   *
   * @param {String} repoPath Absolute path of the repository
   * @param {String} relPath Path relative to the repository
   * @returns {Promise<String>} Absolute path
   */
  async resolveRepoPath (repoPath, relPath) {
    const target = path.join(repoPath, relPath)
    const realRelPath = path.relative(await fs.realpath(repoPath), await realPathOf(target))

    for (const p of [path.relative(repoPath, target), realRelPath]) {
      if (p === '' || p === '..' || p.startsWith(`..${path.sep}`) || path.isAbsolute(p) || assetHelper.hasGitSegment(p)) {
        throw new Error(`Refusing to write to unsafe repository path ${relPath}`)
      }
    }
    return target
  }
}
