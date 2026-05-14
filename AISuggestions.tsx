import { useState } from "react";
import { Cpu, RefreshCw, Copy, CheckCheck, Shield } from "lucide-react";
import { generateSuggestions, type SuggestedPassword } from "../utils/passwordGenerator";
import { analyzePassword, strengthColor } from "../utils/passwordAnalysis";

function SuggestionCard({ suggestion, index }: { suggestion: SuggestedPassword; index: number }) {
  const [copied, setCopied] = useState(false);
  const analysis = analyzePassword(suggestion.password);
  const color = strengthColor(analysis.strength);

  const copy = () => {
    navigator.clipboard.writeText(suggestion.password);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const delays = ["delay-75", "delay-150", "delay-300"];

  return (
    <div
      className={`bg-gray-900 border border-gray-700 rounded-xl p-5 space-y-3 hover:border-blue-700/50
        transition-all duration-300 hover:shadow-[0_0_20px_rgba(5,103,252,0.15)] animate-fade-in ${delays[index]}`}
    >
      <div className="flex items-center justify-between">
        <span className="text-xs text-gray-500 uppercase tracking-widest">{suggestion.type}</span>
        <span className="text-xs font-bold px-2 py-0.5 rounded-full" style={{ color, backgroundColor: `${color}20`, border: `1px solid ${color}40` }}>
          {analysis.strength}
        </span>
      </div>

      <div className="flex items-center gap-2 bg-gray-950 rounded-lg px-3 py-2.5">
        <code className="text-blue-300 font-mono text-sm flex-1 break-all">{suggestion.password}</code>
        <button
          onClick={copy}
          className="shrink-0 text-gray-500 hover:text-gray-300 transition-colors p-1"
        >
          {copied ? <CheckCheck size={16} className="text-green-400" /> : <Copy size={16} />}
        </button>
      </div>

      <div className="grid grid-cols-3 gap-2 text-xs">
        <div className="text-center bg-gray-800 rounded-lg p-2">
          <div className="text-gray-500">Entropy</div>
          <div className="text-white font-mono font-bold">{analysis.entropy}b</div>
        </div>
        <div className="text-center bg-gray-800 rounded-lg p-2">
          <div className="text-gray-500">Length</div>
          <div className="text-white font-mono font-bold">{analysis.length}</div>
        </div>
        <div className="text-center bg-gray-800 rounded-lg p-2">
          <div className="text-gray-500">Score</div>
          <div className="font-mono font-bold" style={{ color }}>{analysis.score}</div>
        </div>
      </div>

      <p className="text-gray-400 text-xs leading-relaxed border-t border-gray-800 pt-3">
        <Shield size={10} className="inline mr-1 text-blue-400" />
        {suggestion.reason}
      </p>
    </div>
  );
}

export default function AISuggestions() {
  const [suggestions, setSuggestions] = useState<SuggestedPassword[]>(() => generateSuggestions());
  const [spinning, setSpinning] = useState(false);

  const regenerate = () => {
    setSpinning(true);
    setTimeout(() => {
      setSuggestions(generateSuggestions());
      setSpinning(false);
    }, 400);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-white mb-1 flex items-center gap-2">
            <Cpu size={24} className="text-blue-400" />
            AI Password Suggestions
          </h2>
          <p className="text-gray-400 text-sm">Cryptographically strong passwords generated for you</p>
        </div>
        <button
          onClick={regenerate}
          className="flex items-center gap-2 px-4 py-2 bg-blue-600/20 border border-blue-500/40
            hover:bg-blue-600/30 rounded-lg text-blue-300 text-sm font-medium transition-all shrink-0"
        >
          <RefreshCw size={14} className={spinning ? "animate-spin" : ""} />
          Regenerate
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {suggestions.map((s, i) => (
          <SuggestionCard key={`${s.password}-${i}`} suggestion={s} index={i} />
        ))}
      </div>

      {/* Tips */}
      <div className="bg-gray-900 border border-gray-700 rounded-xl p-5 space-y-3">
        <h3 className="text-white font-semibold text-sm">What makes a password truly strong?</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm text-gray-400">
          {[
            ["Length", "Every extra character exponentially multiplies crack time"],
            ["Randomness", "Random characters defeat pattern-based attacks"],
            ["Character variety", "Using all 4 types (upper, lower, digit, symbol) multiplies the search space"],
            ["Uniqueness", "Never reuse passwords — a breach of one site exposes all others"],
            ["No personal info", "Birthdays, names, and words are the first targets in dictionary attacks"],
            ["Password manager", "Use one! It enables unique, random passwords for every site"],
          ].map(([title, desc]) => (
            <div key={title} className="flex items-start gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-blue-400 mt-1.5 shrink-0" />
              <span><span className="text-white font-medium">{title}:</span> {desc}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
