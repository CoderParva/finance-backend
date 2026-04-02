const express = require('express');
const dotenv = require('dotenv');
const swaggerUi = require('swagger-ui-express');
const swaggerSpec = require('./utils/swagger');
const { authLimiter, apiLimiter } = require('./middleware/rateLimit.middleware');

dotenv.config();

const app = express();

app.use(express.json());

// Swagger UI
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec, {
  customSiteTitle: 'Finance Backend API Docs',
  customCss: '.swagger-ui .topbar { background-color: #1a1a2e; }',
}));

// Apply general rate limit to all /api routes
app.use('/api', apiLimiter);

// Health check
app.get('/', (req, res) => {
  res.json({
    success: true,
    message: 'Finance Backend API is running 🚀',
    version: '1.0.0',
    documentation: 'http://localhost:3000/api-docs',
    endpoints: {
      auth:      '/api/auth',
      users:     '/api/users',
      records:   '/api/records',
      dashboard: '/api/dashboard',
    },
  });
});

// Routes
app.use('/api/auth',      authLimiter, require('./routes/auth.routes'));
app.use('/api/users',     require('./routes/user.routes'));
app.use('/api/records',   require('./routes/record.routes'));
app.use('/api/dashboard', require('./routes/dashboard.routes'));

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: `Route not found: ${req.method} ${req.originalUrl}`,
  });
});

// Global error handler
app.use((err, req, res, next) => {
  const status = err.status || 500;
  const message = err.message || 'Internal Server Error';
  if (status === 500) console.error('[ERROR]', err.stack);
  res.status(status).json({ success: false, message });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`✅ Server running on http://localhost:${PORT}`);
  console.log(`📚 API Docs available at http://localhost:${PORT}/api-docs`);
});

module.exports = app;
