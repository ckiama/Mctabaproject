// Week 2, Day 1 Assignment: JavaScript Fundamentals Drills

// ==========================================
// Task 1: Five Classic Functions
// ==========================================

// Prints numbers 1 to n, replacing multiples of 3 with "Fizz",
// multiples of 5 with "Buzz", and multiples of both with "FizzBuzz".
function fizzBuzz(n) {
  const result = [];
  for (let i = 1; i <= n; i++) {
    if (i % 15 === 0) {
      result.push("FizzBuzz");
    } else if (i % 3 === 0) {
      result.push("Fizz");
    } else if (i % 5 === 0) {
      result.push("Buzz");
    } else {
      result.push(i);
    }
  }
  console.log(`fizzBuzz(${n}): ${result.join(", ")}`);
}

// Reverses a string by splitting into characters, reversing, and joining back.
function reverseString(str) {
  return str.split("").reverse().join("");
}

// Checks if a string reads the same forwards and backwards (case-insensitive).
function isPalindrome(str) {
  const cleaned = str.toLowerCase();
  return cleaned === reverseString(cleaned);
}

// Finds and returns the largest number in an array.
function findLargest(arr) {
  let largest = arr[0];
  for (let i = 1; i < arr.length; i++) {
    if (arr[i] > largest) {
      largest = arr[i];
    }
  }
  return largest;
}

// Counts the number of vowels (a, e, i, o, u) in a string.
function countVowels(str) {
  const vowels = "aeiou";
  let count = 0;
  for (const char of str.toLowerCase()) {
    if (vowels.includes(char)) {
      count++;
    }
  }
  return count;
}

console.log("=== Task 1: Five Classic Functions ===");
fizzBuzz(15);
fizzBuzz(5);

console.log('reverseString("nairobi"):', reverseString("nairobi"));
console.log('reverseString("Mombasa"):', reverseString("Mombasa"));

console.log('isPalindrome("Racecar"):', isPalindrome("Racecar"));
console.log('isPalindrome("hello"):', isPalindrome("hello"));

console.log("findLargest([10, 45, 2, 67, 23]):", findLargest([10, 45, 2, 67, 23]));
console.log("findLargest([-5, -1, -20, -3]):", findLargest([-5, -1, -20, -3]));

console.log('countVowels("JavaScript"):', countVowels("JavaScript"));
console.log('countVowels("Nairobi"):', countVowels("Nairobi"));

// ==========================================
// Task 2: Kenyan County Object
// ==========================================

const nairobi = {
  name: "Nairobi",
  capital: "Nairobi City",
  population: 4397073,
  area: 696, // km²
  borders: ["Kiambu", "Machakos", "Kajiado"],
};

const kisumu = {
  name: "Kisumu",
  capital: "Kisumu City",
  population: 1155574,
  area: 2085, // km²
  borders: ["Siaya", "Vihiga", "Nandi", "Kericho", "Nyamira", "Homa Bay"],
};

// Formats a number with commas for readability.
function formatPopulation(num) {
  return num.toLocaleString("en-US");
}

// Returns a formatted summary string for a county.
function displayCounty(county) {
  return `${county.name} County | Capital: ${county.capital} | Population: ${formatPopulation(county.population)} | Area: ${county.area} km²`;
}

// Builds a grammatically correct list of bordering counties with "and" before the last item.
function bordersString(county) {
  const { borders } = county;
  if (borders.length === 0) return `${county.name} has no listed borders`;
  if (borders.length === 1) return `${county.name} borders ${borders[0]}`;

  const allButLast = borders.slice(0, -1).join(", ");
  const last = borders[borders.length - 1];
  return `${county.name} borders ${allButLast}, and ${last}`;
}

console.log("\n=== Task 2: Kenyan County Object ===");
console.log(displayCounty(nairobi));
console.log(bordersString(nairobi));
console.log(displayCounty(kisumu));
console.log(bordersString(kisumu));

// ==========================================
// Task 3: Matatu Route System
// ==========================================

const routes = [
  { name: "Route 11 - Eastleigh", fare: 50, stops: ["CBD", "Pangani", "Eastleigh", "Mathare"] },
  { name: "Route 23 - Langata", fare: 80, stops: ["CBD", "Uhuru Gardens", "Langata", "Karen"] },
  { name: "Route 33 - Rongai", fare: 100, stops: ["CBD", "Langata", "Ongata Rongai", "Rimpa"] },
  { name: "Route 34 - South B", fare: 40, stops: ["CBD", "South B", "South C", "Nairobi West"] },
  { name: "Route 44 - Buruburu", fare: 50, stops: ["CBD", "Jogoo Road", "Hamza", "Buruburu"] },
  { name: "Route 46 - Donholm", fare: 60, stops: ["CBD", "Jogoo Road", "Donholm", "Kayole"] },
  { name: "Route 58 - Kikuyu", fare: 120, stops: ["CBD", "Westlands", "Kinoo", "Kikuyu"] },
  { name: "Route 100 - Githurai", fare: 70, stops: ["CBD", "Thika Road", "Roysambu", "Githurai"] },
  { name: "Route 125 - Thika", fare: 200, stops: ["CBD", "Thika Road", "Ruiru", "Juja", "Thika"] },
  { name: "Route 14 - Westlands", fare: 30, stops: ["CBD", "University Way", "Museum Hill", "Westlands"] },
];

// Finds the route with the lowest fare using reduce.
function cheapestRoute(routes) {
  const cheapest = routes.reduce((min, r) => (r.fare < min.fare ? r : min));
  return `Cheapest: ${cheapest.name} at KES ${cheapest.fare}`;
}

// Filters routes to those that include the given stop.
function routesThroughStop(routes, stop) {
  return routes.filter((r) => r.stops.includes(stop));
}

// Sums the fares for all named routes in a journey.
function journeyFare(routes, routeNames) {
  return routeNames.reduce((total, name) => {
    const found = routes.find((r) => r.name === name);
    return found ? total + found.fare : total;
  }, 0);
}

console.log("\n=== Task 3: Matatu Route System ===");
console.log(cheapestRoute(routes));

const westlandsRoutes = routesThroughStop(routes, "Westlands");
console.log(
  "Routes through Westlands:",
  westlandsRoutes.map((r) => r.name).join(", ")
);

const totalFare = journeyFare(routes, ["Route 14 - Westlands", "Route 58 - Kikuyu"]);
console.log(`Journey fare (Westlands → Kikuyu): KES ${totalFare}`);

// ==========================================
// Bonus Challenge: numberToWords(amount)
// ==========================================

// Converts an integer between 1 and 9,999,999 into Kenyan shilling words.
function numberToWords(amount) {
  if (amount < 1 || amount > 9999999 || !Number.isInteger(amount)) {
    return "Please enter a whole number between 1 and 9,999,999";
  }

  const ones = [
    "", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine",
    "ten", "eleven", "twelve", "thirteen", "fourteen", "fifteen", "sixteen",
    "seventeen", "eighteen", "nineteen",
  ];
  const tens = [
    "", "", "twenty", "thirty", "forty", "fifty", "sixty", "seventy", "eighty", "ninety",
  ];

  // Helper to convert a number from 1 to 999 into words.
  function convertHundreds(n) {
    let words = "";
    if (n >= 100) {
      words += ones[Math.floor(n / 100)] + " hundred";
      n %= 100;
      if (n > 0) words += " and ";
    }
    if (n >= 20) {
      words += tens[Math.floor(n / 10)];
      if (n % 10 > 0) words += "-" + ones[n % 10];
    } else if (n > 0) {
      words += ones[n];
    }
    return words;
  }

  const parts = [];
  const millions = Math.floor(amount / 1000000);
  const thousands = Math.floor((amount % 1000000) / 1000);
  const remainder = amount % 1000;

  if (millions > 0) {
    parts.push(convertHundreds(millions) + " million");
  }
  if (thousands > 0) {
    parts.push(convertHundreds(thousands) + " thousand");
  }
  if (remainder > 0) {
    parts.push(convertHundreds(remainder));
  }

  const unit = amount === 1 ? "shilling" : "shillings";
  return `${parts.join(" ")} ${unit}`;
}

console.log("\n=== Bonus Challenge: numberToWords ===");
console.log("1500 →", numberToWords(1500));
console.log("250 →", numberToWords(250));
console.log("42 →", numberToWords(42));
console.log("1000000 →", numberToWords(1000000));
console.log("9999999 →", numberToWords(9999999));
