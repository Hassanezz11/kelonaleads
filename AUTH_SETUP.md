# Authentication System Setup Guide

This application features a complete authentication system with role-based access control (Admin and User roles) built with Laravel backend and React frontend.

## Features

- User Registration and Login
- JWT Token-based authentication using Laravel Sanctum
- Role-based access control (Admin and User)
- Protected routes on both frontend and backend
- Automatic token refresh and logout on 401 errors
- Clean and responsive UI

## Backend Setup (Laravel)

### 1. Install Dependencies

```bash
composer install
```

### 2. Environment Configuration

Create a `.env` file from `.env.example`:

```bash
cp .env.example .env
```

### 3. Generate Application Key

```bash
php artisan key:generate
```

### 4. Configure Database

The application is configured to use SQLite by default. Create the database file:

```bash
touch database/database.sqlite
```

Alternatively, you can use MySQL or PostgreSQL by updating the `.env` file:

```env
DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=your_database
DB_USERNAME=your_username
DB_PASSWORD=your_password
```

### 5. Run Migrations

```bash
php artisan migrate
```

### 6. Seed the Database

This will create default admin and user accounts:

```bash
php artisan db:seed
```

**Default Credentials:**

- **Admin:**
  - Email: `admin@example.com`
  - Password: `password`

- **User:**
  - Email: `user@example.com`
  - Password: `password`

### 7. Start the Laravel Server

```bash
php artisan serve
```

The backend API will be available at `http://localhost:8000`

## Frontend Setup (React)

### 1. Navigate to Frontend Directory

```bash
cd frontend
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Start the Development Server

```bash
npm run dev
```

The frontend will be available at `http://localhost:3000`

## API Endpoints

### Public Routes

- `POST /api/register` - Register a new user
- `POST /api/login` - Login and get authentication token

### Protected Routes (Requires Authentication)

- `POST /api/logout` - Logout current user
- `GET /api/me` - Get current user information

### Admin Only Routes

- `GET /api/admin/dashboard` - Access admin dashboard

### User Only Routes

- `GET /api/user/dashboard` - Access user dashboard

## Frontend Routes

- `/` - Home page
- `/login` - Login page (guest only)
- `/register` - Registration page (guest only)
- `/admin/dashboard` - Admin dashboard (admin only)
- `/user/dashboard` - User dashboard (user only)
- `/unauthorized` - Unauthorized access page

## File Structure

### Backend

```
app/
├── Http/
│   ├── Controllers/
│   │   └── Api/
│   │       └── AuthController.php
│   └── Middleware/
│       ├── AdminMiddleware.php
│       └── UserMiddleware.php
├── Models/
│   └── User.php
database/
├── migrations/
│   └── 0001_01_01_000000_create_users_table.php
└── seeders/
    ├── AdminUserSeeder.php
    └── DatabaseSeeder.php
routes/
└── api.php
```

### Frontend

```
src/
├── components/
│   ├── ProtectedRoute.jsx
│   └── GuestRoute.jsx
├── contexts/
│   └── AuthContext.jsx
├── pages/
│   ├── Home.jsx
│   ├── Login.jsx
│   ├── Register.jsx
│   ├── AdminDashboard.jsx
│   ├── UserDashboard.jsx
│   └── Unauthorized.jsx
├── services/
│   ├── api.js
│   └── authService.js
└── App.jsx
```

## How It Works

### Authentication Flow

1. **Registration/Login:**
   - User submits credentials
   - Backend validates and creates/authenticates user
   - Backend returns user data and authentication token
   - Frontend stores token in localStorage
   - User is redirected to appropriate dashboard based on role

2. **Protected Routes:**
   - Frontend checks authentication status before rendering
   - Backend middleware validates token and role
   - Unauthorized access redirects to login or unauthorized page

3. **Logout:**
   - Frontend sends logout request to backend
   - Backend deletes current access token
   - Frontend clears localStorage
   - User is redirected to login page

### Role-Based Access

- **Admin users** can only access `/admin/dashboard` and admin routes
- **Regular users** can only access `/user/dashboard` and user routes
- Attempting to access unauthorized routes redirects to `/unauthorized`

## Customization

### Adding New Roles

1. Update the migration in [database/migrations/0001_01_01_000000_create_users_table.php](database/migrations/0001_01_01_000000_create_users_table.php:18)
2. Create new middleware in `app/Http/Middleware/`
3. Register middleware in [bootstrap/app.php](bootstrap/app.php:21-22)
4. Add protected routes in [routes/api.php](routes/api.php)
5. Update frontend [AuthContext.jsx](frontend/src/contexts/AuthContext.jsx) and create new dashboard pages

### Changing API URL

Update the baseURL in [frontend/src/services/api.js](frontend/src/services/api.js:4):

```javascript
baseURL: 'http://your-api-url/api',
```

## Troubleshooting

### CORS Issues

If you encounter CORS errors, ensure:
1. Laravel is running on `http://localhost:8000`
2. React is running on `http://localhost:3000`
3. CORS configuration in [config/cors.php](config/cors.php) is correct

### 401 Unauthorized Errors

- Check that the token is being stored in localStorage
- Verify the token is being sent in the Authorization header
- Ensure Laravel Sanctum is properly configured

### Migration Issues

If migrations fail, reset the database:

```bash
php artisan migrate:fresh --seed
```

## Security Notes

- Change default passwords in production
- Use HTTPS in production
- Set strong password requirements
- Implement rate limiting for login attempts
- Use environment variables for sensitive configuration
- Never commit `.env` file to version control

## Next Steps

- Add email verification
- Implement password reset functionality
- Add user profile management
- Implement refresh token rotation
- Add more granular permissions
- Create admin user management panel
