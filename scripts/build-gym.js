const fs = require('node:fs');
const path = require('node:path');
const babel = require('@babel/standalone');

const sourcePath = path.join(__dirname, '..', 'src', 'gym', 'app.jsx');
const outputPath = path.join(__dirname, '..', 'www', 'gym', 'app.js');
const source = fs.readFileSync(sourcePath, 'utf8');
const { code } = babel.transform(source, {
  filename: 'app.jsx',
  presets: ['env', 'react'],
  sourceType: 'script',
  comments: false,
  compact: true,
});

if (!code) throw new Error('Babel produced an empty Gym app bundle.');
fs.writeFileSync(outputPath, `${code}\n`);
console.log(`Built Gym app (${Buffer.byteLength(code)} bytes).`);
