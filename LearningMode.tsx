import { useState } from "react";
import { BookOpen, ChevronDown, ChevronUp, Play, ExternalLink } from "lucide-react";

interface Lesson {
  id: string;
  title: string;
  icon: string;
  color: string;
  summary: string;
  content: string[];
  stats: { label: string; value: string }[];
  simulateSection?: string;
}

const LESSONS: Lesson[] = [
  {
    id: "brute",
    title: "Brute Force Attack",
    icon: "⚡",
    color: "text-red-400",
    summary: "Systematically tries every possible password combination until the correct one is found.",
    content: [
      "A brute force attack is the most straightforward cracking method: try every possible combination of characters.",
      "For a 4-character lowercase password, there are 26^4 = 456,976 combinations. Modern GPUs can test billions per second.",
      "The attack becomes exponentially harder with each added character and character type. A 16-character random password would take longer than the age of the universe to crack.",
      "Despite being \"dumb\", brute force always succeeds eventually — the question is whether it takes seconds or millennia.",
    ],
    stats: [
      { label: "Speed (GPU)", value: "~350 billion/sec" },
      { label: "8-char lowercase", value: "~25 minutes" },
      { label: "8-char all types", value: "~1 hour" },
      { label: "12-char all types", value: "~centuries" },
    ],
    simulateSection: "attack",
  },
  {
    id: "dictionary",
    title: "Dictionary Attack",
    icon: "📖",
    color: "text-orange-400",
    summary: "Uses a list of common words, phrases, and known passwords to guess credentials.",
    content: [
      "Dictionary attacks leverage the fact that humans are predictable — we choose memorable words, not random strings.",
      "Wordlists can contain millions of entries: common passwords, leaked credentials, words in every language, and variations like 'password1', 'p@ssw0rd'.",
      "Rockyou.txt — a famous leaked password file — contains 14 million real passwords used as a dictionary.",
      "Hybrid attacks combine dictionary words with brute-force variations, catching patterns like 'Summer2024!' very quickly.",
    ],
    stats: [
      { label: "RockYou list", value: "14.3 million" },
      { label: "Common pw hit rate", value: ">50% of users" },
      { label: "Speed", value: "~100M/sec (GPU)" },
      { label: "Top 10 cover", value: "~40% of accounts" },
    ],
    simulateSection: "attack",
  },
  {
    id: "hashing",
    title: "Password Hashing",
    icon: "🔐",
    color: "text-cyan-400",
    summary: "A one-way mathematical transformation that stores passwords without saving the plaintext.",
    content: [
      "When you create an account, websites should store a hash of your password, not the password itself. When you log in, your input is hashed and compared.",
      "MD5 and SHA-256 are fast hash functions — great for file integrity, but terrible for passwords because speed enables faster cracking.",
      "Modern password hashing uses intentionally slow algorithms: bcrypt, scrypt, and Argon2. These add a 'cost factor' that makes cracking millions of times slower.",
      "Salts — random strings added to passwords before hashing — prevent rainbow table attacks, where precomputed hash lookups are used to instantly reverse common hashes.",
    ],
    stats: [
      { label: "MD5 speed (GPU)", value: "50B/sec" },
      { label: "bcrypt speed", value: "~20K/sec" },
      { label: "Argon2 (tuned)", value: "~1K/sec" },
      { label: "Salt length rec.", value: "128 bits" },
    ],
    simulateSection: "hashing",
  },
  {
    id: "rainbow",
    title: "Rainbow Table Attack",
    icon: "🌈",
    color: "text-purple-400",
    summary: "Precomputed hash databases that allow instant lookup of hash-to-password mappings.",
    content: [
      "A rainbow table is a precomputed table for reversing cryptographic hash functions, used for cracking passwords.",
      "Instead of computing hashes at crack time, all combinations up to a certain length are hashed in advance and stored.",
      "A table for all 8-character lowercase MD5 hashes requires about 6 TB of storage but enables instant lookups.",
      "Salting defeats rainbow tables: since the salt is unique per user, even precomputing 'password' wouldn't match 'password+randomsalt123'.",
    ],
    stats: [
      { label: "Lookup speed", value: "Milliseconds" },
      { label: "8-char MD5 table", value: "~6 TB" },
      { label: "Salt defeats it?", value: "Yes, completely" },
      { label: "Unsalted risk", value: "Critical" },
    ],
  },
];

export default function LearningMode({ onSimulate }: { onSimulate: (section: string) => void }) {
  const [expanded, setExpanded] = useState<string | null>("brute");

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-white mb-1 flex items-center gap-2">
          <BookOpen size={24} className="text-amber-400" />
          Learning Mode
        </h2>
        <p className="text-gray-400 text-sm">Understand how password attacks and defenses work</p>
      </div>

      <div className="space-y-3">
        {LESSONS.map(lesson => (
          <div
            key={lesson.id}
            className="bg-gray-900 border border-gray-700 rounded-xl overflow-hidden transition-all duration-300
              hover:border-gray-600"
          >
            <button
              className="w-full flex items-center justify-between px-5 py-4 text-left"
              onClick={() => setExpanded(e => e === lesson.id ? null : lesson.id)}
            >
              <div className="flex items-center gap-3">
                <span className="text-2xl">{lesson.icon}</span>
                <div>
                  <h3 className={`font-semibold ${lesson.color}`}>{lesson.title}</h3>
                  <p className="text-gray-500 text-xs mt-0.5">{lesson.summary}</p>
                </div>
              </div>
              {expanded === lesson.id ? <ChevronUp size={18} className="text-gray-500 shrink-0" /> : <ChevronDown size={18} className="text-gray-500 shrink-0" />}
            </button>

            {expanded === lesson.id && (
              <div className="px-5 pb-5 border-t border-gray-800 space-y-4 animate-fade-in">
                <div className="space-y-3 pt-4">
                  {lesson.content.map((para, i) => (
                    <p key={i} className="text-gray-300 text-sm leading-relaxed">{para}</p>
                  ))}
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {lesson.stats.map(({ label, value }) => (
                    <div key={label} className="bg-gray-800 rounded-lg p-3 text-center">
                      <div className="text-xs text-gray-500 mb-1">{label}</div>
                      <div className={`text-sm font-bold font-mono ${lesson.color}`}>{value}</div>
                    </div>
                  ))}
                </div>

                {lesson.simulateSection && (
                  <div className="flex items-center gap-3 pt-2">
                    <button
                      onClick={() => onSimulate(lesson.simulateSection!)}
                      className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-500
                        rounded-lg text-white text-sm font-medium transition-all
                        shadow-[0_0_12px_rgba(5,103,252,0.3)]"
                    >
                      <Play size={14} /> Simulate This Attack
                    </button>
                    <span className="text-gray-600 text-xs">Opens the interactive simulator</span>
                  </div>
                )}
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Best practices */}
      <div className="bg-blue-950/20 border border-blue-800/40 rounded-xl p-5 space-y-3">
        <h3 className="text-blue-300 font-semibold flex items-center gap-2">
          <ExternalLink size={14} /> Security Best Practices Summary
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-sm text-gray-400">
          {[
            "Use 16+ random characters with all 4 character types",
            "Never reuse passwords across different services",
            "Use a password manager (Bitwarden, 1Password, KeePass)",
            "Enable 2FA/MFA on every account that supports it",
            "Check haveibeenpwned.com for credential breaches",
            "Never use personal info (name, birthday, pet) in passwords",
            "Avoid keyboard patterns (qwerty, 123456, zxcvbn)",
            "For developers: always use bcrypt, scrypt, or Argon2",
          ].map(tip => (
            <div key={tip} className="flex items-start gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-blue-400 mt-2 shrink-0" />
              {tip}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
