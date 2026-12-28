# Week 5, Day 2 Assignment: Middleware Mastery

Express.js API demonstrating custom logging (with password masking), API key authentication, centralized error handling (`AppError`), and rate limiting.

## How to Run

```bash
npm install
node server.js
```

## `curl` Test Commands

### Public Routes
```bash
curl http://localhost:3000/api/health
curl http://localhost:3000/api/cities
curl http://localhost:3000/api/cities/999
curl http://localhost:3000/api/broken-route
```

### Protected Routes (`x-api-key: mctaba-2026-secret-key`)
```bash
# Returns 401 (missing key)
curl -X POST http://localhost:3000/api/cities -H "Content-Type: application/json" -d '{"name":"Nanyuki","county":"Laikipia"}'

# Returns 201 (valid key)
curl -X POST http://localhost:3000/api/cities -H "Content-Type: application/json" -H "x-api-key: mctaba-2026-secret-key" -d '{"name":"Nanyuki","county":"Laikipia","population":63792}'

# Delete city
curl -X DELETE http://localhost:3000/api/cities/3 -H "x-api-key: mctaba-2026-secret-key"
```

### Password Masking in Logger
```bash
curl -X POST http://localhost:3000/api/auth/login -H "Content-Type: application/json" -d '{"email":"user@test.com","password":"mysecretpassword"}'
```
