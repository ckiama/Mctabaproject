// Week 3, Day 2 Assignment — Task 1: Callback -> Promise -> Async/Await

// ==========================================
// Original Callback-Based Functions
// ==========================================

// 1. Simulates reading a file
function readFile(filename, callback) {
  setTimeout(() => {
    if (filename === "missing.txt") callback(new Error("File not found"), null);
    else callback(null, `Contents of ${filename}`);
  }, 500);
}

// 2. Simulates fetching a user
function getUser(userId, callback) {
  setTimeout(() => {
    if (userId <= 0) callback(new Error("Invalid user ID"), null);
    else callback(null, { id: userId, name: "Amina", email: "amina@example.com" });
  }, 300);
}

// 3. Simulates saving to database
function saveToDb(data, callback) {
  setTimeout(() => {
    if (!data.name) callback(new Error("Name is required"), null);
    else callback(null, { ...data, id: Math.floor(Math.random() * 1000), saved: true });
  }, 400);
}

// ==========================================
// Promise-Based Wrappers
// ==========================================

// Wraps readFile in a Promise that resolves with file contents or rejects on error.
function readFilePromise(filename) {
  return new Promise((resolve, reject) => {
    readFile(filename, (err, data) => {
      if (err) reject(err);
      else resolve(data);
    });
  });
}

// Wraps getUser in a Promise that resolves with the user object or rejects on invalid ID.
function getUserPromise(userId) {
  return new Promise((resolve, reject) => {
    getUser(userId, (err, user) => {
      if (err) reject(err);
      else resolve(user);
    });
  });
}

// Wraps saveToDb in a Promise that resolves with the saved record or rejects if name is missing.
function saveToDbPromise(data) {
  return new Promise((resolve, reject) => {
    saveToDb(data, (err, saved) => {
      if (err) reject(err);
      else resolve(saved);
    });
  });
}

// ==========================================
// Tests: Callback, Promise, and Async/Await
// ==========================================

function testReadFile() {
  return new Promise((resolve) => {
    console.log("=== readFile ===");
    readFile("data.txt", (err, data) => {
      console.log("Callback:", err ? err.message : data);

      readFilePromise("data.txt")
        .then((res) => console.log("Promise:", res))
        .catch((e) => console.log("Promise error:", e.message))
        .then(async () => {
          try {
            const asyncRes = await readFilePromise("data.txt");
            console.log("Async/Await:", asyncRes);
          } catch (e) {
            console.log("Async/Await error:", e.message);
          }

          try {
            await readFilePromise("missing.txt");
          } catch (e) {
            console.log("Error handling:", e.message);
          }
          resolve();
        });
    });
  });
}

function testGetUser() {
  return new Promise((resolve) => {
    console.log("\n=== getUser ===");
    getUser(1, (err, user) => {
      console.log("Callback:", err ? err.message : user);

      getUserPromise(1)
        .then((res) => console.log("Promise:", res))
        .catch((e) => console.log("Promise error:", e.message))
        .then(async () => {
          try {
            const asyncRes = await getUserPromise(1);
            console.log("Async/Await:", asyncRes);
          } catch (e) {
            console.log("Async/Await error:", e.message);
          }

          try {
            await getUserPromise(0);
          } catch (e) {
            console.log("Error handling:", e.message);
          }
          resolve();
        });
    });
  });
}

function testSaveToDb() {
  return new Promise((resolve) => {
    console.log("\n=== saveToDb ===");
    const sampleData = { name: "Amina", role: "Developer" };

    saveToDb(sampleData, (err, saved) => {
      console.log("Callback:", err ? err.message : saved);

      saveToDbPromise(sampleData)
        .then((res) => console.log("Promise:", res))
        .catch((e) => console.log("Promise error:", e.message))
        .then(async () => {
          try {
            const asyncRes = await saveToDbPromise(sampleData);
            console.log("Async/Await:", asyncRes);
          } catch (e) {
            console.log("Async/Await error:", e.message);
          }

          try {
            await saveToDbPromise({});
          } catch (e) {
            console.log("Error handling:", e.message);
          }
          resolve();
        });
    });
  });
}

async function runAll() {
  await testReadFile();
  await testGetUser();
  await testSaveToDb();
}

runAll();
