# Week 3, Day 1 Assignment: Advanced JavaScript Patterns

Exercises and practical applications covering destructuring, spread/rest operators, chained array methods, closures (memoization), and `try/catch` retry handling.

## How to Run

```bash
node exercises.js
node pipeline.js
node fetcher.js
```

## Sample Output

### `exercises.js`

```text
=== DESTRUCTURING (5 Exercises) ===
1. Extract name & age: Amina 24
2. Rename to fullName: Amina
3. Default value role: student
4. Nested destructuring: Mombasa Mombasa
5. Array destructuring (1st & 3rd): Nairobi Kisumu

=== SPREAD (5 Exercises) ===
6. Merged array: [ 1, 2, 3, 4, 5, 6 ]
7. Original: { name: 'Wanjiku', score: 80 } | Updated copy: { name: 'Wanjiku', score: 95 }
8. Math.max(...numbers): 89
9. Merged object: { a: 1, b: 3, c: 4 }
10. Added start & end: [ 'apple', 'banana', 'mango', 'pineapple' ]

=== REST (5 Exercises) ===
11. sum(1, 2, 3, 4, 5): 15
12. greet: Hello Kamau, and welcome Amina, Brian, Lilian!
13. devName: Omondi | details: { language: 'JavaScript', city: 'Kisumu', level: 'Mid' }
14. head(10, 20, 30, 40): { first: 10, rest: [ 20, 30, 40 ] }
15. First: Nairobi, remaining: 3

=== BONUS: MEMOIZATION ===
Cache MISS for args: [5] — computing...
Result: 120
Cache HIT for args: [5]
Result: 120
Cache MISS for args: [6] — computing...
Result: 720
Cache HIT for args: [6]
Result: 720
```

### `pipeline.js`

```text
Top listings in Westlands under KES 5,000:
1. ⭐ 4.8 — Cozy Studio Westlands (KES 3,500/night) — wifi, kitchen, parking
2. ⭐ 4.5 — Artist Loft Westlands (KES 4,500/night) — wifi, kitchen
3. ⭐ 4.1 — Backpacker Hostel Westlands (KES 800/night) — wifi

Top listings in Kilimani under KES 10,000:
1. ⭐ 4.9 — Modern Apartment Kilimani (KES 6,000/night) — wifi, pool, gym, kitchen
```

### `fetcher.js`

```text
Attempt 1 of 3 for https://jsonplaceholder.typicode.com/posts/1...
✅ Success: { userId: 1, id: 1, title: '...', body: '...' }

Attempt 1 of 3 for https://jsonplaceholder.typicode.com/invalid-endpoint-that-404s...
Attempt 2 of 3 for https://jsonplaceholder.typicode.com/invalid-endpoint-that-404s...
Attempt 3 of 3 for https://jsonplaceholder.typicode.com/invalid-endpoint-that-404s...
❌ Failed: {
  success: false,
  error: 'Failed after 3 attempts',
  url: 'https://jsonplaceholder.typicode.com/invalid-endpoint-that-404s',
  attempts: 3
}
```
