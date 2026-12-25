import express from 'express';
import { fileURLToPath } from 'node:url';
import { createApp } from './app.js';
import { createStore } from './db.js';

const store = await createStore(process.env.SYNRGY_DATA_DIR || fileURLToPath(new URL('./data/', import.meta.url)));
const app = createApp(store);
const dist = fileURLToPath(new URL('../dist/', import.meta.url));
app.use(express.static(dist));
app.get('/{*path}', (_req, res) => res.sendFile('index.html', { root: dist }));
const server = app.listen(Number(process.env.PORT || 8787), '127.0.0.1', () => console.log('Synrgy local preview API: http://127.0.0.1:' + server.address().port));
for (const signal of ['SIGINT', 'SIGTERM']) process.on(signal, () => server.close(() => { store.close(); process.exit(0); }));
