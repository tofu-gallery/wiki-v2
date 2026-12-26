const renderer = require('../../../modules/rendering/asciidoc-core/renderer')

describe('modules/rendering/asciidoc-core', () => {
  // Installs upgraded from an older version still have a safeMode saved in the DB
  const render = (input, safeMode) => renderer.render.call({ input, config: { safeMode } })

  // package.json is a file that exists in the working directory of the process
  const leakRegex = /"dependencies"|base64,/

  for (const safeMode of [undefined, 'unsafe', 'safe', 'server']) {
    describe(`with saved safeMode ${safeMode}`, () => {
      it('does not read local files using include', async () => {
        const result = await render('----\ninclude::package.json[]\n----', safeMode)
        expect(result).not.toMatch(leakRegex)
      })

      it('does not embed local files using data-uri', async () => {
        const block = await render(':data-uri:\n\nimage::package.json[]', safeMode)
        const inline = await render(':data-uri:\n\ntext image:package.json[]', safeMode)
        expect(block).not.toMatch(leakRegex)
        expect(inline).not.toMatch(leakRegex)
      })

      it('does not inline local SVG files', async () => {
        const result = await render('image::client/static/svg/auth-icon-auth0.svg[opts=inline]', safeMode)
        expect(result).toContain('<img')
        expect(result).not.toContain('<svg')
      })
    })
  }

  it('still renders regular content with font icons', async () => {
    const result = await render('NOTE: Some *bold* note')
    expect(result).toContain('fa icon-note')
    expect(result).toContain('<strong>bold</strong>')
  })
})
