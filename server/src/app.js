import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import authRoutes from './auth.js';
import incidentRoutes from './incidents.js';

const app = express();
app.use(helmet());
app.use(cors({ origin: process.env.CLIENT_URL }));
app.use(express.json());
app.use('/api/auth', authRoutes);
app.use('/api', incidentRoutes);

app.use((err, req, res, next) => {
  if (err.name === 'ZodError') return res.status(400).json({ message: err.issues[0].path.join('.') + ': ' + err.issues[0].message });
  if (err.name === 'CastError') return res.status(400).json({ message: 'Invalid ID' });
  if (err.code === 11000) return res.status(409).json({ message: 'Email already registered' });
  console.error(err);
  res.status(err.status || 500).json({ message: err.status ? err.message : 'Server error' });
});

export default app;