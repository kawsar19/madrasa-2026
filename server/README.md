# Madrasa Backend Server

A Node.js Express server with PostgreSQL database integration and CRUD operations.

## Getting Started

### Prerequisites
- Node.js (version 14 or higher)
- npm or yarn
- PostgreSQL database

### Installation

1. Install dependencies:
```bash
npm install
```

2. Set up PostgreSQL database:
```sql
CREATE DATABASE madrasa_db;
```

3. Create a `.env` file in the root directory (copy from `env.example`):
```env
PORT=3000
NODE_ENV=development

# Database Configuration
DB_HOST=localhost
DB_PORT=5432
DB_NAME=madrasa_db
DB_USER=postgres
DB_PASSWORD=your_password
```

4. Start the server:

For development (with auto-restart):
```bash
npm run dev
```

For production:
```bash
npm start
```

### API Endpoints

#### Basic Endpoints
- `GET /` - Welcome message and server status
- `GET /health` - Health check endpoint
- `GET /api/hello` - Sample API endpoint

#### User Endpoints
- `GET /api/users` - Get all users
- `GET /api/users/:id` - Get user by ID
- `GET /api/users/:id/posts` - Get user with their posts
- `POST /api/users` - Create new user
- `PUT /api/users/:id` - Update user
- `DELETE /api/users/:id` - Delete user

#### Post Endpoints
- `GET /api/posts` - Get all posts
- `GET /api/posts/:id` - Get post by ID
- `GET /api/posts/user/:userId` - Get posts by user ID
- `GET /api/posts/search?q=query` - Search posts
- `POST /api/posts` - Create new post
- `PUT /api/posts/:id` - Update post
- `DELETE /api/posts/:id` - Delete post

### Available Scripts

- `npm start` - Start the production server
- `npm run dev` - Start the development server with nodemon
- `npm test` - Run tests (placeholder)

### Project Structure

```
madrasa-back/
├── index.js              # Main server file
├── package.json          # Dependencies and scripts
├── .gitignore           # Git ignore rules
├── env.example          # Environment variables example
├── README.md            # This file
├── config/
│   └── database.js      # Database connection and configuration
├── models/
│   ├── User.js          # User model with CRUD operations
│   └── Post.js          # Post model with CRUD operations
└── routes/
    ├── users.js         # User routes
    └── posts.js         # Post routes
```

## Features

- ✅ Express.js server
- ✅ PostgreSQL database integration
- ✅ CRUD operations for Users and Posts
- ✅ Database connection pooling
- ✅ Automatic table creation
- ✅ CORS enabled
- ✅ JSON parsing middleware
- ✅ Error handling
- ✅ Health check endpoint
- ✅ Environment variables support
- ✅ Development and production modes
- ✅ Search functionality
- ✅ Relationship between Users and Posts

## API Usage Examples

### Create a User
```bash
POST /api/users
Content-Type: application/json

{
  "name": "John Doe",
  "email": "john@example.com",
  "age": 30
}
```

### Create a Post
```bash
POST /api/posts
Content-Type: application/json

{
  "title": "My First Post",
  "content": "This is the content of my first post",
  "user_id": 1
}
```

### Search Posts
```bash
GET /api/posts/search?q=first
```

## Next Steps

You can extend this server by:
- Adding authentication (JWT, Passport.js)
- Implementing input validation
- Adding file upload functionality
- Implementing pagination
- Adding more complex queries
- Implementing logging
- Adding tests
- Adding API documentation (Swagger)
