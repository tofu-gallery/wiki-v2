const asciidoctor = require('asciidoctor')()
const cheerio = require('cheerio')

module.exports = {
  async render() {
    const html = asciidoctor.convert(this.input, {
      standalone: false,
      // Must always be 'secure'. Any lower mode lets page authors read local files
      // (config, database, cache, keys) using include directives or data-uri images.
      safe: 'secure',
      attributes: {
        showtitle: true,
        icons: 'font'
      }
    })

    const $ = cheerio.load(html, {
      decodeEntities: true
    })

    $('pre.highlight > code.language-diagram').each((i, elm) => {
      const diagramContent = Buffer.from($(elm).html(), 'base64').toString()
      $(elm).parent().replaceWith(`<pre class="diagram">${diagramContent}</div>`)
    })

    return $.html()
  }
}
