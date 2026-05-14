import { useState, useRef, useCallback } from "react";
import { Terminal, Play, Square, Zap, Clock, Target } from "lucide-react";
import { COMMON_PASSWORDS } from "../utils/passwordAnalysis";

interface Props {
  password: string;
}

type AttackType = "dictionary" | "brute";
type Status = "idle" | "running" | "found" | "notfound";

interface LogEntry {
  id: number;
  text: string;
  type: "info" | "try" | "fail" | "success" | "header";
}

const BRUTE_CHARS = "abcdefghijklmnopqrstuvwxyz0123456789";

function generateBruteSequence(length: number): string[] {
  const results: string[] = [];
  const total = Math.min(Math.pow(BRUTE_CHARS.length, length), 500);
  for (let i = 0; i < total; i++) {
    let n = i;
    let s = "";
    for (let j = 0; j < length; j++) {
      s = BRUTE_CHARS[n % BRUTE_CHARS.length] + s;
      n = Math.floor(n / BRUTE_CHARS.length);
    }
    results.push(s);
  }
  return results;
}

export default function AttackSimulator({ password }: Props) {
  const [attackType, setAttackType] = useState<AttackType>("dictionary");
  const [status, setStatus] = useState<Status>("idle");
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [progress, setProgress] = useState(0);
  const [attempts, setAttempts] = useState(0);
  const [elapsed, setElapsed] = useState(0);
  const [aps, setAps] = useState(0);
  const [target, setTarget] = useState("");
  const stopRef = useRef(false);
  const logIdRef = useRef(0);
  const terminalRef = useRef<HTMLDivElement>(null);

  const addLog = useCallback((text: string, type: LogEntry["type"]) => {
    setLogs(prev => {
      const next = [...prev, { id: logIdRef.current++, text, type }];
      return next.slice(-80);
    });
    setTimeout(() => {
      if (terminalRef.current) {
        terminalRef.current.scrollTop = terminalRef.current.scrollHeight;
      }
    }, 10);
  }, []);

  const sleep = (ms: number) => new Promise(r => setTimeout(r, ms));

  const runDictionary = useCallback(async (pw: string) => {
    const dict = [...COMMON_PASSWORDS, "admin123", "password1!", "Test@1234", "Welcome1", "P@ssw0rd"];
    addLog(`[*] Loading dictionary: ${dict.length} entries`, "header");
    addLog(`[*] Target hash: ${btoa(pw).slice(0, 16)}...`, "info");
    addLog(`[*] Starting dictionary attack...`, "info");
    await sleep(400);

    const startTime = Date.now();
    let found = false;

    for (let i = 0; i < dict.length; i++) {
      if (stopRef.current) break;
      const word = dict[i];
      const elapsed = (Date.now() - startTime) / 1000;
      const apsVal = Math.round((i + 1) / Math.max(elapsed, 0.001));

      setAttempts(i + 1);
      setProgress(Math.round(((i + 1) / dict.length) * 100));
      setElapsed(Math.round(elapsed * 10) / 10);
      setAps(apsVal);

      if (i % 3 === 0) {
        addLog(`Trying: ${word.padEnd(20)} ... FAILED`, "try");
      }

      if (word === pw) {
        found = true;
        addLog(``, "info");
        addLog(`[!!!] PASSWORD FOUND: "${word}"`, "success");
        addLog(`[*] Attempts: ${i + 1} | Time: ${elapsed.toFixed(2)}s`, "success");
        setStatus("found");
        setProgress(100);
        break;
      }

      await sleep(60);
    }

    if (!found && !stopRef.current) {
      addLog(``, "info");
      addLog(`[-] Dictionary exhausted — password NOT found`, "fail");
      addLog(`[*] Total attempts: ${dict.length}`, "info");
      setStatus("notfound");
      setProgress(100);
    }
  }, [addLog]);

  const runBrute = useCallback(async (pw: string) => {
    const maxLen = Math.min(pw.length, 4);
    const candidates: string[] = [];
    for (let len = 1; len <= maxLen; len++) {
      candidates.push(...generateBruteSequence(len));
    }

    addLog(`[*] Brute force mode: length 1-${maxLen}, charset: [a-z0-9]`, "header");
    addLog(`[*] Total candidates: ${candidates.length.toLocaleString()}`, "info");
    addLog(`[*] Note: Limited simulation (real attacks use GPUs)`, "info");
    await sleep(400);

    const startTime = Date.now();
    let found = false;

    for (let i = 0; i < candidates.length; i++) {
      if (stopRef.current) break;
      const word = candidates[i];
      const elapsed = (Date.now() - startTime) / 1000;
      const apsVal = Math.round((i + 1) / Math.max(elapsed, 0.001));

      setAttempts(i + 1);
      setProgress(Math.round(((i + 1) / candidates.length) * 100));
      setElapsed(Math.round(elapsed * 10) / 10);
      setAps(apsVal);

      if (i % 5 === 0) {
        addLog(`Trying: ${word.padEnd(10)} ... FAILED`, "try");
      }

      if (word === pw) {
        found = true;
        addLog(``, "info");
        addLog(`[!!!] PASSWORD CRACKED: "${word}"`, "success");
        addLog(`[*] Attempts: ${i + 1} | Time: ${elapsed.toFixed(2)}s`, "success");
        setStatus("found");
        setProgress(100);
        break;
      }

      await sleep(30);
    }

    if (!found && !stopRef.current) {
      addLog(``, "info");
      addLog(`[-] Brute force range exhausted — NOT found in simulated range`, "fail");
      addLog(`[*] Password exceeds simulated search space`, "info");
      setStatus("notfound");
      setProgress(100);
    }
  }, [addLog]);

  const startAttack = async () => {
    const pw = target || password;
    if (!pw) return;
    stopRef.current = false;
    setStatus("running");
    setLogs([]);
    setProgress(0);
    setAttempts(0);
    setElapsed(0);
    setAps(0);

    addLog(`╔═══════════════════════════════════════╗`, "header");
    addLog(`║   ATTACK SIMULATOR — EDUCATIONAL USE  ║`, "header");
    addLog(`╚═══════════════════════════════════════╝`, "header");
    addLog(`[*] Attack type: ${attackType === "dictionary" ? "Dictionary" : "Brute Force"}`, "info");

    if (attackType === "dictionary") {
      await runDictionary(pw);
    } else {
      await runBrute(pw);
    }
  };

  const stopAttack = () => {
    stopRef.current = true;
    setStatus("idle");
    addLog(`[!] Attack stopped by user`, "fail");
  };

  const statusColors: Record<Status, string> = {
    idle: "text-gray-400",
    running: "text-yellow-400",
    found: "text-green-400",
    notfound: "text-red-400",
  };

  const logColors: Record<LogEntry["type"], string> = {
    header: "text-blue-400",
    info: "text-cyan-400",
    try: "text-gray-400",
    fail: "text-red-400",
    success: "text-green-400",
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-white mb-1 flex items-center gap-2">
          <Terminal size={24} className="text-green-400" />
          Attack Simulator
        </h2>
        <p className="text-gray-400 text-sm">Simulates password attacks for educational demonstration</p>
      </div>

      {/* Safety notice */}
      <div className="bg-amber-950/30 border border-amber-700/40 rounded-xl p-3 flex items-start gap-3">
        <Target size={16} className="text-amber-400 mt-0.5 shrink-0" />
        <p className="text-amber-300/80 text-xs">
          This is a <strong>simulated</strong> demonstration only. No real cracking algorithms are used.
          Speeds and attempt counts are illustrative.
        </p>
      </div>

      {/* Config */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs text-gray-500 uppercase tracking-widest mb-2">Attack Type</label>
          <div className="flex gap-2">
            {(["dictionary", "brute"] as AttackType[]).map(t => (
              <button
                key={t}
                onClick={() => setAttackType(t)}
                disabled={status === "running"}
                className={`flex-1 py-2.5 rounded-lg text-sm font-medium transition-all border
                  ${attackType === t
                    ? "bg-blue-600/20 border-blue-500/60 text-blue-300"
                    : "bg-gray-800 border-gray-700 text-gray-400 hover:text-gray-200"}`}
              >
                {t === "dictionary" ? "Dictionary" : "Brute Force"}
              </button>
            ))}
          </div>
        </div>
        <div>
          <label className="block text-xs text-gray-500 uppercase tracking-widest mb-2">Target Password</label>
          <input
            type="text"
            value={target}
            onChange={e => setTarget(e.target.value)}
            placeholder={password || "Enter target or use above"}
            disabled={status === "running"}
            className="w-full bg-gray-900 border border-gray-700 rounded-lg px-3 py-2.5 text-white text-sm
              placeholder-gray-600 focus:outline-none focus:border-blue-500 font-mono transition-all"
          />
        </div>
      </div>

      {/* Controls */}
      <div className="flex items-center gap-4">
        {status !== "running" ? (
          <button
            onClick={startAttack}
            disabled={!(target || password)}
            className="flex items-center gap-2 px-6 py-3 bg-green-600 hover:bg-green-500 disabled:opacity-40
              disabled:cursor-not-allowed rounded-lg text-white font-medium transition-all
              shadow-[0_0_16px_rgba(34,197,94,0.3)] hover:shadow-[0_0_24px_rgba(34,197,94,0.5)]"
          >
            <Play size={16} /> Launch Attack
          </button>
        ) : (
          <button
            onClick={stopAttack}
            className="flex items-center gap-2 px-6 py-3 bg-red-600 hover:bg-red-500
              rounded-lg text-white font-medium transition-all shadow-[0_0_16px_rgba(239,68,68,0.3)]"
          >
            <Square size={16} /> Stop
          </button>
        )}

        <div className={`text-sm font-medium ${statusColors[status]}`}>
          {status === "idle" && "Ready"}
          {status === "running" && (
            <span className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-yellow-400 animate-pulse" />
              Running...
            </span>
          )}
          {status === "found" && (
            <span className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-green-400" />
              PASSWORD FOUND
            </span>
          )}
          {status === "notfound" && (
            <span className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-red-400" />
              Not Found
            </span>
          )}
        </div>
      </div>

      {/* Stats */}
      {status !== "idle" && (
        <div className="grid grid-cols-3 gap-3">
          <div className="bg-gray-900 border border-gray-700 rounded-lg p-3 text-center">
            <div className="text-xs text-gray-500 uppercase tracking-widest mb-1">Attempts</div>
            <div className="text-lg font-bold font-mono text-white">{attempts.toLocaleString()}</div>
          </div>
          <div className="bg-gray-900 border border-gray-700 rounded-lg p-3 text-center">
            <div className="text-xs text-gray-500 uppercase tracking-widest mb-1 flex items-center justify-center gap-1">
              <Zap size={10} /> Speed
            </div>
            <div className="text-lg font-bold font-mono text-yellow-400">{aps.toLocaleString()}/s</div>
          </div>
          <div className="bg-gray-900 border border-gray-700 rounded-lg p-3 text-center">
            <div className="text-xs text-gray-500 uppercase tracking-widest mb-1 flex items-center justify-center gap-1">
              <Clock size={10} /> Elapsed
            </div>
            <div className="text-lg font-bold font-mono text-cyan-400">{elapsed}s</div>
          </div>
        </div>
      )}

      {/* Progress */}
      {status !== "idle" && (
        <div className="space-y-1.5">
          <div className="flex justify-between text-xs text-gray-500">
            <span>Progress</span><span>{progress}%</span>
          </div>
          <div className="h-2 bg-gray-800 rounded-full overflow-hidden">
            <div
              className={`h-full rounded-full transition-all duration-300
                ${status === "found" ? "bg-green-500 shadow-[0_0_10px_rgba(34,197,94,0.6)]"
                  : status === "notfound" ? "bg-red-500"
                  : "bg-blue-500 shadow-[0_0_10px_rgba(5,103,252,0.5)]"}`}
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>
      )}

      {/* Terminal */}
      {logs.length > 0 && (
        <div
          ref={terminalRef}
          className="bg-gray-950 border border-gray-800 rounded-xl p-4 h-64 overflow-y-auto font-mono text-xs space-y-0.5
            shadow-inner scrollbar-thin scrollbar-thumb-gray-700"
        >
          {logs.map(log => (
            <div key={log.id} className={logColors[log.type]}>
              {log.text || "\u00A0"}
            </div>
          ))}
          {status === "running" && (
            <div className="text-green-400 flex items-center gap-1">
              <span className="animate-pulse">_</span>
            </div>
          )}
        </div>
      )}

      {/* Result banner */}
      {status === "found" && (
        <div className="bg-green-950/40 border border-green-500/40 rounded-xl p-4 text-center
          shadow-[0_0_24px_rgba(34,197,94,0.2)] animate-pulse">
          <p className="text-green-300 font-bold text-lg">PASSWORD CRACKED!</p>
          <p className="text-green-500/70 text-sm mt-1">
            This demonstrates why common/short passwords are dangerous.
          </p>
        </div>
      )}
      {status === "notfound" && (
        <div className="bg-blue-950/30 border border-blue-500/30 rounded-xl p-4 text-center">
          <p className="text-blue-300 font-bold">Password NOT found in simulated range</p>
          <p className="text-blue-500/70 text-sm mt-1">
            Your password resists this simulated attack — but always use strong, unique passwords.
          </p>
        </div>
      )}
    </div>
  );
}
