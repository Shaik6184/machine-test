const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const dotenv = require('dotenv');
const path = require('path');
const swaggerUi = require('swagger-ui-express');

// Load environment variables
dotenv.config();
// Fallbacks when running with injected envs
process.env.JWT_SECRET = process.env.JWT_SECRET || 'ShaikStrongSecret6184';
process.env.PORT = process.env.PORT || '5001';

// Import routes
const authRoutes = require('./routes/auth');
const agentRoutes = require('./routes/agents');
const listRoutes = require('./routes/lists');

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Database connection
mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/machine_test')
  .then(() => {
    console.log('Connected to MongoDB');
  })
  .catch((err) => {
    console.error('MongoDB connection error:', err);
  });

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/agents', agentRoutes);
app.use('/api/lists', listRoutes);

// Minimal Swagger spec with custom branding
const swaggerDocument = {
  openapi: '3.0.0',
  info: {
    title: 'Admin Management System API',
    version: '1.0.0',
    description: 'API documentation for the Admin Management System'
  },
  servers: [{ url: `http://localhost:${process.env.PORT || 5000}` }],
  paths: {
    '/health': { get: { summary: 'Health check', responses: { '200': { description: 'OK' } } } },
    '/api/auth/login': { post: { summary: 'Admin login', responses: { '200': { description: 'Success' } } } },
    '/api/agents': { get: { summary: 'List agents', responses: { '200': { description: 'Success' } } } },
    '/api/lists/summary': { get: { summary: 'Distribution summary', responses: { '200': { description: 'Success' } } } }
  }
};

app.use('/docs', swaggerUi.serve, swaggerUi.setup(swaggerDocument, {
  customSiteTitle: 'Admin Management System API Docs',
  customCss: '.topbar { display:none } .swagger-ui .info hgroup.main a { display:none }'
}));

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok', time: new Date().toISOString() });
});

// Serve static only in production
if (process.env.NODE_ENV === 'production') {
  app.use(express.static(path.join(__dirname, '../frontend/dist')));
  app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, '../frontend/dist/index.html'));
  });
}

// Error handling middleware
app.use((err, req, res, next) => {
  const status = err.status || 500;
  const code = err.code || 'INTERNAL_ERROR';
  const message = err.message || 'Something went wrong!';
  console.error(`[${new Date().toISOString()}]`, code, message);
  res.status(status).json({ code, message });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
