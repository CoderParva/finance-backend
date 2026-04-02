const swaggerJsdoc = require('swagger-jsdoc');

const options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'Finance Backend API',
      version: '1.0.0',
      description: `
## Finance Data Processing and Access Control Backend

A backend API for a finance dashboard system with role-based access control, financial record management, and dashboard analytics.

### Roles
- **ADMIN** — Full access: manage users, create/edit/delete records, view dashboard
- **ANALYST** — Read records + full dashboard access
- **VIEWER** — Read records only

### Authentication
Use the **/api/auth/login** endpoint to get a JWT token, then click **Authorize** and enter:
\`Bearer YOUR_TOKEN_HERE\`

### Default Test Users
| Role | Email | Password |
|------|-------|----------|
| ADMIN | admin@finance.com | admin123 |
| ANALYST | analyst@finance.com | analyst123 |
| VIEWER | viewer@finance.com | viewer123 |
      `,
    },
    servers: [
      { url: 'http://localhost:3000', description: 'Local Development Server' },
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
        },
      },
      schemas: {
        User: {
          type: 'object',
          properties: {
            id:        { type: 'integer', example: 1 },
            name:      { type: 'string',  example: 'Admin User' },
            email:     { type: 'string',  example: 'admin@finance.com' },
            role:      { type: 'string',  enum: ['ADMIN', 'ANALYST', 'VIEWER'] },
            isActive:  { type: 'integer', example: 1 },
            createdAt: { type: 'string',  example: '2024-01-01 10:00:00' },
          },
        },
        FinancialRecord: {
          type: 'object',
          properties: {
            id:        { type: 'integer', example: 1 },
            amount:    { type: 'number',  example: 5000 },
            type:      { type: 'string',  enum: ['INCOME', 'EXPENSE'] },
            category:  { type: 'string',  example: 'Salary' },
            date:      { type: 'string',  example: '2024-01-15' },
            notes:     { type: 'string',  example: 'Monthly salary' },
            isDeleted: { type: 'integer', example: 0 },
            userId:    { type: 'integer', example: 1 },
            createdAt: { type: 'string',  example: '2024-01-15 10:00:00' },
          },
        },
        Error: {
          type: 'object',
          properties: {
            success: { type: 'boolean', example: false },
            message: { type: 'string',  example: 'Error message here' },
          },
        },
        Success: {
          type: 'object',
          properties: {
            success: { type: 'boolean', example: true },
            message: { type: 'string',  example: 'Operation successful' },
          },
        },
      },
    },
    tags: [
      { name: 'Auth',      description: 'Authentication — register and login' },
      { name: 'Users',     description: 'User management (Admin only)' },
      { name: 'Records',   description: 'Financial records CRUD' },
      { name: 'Dashboard', description: 'Analytics and summary data' },
    ],
    paths: {
      '/api/auth/register': {
        post: {
          tags: ['Auth'],
          summary: 'Register a new user',
          requestBody: {
            required: true,
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  required: ['name', 'email', 'password'],
                  properties: {
                    name:     { type: 'string',  example: 'John Doe' },
                    email:    { type: 'string',  example: 'john@example.com' },
                    password: { type: 'string',  example: 'password123' },
                    role:     { type: 'string',  enum: ['VIEWER', 'ANALYST', 'ADMIN'], example: 'VIEWER' },
                  },
                },
              },
            },
          },
          responses: {
            201: { description: 'User registered successfully' },
            400: { description: 'Validation error' },
            409: { description: 'Email already registered' },
          },
        },
      },
      '/api/auth/login': {
        post: {
          tags: ['Auth'],
          summary: 'Login and get JWT token',
          requestBody: {
            required: true,
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  required: ['email', 'password'],
                  properties: {
                    email:    { type: 'string', example: 'admin@finance.com' },
                    password: { type: 'string', example: 'admin123' },
                  },
                },
              },
            },
          },
          responses: {
            200: { description: 'Login successful, returns JWT token' },
            401: { description: 'Invalid credentials' },
            403: { description: 'Account deactivated' },
          },
        },
      },
      '/api/users/me': {
        get: {
          tags: ['Users'],
          summary: 'Get my profile',
          security: [{ bearerAuth: [] }],
          responses: {
            200: { description: 'Returns current user profile' },
            401: { description: 'Unauthorized' },
          },
        },
      },
      '/api/users': {
        get: {
          tags: ['Users'],
          summary: 'Get all users (Admin only)',
          security: [{ bearerAuth: [] }],
          responses: {
            200: { description: 'List of all users' },
            403: { description: 'Access denied' },
          },
        },
      },
      '/api/users/{id}': {
        get: {
          tags: ['Users'],
          summary: 'Get user by ID (Admin only)',
          security: [{ bearerAuth: [] }],
          parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer' } }],
          responses: {
            200: { description: 'User details' },
            404: { description: 'User not found' },
          },
        },
        patch: {
          tags: ['Users'],
          summary: 'Update user role or status (Admin only)',
          security: [{ bearerAuth: [] }],
          parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer' } }],
          requestBody: {
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    name:     { type: 'string',  example: 'New Name' },
                    role:     { type: 'string',  enum: ['VIEWER', 'ANALYST', 'ADMIN'] },
                    isActive: { type: 'boolean', example: true },
                  },
                },
              },
            },
          },
          responses: {
            200: { description: 'User updated' },
            404: { description: 'User not found' },
          },
        },
        delete: {
          tags: ['Users'],
          summary: 'Deactivate user (Admin only)',
          security: [{ bearerAuth: [] }],
          parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer' } }],
          responses: {
            200: { description: 'User deactivated' },
            400: { description: 'Cannot delete yourself' },
            404: { description: 'User not found' },
          },
        },
      },
      '/api/records': {
        get: {
          tags: ['Records'],
          summary: 'Get all records with filters and pagination',
          security: [{ bearerAuth: [] }],
          parameters: [
            { name: 'type',      in: 'query', schema: { type: 'string', enum: ['INCOME', 'EXPENSE'] } },
            { name: 'category',  in: 'query', schema: { type: 'string' } },
            { name: 'startDate', in: 'query', schema: { type: 'string', example: '2024-01-01' } },
            { name: 'endDate',   in: 'query', schema: { type: 'string', example: '2024-12-31' } },
            { name: 'search',    in: 'query', schema: { type: 'string', example: 'salary' } },
            { name: 'page',      in: 'query', schema: { type: 'integer', example: 1 } },
            { name: 'limit',     in: 'query', schema: { type: 'integer', example: 10 } },
          ],
          responses: {
            200: { description: 'Paginated list of records' },
            401: { description: 'Unauthorized' },
          },
        },
        post: {
          tags: ['Records'],
          summary: 'Create a new financial record (Admin only)',
          security: [{ bearerAuth: [] }],
          requestBody: {
            required: true,
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  required: ['amount', 'type', 'category', 'date'],
                  properties: {
                    amount:   { type: 'number', example: 5000 },
                    type:     { type: 'string', enum: ['INCOME', 'EXPENSE'] },
                    category: { type: 'string', example: 'Salary' },
                    date:     { type: 'string', example: '2024-01-15' },
                    notes:    { type: 'string', example: 'Monthly salary' },
                  },
                },
              },
            },
          },
          responses: {
            201: { description: 'Record created' },
            400: { description: 'Validation error' },
            403: { description: 'Access denied' },
          },
        },
      },
      '/api/records/{id}': {
        get: {
          tags: ['Records'],
          summary: 'Get record by ID',
          security: [{ bearerAuth: [] }],
          parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer' } }],
          responses: {
            200: { description: 'Record details' },
            404: { description: 'Record not found' },
          },
        },
        patch: {
          tags: ['Records'],
          summary: 'Update a record (Admin only)',
          security: [{ bearerAuth: [] }],
          parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer' } }],
          requestBody: {
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    amount:   { type: 'number', example: 5500 },
                    type:     { type: 'string', enum: ['INCOME', 'EXPENSE'] },
                    category: { type: 'string', example: 'Salary' },
                    date:     { type: 'string', example: '2024-01-15' },
                    notes:    { type: 'string', example: 'Updated note' },
                  },
                },
              },
            },
          },
          responses: {
            200: { description: 'Record updated' },
            404: { description: 'Record not found' },
          },
        },
        delete: {
          tags: ['Records'],
          summary: 'Soft delete a record (Admin only)',
          security: [{ bearerAuth: [] }],
          parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer' } }],
          responses: {
            200: { description: 'Record deleted' },
            404: { description: 'Record not found' },
          },
        },
      },
      '/api/dashboard/summary': {
        get: {
          tags: ['Dashboard'],
          summary: 'Get total income, expenses and net balance',
          security: [{ bearerAuth: [] }],
          responses: {
            200: {
              description: 'Financial summary',
              content: {
                'application/json': {
                  example: {
                    success: true,
                    data: {
                      totalIncome: 13500,
                      totalExpenses: 1400,
                      netBalance: 12100,
                      totalRecords: 8,
                    },
                  },
                },
              },
            },
          },
        },
      },
      '/api/dashboard/categories': {
        get: {
          tags: ['Dashboard'],
          summary: 'Get totals grouped by category',
          security: [{ bearerAuth: [] }],
          responses: { 200: { description: 'Category breakdown' } },
        },
      },
      '/api/dashboard/trends/monthly': {
        get: {
          tags: ['Dashboard'],
          summary: 'Get monthly income vs expense trends (last 12 months)',
          security: [{ bearerAuth: [] }],
          responses: { 200: { description: 'Monthly trends' } },
        },
      },
      '/api/dashboard/trends/weekly': {
        get: {
          tags: ['Dashboard'],
          summary: 'Get weekly income vs expense trends (last 8 weeks)',
          security: [{ bearerAuth: [] }],
          responses: { 200: { description: 'Weekly trends' } },
        },
      },
      '/api/dashboard/recent': {
        get: {
          tags: ['Dashboard'],
          summary: 'Get recent transactions',
          security: [{ bearerAuth: [] }],
          parameters: [
            { name: 'limit', in: 'query', schema: { type: 'integer', example: 5 } },
          ],
          responses: { 200: { description: 'Recent activity' } },
        },
      },
    },
  },
  apis: [],
};

const swaggerSpec = swaggerJsdoc(options);
module.exports = swaggerSpec;
