import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import resumeRoutes from './routes/resume.routes.js';
import usersRoutes from './routes/users.routes.js';
import analyzeRoutes from './routes/analyze.routes.js';
import applicationsRoutes from './routes/applications.routes.js';
import { config } from './config/env.js';

const app = express();

app.use(express.json({ limit: '1mb' }));
app.use(helmet());
app.use(cors());
app.use(morgan('dev'));

app.get('/api/status', (req, res) => {
  res.json({ message: 'API is healthy', service: 'Job Application Agent' });
});

app.use('/api/users', usersRoutes);
app.use('/api/resume', resumeRoutes);
app.use('/api/analyze', analyzeRoutes);
app.use('/api/applications', applicationsRoutes);

app.use((err, req, res, next) => {
  console.error('❌ Error:', err.message);
  res.status(500).json({ error: err.message || 'Internal server error' });
});

app.listen(config.port, () => {
  console.log(`\nJob Application Agent running on http://localhost:${config.port}`);
  console.log(`   POST /api/users/register        → register`);
  console.log(`   POST /api/users/login           → login`);
  console.log(`   GET  /api/resume                → get resume`);
  console.log(`   POST /api/resume                → save + embed resume`);
  console.log(`   POST /api/analyze               → analyze JD vs resume`);
  console.log(`   GET  /api/applications          → list applications`);
  console.log(`   POST /api/applications          → save application`);
  console.log(`   PATCH /api/applications/:id/status → update status\n`);
});
