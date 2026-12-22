const fs = require('node:fs');
const http = require('node:http');
const path = require('node:path');

const root = __dirname;
const host = process.env.PREVIEW_HOST || '0.0.0.0';
const port = Number(process.env.PREVIEW_PORT || 4173);
const allowed = new Set(['index.html', 'script.js', 'styles.css', 'media.js', 'story-v3.css', 'story-v3.js', 'assets']);
const mime = {
  '.css': 'text/css; charset=utf-8',
  '.html': 'text/html; charset=utf-8',
  '.jpeg': 'image/jpeg',
  '.jpg': 'image/jpeg',
  '.js': 'text/javascript; charset=utf-8',
  '.mp3': 'audio/mpeg',
  '.m4a': 'audio/mp4',
  '.mp4': 'video/mp4',
  '.svg': 'image/svg+xml',
  '.ttf': 'font/ttf',
  '.webp': 'image/webp',
  '.woff2': 'font/woff2'
};

function sendFile(request, response, file) {
  fs.stat(file, (error, stat) => {
    if (error || !stat.isFile()) {
      response.writeHead(404).end('Não encontrado');
      return;
    }

    const type = mime[path.extname(file).toLowerCase()] || 'application/octet-stream';
    const headers = {
      'Accept-Ranges': 'bytes',
      'Cache-Control': 'no-store',
      'Content-Type': type,
      'X-Content-Type-Options': 'nosniff'
    };
    const range = request.headers.range;
    if (range) {
      const match = /^bytes=(\d*)-(\d*)$/.exec(range);
      if (!match || (!match[1] && !match[2])) {
        response.writeHead(416, { ...headers, 'Content-Range': `bytes */${stat.size}` }).end();
        return;
      }
      const suffixLength = Number(match[2]);
      const start = match[1] ? Number(match[1]) : Math.max(0, stat.size - suffixLength);
      const end = match[2] && match[1] ? Number(match[2]) : stat.size - 1;
      if (start > end || start >= stat.size) {
        response.writeHead(416, { ...headers, 'Content-Range': `bytes */${stat.size}` }).end();
        return;
      }
      const last = Math.min(end, stat.size - 1);
      response.writeHead(206, {
        ...headers,
        'Content-Length': last - start + 1,
        'Content-Range': `bytes ${start}-${last}/${stat.size}`
      });
      if (request.method === 'HEAD') response.end();
      else fs.createReadStream(file, { start, end: last }).pipe(response);
      return;
    }

    response.writeHead(200, { ...headers, 'Content-Length': stat.size });
    if (request.method === 'HEAD') response.end();
    else fs.createReadStream(file).pipe(response);
  });
}

const server = http.createServer((request, response) => {
  let pathname;
  try {
    pathname = decodeURIComponent(new URL(request.url, 'http://localhost').pathname);
  } catch {
    response.writeHead(400).end('Endereço inválido');
    return;
  }
  if (pathname === '/favicon.ico') {
    response.writeHead(204).end();
    return;
  }

  const segments = pathname.split('/').filter(Boolean);
  const relative = segments.length ? segments.join(path.sep) : 'index.html';
  if (!allowed.has(segments[0] || 'index.html') || segments.some(part => part.startsWith('.'))) {
    response.writeHead(404).end('Não encontrado');
    return;
  }
  const file = path.resolve(root, relative);
  if (file !== root && !file.startsWith(root + path.sep)) {
    response.writeHead(403).end('Proibido');
    return;
  }
  sendFile(request, response, file);
});

server.listen(port, host, () => {
  console.log(`Prévia local ativa em http://${host}:${port}`);
  console.log('Encerre com Ctrl+C.');
});
server.on('error', error => {
  console.error(`Não foi possível iniciar a prévia: ${error.message}`);
  process.exitCode = 1;
});
