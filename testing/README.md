# Lesson 4: Introduction to Testing

A complete reference implementation for automated testing with **Vitest**, **Express**, **Supertest**, and **React Testing Library**.

---

## 📁 Project Structure

```text
testing/
├── src/
│   ├── components/
│   │   ├── Counter.jsx            # Interactive stateful component
│   │   ├── Counter.test.jsx       # Event testing with fireEvent
│   │   ├── Greeting.jsx           # Conditional rendering component
│   │   └── Greeting.test.jsx      # Rendering & query tests
│   └── test/
│       └── setup.js               # @testing-library/jest-dom matchers
├── tests/
│   └── products.test.js           # API integration tests with supertest
├── utils/
│   ├── delivery.js                # Pure calculation functions
│   ├── delivery.test.js           # Boundary & error throwing tests
│   ├── validators.js              # Pure validation functions
│   └── validators.test.js         # Regex & password strength tests
├── app.js                         # Express application (separated from listen)
├── server.js                      # Server startup entrypoint
├── package.json                   # Dependencies and scripts
└── vitest.config.js               # Vitest + jsdom + React plugin config
```

---

## 🚀 Available Scripts

### 1. Run all tests once
```bash
npm run test:run
```

### 2. Run in interactive watch mode
Tests will automatically re-run whenever you edit and save any file:
```bash
npm test
```

### 3. Start the Express server
Starts the backend on `http://localhost:5000`:
```bash
npm start
```

---

## 🧪 Summary of Covered Testing Concepts

| Level | Target | Tools | Key Concept Tested |
| :--- | :--- | :--- | :--- |
| **Unit** | `delivery.js` | Vitest | Numeric thresholds, calculations, error assertions with `.toThrow()` |
| **Unit** | `validators.js` | Vitest | Regex testing, arrays matchers (`.toContain()`, `.toHaveLength()`) |
| **Integration** | `app.js` | Supertest | HTTP status codes (`200`, `201`, `204`, `400`, `404`), payloads, `beforeEach` state reset |
| **Component** | `Greeting.jsx` | React Testing Library | Accessible queries (`getByText`, `queryByText`), DOM presence |
| **Component** | `Counter.jsx` | React Testing Library | Simulating user interactions with `fireEvent.click()` |

---

## 💡 Best Practices Demonstrated

1. **Separation of Concerns for Testing**:
   - `app.js` defines and exports the Express app without listening on a port.
   - `server.js` imports `app` and calls `.listen(PORT)`.
   - This allows `supertest` to test endpoints directly in-memory without blocking local ports.

2. **Test Isolation**:
   - In [tests/products.test.js](file:///d:/Mctaba/Mctaba-projects/testing/tests/products.test.js), `beforeEach(() => resetProducts())` resets the in-memory array before each test case, preventing test cross-contamination (e.g., product deletions).

3. **Behavior-Driven Component Testing**:
   - React components are tested from the user's perspective (rendered text, visible buttons) rather than internal state variables.

