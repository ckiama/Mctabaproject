// QuizMaster Question Bank — 30 Questions across 3 Categories

const CATEGORY_LABELS = {
  "kenya-trivia": "Kenya Trivia",
  technology: "Technology",
  science: "Science & Nature",
};

const QUESTIONS = [
  // ==========================================
  // Category 1: Kenya Trivia (10 questions)
  // ==========================================
  {
    question: "What is the highest mountain in Kenya?",
    answers: ["Mt. Kenya", "Mt. Elgon", "Mt. Longonot", "Mt. Kilimanjaro"],
    correct: 0,
    category: "kenya-trivia",
  },
  {
    question: "Which lake borders Kenya, Uganda, and Tanzania?",
    answers: ["Lake Turkana", "Lake Naivasha", "Lake Victoria", "Lake Nakuru"],
    correct: 2,
    category: "kenya-trivia",
  },
  {
    question: "In which year did Kenya gain independence?",
    answers: ["1960", "1963", "1964", "1970"],
    correct: 1,
    category: "kenya-trivia",
  },
  {
    question: "What is the currency of Kenya?",
    answers: ["Kenyan Dollar", "East African Pound", "Kenyan Shilling", "Kenyan Franc"],
    correct: 2,
    category: "kenya-trivia",
  },
  {
    question: "Which Kenyan runner set the men's marathon world record in 2023?",
    answers: ["Eliud Kipchoge", "Kelvin Kiptum", "David Rudisha", "Kipchoge Keino"],
    correct: 1,
    category: "kenya-trivia",
  },
  {
    question: "What is the name of Kenya's parliament building?",
    answers: ["State House", "Parliament House", "Nyayo House", "KICC"],
    correct: 1,
    category: "kenya-trivia",
  },
  {
    question: "Which national park is closest to Nairobi's city centre?",
    answers: ["Tsavo National Park", "Amboseli National Park", "Nairobi National Park", "Maasai Mara"],
    correct: 2,
    category: "kenya-trivia",
  },
  {
    question: 'What does "Harambee" mean?',
    answers: ["Peace and love", "Pulling together", "Forward ever", "Unity is strength"],
    correct: 1,
    category: "kenya-trivia",
  },
  {
    question: 'Which county is known as the "Home of Champions"?',
    answers: ["Uasin Gishu County", "Nandi County", "Kericho County", "Nakuru County"],
    correct: 1,
    category: "kenya-trivia",
  },
  {
    question: "What is M-Pesa?",
    answers: [
      "A mobile money transfer service by Safaricom",
      "A Kenyan railway line",
      "A government tax portal",
      "A local TV station",
    ],
    correct: 0,
    category: "kenya-trivia",
  },

  // ==========================================
  // Category 2: Technology (10 questions)
  // ==========================================
  {
    question: "What does HTML stand for?",
    answers: [
      "HyperText Markup Language",
      "HighText Machine Language",
      "Hyperlink Text Management Language",
      "Home Tool Markup Language",
    ],
    correct: 0,
    category: "technology",
  },
  {
    question: "Which keyword declares a block-scoped variable that cannot be reassigned in JavaScript?",
    answers: ["var", "let", "const", "static"],
    correct: 2,
    category: "technology",
  },
  {
    question: "Which HTTP status code means 'Not Found'?",
    answers: ["200", "301", "404", "500"],
    correct: 2,
    category: "technology",
  },
  {
    question: "What does CSS stand for?",
    answers: [
      "Computer Style Sheets",
      "Cascading Style Sheets",
      "Creative Style System",
      "Coded Style Syntax",
    ],
    correct: 1,
    category: "technology",
  },
  {
    question: "Which method converts a JSON string into a JavaScript object?",
    answers: ["JSON.stringify()", "JSON.parse()", "JSON.object()", "JSON.decode()"],
    correct: 1,
    category: "technology",
  },
  {
    question: "Which Git command uploads local commits to a remote repository?",
    answers: ["git pull", "git clone", "git push", "git fetch"],
    correct: 2,
    category: "technology",
  },
  {
    question: "In the browser, which object is used to store key-value pairs persistently across sessions?",
    answers: ["sessionStorage", "localStorage", "document.cache", "window.history"],
    correct: 1,
    category: "technology",
  },
  {
    question: "Which company created the React library?",
    answers: ["Google", "Microsoft", "Meta (Facebook)", "Twitter"],
    correct: 2,
    category: "technology",
  },
  {
    question: "What port does standard HTTPS traffic use?",
    answers: ["21", "80", "443", "8080"],
    correct: 2,
    category: "technology",
  },
  {
    question: "Which array method creates a new array with elements that pass a test?",
    answers: ["map()", "filter()", "reduce()", "forEach()"],
    correct: 1,
    category: "technology",
  },

  // ==========================================
  // Category 3: Science & Nature (10 questions)
  // ==========================================
  {
    question: "What is the chemical symbol for water?",
    answers: ["CO2", "H2O", "O2", "NaCl"],
    correct: 1,
    category: "science",
  },
  {
    question: "Which planet is known as the Red Planet?",
    answers: ["Venus", "Jupiter", "Mars", "Saturn"],
    correct: 2,
    category: "science",
  },
  {
    question: "What gas do plants primarily absorb from the atmosphere for photosynthesis?",
    answers: ["Oxygen", "Nitrogen", "Carbon Dioxide", "Hydrogen"],
    correct: 2,
    category: "science",
  },
  {
    question: "How many bones are in the adult human body?",
    answers: ["186", "206", "226", "256"],
    correct: 1,
    category: "science",
  },
  {
    question: "What is the speed of light in a vacuum (approximately)?",
    answers: ["300,000 km/s", "150,000 km/s", "30,000 km/s", "1,000,000 km/s"],
    correct: 0,
    category: "science",
  },
  {
    question: "Which organelle is known as the powerhouse of the cell?",
    answers: ["Nucleus", "Ribosome", "Mitochondrion", "Golgi apparatus"],
    correct: 2,
    category: "science",
  },
  {
    question: "What is the hardest natural substance on Earth?",
    answers: ["Gold", "Iron", "Quartz", "Diamond"],
    correct: 3,
    category: "science",
  },
  {
    question: "Which blood type is known as the universal donor for red blood cells?",
    answers: ["AB+", "O-", "A+", "B-"],
    correct: 1,
    category: "science",
  },
  {
    question: "What force keeps planets in orbit around the Sun?",
    answers: ["Magnetism", "Friction", "Gravity", "Nuclear force"],
    correct: 2,
    category: "science",
  },
  {
    question: "Which gas makes up about 78% of Earth's atmosphere?",
    answers: ["Oxygen", "Argon", "Nitrogen", "Carbon Dioxide"],
    correct: 2,
    category: "science",
  },
];
