# Week 2 Day 2 Assignment: Functions and Logic

This repository contains the solutions for the Day 2 JavaScript assignment covering functions, logic, arrays, objects, and loops.

## Files

- `index.js` — Implementation and test runs for:
  1. **Tip Calculator** (`calculateTip`)
  2. **Grade Calculator** (`calculateGrade`)
  3. **Password Strength Checker** (`checkPasswordStrength`)
  4. **Bonus Challenge**: Nairobi Tech Meetup text-based adventure game

## How to Run

```bash
node index.js
```

## Sample Output

```text
=== Task 1: Tip Calculator ===
Bill: KES 5,000 | People: 4 | Service: excellent
Tip per person: KES 250 | Total per person: KES 1,500 | Total: KES 6,000

Bill: KES 1,200 | People: 0
Error: Number of people must be at least 1

Bill: KES 3,000 | People: 3 | Service: average
Tip per person: KES 150 | Total per person: KES 1,150 | Total: KES 3,450

=== Task 2: Grade Calculator ===
Scores: Exam (85, 40%), Assignment (90, 30%), Project (78, 30%)
Weighted Average: 84.4 | Grade: A | Status: Pass

Scores: Exam (35, 50%), Assignment (30, 50%)
Weighted Average: 32.5 | Grade: F | Status: Fail

=== Task 3: Password Strength Checker ===
Password: "hello"
Strength: Weak (1/5)
Missing: At least 8 characters, Uppercase letter, Number, Special character

Password: "MyP@ssw0rd!"
Strength: Strong (5/5)
Missing: None

Password: "Pass1234"
Strength: Strong (4/5)
Missing: Special character

=== Bonus: Nairobi Tech Meetup Adventure ===
You are at Kencom bus stage in Nairobi CBD. Your tech meetup in Westlands starts in 30 minutes!
Choice 1: Hop on a matatu ('matatu') | Choice 2: Walk to the boda boda stage ('boda')

You board a noisy matatu blasting arbantone. Traffic ahead looks heavy.
Decision: Take the Nairobi Expressway ('expressway') or Waiyaki Way ('waiyaki')?

You exit the Expressway near Westlands, just a few blocks from the venue.
Decision: Walk the last 5 minutes ('walk') or wait for another cab ('cab')?

WINNING ENDING 1: You arrive at the meetup 5 minutes early, grab free chapati, and network with devs!
```
