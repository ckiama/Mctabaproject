# Week 3, Day 2 Assignment: Async JavaScript

Exercises and practical async utilities covering callbacks, Promises, `async/await`, `Promise.all`, `Promise.race`, `Promise.allSettled`, exponential backoff retries, and rate-limited concurrent fetching.

## How to Run

```bash
node callbacks-to-async.js
node race.js
node retry.js
```

## Sample Output

### `callbacks-to-async.js`

```text
=== readFile ===
Callback: Contents of data.txt
Promise: Contents of data.txt
Async/Await: Contents of data.txt
Error handling: File not found

=== getUser ===
Callback: { id: 1, name: 'Amina', email: 'amina@example.com' }
Promise: { id: 1, name: 'Amina', email: 'amina@example.com' }
Async/Await: { id: 1, name: 'Amina', email: 'amina@example.com' }
Error handling: Invalid user ID

=== saveToDb ===
Callback: { name: 'Amina', role: 'Developer', id: 451, saved: true }
Promise: { name: 'Amina', role: 'Developer', id: 50, saved: true }
Async/Await: { name: 'Amina', role: 'Developer', id: 637, saved: true }
Error handling: Name is required
```

### `race.js`

```text
=== Promise.all Results ===
Post: { userId: 1, id: 1, title: 'sunt aut facere repellat provident occaecati excepturi optio reprehenderit' }
User: { id: 1, name: 'Leanne Graham', email: 'Sincere@april.biz' }
Todo: { userId: 1, id: 1, title: 'delectus aut autem', completed: false }
All completed in: 657ms

=== Promise.race Winner ===
Fastest API: todos (160ms)

=== Individual Timings ===
posts: 529ms
users: 613ms
todos: 476ms

=== Promise.allSettled (with 1 failing URL) ===
posts: fulfilled (159ms)
users: fulfilled (451ms)
todos: fulfilled (455ms)
broken: rejected (broken failed with HTTP 404)
```

### `retry.js`

```text
Fetching https://jsonplaceholder.typicode.com/posts/1...
Attempt 1 of 3: Success!
Data: { userId: 1, id: 1, title: 'sunt aut facere repellat provident occaecati excepturi optio reprehenderit' }

Fetching https://jsonplaceholder.typicode.com/nonexistent...
Attempt 1 of 3 failed. Retrying in 1000ms...
Attempt 2 of 3 failed. Retrying in 2000ms...
Attempt 3 of 3 failed.
Error: Failed after 3 attempts (3616ms elapsed): HTTP 404

=== Bonus: rateLimitedFetch (10 URLs, maxConcurrent = 3) ===
Fetching 3 of 10 URLs...
Completed: 1/10
...
Completed: 10/10
Fetched post IDs in order: 1, 2, 3, 4, 5, 6, 7, 8, 9, 10
```
