# ConvergentView Portal Backend

A comprehensive REST API for PMT Dashboard analytics and polling station management, built with TypeScript, Node.js, and MySQL.

## 🛠 Tech Stack


### **Core Technologies**
- **Runtime**: Node.js 18+
- **Language**: TypeScript with strict typing
- **API**: REST (Express.js)
- **Authentication**: JWT with refresh tokens
- **Validation**: Zod + class-validator + class-transformer

### **Databases & Storage**
- **MySQL 8.0**: Primary database (main + analytics)
- **File Storage**: Multer for file uploads

### **Development & Build Tools**
- **Build System**: TypeScript compiler + tsc-alias
- **Code Quality**: ESLint + TypeScript ESLint
- **Testing**: Jest + ts-jest
- **Development**: tsx for hot reloading

### **Libraries & Frameworks**
- **HTTP Server**: Express.js + CORS
- **Security**: bcrypt + jsonwebtoken
- **Utilities**: Lodash + UUID
- **Documentation**: Swagger UI + JSDoc
- **Database Driver**: mysql2

### **Key Features**
- **REST API**: Comprehensive REST endpoints for Dashboard
- **Analytics Dashboard**: Survey data and reporting
- **Data Validation**: Comprehensive input validation
- **Logging**: Structured logging with request tracking
- **Health Monitoring**: Database and system health checks
- **API Documentation**: Auto-generated Swagger docs

## 📋 Prerequisites

- Node.js 18.0.0 or higher
- Docker and Docker Compose (Optional)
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

### 4. Start with Docker Compose (Optional)

```bash
# Start all services
docker-compose up -d

# View logs
docker-compose logs -f app
```

### 5. Database Setup and Seeding

```bash
# Create MySQL database
mysql -u root -p \
  -e "CREATE DATABASE IF NOT EXISTS convergentview_portal
      CHARACTER SET utf8mb4
      COLLATE utf8mb4_unicode_ci;"





# Run table creation scripts (if available)
mysql -u root -p convergentview_portal < database/init/01_create_tables.sql


# Note: The application will create necessary tables automatically on first run
# if the database scripts are not available
```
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

### Database Setup

The application requires two MySQL databases:

1. **Main Database** (`convergentview_portal`): User management and system data
2. **Analytics Database** (`bh202504`): Survey data and analytics

### Environment Configuration

Create a `.env` file with the following required variables:

```env
# Server Configuration
NODE_ENV=development
PORT=4001
HOST=0.0.0.0

# Main Database
MYSQL_HOST=localhost
MYSQL_DATABASE=convergentview_portal
MYSQL_USERNAME=your_username
MYSQL_PASSWORD=your_password

# Analytics Database
ANALYTICS_DB_HOST=localhost
ANALYTICS_DB_DATABASE=bh202504
ANALYTICS_DB_USERNAME=your_username
ANALYTICS_DB_PASSWORD=your_password

# JWT Configuration
JWT_SECRET=your-super-secret-jwt-key-minimum-32-characters
JWT_EXPIRES_IN=30d

# CORS Configuration
CORS_ORIGIN=http://localhost:3000
```

### Database Tables

The system will create the following main tables:
- `users` - User accounts
- `roles` - User roles and permissions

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
| `ANALYTICS_DB_HOST` | Analytics database host | - | Yes |
| `ANALYTICS_DB_DATABASE` | Analytics database name | - | Yes |
| `ANALYTICS_DB_USERNAME` | Analytics database username | - | Yes |
| `ANALYTICS_DB_PASSWORD` | Analytics database password | - | Yes |
| `JWT_SECRET` | JWT secret key | - | Yes |
| `JWT_EXPIRES_IN` | JWT expiration | `30d` | No |
| `MAX_FILE_SIZE` | Max file size | `10485760` | No |
| `CORS_ORIGIN` | CORS origin | `http://localhost:3000` | No |

## 📊 API Documentation

### REST API Documentation

- **Swagger UI**: `http://localhost:4001/api-docs`
- **OpenAPI JSON**: `http://localhost:4001/api-docs.json`


### REST Endpoints

- **Health Check**: `GET /health`


### Authentication

All protected endpoints require a JWT token in the Authorization header:

```
Authorization: Bearer <your-jwt-token>
```

### Example API Calls

#### Get Dashboard Overview

```bash
curl -X GET "http://localhost:4001/api/dashboard/overview" \
  -H "Authorization: Bearer <your-jwt-token>"
```

#### Get Polling Station Data

```bash
curl -X GET "http://localhost:4001/api/polling-station-dynamic?ac_code=123&limit=20" \
  -H "Authorization: Bearer <your-jwt-token>"
```

#### Create Polling Station

```bash
curl -X POST "http://localhost:4001/api/polling-station-dynamic" \
  -H "Authorization: Bearer <your-jwt-token>" \
  -H "Content-Type: application/json" \
  -d '{
    "ac_code": 123,
    "polling_station_no": "PS001",
    "polling_station_name": "Test Polling Station",
    "gps": "28.6139,77.2090"
  }'
```

## 🗄 Database Schema

### MySQL Tables

- **users**: User accounts and profiles
- **roles**: User roles and permissions

## 🐳 Docker Services

| Service | Port | Description |
|---------|------|-------------|
| `app` | 4001 | Main application |
| `mysql` | 3306 | MySQL database |
| `phpmyadmin` | 8080 | MySQL management |

## 📁 Project Structure

```
src/
├── config/                    # Configuration files (Swagger, environment)
├── constants/                 # Message constants and helpers
├── container/                 # Service container and DI
├── controllers/               # REST API controllers
│   ├── analytics/            # Analytics-specific controllers
│   └── *.controller.ts       # Individual controller files
├── database/                  # Database connections and utilities
├── dto/                       # Data Transfer Objects with validation
├── interfaces/                # TypeScript interfaces
├── middleware/                # Express middleware (auth, validation)
├── repositories/              # Data access layer
├── resolvers/                 # GraphQL resolvers (minimal)
├── routes/                    # REST API route definitions
├── schemas/                   # Zod schemas and GraphQL types
├── services/                  # Business logic services
├── test/                      # Test files and setup
├── types/                     # TypeScript type definitions
├── utils/                     # Utility functions
├── index.ts                   # Main application entry point
└── index-simple.ts           # Simplified entry point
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
- Query optimization
- Efficient data processing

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

### Docker Production (Optional)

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

### Database Management

```bash
# The application handles database table creation automatically
# No manual migrations are required for basic setup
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

3. **Database Connection Issues**
   - Verify database credentials in .env file
   - Ensure both main and analytics databases exist
   - Check database server is running

### Logs 

```bash 
# View application logs (Optional)
docker-compose logs -f app   

# View database logs (Optional)
docker-compose logs -f mysql
```

## 📚 API Reference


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

### v1.1.0
  - CSV import/export functionality
  - GPS validation and processing
  - Valid interview calculations
  - PMT Dashboard integration
- **ENHANCED**: REST API documentation
- **IMPROVED**: Project structure with DTOs and interfaces
- **ADDED**: Comprehensive validation with class-validator

### v1.0.0
- Initial release
- REST API with Express.js
- Analytics dashboard endpoints
- User authentication and authorization
- MySQL database integration
- Docker containerization
- Comprehensive documentation
