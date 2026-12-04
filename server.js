const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const { randomUUID } = require('node:crypto');

const uploadDir = path.join(__dirname, 'public', 'uploads', 'products');
const port = Number(process.env.MHM_UPLOAD_PORT || 3001);
const maxBytes = 18 * 1024 * 1024;
const extensions = { 'image/jpeg': '.jpg', 'image/png': '.png', 'image/webp': '.webp', 'image/gif': '.gif', 'application/pdf': '.pdf' };
const mimeTypes = { '.jpg': 'image/jpeg', '.png': 'image/png', '.webp': 'image/webp', '.gif': 'image/gif', '.pdf': 'application/pdf' };
fs.mkdirSync(uploadDir, { recursive: true });

const server = http.createServer((request, response) => {
  response.setHeader('Access-Control-Allow-Origin', 'http://localhost:4200');
  response.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  response.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  if (request.method === 'OPTIONS') { response.writeHead(204).end(); return; }
  const requestUrl = new URL(request.url, `http://${request.headers.host || '127.0.0.1'}`);
  if (request.method === 'GET' && requestUrl.pathname.startsWith('/api/uploads/products/')) {
    const fileName = path.basename(decodeURIComponent(requestUrl.pathname.slice('/api/uploads/products/'.length)));
    if (!fileName || fileName !== requestUrl.pathname.slice('/api/uploads/products/'.length)) { response.writeHead(400).end(); return; }
    const filePath = path.join(uploadDir, fileName);
    fs.stat(filePath, (error, stat) => {
      if (error || !stat.isFile()) { response.writeHead(404).end(); return; }
      response.writeHead(200, { 'Content-Type': mimeTypes[path.extname(fileName).toLowerCase()] || 'application/octet-stream', 'Content-Length': stat.size, 'Cache-Control': 'public, max-age=86400' });
      fs.createReadStream(filePath).pipe(response);
    });
    return;
  }
  if (request.method !== 'POST' || requestUrl.pathname !== '/api/uploads') {
    response.writeHead(404, { 'Content-Type': 'application/json' }).end(JSON.stringify({ error: 'Ruta no encontrada' })); return;
  }

  let body = '';
  let size = 0;
  request.on('data', chunk => {
    size += chunk.length;
    if (size > maxBytes) { response.writeHead(413, { 'Content-Type': 'application/json' }).end(JSON.stringify({ error: 'El archivo excede 18 MB' })); request.destroy(); return; }
    body += chunk.toString('utf8');
  });
  request.on('end', () => {
    if (response.writableEnded) return;
    try {
      const payload = JSON.parse(body);
      const match = /^data:(image\/(?:jpeg|png|webp|gif)|application\/pdf);base64,([A-Za-z0-9+/=]+)$/.exec(payload.dataUrl || '');
      if (!match || !extensions[match[1]]) { response.writeHead(400, { 'Content-Type': 'application/json' }).end(JSON.stringify({ error: 'Formato de archivo no permitido' })); return; }
      const fileName = `${randomUUID()}${extensions[match[1]]}`;
      const destination = path.join(uploadDir, fileName);
      fs.writeFileSync(destination, Buffer.from(match[2], 'base64'), { flag: 'wx' });
      response.writeHead(201, { 'Content-Type': 'application/json' }).end(JSON.stringify({ url: `/api/uploads/products/${fileName}` }));
    } catch (error) {
      response.writeHead(400, { 'Content-Type': 'application/json' }).end(JSON.stringify({ error: 'No se pudo guardar la imagen' }));
    }
  });
});

server.listen(port, '127.0.0.1', () => console.log(`Almacenamiento local de imágenes activo en http://127.0.0.1:${port}`));
