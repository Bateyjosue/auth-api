import { Router } from 'express';
import fs from 'node:fs';
import path from 'node:path';
import yaml from 'js-yaml';

const router = Router();

const specPath = path.resolve(__dirname, '../../openapi.yaml');
const spec = yaml.load(fs.readFileSync(specPath, 'utf-8'));

router.get('/openapi.json', (_req, res) => {
  res.json(spec);
});

router.get(['/', '/docs'], (_req, res) => {
  res.send(`<!doctype html>
<html>
<head>
  <title>Auth API — Docs</title>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <style>
    body { margin: 0; }
  </style>
</head>
<body>
  <script id="api-reference" data-url="/openapi.json"></script>
  <script src="https://cdn.jsdelivr.net/npm/@scalar/api-reference"></script>
</body>
</html>`);
});

export default router;
