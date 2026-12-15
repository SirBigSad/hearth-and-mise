// A tiny static server for the app's src folder, for the picture test. node tests/serve.js [port]
var http = require('http'), fs = require('fs'), path = require('path');
var root = path.join(__dirname, '..', 'src'), types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.ttf': 'font/ttf' };
module.exports = function (port) {
  return http.createServer(function (q, s) {
    var p = decodeURIComponent(q.url.split('?')[0]);
    if (p === '/') p = '/index.html';
    var f = path.join(root, p);
    if (f.indexOf(root) !== 0 || !fs.existsSync(f)) { s.writeHead(404); return s.end(); }
    s.writeHead(200, { 'Content-Type': types[path.extname(f)] || 'application/octet-stream' });
    fs.createReadStream(f).pipe(s);
  }).listen(port || 8770);
};
if (require.main === module) module.exports(+process.argv[2] || 8770);
