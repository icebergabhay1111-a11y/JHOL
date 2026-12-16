import { createServer } from 'node:https';
import { readFile } from 'node:fs/promises';
import { extname } from 'node:path';

// Local verification only. Netlify supplies its own TLS certificate.
const root = new URL('../netlify-dist/', import.meta.url);
const [keyFile, certFile] = process.argv.slice(2);
const [key, cert, rules, routes] = await Promise.all([
  readFile(keyFile), readFile(certFile),
  readFile(new URL('_headers', root), 'utf8'),
  readFile(new URL('_redirects', root), 'utf8'),
]);
const headers = Object.fromEntries(rules.split(/\r?\n/).filter(line=>line.startsWith('  ')).map(line=>{
  const index = line.indexOf(':');
  return [line.slice(0,index).trim(),line.slice(index+1).trim()];
}));
const redirects = new Map(routes.trim().split(/\r?\n/).map(line=>{
  const [path,destination,status] = line.split(/\s+/);
  return [path,{destination,status:Number(status)}];
}));
const types = {
  '.html':'text/html', '.css':'text/css', '.js':'text/javascript',
  '.svg':'image/svg+xml', '.pdf':'application/pdf', '.json':'application/json',
  '.txt':'text/plain', '.md':'text/plain',
};
const server = createServer({key,cert},async (request,response)=>{
  let path = new URL(request.url,'https://localhost').pathname;
  const rule = redirects.get(path);
  if (rule?.status === 301) return response.writeHead(301,{...headers,Location:rule.destination}).end();
  if (rule) path = rule.destination;
  if(path === '/') path = '/index.html';
  const type = types[extname(path)];
  if (!type || !/^\/[a-z0-9_./-]+$/i.test(path)) return response.writeHead(404,headers).end();
  try {
    const bytes = await readFile(new URL(path.slice(1),root));
    response.writeHead(200,{...headers,'Content-Type':type}).end(bytes);
  } catch {
    response.writeHead(404,headers).end();
  }
});
server.listen(0,'127.0.0.1',()=>console.log('https://127.0.0.1:'+server.address().port));
