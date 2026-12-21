const path = require('path');
const fs = require('fs');
const JSZip = require('jszip');
const E = require('./engine');
const { applyTheme } = require('./apply_theme.js');

// pptxgenjs schreibt pro Run ein eigenes <a:pPr>; gültig ist nur eines am Absatzanfang.
async function fixParagraphProps(file) {
  const zip = await JSZip.loadAsync(fs.readFileSync(file));
  const slides = Object.keys(zip.files).filter((n) => /^ppt\/slides\/slide\d+\.xml$/.test(n));
  for (const name of slides) {
    let xml = await zip.file(name).async('string');
    xml = xml.replace(/<a:p>([\s\S]*?)<\/a:p>/g, (m, inner) => {
      let first = true;
      const cleaned = inner.replace(/<a:pPr\b[^>]*?(?:\/>|>[\s\S]*?<\/a:pPr>)/g, (pp) => {
        if (first) { first = false; return pp; }
        return '';
      });
      return '<a:p>' + cleaned + '</a:p>';
    });
    zip.file(name, xml);
  }
  fs.writeFileSync(file, await zip.generateAsync({ type: 'nodebuffer', compression: 'DEFLATE' }));
}

(async () => {
  await require('./teil1')();
  await require('./teil2')();
  await require('./teil3')();
  const out = process.argv[2] || path.join(__dirname, '..', 'Java-Spring-Fullstack.pptx');
  await E.pres.writeFile({ fileName: out });
  await fixParagraphProps(out);
  await applyTheme(out, E.THEME);
  console.log('geschrieben:', out);
})().catch((e) => { console.error(e); process.exit(1); });
