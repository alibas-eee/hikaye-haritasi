// Kullanım: node build.js
// index.html + css/style.css + js/*.js  ->  dist/hikaye-haritasi.html (tek dosya, paylaşıma/yayına hazır)
const fs = require('fs'), path = require('path');
const root = __dirname;
let html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');

html = html.replace(/<link rel="stylesheet" href="(css\/[^"]+)">/g, (_, p) =>
  '<style>\n' + fs.readFileSync(path.join(root, p), 'utf8') + '</style>');

// Yerel script etiketleri sırayla gömülür (harici CDN etiketlerine dokunulmaz)
const local = [];
html = html.replace(/<script src="(js\/[^"]+)"><\/script>\n?/g, (_, p) => {
  local.push(fs.readFileSync(path.join(root, p), 'utf8'));
  return local.length === 1 ? '@@JS@@' : '';
});
html = html.replace('@@JS@@', () => '<script>\n' + local.join('') + '</script>\n');

fs.mkdirSync(path.join(root, 'dist'), { recursive: true });
const out = path.join(root, 'dist', 'hikaye-haritasi.html');
fs.writeFileSync(out, html);
console.log('Yazıldı:', out, (html.length / 1024).toFixed(0) + ' KB');
