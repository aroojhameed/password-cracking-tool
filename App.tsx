import { useState, useEffect } from "react";
import Navigation from "./components/Navigation";
import StrengthChecker from "./components/StrengthChecker";
import AttackSimulator from "./components/AttackSimulator";
import AdvancedAttackSimulator from "./components/AdvancedAttackSimulator";
import HashingModule from "./components/HashingModule";
import PasswordComparison from "./components/PasswordComparison";
import AISuggestions from "./components/AISuggestions";
import LearningMode from "./components/LearningMode";
import Dashboard from "./components/Dashboard";
import LegalDisclaimer from "./components/LegalDisclaimer";
import { analyzePassword, type PasswordAnalysis } from "./utils/passwordAnalysis";
import { Shield, AlertTriangle } from "lucide-react";

const DEFAULT_ANALYSIS = analyzePassword("");

function MatrixRain() {
  const chars = Array.from({ length: 20 }).map((_, i) => ({
    left: `${i * 5.2}%`,
    duration: `${8 + (i * 1.3) % 7}s`,
    delay: `${(i * 0.7) % 5}s`,
    col: Array.from({ length: 40 }).map((_, j) =>
      String.fromCharCode(0x30A0 + ((i * 7 + j * 13) % 96))
    ),
  }));

  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden opacity-[0.04] z-0" aria-hidden>
      {chars.map((c, i) => (
        <div
          key={i}
          className="absolute top-0 text-green-400 text-xs font-mono whitespace-nowrap"
          style={{
            left: c.left,
            animation: `matrixFall ${c.duration} ${c.delay} linear infinite`,
          }}
        >
          {c.col.map((ch, j) => <div key={j}>{ch}</div>)}
        </div>
      ))}
    </div>
  );
}

export default function App() {
  const [section, setSection] = useState("strength");
  const [password, setPassword] = useState("");
  const [analysis, setAnalysis] = useState<PasswordAnalysis>(DEFAULT_ANALYSIS);
  const [loaded, setLoaded] = useState(false);
  const [disclaimerAccepted, setDisclaimerAccepted] = useState(() => {
    return localStorage.getItem("passguard-disclaimer-accepted") === "true";
  });

  useEffect(() => {
    setTimeout(() => setLoaded(true), 100);
  }, []);

  const handlePasswordChange = (pw: string) => {
    setPassword(pw);
    setAnalysis(analyzePassword(pw));
  };

  const handleNavigate = (id: string) => {
    setSection(id);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleDisclaimerAccept = () => {
    localStorage.setItem("passguard-disclaimer-accepted", "true");
    setDisclaimerAccepted(true);
  };

  return (
    <div className="min-h-screen bg-gray-950 text-white">
      {!disclaimerAccepted && <LegalDisclaimer onAccept={handleDisclaimerAccept} />}
      <MatrixRain />

      <Navigation active={section} onNavigate={handleNavigate} />

      {/* Hero banner */}
      {section === "strength" && (
        <div className="relative overflow-hidden border-b border-blue-900/20 bg-gradient-to-br from-gray-950 via-blue-950/20 to-gray-950">
          <div className="max-w-7xl mx-auto px-4 py-10 sm:py-14">
            <div
              className={`transition-all duration-700 ${loaded ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"}`}
            >
              <div className="flex items-center gap-2 mb-3">
                <span className="text-xs text-blue-400 font-mono uppercase tracking-widest px-2 py-0.5 rounded border border-blue-800/60 bg-blue-950/40">
                  Educational Tool
                </span>
                <span className="text-xs text-green-400 font-mono">v2.0</span>
              </div>
              <h1 className="text-3xl sm:text-5xl font-black text-white tracking-tight mb-3">
                Password Security
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-cyan-400"> Analyzer</span>
              </h1>
              <p className="text-gray-400 max-w-xl text-sm sm:text-base leading-relaxed">
                Understand how strong your passwords really are and how attackers crack them.
                Real-time analysis, attack simulations, and visual dashboards.
              </p>
            </div>
          </div>
          <div className="absolute top-0 right-0 w-96 h-96 bg-blue-600/5 rounded-full blur-3xl pointer-events-none" />
        </div>
      )}

      {/* Main content */}
      <main className="max-w-7xl mx-auto px-4 py-8">
        <div
          className={`transition-all duration-500 ${loaded ? "opacity-100 translate-y-0" : "opacity-0 translate-y-2"}`}
        >
          {section === "strength" && (
            <div className="max-w-2xl mx-auto">
              <StrengthChecker
                password={password}
                onPasswordChange={handlePasswordChange}
                analysis={analysis}
              />
            </div>
          )}

          {section === "attack" && (
            <div className="max-w-3xl mx-auto">
              <AttackSimulator password={password} />
            </div>
          )}

          {section === "advanced" && (
            <div className="max-w-5xl mx-auto">
              {!disclaimerAccepted ? (
                <div className="text-center py-12">
                  <AlertTriangle size={48} className="mx-auto mb-3 text-red-500" />
                  <p className="text-gray-400 mb-4">Please accept the legal disclaimer to access advanced features.</p>
                </div>
              ) : (
                <AdvancedAttackSimulator />
              )}
            </div>
          )}

          {section === "hashing" && (
            <div className="max-w-2xl mx-auto">
              <HashingModule password={password} />
            </div>
          )}

          {section === "compare" && (
            <div className="max-w-3xl mx-auto">
              <PasswordComparison />
            </div>
          )}

          {section === "suggestions" && (
            <div className="max-w-5xl mx-auto">
              <AISuggestions />
            </div>
          )}

          {section === "learn" && (
            <div className="max-w-3xl mx-auto">
              <LearningMode onSimulate={(s) => handleNavigate(s)} />
            </div>
          )}

          {section === "dashboard" && (
            <div className="max-w-5xl mx-auto">
              <Dashboard analysis={analysis} password={password} />
            </div>
          )}
        </div>
      </main>

      {/* Safety footer */}
      <footer className="border-t border-gray-800 mt-16">
        <div className="max-w-7xl mx-auto px-4 py-6">
          <div className="bg-red-950/30 border border-red-700/60 rounded-xl px-5 py-4 flex items-start gap-3 mb-6">
            <AlertTriangle size={18} className="text-red-400 mt-0.5 shrink-0" />
            <div>
              <p className="text-red-300 font-bold text-sm">LEGAL NOTICE - Educational Use Only</p>
              <p className="text-red-400/80 text-xs mt-1 leading-relaxed">
                This tool contains REAL password cracking functionality (hashing algorithms, dictionary & brute-force attacks) for authorized security testing ONLY.
                Unauthorized access to computer systems is ILLEGAL and punishable by imprisonment and fines. Use only on systems you own or with written permission.
                By using this tool, you agree to comply with all applicable laws. Misuse can result in criminal charges.
                <button
                  onClick={() => setDisclaimerAccepted(false)}
                  className="ml-2 text-red-300 hover:text-red-200 underline text-xs font-semibold"
                >
                  Review Legal Agreement
                </button>
              </p>
            </div>
          </div>
          <div className="flex items-center justify-between text-xs text-gray-600">
            <div className="flex items-center gap-1.5">
              <Shield size={12} className="text-blue-600" />
              PassGuard — Password Security Analyzer
            </div>
            <span>Educational tool — no data is stored or transmitted</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
