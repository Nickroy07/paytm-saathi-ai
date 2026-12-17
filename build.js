// Rebuild the portable GitHub Pages document. No package installation required.
const fs = require('node:fs');
const {createHash} = require('node:crypto');
const path = require('node:path');
const load = f => fs.readFileSync(path.join(__dirname, f), 'utf8').replace(/\r\n?/g, '\n');
const script = ['coach.js','lesson.js','comparison.js','app.js'].map(load).join('\n');
const hash = createHash('sha256').update(script).digest('base64');
const page = load('page.html')
  .replace('/*SCRIPT*/', () => script)
  .replace('SCRIPT_HASH', () => 'sha256-' + hash);
fs.mkdirSync(path.join(__dirname, 'docs'), {recursive:true});
fs.writeFileSync(path.join(__dirname, 'docs', 'index.html'), page);
