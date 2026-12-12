import { createApp } from '../src/app.js';

const app = createApp();

export default function handler(req, res) {
  if (req.url === '/api/index.js') {
    req.url = '/';
  }
  return app(req, res);
}
