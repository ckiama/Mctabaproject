// ==========================================
// Task 1: Tip Calculator
// ==========================================

// This function figures out how much each person owes for a meal, including the tip.
// First it checks for bad inputs like zero people or a negative bill, then it picks
// the right tip rate (defaulting to "good" if something weird is passed in) and splits the total.
function calculateTip(billAmount, numberOfPeople, serviceQuality) {
  if (numberOfPeople <= 0) {
    return { error: "Number of people must be at least 1" };
  }
  if (billAmount < 0) {
    return { error: "Bill amount cannot be negative" };
  }

  const tipRates = {
    poor: 0.1,
    good: 0.15,
    excellent: 0.2,
  };

  // Fall back to "good" (15%) if the service quality isn't one of our three options
  const quality = tipRates[serviceQuality] !== undefined ? serviceQuality : "good";
  const tipRate = tipRates[quality];

  const totalTip = billAmount * tipRate;
  const totalBill = billAmount + totalTip;
  const tipPerPerson = totalTip / numberOfPeople;
  const totalPerPerson = totalBill / numberOfPeople;

  return {
    tipPerPerson,
    totalPerPerson,
    totalBill,
  };
}

// Helper to print out the tip calculation nicely in KES
function printTipResult(billAmount, numberOfPeople, serviceQuality) {
  const result = calculateTip(billAmount, numberOfPeople, serviceQuality);
  if (result.error) {
    console.log(`Bill: KES ${billAmount.toLocaleString()} | People: ${numberOfPeople}`);
    console.log(`Error: ${result.error}\n`);
    return;
  }

  console.log(`Bill: KES ${billAmount.toLocaleString()} | People: ${numberOfPeople} | Service: ${serviceQuality}`);
  console.log(
    `Tip per person: KES ${result.tipPerPerson.toLocaleString()} | Total per person: KES ${result.totalPerPerson.toLocaleString()} | Total: KES ${result.totalBill.toLocaleString()}\n`
  );
}

console.log("=== Task 1: Tip Calculator ===");
printTipResult(5000, 4, "excellent");
printTipResult(1200, 0, "good");
printTipResult(3000, 3, "average"); // tests invalid serviceQuality fallback


// ==========================================
// Task 2: Grade Calculator
// ==========================================

// This function takes a list of scores with their weights, makes sure the weights
// actually add up to 1.0 (allowing a tiny rounding difference), and then calculates
// the weighted average, letter grade, and whether the student passed or failed.
function calculateGrade(scores) {
  const totalWeight = scores.reduce((sum, item) => sum + item.weight, 0);

  // Check if weights are within 0.01 of 1.0
  if (Math.abs(totalWeight - 1.0) > 0.01) {
    return { error: `Weights must add up to 1.0 (got ${totalWeight.toFixed(2)})` };
  }

  const weightedAverage = scores.reduce((sum, item) => sum + item.score * item.weight, 0);
  const roundedAverage = Math.round(weightedAverage * 10) / 10;

  let letterGrade;
  if (roundedAverage >= 70) {
    letterGrade = "A";
  } else if (roundedAverage >= 60) {
    letterGrade = "B";
  } else if (roundedAverage >= 50) {
    letterGrade = "C";
  } else if (roundedAverage >= 40) {
    letterGrade = "D";
  } else {
    letterGrade = "F";
  }

  const status = roundedAverage >= 40 ? "Pass" : "Fail";

  return {
    weightedAverage: roundedAverage,
    letterGrade,
    status,
  };
}

// Helper to format and log the grade results
function printGradeResult(scores) {
  const summary = scores
    .map((s) => `${s.name} (${s.score}, ${Math.round(s.weight * 100)}%)`)
    .join(", ");
  console.log(`Scores: ${summary}`);

  const result = calculateGrade(scores);
  if (result.error) {
    console.log(`Error: ${result.error}\n`);
    return;
  }

  console.log(
    `Weighted Average: ${result.weightedAverage} | Grade: ${result.letterGrade} | Status: ${result.status}\n`
  );
}

console.log("=== Task 2: Grade Calculator ===");
printGradeResult([
  { name: "Exam", score: 85, weight: 0.4 },
  { name: "Assignment", score: 90, weight: 0.3 },
  { name: "Project", score: 78, weight: 0.3 },
]);
printGradeResult([
  { name: "Exam", score: 35, weight: 0.5 },
  { name: "Assignment", score: 30, weight: 0.5 },
]);


// ==========================================
// Task 3: Password Strength Checker
// ==========================================

// This function checks a password against five rules: length, uppercase, lowercase,
// numbers, and special characters. Each rule passed adds 1 point, and anything
// missing gets added to a list so the user knows what to fix.
function checkPasswordStrength(password) {
  const missing = [];
  let score = 0;

  if (password.length >= 8) {
    score++;
  } else {
    missing.push("At least 8 characters");
  }

  if (/[A-Z]/.test(password)) {
    score++;
  } else {
    missing.push("Uppercase letter");
  }

  if (/[a-z]/.test(password)) {
    score++;
  } else {
    missing.push("Lowercase letter");
  }

  if (/[0-9]/.test(password)) {
    score++;
  } else {
    missing.push("Number");
  }

  if (/[!@#$%^&*()_+\-=]/.test(password)) {
    score++;
  } else {
    missing.push("Special character");
  }

  let strength;
  if (score <= 2) {
    strength = "Weak";
  } else if (score === 3) {
    strength = "Medium";
  } else {
    strength = "Strong";
  }

  return { strength, score, missing };
}

// Helper to display the password check clearly
function printPasswordResult(password) {
  const result = checkPasswordStrength(password);
  console.log(`Password: "${password}"`);
  console.log(`Strength: ${result.strength} (${result.score}/5)`);
  console.log(`Missing: ${result.missing.length > 0 ? result.missing.join(", ") : "None"}\n`);
}

console.log("=== Task 3: Password Strength Checker ===");
printPasswordResult("hello");
printPasswordResult("MyP@ssw0rd!");
printPasswordResult("Pass1234");


// ==========================================
// Bonus Challenge: Nairobi Tech Meetup Adventure
// ==========================================

// Each function below represents a scene in a short text adventure set in Nairobi.
// You start at Kencom trying to make it to a tech meetup in Westlands on time,
// and each choice branches into different scenes with winning or losing endings.

function startGame(firstChoice) {
  console.log("=== Bonus: Nairobi Tech Meetup Adventure ===");
  console.log("You are at Kencom bus stage in Nairobi CBD. Your tech meetup in Westlands starts in 30 minutes!");
  console.log("Choice 1: Hop on a matatu ('matatu') | Choice 2: Walk to the boda boda stage ('boda')\n");

  if (firstChoice === "matatu") {
    boardMatatu("expressway");
  } else {
    takeBoda("shortcut");
  }
}

function boardMatatu(routeChoice) {
  console.log("You board a noisy matatu blasting arbantone. Traffic ahead looks heavy.");
  console.log("Decision: Take the Nairobi Expressway ('expressway') or Waiyaki Way ('waiyaki')?\n");

  if (routeChoice === "expressway") {
    exitExpressway("walk");
  } else {
    stuckInTraffic("wait");
  }
}

function takeBoda(pathChoice) {
  console.log("You find a boda boda rider near Jeevanjee Gardens.");
  console.log("Decision: Take the Museum Hill shortcut ('shortcut') or main road ('main')?\n");

  if (pathChoice === "shortcut") {
    museumHillCheck("helmet");
  } else {
    stuckInTraffic("bail");
  }
}

function exitExpressway(finalMove) {
  console.log("You exit the Expressway near Westlands, just a few blocks from the venue.");
  console.log("Decision: Walk the last 5 minutes ('walk') or wait for another cab ('cab')?\n");

  if (finalMove === "walk") {
    console.log("WINNING ENDING 1: You arrive at the meetup 5 minutes early, grab free chapati, and network with devs!\n");
  } else {
    console.log("LOSING ENDING: Your cab gets stuck at the roundabout and you miss the keynote.\n");
  }
}

function museumHillCheck(safetyChoice) {
  console.log("At Museum Hill, the rider offers you a spare helmet.");
  console.log("Decision: Put on the helmet ('helmet') or skip it ('skip')?\n");

  if (safetyChoice === "helmet") {
    console.log("WINNING ENDING 2: Safe and fast! You zip past traffic and make it right as the meetup kicks off.\n");
  } else {
    console.log("LOSING ENDING: Traffic police stop the bike for no helmet. You're delayed and miss the event.\n");
  }
}

function stuckInTraffic(patienceChoice) {
  console.log("Uh oh, Waiyaki Way is completely gridlocked.");
  console.log("Decision: Wait it out ('wait') or get off and walk ('bail')?\n");

  if (patienceChoice === "bail") {
    console.log("WINNING ENDING 2: You brisk-walk the rest of the way and catch the second half of the meetup!\n");
  } else {
    console.log("LOSING ENDING: You sit in traffic for an hour and the meetup ends before you arrive.\n");
  }
}

// Run a sample playthrough of the adventure
startGame("matatu");
