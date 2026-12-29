const fs = require('node:fs');
const path = require('node:path');
const { Script } = require('node:vm');

const read = name => fs.readFileSync(path.join(__dirname, 'src', name), 'utf8');
const output = path.join(__dirname, 'index.html');

// The scripts share one scope. Define helpers and controls before initializing the game.
const scripts = ['physics', 'felt', 'icons', 'lessons', 'main', 'game', 'diagram'];
const js = scripts.map(name => read(name + '.js')).join('\n');
const css = read('style.css');
const html = read('page.html')
  .replace('/*STYLES*/', () => css)
  .replace('/*SCRIPTS*/', () => js);

if (!html.includes(js) || !html.includes(css)) {
  throw new Error('Check the CSS and JavaScript placeholders in src/page.html.');
}
new Script(html.match(/<script>([\s\S]*?)<\/script>/)[1]);

if (process.argv.includes('--check')) {
  if (html !== fs.readFileSync(output, 'utf8')) {
    throw new Error('index.html is out of date. Run node build.cjs in billiards/.');
  }
  console.log('index.html matches src/');
} else {
  fs.writeFileSync(output, html);
  console.log('Built billiards/index.html');
}
