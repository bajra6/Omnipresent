import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { createReadStream } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const root = fileURLToPath(new URL('./dist/', import.meta.url));
const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.txt': 'text/plain', '.mp3': 'audio/mpeg' };
const port = Number(process.env.PORT || 8127);
async function streamMusic(request,response,filename){
  const {size}=await stat(filename);
  const headers={'Content-Type':'audio/mpeg','Accept-Ranges':'bytes','Cache-Control':'no-cache'};
  const range=request.method==='GET' && request.headers.range;
  const match=range && /^bytes=(\d*)-(\d*)$/.exec(range);
  let start=0,end=size-1;
  if(match && (match[1]||match[2])){
    start=match[1]?Number(match[1]):Math.max(0,size-Number(match[2]));
    if(match[1] && match[2])end=Math.min(end,Number(match[2]));
    if(start>end){
      response.writeHead(416,{...headers,'Content-Range':'bytes */'+size}).end();
      return;
    }
    headers['Content-Range']=`bytes ${start}-${end}/${size}`;
  }
  headers['Content-Length']=end-start+1;
  response.writeHead(headers['Content-Range']?206:200,headers);
  if(request.method==='HEAD')return response.end();
  const stream=createReadStream(filename,{start,end});
  response.once('close',()=>stream.destroy());
  stream.once('error',error=>response.destroy(error));
  stream.pipe(response);
}
const server = createServer(async (request, response) => {
  if (!['GET', 'HEAD'].includes(request.method)) {
    response.writeHead(405, { Allow: 'GET, HEAD' }).end();
    return;
  }
  try {
    const pathname = decodeURIComponent(new URL(request.url, 'http://localhost').pathname);
    const filename = path.resolve(root, '.' + (pathname === '/' ? '/index.html' : pathname));
    const relative = path.relative(root, filename);
    if (relative.startsWith('..') || path.isAbsolute(relative)) {
      response.writeHead(403).end('Forbidden');
      return;
    }
    if(path.extname(filename)==='.mp3'){
      await streamMusic(request,response,filename);
      return;
    }
    const content = await readFile(filename);
    response.writeHead(200, { 'Content-Type': types[path.extname(filename)] || 'application/octet-stream', 'Cache-Control': 'no-store' });
    response.end(request.method === 'HEAD' ? undefined : content);
  } catch (error) {
    response.writeHead(error.code === 'ENOENT' || error.code === 'EISDIR' ? 404 : 400).end('Unable to load this path');
  }
});
server.on('error', error => { console.error(error.message); process.exitCode = 1; });
server.listen(port, '127.0.0.1', () => console.log(`Temple walk running at http://localhost:${port}`));
