import { useState } from "react";
import { GitCompare, Eye, EyeOff } from "lucide-react";
import { analyzePassword, strengthColor, type PasswordAnalysis } from "../utils/passwordAnalysis";

function CompareInput({
  label, value, onChange, color,
}: {
  label: string; value: string; onChange: (v: string) => void; color: string;
}) {
  const [show, setShow] = useState(false);
  return (
    <div className="space-y-2">
      <label className="block text-xs text-gray-500 uppercase tracking-widest">{label}</label>
      <div className="relative">
        <input
          type={show ? "text" : "password"}
          value={value}
          onChange={e => onChange(e.target.value)}
          placeholder="Enter password..."
          className="w-full bg-gray-900 border border-gray-700 rounded-xl px-4 py-3 pr-10 text-white font-mono
            placeholder-gray-600 focus:outline-none transition-all"
          style={{ borderColor: value ? color + "66" : undefined }}
        />
        <button onClick={() => setShow(s => !s)} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-300">
          {show ? <EyeOff size={16} /> : <Eye size={16} />}
        </button>
      </div>
    </div>
  );
}

function MeterBar({ score, color }: { score: number; color: string }) {
  return (
    <div className="h-2 bg-gray-800 rounded-full overflow-hidden">
      <div
        className="h-full rounded-full transition-all duration-700"
        style={{ width: `${score}%`, backgroundColor: color, boxShadow: `0 0 8px ${color}80` }}
      />
    </div>
  );
}

function WinBadge({ winner }: { winner: "a" | "b" | "tie" }) {
  if (winner === "tie") return <span className="text-xs text-gray-500 px-2 py-0.5 rounded-full bg-gray-800">TIE</span>;
  return (
    <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${winner === "a" ? "bg-blue-900/60 text-blue-300" : "bg-green-900/60 text-green-300"}`}>
      {winner === "a" ? "A WINS" : "B WINS"}
    </span>
  );
}

interface CompareStat {
  label: string;
  aVal: string | number;
  bVal: string | number;
  winner: "a" | "b" | "tie";
}

function buildStats(a: PasswordAnalysis, b: PasswordAnalysis): CompareStat[] {
  const strengthRank = { "Very Weak": 0, "Weak": 1, "Fair": 2, "Strong": 3, "Very Strong": 4 };
  const srA = strengthRank[a.strength];
  const srB = strengthRank[b.strength];
  return [
    { label: "Strength", aVal: a.strength, bVal: b.strength, winner: srA > srB ? "a" : srA < srB ? "b" : "tie" },
    { label: "Score", aVal: `${a.score}/100`, bVal: `${b.score}/100`, winner: a.score > b.score ? "a" : a.score < b.score ? "b" : "tie" },
    { label: "Entropy", aVal: `${a.entropy} bits`, bVal: `${b.entropy} bits`, winner: a.entropy > b.entropy ? "a" : a.entropy < b.entropy ? "b" : "tie" },
    { label: "Length", aVal: a.length, bVal: b.length, winner: a.length > b.length ? "a" : a.length < b.length ? "b" : "tie" },
    { label: "Crack Time", aVal: a.crackTime, bVal: b.crackTime, winner: a.crackTimeSeconds > b.crackTimeSeconds ? "a" : a.crackTimeSeconds < b.crackTimeSeconds ? "b" : "tie" },
    { label: "Char Types", aVal: [a.hasUppercase, a.hasLowercase, a.hasNumbers, a.hasSymbols].filter(Boolean).length, bVal: [b.hasUppercase, b.hasLowercase, b.hasNumbers, b.hasSymbols].filter(Boolean).length, winner: [a.hasUppercase, a.hasLowercase, a.hasNumbers, a.hasSymbols].filter(Boolean).length > [b.hasUppercase, b.hasLowercase, b.hasNumbers, b.hasSymbols].filter(Boolean).length ? "a" : [a.hasUppercase, a.hasLowercase, a.hasNumbers, a.hasSymbols].filter(Boolean).length < [b.hasUppercase, b.hasLowercase, b.hasNumbers, b.hasSymbols].filter(Boolean).length ? "b" : "tie" },
  ];
}

export default function PasswordComparison() {
  const [pwA, setPwA] = useState("");
  const [pwB, setPwB] = useState("");

  const aAnalysis = analyzePassword(pwA);
  const bAnalysis = analyzePassword(pwB);
  const colorA = strengthColor(aAnalysis.strength);
  const colorB = strengthColor(bAnalysis.strength);
  const hasData = pwA.length > 0 && pwB.length > 0;
  const stats = hasData ? buildStats(aAnalysis, bAnalysis) : [];

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-white mb-1 flex items-center gap-2">
          <GitCompare size={24} className="text-teal-400" />
          Password Comparison
        </h2>
        <p className="text-gray-400 text-sm">Side-by-side strength analysis of two passwords</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <CompareInput label="Password A" value={pwA} onChange={setPwA} color={colorA} />
        <CompareInput label="Password B" value={pwB} onChange={setPwB} color={colorB} />
      </div>

      {hasData && (
        <>
          {/* Score bars */}
          <div className="grid grid-cols-2 gap-4">
            {([["A", pwA, aAnalysis, colorA], ["B", pwB, bAnalysis, colorB]] as const).map(([lbl, _pw, analysis, color]) => (
              <div key={lbl} className="bg-gray-900 border border-gray-700 rounded-xl p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-gray-400 text-sm font-medium">Password {lbl}</span>
                  <span className="font-bold text-sm" style={{ color }}>{analysis.strength}</span>
                </div>
                <MeterBar score={analysis.score} color={color} />
                <div className="text-2xl font-bold font-mono" style={{ color }}>{analysis.score}</div>
                <div className="text-xs text-gray-500">out of 100</div>
              </div>
            ))}
          </div>

          {/* Stat table */}
          <div className="bg-gray-900 border border-gray-700 rounded-xl overflow-hidden">
            <div className="grid grid-cols-4 bg-gray-800/50 px-4 py-2 text-xs text-gray-500 uppercase tracking-widest">
              <span>Metric</span>
              <span className="text-center text-blue-400">A</span>
              <span className="text-center text-green-400">B</span>
              <span className="text-right">Winner</span>
            </div>
            {stats.map(({ label, aVal, bVal, winner }) => (
              <div key={label} className="grid grid-cols-4 px-4 py-3 border-t border-gray-800 hover:bg-gray-800/30 transition-colors">
                <span className="text-gray-400 text-sm">{label}</span>
                <span className={`text-center text-sm font-mono ${winner === "a" ? "text-blue-300 font-bold" : "text-gray-400"}`}>{aVal}</span>
                <span className={`text-center text-sm font-mono ${winner === "b" ? "text-green-300 font-bold" : "text-gray-400"}`}>{bVal}</span>
                <div className="flex justify-end"><WinBadge winner={winner} /></div>
              </div>
            ))}
          </div>

          {/* Summary */}
          {(() => {
            const aWins = stats.filter(s => s.winner === "a").length;
            const bWins = stats.filter(s => s.winner === "b").length;
            const overall = aWins > bWins ? "A" : bWins > aWins ? "B" : null;
            return (
              <div className={`rounded-xl p-4 text-center border ${overall === "A" ? "bg-blue-950/30 border-blue-600/40" : overall === "B" ? "bg-green-950/30 border-green-600/40" : "bg-gray-900 border-gray-700"}`}>
                {overall
                  ? <p className={`font-bold text-lg ${overall === "A" ? "text-blue-300" : "text-green-300"}`}>Password {overall} is stronger overall</p>
                  : <p className="font-bold text-lg text-gray-300">Both passwords are equally matched</p>
                }
              </div>
            );
          })()}
        </>
      )}

      {!hasData && (
        <div className="text-center py-12 text-gray-600">
          <GitCompare size={48} className="mx-auto mb-3 opacity-30" />
          <p>Enter two passwords to compare them</p>
        </div>
      )}
    </div>
  );
}
