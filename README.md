# ConvergentView Portal Backend

A comprehensive GraphQL API for data analytics with real-time features, built with TypeScript, Node.js, and modern database technologies.

## 🚀 Features

- **GraphQL API** with Apollo Server
- **Real-time Analytics** with ClickHouse
- **User Authentication** with JWT
- **File Upload** with multer
- **Caching** with Valkey (Redis-compatible)
- **Database Support** for MySQL, ClickHouse, and Valkey
- **Docker** containerization
- **TypeScript** with strict typing
- **Zod** schema validation
- **Comprehensive Logging**

## 🛠 Tech Stack

- **Runtime**: Node.js 18+
- **Language**: TypeScript
- **API**: GraphQL with Apollo Server
- **Databases**: 
  - MySQL 8.0 (relational data)
  - ClickHouse (analytics)
  - Valkey (caching)
- **Authentication**: JWT
- **File Upload**: Multer
- **Validation**: Zod
- **Utilities**: Lodash
- **Containerization**: Docker & Docker Compose

## 📋 Prerequisites

- Node.js 18.0.0 or higher
- Docker and Docker Compose
- Git

## 🚀 Quick Start

### 1. Clone the Repository

```bash
git clone <repository-url>
cd convergentview-sportal-backend
```

### 2. Environment Setup

```bash
# Copy environment template
cp env.example .env

# Edit environment variables
nano .env
```

### 3. Install Dependencies

```bash
npm install
```

### 4. Start with Docker Compose

```bash
# Start all services
docker-compose up -d

# View logs
docker-compose logs -f app
```

### 5. Database Setup and Seeding

```bash
# Create MySQL database
mysql -u root -p -e "CREATE DATABASE convergentview_portal;"

# Run table creation script
mysql -u root -p convergentview_portal < database/init/01_create_tables.sql

# Seed database with initial data (choose one method):

# Method 1: Using Node.js script (Recommended)
node scripts/seed-database.js

# Method 2: Using bash script (Linux/Mac)
chmod +x scripts/seed-database.sh
./scripts/seed-database.sh

# Method 3: Using PowerShell script (Windows)
.\scripts\seed-database.ps1

# Method 4: Manual MySQL commands
mysql -u root -p convergentview_portal < database/init/02_seed_data.sql
mysql -u root -p convergentview_portal < database/init/03_create_super_admin.sql
mysql -u root -p convergentview_portal < database/init/04_seed_roles.sql
```

### 5.1. Seed Additional Roles (Optional)

After the initial setup, you can seed additional roles using the provided scripts:

```bash
# Method 1: Using Node.js script (Cross-platform)
node scripts/seed-roles.js

# Method 2: Using bash script (Linux/Mac)
./scripts/seed-roles.sh

# Method 3: Using PowerShell script (Windows)
.\scripts\seed-roles.ps1

# Method 4: Manual MySQL command
mysql -u root -p convergentview_portal < database/init/04_seed_roles.sql
```

**Available Roles:**
- **Admin** (Level 3) - Administrative access
- **PMT** (Level 2) - Project Management Team
- **Data Quality** (Level 2) - Data quality management
- **QC Manager** (Level 2) - Quality Control management
- **Quality Assurance** (Level 2) - Quality assurance processes
- **Start QC** (Level 1) - Quality control initiation
- **Interview Log** (Level 1) - Interview logging and tracking
- **Dashboard** (Level 1) - Dashboard access and viewing
- **Analysis** (Level 1) - Data analysis and reporting

### 6. Development Mode

```bash
# Start in development mode
npm run dev

# Build for production
npm run build

# Start production server
npm start
```

## 🔐 Initial Setup

### Super Admin Credentials

After seeding the database, you'll have a default Super Admin user:

- **Email**: `superadmin@convergentview.com`
- **Password**: `SuperAdmin123!`
- **⚠️ Important**: Change this password immediately after first login!

### Default Roles

The system comes with three predefined roles:

1. **Super Admin (Level 3)**: Full system access with all permissions
2. **Admin (Level 2)**: Administrative access with most permissions  
3. **PMT (Level 1)**: Project management and survey access

## 🔧 Configuration

### Environment Variables

| Variable | Description | Default | Required |
|----------|-------------|---------|----------|
| `NODE_ENV` | Environment | `development` | No |
| `PORT` | Server port | `4001` | No |
| `HOST` | Server host | `0.0.0.0` | No |
| `MYSQL_HOST` | MySQL host | - | Yes |
| `MYSQL_DATABASE` | MySQL database | - | Yes |
| `MYSQL_USERNAME` | MySQL username | - | Yes |
| `MYSQL_PASSWORD` | MySQL password | - | Yes |
| `CLICKHOUSE_HOST` | ClickHouse host | - | Yes |
| `CLICKHOUSE_DATABASE` | ClickHouse database | - | Yes |
| `VALKEY_HOST` | Valkey host | - | Yes |
| `JWT_SECRET` | JWT secret key | - | Yes |
| `JWT_EXPIRES_IN` | JWT expiration | `7d` | No |
| `MAX_FILE_SIZE` | Max file size | `10485760` | No |
| `CORS_ORIGIN` | CORS origin | `http://localhost:3000` | No |

## 📊 API Documentation

### GraphQL Endpoint

- **URL**: `http://localhost:4001/graphql`
- **Playground**: Available in development mode

### REST API Documentation

- **Swagger UI**: `http://localhost:4001/api-docs`
- **OpenAPI JSON**: `http://localhost:4001/api-docs.json`

The Swagger documentation provides comprehensive API documentation for all REST endpoints including:
- Authentication endpoints
- User management endpoints  
- Role management endpoints
- Feature management endpoints
- System monitoring endpoints

### REST Endpoints

- **Health Check**: `GET /health`
- **GraphQL**: `POST /graphql`

#### Authentication Endpoints
- `POST /api/auth/login` - User login
- `POST /api/auth/logout` - User logout  
- `GET /api/auth/me` - Get current user
- `POST /api/auth/refresh` - Refresh token
- `POST /api/auth/register` - Register new user (Super Admin only)

#### User Management Endpoints
- `GET /api/users` - Get all users (with pagination)
- `GET /api/users/:id` - Get user by ID
- `POST /api/users` - Create new user
- `PUT /api/users/:id` - Update user
- `DELETE /api/users/:id` - Delete user

#### System Endpoints
- `GET /health` - System health check
- `GET /api/system/info` - System information

### Authentication

All protected endpoints require a JWT token in the Authorization header:

```
Authorization: Bearer <your-jwt-token>
```

### Example Queries

#### Register User

```graphql
mutation Register($input: UserInput!) {
  register(input: $input) {
    token
    refreshToken
    user {
      id
      email
      firstName
      lastName
      role
    }
  }
}
```

#### Login

```graphql
mutation Login($input: LoginInput!) {
  login(input: $input) {
    token
    refreshToken
    user {
      id
      email
      firstName
      lastName
      role
    }
  }
}
```

#### Get Analytics Data

```graphql
query GetAnalytics($query: AnalyticsQuery!) {
  analytics(query: $query) {
    metrics {
      name
      value
      label
      timestamp
    }
    dimensions {
      name
      value
      count
    }
    timestamp
  }
}
```

#### Upload File

```graphql
mutation UploadFile($file: Upload!, $input: FileUploadInput) {
  uploadFile(file: $file, input: $input) {
    id
    filename
    originalName
    mimetype
    size
    url
  }
}
```

## 🗄 Database Schema

### MySQL Tables

- **users**: User accounts and profiles
- **files**: File metadata and storage info
- **dashboards**: Dashboard configurations
- **refresh_tokens**: JWT refresh tokens
- **password_reset_tokens**: Password reset tokens
- **user_sessions**: User session tracking

### ClickHouse Tables

- **analytics_events**: User events and interactions
- **analytics_metrics**: Calculated metrics
- **analytics_sessions**: User session data
- **analytics_page_views**: Page view tracking
- **analytics_errors**: Error tracking

## 🐳 Docker Services

| Service | Port | Description |
|---------|------|-------------|
| `app` | 4001 | Main application |
| `mysql` | 3306 | MySQL database |
| `clickhouse` | 8123 | ClickHouse database |
| `valkey` | 6379 | Valkey cache |
| `phpmyadmin` | 8080 | MySQL management |
| `redis-commander` | 8081 | Valkey management |

## 📁 Project Structure

```
src/
├── config/           # Configuration files
├── database/         # Database connections and utilities
├── middleware/       # Express middleware
├── resolvers/        # GraphQL resolvers
├── schemas/          # Zod schemas and GraphQL types
├── services/         # Business logic services
├── types/            # TypeScript type definitions
├── utils/            # Utility functions
└── index.ts          # Application entry point
```

## 🔒 Security Features

- JWT-based authentication
- Password hashing with bcrypt
- Input validation with Zod
- CORS protection
- Rate limiting
- SQL injection prevention
- XSS protection

## 📈 Performance Features

- Database connection pooling
- Redis caching
- Query optimization
- Real-time analytics
- File upload optimization
- Memory management

## 🧪 Testing

```bash
# Run tests
npm test

# Run tests in watch mode
npm run test:watch

# Run type checking
npm run type-check

# Run linting
npm run lint

# Fix linting issues
npm run lint:fix
```

## 🚀 Deployment

### Production Build

```bash
# Build the application
npm run build

# Start production server
npm start
```

### Docker Production

```bash
# Build Docker image
docker build -t convergentview-sportal-backend .

# Run with Docker Compose
docker-compose -f docker-compose.prod.yml up -d
```

## 📝 Development

### Code Style

- Follow TypeScript best practices
- Use ESLint for code quality
- Write comprehensive JSDoc comments
- Follow conventional commit messages

### Database Migrations

```bash
# Run migrations
npm run db:migrate

# Seed database
npm run db:seed
```

## 🔧 Troubleshooting

### Common Issues

1. **Database Connection Failed**
   - Check database credentials
   - Ensure databases are running
   - Verify network connectivity

2. **JWT Token Invalid**
   - Check JWT_SECRET configuration
   - Verify token expiration
   - Ensure proper token format

3. **File Upload Failed**
   - Check file size limits
   - Verify upload directory permissions
   - Ensure allowed file types

### Logs

```bash
# View application logs
docker-compose logs -f app

# View database logs
docker-compose logs -f mysql
docker-compose logs -f clickhouse
docker-compose logs -f valkey
```

## 📚 API Reference

### Authentication

- `register(input: UserInput!)`: Register new user
- `login(input: LoginInput!)`: User login
- `refreshToken(refreshToken: String!)`: Refresh JWT token
- `logout()`: User logout
- `changePassword(currentPassword: String!, newPassword: String!)`: Change password

### Users

- `me`: Get current user
- `users`: Get all users
- `user(id: ID!)`: Get user by ID
- `updateProfile(input: UserInput!)`: Update user profile

### Files

- `uploadFile(file: Upload!, input: FileUploadInput)`: Upload single file
- `uploadFiles(files: [Upload!]!, input: FileUploadInput)`: Upload multiple files
- `files(...)`: Get files with filters
- `file(id: ID!)`: Get file by ID
- `updateFile(id: ID!, input: FileUploadInput!)`: Update file metadata
- `deleteFile(id: ID!)`: Delete file

### Analytics

- `analytics(query: AnalyticsQuery!)`: Get analytics data
- `realtimeAnalytics(...)`: Subscribe to real-time analytics
- `exportData(query: AnalyticsQuery!, format: String!)`: Export data

### Dashboards

- `dashboards`: Get user dashboards
- `dashboard(id: ID!)`: Get dashboard by ID
- `publicDashboards`: Get public dashboards
- `createDashboard(input: DashboardInput!)`: Create dashboard
- `updateDashboard(id: ID!, input: DashboardInput!)`: Update dashboard
- `deleteDashboard(id: ID!)`: Delete dashboard

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🆘 Support

For support and questions:

- Create an issue in the repository
- Check the documentation
- Review the troubleshooting section

## 🔄 Changelog

### v1.0.0
- Initial release
- GraphQL API with Apollo Server
- User authentication and authorization
- File upload functionality
- Real-time analytics with ClickHouse
- Caching with Valkey
- Docker containerization
- Comprehensive documentation
