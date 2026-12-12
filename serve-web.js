#!/usr/bin/env node
/* Minimal static file server for local testing of the web build.
 *
 * Usage:  node serve-web.js [--port 8080] [--host 127.0.0.1]
 * Then open http://127.0.0.1:8080/
 *
 * No special headers are required: the web version is plain static HTML/CSS/JS
 * with no Worker/SharedArrayBuffer/JVM requirements.  The same directory can be
 * uploaded to GitHub Pages as-is.
 */

'use strict';

const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');

function parseArgs(argv) {
  const args = { port: 8080, host: '127.0.0.1' };
  for (let i = 2; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--port' || a === '-p') {
      const v = parseInt(argv[++i], 10);
      if (Number.isFinite(v) && v >= 0) args.port = v;
    } else if (a === '--host') {
      args.host = argv[++i] || args.host;
    } else if (a === '--help' || a === '-h') {
      console.log('Usage: node serve-web.js [--port 8080] [--host 127.0.0.1]');
      process.exit(0);
    }
  }
  return args;
}

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.htm': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.txt': 'text/plain; charset=utf-8',
  '.md': 'text/plain; charset=utf-8',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
};

function createServer(rootDir) {
  return http.createServer((req, res) => {
    try {
      const url = new URL(req.url, 'http://localhost');
      let pathname = decodeURIComponent(url.pathname);
      if (pathname.endsWith('/')) pathname += 'index.html';
      const resolved = path.resolve(rootDir, '.' + pathname);
      if (!resolved.startsWith(path.resolve(rootDir))) {
        res.writeHead(403, { 'Content-Type': 'text/plain; charset=utf-8' });
        res.end('403 Forbidden');
        return;
      }
      let filePath = resolved;
      if (!fs.existsSync(filePath) || !fs.statSync(filePath).isFile()) {
        const asIndex = path.join(resolved, 'index.html');
        if (fs.existsSync(asIndex) && fs.statSync(asIndex).isFile()) {
          filePath = asIndex;
        } else {
          res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
          res.end('404 Not Found: ' + pathname);
          return;
        }
      }
      const data = fs.readFileSync(filePath);
      const ext = path.extname(filePath).toLowerCase();
      const headers = {
        'Content-Type': MIME[ext] || 'application/octet-stream',
        'Cache-Control': 'no-cache',
        'X-Content-Type-Options': 'nosniff',
      };
      res.writeHead(200, headers);
      res.end(data);
    } catch (e) {
      res.writeHead(500, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('500 Internal Server Error: ' + e.message);
    }
  });
}

if (require.main === module) {
  const args = parseArgs(process.argv);
  const rootDir = path.join(__dirname, 'web');
  if (!fs.existsSync(path.join(rootDir, 'index.html'))) {
    console.error('web/index.html not found at ' + rootDir);
    process.exit(1);
  }
  const server = createServer(rootDir);
  server.listen(args.port, args.host, () => {
    const addr = server.address();
    const port = typeof addr === 'object' && addr ? addr.port : args.port;
    console.log('Mysterious Game web build served from ' + rootDir);
    console.log('Open: http://' + (args.host === '0.0.0.0' ? '127.0.0.1' : args.host) + ':' + port + '/');
    console.log('Press Ctrl+C to stop.');
  });
} else {
  module.exports = { createServer };
}
