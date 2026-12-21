import http from 'node:http';
import {readFile} from 'node:fs/promises';
const types = {webp:'image/webp',html:'text/html',css:'text/css',js:'text/javascript',svg:'image/svg+xml',pdf:'application/pdf',
  json:'application/json',txt:'text/plain',md:'text/plain'};
http.createServer(async (req,res) => {
  const path = req.url.split('?')[0];
  const file = path === '/' ? 'index.html' : path.slice(1);
  if (!/^(index\.html|kiosk\.html|dashboard\.html|lab\.html|model[ABC][012]\.webp|orbit\.webp|jersey\.webp|atelier\.svg|build-report\.pdf|style\.css|retail\.css|vendor\/jsQR\.js|src\/(ui|engine|data)\/[a-z]+\.js|docs\/(demo-qr\.pdf|technical-report\.pdf|validation\.txt|test-summary\.json|provenance\.md))$/.test(file)) {
    res.writeHead(404).end(); return;
  }
  try {
    const body = await readFile(new URL(file,import.meta.url));
    res.writeHead(200,{'Content-Type':types[file.split('.').pop()],'X-Content-Type-Options':'nosniff'}).end(body);
  } catch (error) { res.writeHead(error.code === 'ENOENT' ? 404 : 500).end(); }
}).listen(Number(process.env.PORT || 8080),'127.0.0.1',function () {
  console.log('ThreadIQ running at http://localhost:'+this.address().port);
});
