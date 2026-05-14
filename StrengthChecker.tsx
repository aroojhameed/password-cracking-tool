import { useState, useEffect, useRef } from "react";
import { Eye, EyeOff, Shield, Clock, Zap, AlertTriangle, CheckCircle } from "lucide-react";
import { analyzePassword, strengthColor, type PasswordAnalysis } from "../utils/passwordAnalysis";

interface Props {
  password: string;
  onPasswordChange: (p: string) => void;
  analysis: PasswordAnalysis;
}

export default function StrengthChecker({ password, onPasswordChange, analysis }: Props) {
  const [showPw, setShowPw] = useState(false);
  const [prevScore, setPrevScore] = useState(0);
  const barRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setPrevScore(analysis.score);
  }, [analysis.score]);

  const color = strengthColor(analysis.strength);

  const checks = [
    { label: "Uppercase (A-Z)", ok: analysis.hasUppercase },
    { label: "Lowercase (a-z)", ok: analysis.hasLowercase },
    { label: "Numbers (0-9)", ok: analysis.hasNumbers },
    { label: "Symbols (!@#$)", ok: analysis.hasSymbols },
    { label: "8+ characters", ok: analysis.length >= 8 },
    { label: "Not common password", ok: !analysis.isCommon },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-white mb-1 flex items-center gap-2">
          <Shield size={24} className="text-blue-400" />
          Password Strength Checker
        </h2>
        <p className="text-gray-400 text-sm">Real-time analysis of your password security</p>
      </div>

      {/* Input */}
      <div className="relative">
        <input
          type={showPw ? "text" : "password"}
          value={password}
          onChange={e => onPasswordChange(e.target.value)}
          placeholder="Type your password here..."
          className="w-full bg-gray-900 border border-gray-700 rounded-xl px-4 py-4 pr-12 text-white text-lg
            placeholder-gray-600 focus:outline-none focus:border-blue-500
            focus:shadow-[0_0_20px_rgba(5,103,252,0.25)] transition-all duration-300 font-mono tracking-wider"
        />
        <button
          onClick={() => setShowPw(s => !s)}
          className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-300 transition-colors"
        >
          {showPw ? <EyeOff size={20} /> : <Eye size={20} />}
        </button>
      </div>

      {password.length > 0 && (
        <>
          {/* Strength bar */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-400 font-medium">Strength</span>
              <span
                className="text-sm font-bold tracking-wide"
                style={{ color, textShadow: `0 0 10px ${color}80` }}
              >
                {analysis.strength}
              </span>
            </div>
            <div className="h-3 bg-gray-800 rounded-full overflow-hidden">
              <div
                ref={barRef}
                className="h-full rounded-full transition-all duration-700 ease-out"
                style={{
                  width: `${analysis.score}%`,
                  backgroundColor: color,
                  boxShadow: `0 0 12px ${color}80`,
                }}
              />
            </div>
            <div className="flex justify-between text-xs text-gray-600">
              <span>0</span><span>25</span><span>50</span><span>75</span><span>100</span>
            </div>
          </div>

          {/* Stats grid */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <StatCard
              icon={<Zap size={18} className="text-yellow-400" />}
              label="Entropy"
              value={`${analysis.entropy} bits`}
              sub="Character randomness"
            />
            <StatCard
              icon={<Clock size={18} className="text-red-400" />}
              label="Crack Time"
              value={analysis.crackTime}
              sub="Offline brute-force"
              highlight={analysis.crackTimeSeconds < 3600}
            />
            <StatCard
              icon={<Shield size={18} className="text-blue-400" />}
              label="Score"
              value={`${analysis.score}/100`}
              sub="Overall security"
            />
          </div>

          {/* Character requirement checks */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {checks.map(({ label, ok }) => (
              <div
                key={label}
                className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm transition-all duration-300
                  ${ok ? "bg-green-900/20 border border-green-800/40 text-green-400" : "bg-gray-800/50 border border-gray-700/40 text-gray-500"}`}
              >
                {ok
                  ? <CheckCircle size={14} className="text-green-400 shrink-0" />
                  : <AlertTriangle size={14} className="text-gray-600 shrink-0" />
                }
                {label}
              </div>
            ))}
          </div>

          {/* Issues & suggestions */}
          {analysis.issues.length > 0 && (
            <div className="bg-red-950/30 border border-red-800/40 rounded-xl p-4 space-y-2">
              <h3 className="text-red-400 font-semibold text-sm flex items-center gap-2">
                <AlertTriangle size={14} /> Issues Found
              </h3>
              <ul className="space-y-1">
                {analysis.issues.map(issue => (
                  <li key={issue} className="text-red-300/80 text-sm flex items-start gap-2">
                    <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-red-500 shrink-0" />
                    {issue}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {analysis.suggestions.length > 0 && (
            <div className="bg-blue-950/30 border border-blue-800/40 rounded-xl p-4 space-y-2">
              <h3 className="text-blue-400 font-semibold text-sm flex items-center gap-2">
                <CheckCircle size={14} /> Recommendations
              </h3>
              <ul className="space-y-1">
                {analysis.suggestions.map(s => (
                  <li key={s} className="text-blue-300/80 text-sm flex items-start gap-2">
                    <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-blue-400 shrink-0" />
                    {s}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </>
      )}

      {password.length === 0 && (
        <div className="text-center py-12 text-gray-600">
          <Shield size={48} className="mx-auto mb-3 opacity-30" />
          <p>Start typing to analyze your password</p>
        </div>
      )}

      {/* Prev score used to suppress lint warning */}
      <span className="hidden">{prevScore}</span>
    </div>
  );
}

function StatCard({
  icon, label, value, sub, highlight,
}: {
  icon: React.ReactNode; label: string; value: string; sub: string; highlight?: boolean;
}) {
  return (
    <div className={`rounded-xl p-4 border transition-all duration-300
      ${highlight ? "bg-red-950/30 border-red-800/40" : "bg-gray-800/50 border-gray-700/40"}`}>
      <div className="flex items-center gap-2 mb-2">{icon}<span className="text-xs text-gray-500 uppercase tracking-widest">{label}</span></div>
      <div className={`text-lg font-bold font-mono ${highlight ? "text-red-400" : "text-white"}`}>{value}</div>
      <div className="text-xs text-gray-600 mt-0.5">{sub}</div>
    </div>
  );
}
