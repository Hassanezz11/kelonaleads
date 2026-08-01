# API Testing Guide

Quick reference for testing the authentication API endpoints using tools like Postman, Insomnia, or cURL.

## Base URL

```
http://localhost:8000/api
```

## 1. Register a New User

**Endpoint:** `POST /register`

**Headers:**
```
Content-Type: application/json
Accept: application/json
```

**Request Body:**
```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123",
  "password_confirmation": "password123",
  "role": "user"
}
```

**Response (201):**
```json
{
  "message": "Registration successful",
  "user": {
    "id": 1,
    "name": "John Doe",
    "email": "john@example.com",
    "role": "user"
  },
  "token": "1|xxxxxxxxxxxxxxxxxxxxx"
}
```

**cURL Example:**
```bash
curl -X POST http://localhost:8000/api/register \
  -H "Content-Type: application/json" \
  -H "Accept: application/json" \
  -d '{
    "name": "John Doe",
    "email": "john@example.com",
    "password": "password123",
    "password_confirmation": "password123",
    "role": "user"
  }'
```

## 2. Login

**Endpoint:** `POST /login`

**Headers:**
```
Content-Type: application/json
Accept: application/json
```

**Request Body:**
```json
{
  "email": "admin@example.com",
  "password": "password"
}
```

**Response (200):**
```json
{
  "message": "Login successful",
  "user": {
    "id": 1,
    "name": "Admin User",
    "email": "admin@example.com",
    "role": "admin"
  },
  "token": "2|xxxxxxxxxxxxxxxxxxxxx"
}
```

**cURL Example:**
```bash
curl -X POST http://localhost:8000/api/login \
  -H "Content-Type: application/json" \
  -H "Accept: application/json" \
  -d '{
    "email": "admin@example.com",
    "password": "password"
  }'
```

## 3. Get Current User

**Endpoint:** `GET /me`

**Headers:**
```
Content-Type: application/json
Accept: application/json
Authorization: Bearer {your_token}
```

**Response (200):**
```json
{
  "user": {
    "id": 1,
    "name": "Admin User",
    "email": "admin@example.com",
    "role": "admin"
  }
}
```

**cURL Example:**
```bash
curl -X GET http://localhost:8000/api/me \
  -H "Content-Type: application/json" \
  -H "Accept: application/json" \
  -H "Authorization: Bearer 2|xxxxxxxxxxxxxxxxxxxxx"
```

## 4. Logout

**Endpoint:** `POST /logout`

**Headers:**
```
Content-Type: application/json
Accept: application/json
Authorization: Bearer {your_token}
```

**Response (200):**
```json
{
  "message": "Logout successful"
}
```

**cURL Example:**
```bash
curl -X POST http://localhost:8000/api/logout \
  -H "Content-Type: application/json" \
  -H "Accept: application/json" \
  -H "Authorization: Bearer 2|xxxxxxxxxxxxxxxxxxxxx"
```

## 5. Access Admin Dashboard

**Endpoint:** `GET /admin/dashboard`

**Headers:**
```
Content-Type: application/json
Accept: application/json
Authorization: Bearer {admin_token}
```

**Response (200):**
```json
{
  "message": "Welcome to Admin Dashboard",
  "user": {
    "id": 1,
    "name": "Admin User",
    "email": "admin@example.com",
    "role": "admin"
  }
}
```

**Response (403) - If not admin:**
```json
{
  "message": "Unauthorized. Admin access required."
}
```

**cURL Example:**
```bash
curl -X GET http://localhost:8000/api/admin/dashboard \
  -H "Content-Type: application/json" \
  -H "Accept: application/json" \
  -H "Authorization: Bearer 2|xxxxxxxxxxxxxxxxxxxxx"
```

## 6. Access User Dashboard

**Endpoint:** `GET /user/dashboard`

**Headers:**
```
Content-Type: application/json
Accept: application/json
Authorization: Bearer {user_token}
```

**Response (200):**
```json
{
  "message": "Welcome to User Dashboard",
  "user": {
    "id": 2,
    "name": "Normal User",
    "email": "user@example.com",
    "role": "user"
  }
}
```

**Response (403) - If not user:**
```json
{
  "message": "Unauthorized. User access required."
}
```

**cURL Example:**
```bash
curl -X GET http://localhost:8000/api/user/dashboard \
  -H "Content-Type: application/json" \
  -H "Accept: application/json" \
  -H "Authorization: Bearer 3|xxxxxxxxxxxxxxxxxxxxx"
```

## Error Responses

### Validation Error (422)
```json
{
  "message": "The email has already been taken. (and 1 more error)",
  "errors": {
    "email": [
      "The email has already been taken."
    ],
    "password": [
      "The password field confirmation does not match."
    ]
  }
}
```

### Unauthorized (401)
```json
{
  "message": "Unauthenticated."
}
```

### Forbidden (403)
```json
{
  "message": "Unauthorized. Admin access required."
}
```

### Invalid Credentials (422)
```json
{
  "message": "The provided credentials are incorrect.",
  "errors": {
    "email": [
      "The provided credentials are incorrect."
    ]
  }
}
```

## Testing Workflow

1. **Register a new user** or use seeded credentials
2. **Login** to get authentication token
3. **Copy the token** from the response
4. **Use the token** in the Authorization header for protected routes
5. **Test role-based access** by trying to access admin routes with user token and vice versa
6. **Logout** when finished

## Postman Collection

You can create a Postman collection with these requests for easier testing. Remember to:

1. Create an environment variable for `base_url` = `http://localhost:8000/api`
2. Create an environment variable for `token` to store the authentication token
3. Use `{{base_url}}` and `{{token}}` in your requests

## Default Test Credentials

After running the seeder:

**Admin Account:**
- Email: `admin@example.com`
- Password: `password`

**User Account:**
- Email: `user@example.com`
- Password: `password`
