# Week 5, Day 1 Assignment: Express Endpoints from Scratch

An Express.js REST API for managing Kenyan cities with filtering, validation, CRUD operations, and proper HTTP status codes.

## How to Run

```bash
npm install
node server.js
```

Server runs on `http://localhost:3000`.

## API Endpoints & `curl` Examples

### 1. Get All Cities / Filter (`GET /api/cities`)

```bash
curl http://localhost:3000/api/cities
curl "http://localhost:3000/api/cities?county=mombasa"
curl "http://localhost:3000/api/cities?minPopulation=500000"
```

### 2. Get Single City (`GET /api/cities/:id`)

```bash
curl http://localhost:3000/api/cities/1
```

### 3. Create City (`POST /api/cities`)

```bash
curl -X POST http://localhost:3000/api/cities \
  -H "Content-Type: application/json" \
  -d '{"name": "Nanyuki", "county": "Laikipia", "population": 63792}'
```

### 4. Update City (`PATCH /api/cities/:id`)

```bash
curl -X PATCH http://localhost:3000/api/cities/1 \
  -H "Content-Type: application/json" \
  -d '{"population": 4500000}'
```

### 5. Delete City (`DELETE /api/cities/:id`)

```bash
curl -X DELETE http://localhost:3000/api/cities/3
curl -X DELETE http://localhost:3000/api/cities/999
```
