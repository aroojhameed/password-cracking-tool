export const COMMON_PASSWORDS = [
  "password", "123456", "password123", "admin", "letmein", "qwerty",
  "abc123", "monkey", "master", "dragon", "111111", "baseball",
  "iloveyou", "trustno1", "sunshine", "princess", "welcome", "shadow",
  "superman", "michael", "football", "login", "pass", "guest",
  "hello", "charlie", "donald", "password1", "1234567890", "qwerty123",
  "batman", "access", "000000", "pass123", "12345678", "1234",
  "nicole", "jessica", "joshua", "123456789", "iloveyou1", "hunter",
  "buster", "soccer", "harley", "hockey", "cheese", "amanda", "summer",
  "ashley", "mustang", "robert", "thomas", "ranger", "daniel", "andrew",
];

export const COMMON_WORDS = [
  "love", "hate", "time", "life", "work", "play", "game", "home", "baby",
  "cool", "fire", "star", "king", "queen", "rock", "blue", "gold", "dark",
  "light", "magic", "storm", "night", "dawn", "moon", "sun", "sky",
];

export interface PasswordAnalysis {
  score: number;
  strength: "Very Weak" | "Weak" | "Fair" | "Strong" | "Very Strong";
  entropy: number;
  crackTime: string;
  crackTimeSeconds: number;
  issues: string[];
  suggestions: string[];
  hasUppercase: boolean;
  hasLowercase: boolean;
  hasNumbers: boolean;
  hasSymbols: boolean;
  isCommon: boolean;
  hasCommonWord: boolean;
  length: number;
}

function calcEntropy(password: string): number {
  const charsets: { regex: RegExp; size: number }[] = [
    { regex: /[a-z]/, size: 26 },
    { regex: /[A-Z]/, size: 26 },
    { regex: /[0-9]/, size: 10 },
    { regex: /[^a-zA-Z0-9]/, size: 32 },
  ];
  let pool = 0;
  for (const c of charsets) {
    if (c.regex.test(password)) pool += c.size;
  }
  if (pool === 0) return 0;
  return Math.floor(password.length * Math.log2(pool));
}

function estimateCrackTime(entropy: number): { label: string; seconds: number } {
  // Assume 1 trillion guesses/second for offline cracking
  const guessesPerSecond = 1e12;
  const combinations = Math.pow(2, entropy);
  const seconds = combinations / guessesPerSecond / 2; // avg half the space

  if (seconds < 1) return { label: "Instantly", seconds };
  if (seconds < 60) return { label: `${Math.ceil(seconds)} seconds`, seconds };
  if (seconds < 3600) return { label: `${Math.ceil(seconds / 60)} minutes`, seconds };
  if (seconds < 86400) return { label: `${Math.ceil(seconds / 3600)} hours`, seconds };
  if (seconds < 2592000) return { label: `${Math.ceil(seconds / 86400)} days`, seconds };
  if (seconds < 31536000) return { label: `${Math.ceil(seconds / 2592000)} months`, seconds };
  if (seconds < 3153600000) return { label: `${Math.ceil(seconds / 31536000)} years`, seconds };
  return { label: "Centuries+", seconds };
}

export function analyzePassword(password: string): PasswordAnalysis {
  const hasUppercase = /[A-Z]/.test(password);
  const hasLowercase = /[a-z]/.test(password);
  const hasNumbers = /[0-9]/.test(password);
  const hasSymbols = /[^a-zA-Z0-9]/.test(password);
  const isCommon = COMMON_PASSWORDS.includes(password.toLowerCase());
  const hasCommonWord = COMMON_WORDS.some(w => password.toLowerCase().includes(w));
  const length = password.length;
  const entropy = calcEntropy(password);
  const { label: crackTime, seconds: crackTimeSeconds } = estimateCrackTime(entropy);

  const issues: string[] = [];
  const suggestions: string[] = [];

  if (length === 0) {
    return {
      score: 0, strength: "Very Weak", entropy: 0, crackTime: "Instantly",
      crackTimeSeconds: 0, issues: [], suggestions: ["Enter a password to analyze"],
      hasUppercase, hasLowercase, hasNumbers, hasSymbols, isCommon, hasCommonWord, length,
    };
  }

  if (isCommon) {
    issues.push("This is one of the most commonly used passwords");
    suggestions.push("Avoid common passwords — they are in every dictionary attack list");
  }
  if (length < 8) {
    issues.push("Password is too short (minimum 8 characters)");
    suggestions.push("Use at least 12 characters for better security");
  }
  if (length < 12 && !isCommon) {
    suggestions.push("Aim for 16+ characters for optimal security");
  }
  if (!hasUppercase) {
    issues.push("Missing uppercase letters");
    suggestions.push("Add uppercase letters (A-Z) to increase complexity");
  }
  if (!hasLowercase) {
    issues.push("Missing lowercase letters");
    suggestions.push("Mix lowercase and uppercase letters");
  }
  if (!hasNumbers) {
    issues.push("Missing numbers");
    suggestions.push("Include numbers (0-9) to broaden the character set");
  }
  if (!hasSymbols) {
    issues.push("Missing special characters");
    suggestions.push("Add symbols like !@#$%^&* for much stronger passwords");
  }
  if (hasCommonWord && !isCommon) {
    issues.push("Contains a common dictionary word");
    suggestions.push("Avoid common words; use random combinations or a passphrase");
  }
  if (/(.)\1{2,}/.test(password)) {
    issues.push("Contains repeated characters");
    suggestions.push("Avoid repeating the same character multiple times");
  }
  if (/^[0-9]+$/.test(password)) {
    issues.push("Password is all numbers");
    suggestions.push("Mix character types for much better security");
  }

  // Score 0-100
  let score = 0;
  if (length >= 8) score += 10;
  if (length >= 12) score += 15;
  if (length >= 16) score += 10;
  if (hasUppercase) score += 10;
  if (hasLowercase) score += 10;
  if (hasNumbers) score += 10;
  if (hasSymbols) score += 20;
  if (!isCommon) score += 10;
  if (!hasCommonWord) score += 5;
  score += Math.min(entropy / 2, 20);
  if (isCommon) score = Math.min(score, 15);
  score = Math.min(100, Math.floor(score));

  let strength: PasswordAnalysis["strength"];
  if (score < 20) strength = "Very Weak";
  else if (score < 40) strength = "Weak";
  else if (score < 60) strength = "Fair";
  else if (score < 80) strength = "Strong";
  else strength = "Very Strong";

  return {
    score, strength, entropy, crackTime, crackTimeSeconds,
    issues, suggestions, hasUppercase, hasLowercase, hasNumbers,
    hasSymbols, isCommon, hasCommonWord, length,
  };
}

export function strengthColor(strength: PasswordAnalysis["strength"]): string {
  switch (strength) {
    case "Very Weak": return "#ef4444";
    case "Weak": return "#f97316";
    case "Fair": return "#eab308";
    case "Strong": return "#22c55e";
    case "Very Strong": return "#0567fc";
  }
}
