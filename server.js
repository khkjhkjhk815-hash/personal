/*
 * A lightweight HTTP server that serves static files from the `public`
 * directory and provides a simple API endpoint for contact form
 * submissions. Messages submitted through the contact form are
 * appended to a local JSON file (`messages.json`) with a timestamp.
 *
 * This implementation relies solely on Node's core modules, so no
 * external dependencies are required. To run the server:
 *   node server.js
 */

const http = require('http');
const fs = require('fs');
const path = require('path');
const { URL } = require('url');

// Path where contact form submissions will be stored
const messagesFile = path.join(__dirname, 'messages.json');

/**
 * Determines the appropriate content type based on the file extension.
 * @param {string} ext File extension (including the dot)
 * @returns {string} MIME type
 */
function getContentType(ext) {
  switch (ext.toLowerCase()) {
    case '.html': return 'text/html; charset=utf-8';
    case '.css': return 'text/css; charset=utf-8';
    case '.js': return 'application/javascript; charset=utf-8';
    case '.json': return 'application/json; charset=utf-8';
    case '.png': return 'image/png';
    case '.jpg':
    case '.jpeg': return 'image/jpeg';
    case '.svg': return 'image/svg+xml';
    case '.ico': return 'image/x-icon';
    default: return 'application/octet-stream';
  }
}

const server = http.createServer((req, res) => {
  const parsedUrl = new URL(req.url, `http://${req.headers.host}`);
  const method = req.method.toUpperCase();
  const pathname = decodeURIComponent(parsedUrl.pathname);

  // API endpoint for contact form submissions
  if (method === 'POST' && pathname === '/api/contact') {
    let body = '';
    req.on('data', chunk => {
      body += chunk;
      // Limit body size to 1MB
      if (body.length > 1e6) req.connection.destroy();
    });
    req.on('end', () => {
      try {
        const data = JSON.parse(body);
        const { name, email, message } = data;
        if (!name || !email || !message) {
          res.writeHead(400, { 'Content-Type': 'application/json; charset=utf-8' });
          return res.end(JSON.stringify({ success: false, error: 'All fields are required.' }));
        }
        const entry = {
          timestamp: new Date().toISOString(),
          name,
          email,
          message
        };
        let messages = [];
        if (fs.existsSync(messagesFile)) {
          try {
            messages = JSON.parse(fs.readFileSync(messagesFile, 'utf8'));
            if (!Array.isArray(messages)) messages = [];
          } catch (err) {
            messages = [];
          }
        }
        messages.push(entry);
        fs.writeFileSync(messagesFile, JSON.stringify(messages, null, 2));
        res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
        res.end(JSON.stringify({ success: true }));
      } catch (err) {
        console.error('Error processing contact form:', err);
        res.writeHead(500, { 'Content-Type': 'application/json; charset=utf-8' });
        res.end(JSON.stringify({ success: false, error: 'Failed to process request.' }));
      }
    });
    return;
  }

  // Serve static files from the `public` folder
  let filePath = path.join(__dirname, 'public', pathname);
  if (pathname === '/' || pathname === '') {
    filePath = path.join(__dirname, 'public', 'index.html');
  }
  fs.readFile(filePath, (err, content) => {
    if (err) {
      // If file not found, return 404
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
      return res.end('404: الملف غير موجود');
    }
    const ext = path.extname(filePath);
    res.writeHead(200, { 'Content-Type': getContentType(ext) });
    res.end(content);
  });
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});