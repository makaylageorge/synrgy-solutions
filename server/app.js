import express from 'express';
import { randomUUID } from 'node:crypto';

export function createApp(store) {
  const app = express();
  app.disable('x-powered-by');
  app.use(express.json({ limit: '16kb' }));
  app.get('/api/health', (_req, res) => res.json({ status: 'ok', contactMode: 'local-preview' }));
  app.post('/api/enquiries', (req, res, next) => {
    const fields = ['firstName', 'lastName', 'email', 'message'];
    const limits = { firstName: 100, lastName: 100, email: 254, message: 5000 };
    const enquiry = {};
    for (const field of fields) {
      if (typeof req.body?.[field] !== 'string' || !req.body[field].trim() || req.body[field].trim().length > limits[field]) {
        return res.status(400).json({ error: `Please provide a valid ${field.replace(/([A-Z])/g, ' $1').toLowerCase()}.` });
      }
      enquiry[field] = req.body[field].trim();
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(enquiry.email)) return res.status(400).json({ error: 'Please enter a valid email address.' });
    enquiry.id = randomUUID();
    enquiry.createdAt = new Date().toISOString();
    try {
      store.add(enquiry);
      res.status(201).json({ enquiry: { id: enquiry.id, mode: 'local-preview' }, message: 'Test enquiry saved locally. No email was sent.' });
    } catch (error) { next(error); }
  });
  app.use('/api', (_req, res) => res.status(404).json({ error: 'Endpoint not found.' }));
  app.use((error, _req, res, _next) => {
    res.status(error.status === 400 || error.status === 413 ? error.status : 500).json({ error: error.status === 400 ? 'Invalid request.' : error.status === 413 ? 'Message is too large.' : 'Unable to save your enquiry. Please try again.' });
  });
  return app;
}
