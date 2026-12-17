// Week 3, Day 1 Assignment — Task 1: Destructuring, Spread, and Rest
// Plus Bonus Challenge: Memoization

console.log("=== DESTRUCTURING (5 Exercises) ===");

// 1. Extract name and age from an object into variables
const person1 = { name: "Amina", age: 24, city: "Nairobi" };
const { name, age } = person1;
console.log("1. Extract name & age:", name, age);

// 2. Rename name to fullName during destructuring
const { name: fullName } = person1;
console.log("2. Rename to fullName:", fullName);

// 3. Destructure with a default value
const person2 = { name: "Brian" };
const { role = "student" } = person2;
console.log("3. Default value role:", role);

// 4. Destructure a nested object
const person3 = {
  name: "Lilian",
  address: { city: "Mombasa", county: "Mombasa", zip: "80100" },
};
const {
  address: { city, county },
} = person3;
console.log("4. Nested destructuring:", city, county);

// 5. Array destructuring: extract 1st and 3rd items, skipping the 2nd
const cities = ["Nairobi", "Mombasa", "Kisumu", "Nakuru"];
const [firstCity, , thirdCity] = cities;
console.log("5. Array destructuring (1st & 3rd):", firstCity, thirdCity);

console.log("\n=== SPREAD (5 Exercises) ===");

// 6. Merge two arrays into one
const arr1 = [1, 2, 3];
const arr2 = [4, 5, 6];
const mergedArray = [...arr1, ...arr2];
console.log("6. Merged array:", mergedArray);

// 7. Shallow copy an object and change one property without mutating the original
const originalUser = { name: "Wanjiku", score: 80 };
const updatedUser = { ...originalUser, score: 95 };
console.log("7. Original:", originalUser, "| Updated copy:", updatedUser);

// 8. Pass array elements as function arguments using spread
const numbers = [12, 45, 7, 89, 23];
const maxNum = Math.max(...numbers);
console.log("8. Math.max(...numbers):", maxNum);

// 9. Merge two objects, with the second overriding shared keys
const objA = { a: 1, b: 2 };
const objB = { b: 3, c: 4 };
const mergedObj = { ...objA, ...objB };
console.log("9. Merged object:", mergedObj);

// 10. Add items to the beginning and end of an array without push/unshift
const middle = ["banana", "mango"];
const fruits = ["apple", ...middle, "pineapple"];
console.log("10. Added start & end:", fruits);

console.log("\n=== REST (5 Exercises) ===");

// 11. Function sum(...numbers) accepting any number of arguments
function sum(...nums) {
  return nums.reduce((total, n) => total + n, 0);
}
console.log("11. sum(1, 2, 3, 4, 5):", sum(1, 2, 3, 4, 5));

// 12. Function taking a first parameter and collecting the rest
function greet(first, ...others) {
  return `Hello ${first}, and welcome ${others.join(", ")}!`;
}
console.log("12. greet:", greet("Kamau", "Amina", "Brian", "Lilian"));

// 13. Destructure an object keeping specific keys and collecting the rest
const developer = { devName: "Omondi", language: "JavaScript", city: "Kisumu", level: "Mid" };
const { devName, ...details } = developer;
console.log("13. devName:", devName, "| details:", details);

// 14. Function head(first, ...rest) returning first element and remaining array
function head(first, ...rest) {
  return { first, rest };
}
console.log("14. head(10, 20, 30, 40):", head(10, 20, 30, 40));

// 15. Function logging first argument and counting the remaining
function logFirstAndCount(first, ...remaining) {
  console.log(`15. First: ${first}, remaining: ${remaining.length}`);
}
logFirstAndCount("Nairobi", "Mombasa", "Kisumu", "Eldoret");

console.log("\n=== BONUS: MEMOIZATION ===");

// Wraps a function in a closure that caches results by serialized arguments.
function memoize(fn) {
  const cache = new Map();
  return function (...args) {
    const key = JSON.stringify(args);
    if (cache.has(key)) {
      console.log(`Cache HIT for args: ${key}`);
      return cache.get(key);
    }
    console.log(`Cache MISS for args: ${key} — computing...`);
    const result = fn(...args);
    cache.set(key, result);
    return result;
  };
}

function factorial(n) {
  if (n <= 1) return 1;
  return n * factorial(n - 1);
}

const fastFactorial = memoize(factorial);
console.log("Result:", fastFactorial(5));
console.log("Result:", fastFactorial(5));
console.log("Result:", fastFactorial(6));
console.log("Result:", fastFactorial(6));
