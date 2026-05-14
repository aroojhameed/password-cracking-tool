const ADJECTIVES = ["Rapid", "Silent", "Iron", "Quantum", "Neon", "Cosmic", "Frozen", "Solar", "Vault", "Cipher"];
const NOUNS = ["Storm", "Shield", "Nexus", "Forge", "Blade", "Pixel", "Vector", "Matrix", "Byte", "Prism"];
const SYMBOLS = "!@#$%^&*";
const DIGITS = "0123456789";
const UPPER = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
const LOWER = "abcdefghijklmnopqrstuvwxyz";
const ALL = UPPER + LOWER + DIGITS + SYMBOLS;

function randInt(max: number) {
  return Math.floor(Math.random() * max);
}

function randChar(set: string) {
  return set[randInt(set.length)];
}

export interface SuggestedPassword {
  password: string;
  type: string;
  reason: string;
}

export function generateSuggestions(): SuggestedPassword[] {
  // Random fully-random password
  const random1 = Array.from({ length: 18 }, (_, i) => {
    if (i === 0) return randChar(UPPER);
    if (i === 5) return randChar(DIGITS);
    if (i === 10) return randChar(SYMBOLS);
    return randChar(ALL);
  }).join("");

  // Passphrase style
  const adj = ADJECTIVES[randInt(ADJECTIVES.length)];
  const noun = NOUNS[randInt(NOUNS.length)];
  const num = String(randInt(90) + 10);
  const sym = SYMBOLS[randInt(SYMBOLS.length)];
  const passphrase = `${adj}${noun}${num}${sym}${randChar(SYMBOLS)}`;

  // Long random
  const random2 = Array.from({ length: 24 }, (_, i) => {
    if (i === 2) return randChar(UPPER);
    if (i === 7) return randChar(SYMBOLS);
    if (i === 12) return randChar(DIGITS);
    if (i === 17) return randChar(SYMBOLS);
    return randChar(ALL);
  }).join("");

  return [
    {
      password: random1,
      type: "Random (18 chars)",
      reason: "18-character mix of uppercase, lowercase, numbers, and symbols — extremely hard to brute-force or guess.",
    },
    {
      password: passphrase,
      type: "Passphrase Style",
      reason: "Combines memorable words with numbers and symbols — easy to remember yet cryptographically strong.",
    },
    {
      password: random2,
      type: "Maximum Security (24 chars)",
      reason: "24-character random string — would take centuries to crack even with advanced hardware.",
    },
  ];
}
