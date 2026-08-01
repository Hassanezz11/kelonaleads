# Quick Start Guide

Get your authentication system up and running in minutes!

## Prerequisites

- PHP 8.2 or higher
- Composer
- Node.js 18 or higher
- npm or yarn

## Backend Setup (5 steps)

```bash
# 1. Install PHP dependencies
composer install

# 2. Setup environment
cp .env.example .env
php artisan key:generate

# 3. Create database (SQLite)
touch database/database.sqlite

# 4. Run migrations and seed data
php artisan migrate --seed

# 5. Start Laravel server
php artisan serve
```

Backend will be running at: `http://localhost:8000`

## Frontend Setup (3 steps)

Open a new terminal and run:

```bash
# 1. Navigate to frontend directory
cd frontend

# 2. Install dependencies
npm install

# 3. Start development server
npm run dev
```

Frontend will be running at: `http://localhost:3000`

## Test It Out

1. Open your browser and go to `http://localhost:3000`
2. Click "Login" and use these credentials:

### Admin Login
- Email: `admin@example.com`
- Password: `password`

### User Login
- Email: `user@example.com`
- Password: `password`

## What You Get

- **Admin Dashboard** - Full administrative access
- **User Dashboard** - Regular user interface
- **Protected Routes** - Automatic role-based access control
- **Token Authentication** - Secure JWT-based auth with Laravel Sanctum
- **React Frontend** - Modern SPA with React Router

## Common Commands

### Backend

```bash
# Reset database
php artisan migrate:fresh --seed

# Create a new user manually
php artisan tinker
>>> \App\Models\User::create(['name' => 'Test', 'email' => 'test@test.com', 'password' => bcrypt('password'), 'role' => 'user'])

# Clear cache
php artisan cache:clear
php artisan config:clear
```

### Frontend

```bash
# Build for production
npm run build

# Run linter
npm run lint
```

## Troubleshooting

### Port already in use?

**Laravel (8000):**
```bash
php artisan serve --port=8001
```
Then update `frontend/src/services/api.js` baseURL to `http://localhost:8001/api`

**React (3000):**
```bash
npm run dev -- --port 3001
```
Then update `config/cors.php` allowed_origins to include the new port

### CORS errors?

Make sure both servers are running and the URLs match:
- Laravel: `http://localhost:8000`
- React: `http://localhost:3000`

### Database errors?

```bash
php artisan migrate:fresh --seed
```

## Next Steps

- Read [AUTH_SETUP.md](AUTH_SETUP.md) for detailed documentation
- Check [API_TESTING.md](API_TESTING.md) for API endpoint examples
- Customize the dashboards in `frontend/src/pages/`
- Add more features to the API in `app/Http/Controllers/Api/`

## File Structure Overview

```
project/
├── app/                          # Laravel application
│   ├── Http/Controllers/Api/     # API controllers
│   ├── Http/Middleware/          # Custom middleware
│   └── Models/                   # Database models
├── database/
│   ├── migrations/               # Database migrations
│   └── seeders/                  # Database seeders
├── routes/
│   └── api.php                   # API routes
└── frontend/                     # React application
    ├── src/
    │   ├── components/           # React components
    │   ├── contexts/             # React contexts
    │   ├── pages/                # Page components
    │   └── services/             # API services
    └── package.json
```

## Support

If you encounter any issues:
1. Check that both servers are running
2. Verify the database has been migrated and seeded
3. Clear browser localStorage if you see auth issues
4. Check the browser console and Laravel logs for errors

Happy coding!
