import { useState, useRef } from "react";
import { Terminal, Play, Square, Zap, Clock, Target, AlertTriangle } from "lucide-react";
import FileUploadPanel from "./FileUploadPanel";
import { generateHash, attackWithWordlist, attackWithBruteForce, type HashAlgorithm } from "../utils/hashUtils";

interface LogEntry {
  id: number;
  text: string;
  type: "info" | "try" | "fail" | "success" | "error" | "header";
}

type AttackMode = "dictionary" | "bruteforce";

export default function AdvancedAttackSimulator() {
  const [mode, setMode] = useState<AttackMode>("dictionary");
  const [wordlist, setWordlist] = useState<string[]>([]);
  const [hashFile, setHashFile] = useState<Array<{ hash: string; salt?: string; username?: string }>>([]);
  const [targetHash, setTargetHash] = useState("");
  const [targetHashAlgo, setTargetHashAlgo] = useState<HashAlgorithm>("md5");
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [running, setRunning] = useState(false);
  const [results, setResults] = useState<Array<{ hash: string; password: string; username?: string }>>([]);
  const [progress, setProgress] = useState(0);
  const [attempts, setAttempts] = useState(0);
  const [elapsed, setElapsed] = useState(0);
  const [aps, setAps] = useState(0);

  // Brute force options
  const [bruteCharset, setBruteCharset] = useState("abcdefghijklmnopqrstuvwxyz");
  const [bruteMaxLen, setBruteMaxLen] = useState(4);

  const abortRef = useRef<AbortController | null>(null);
  const logIdRef = useRef(0);
  const terminalRef = useRef<HTMLDivElement>(null);
  const startTimeRef = useRef(0);
  const attemptsRef = useRef(0);

  const addLog = (text: string, type: LogEntry["type"]) => {
    setLogs(prev => {
      const next = [...prev, { id: logIdRef.current++, text, type }];
      return next.slice(-100);
    });
    setTimeout(() => {
      if (terminalRef.current) {
        terminalRef.current.scrollTop = terminalRef.current.scrollHeight;
      }
    }, 10);
  };

  const formatTime = (ms: number) => {
    const secs = ms / 1000;
    if (secs < 60) return `${secs.toFixed(1)}s`;
    if (secs < 3600) return `${(secs / 60).toFixed(1)}m`;
    return `${(secs / 3600).toFixed(1)}h`;
  };

  const runDictionaryAttack = async (signal: AbortSignal) => {
    if (!wordlist.length) {
      addLog("[-] No wordlist loaded", "error");
      return;
    }

    const targets = targetHash.trim().split('\n').filter(h => h).length > 0
      ? [{ hash: targetHash.trim(), username: "manual" }]
      : hashFile;

    if (!targets.length) {
      addLog("[-] No target hash(es) loaded", "error");
      return;
    }

    addLog("╔═══════════════════════════════════════╗", "header");
    addLog("║  DICTIONARY ATTACK - REAL LOGIC  ║", "header");
    addLog("╚═══════════════════════════════════════╝", "header");
    addLog(`[*] Wordlist entries: ${wordlist.length}`, "info");
    addLog(`[*] Target hashes: ${targets.length}`, "info");
    addLog(`[*] Hash algorithm: ${targetHashAlgo.toUpperCase()}`, "info");
    addLog(`[*] Starting attack...`, "info");
    await new Promise(r => setTimeout(r, 300));

    startTimeRef.current = Date.now();
    attemptsRef.current = 0;
    let foundCount = 0;

    for (const target of targets) {
      addLog(``, "info");
      addLog(`[*] Attacking: ${target.username} (${target.hash.slice(0, 16)}...)`, "info");

      for (let i = 0; i < wordlist.length; i++) {
        if (signal.aborted) {
          addLog(`[-] Attack aborted`, "error");
          return;
        }

        const word = wordlist[i];
        const hash = await generateHash(word, targetHashAlgo);
        attemptsRef.current++;

        const elapsed = Date.now() - startTimeRef.current;
        const apsVal = Math.round((attemptsRef.current / Math.max(elapsed, 1)) * 1000);
        setAttempts(attemptsRef.current);
        setProgress(Math.round(((i + 1) / wordlist.length) * 100));
        setElapsed(elapsed);
        setAps(apsVal);

        if (i % Math.max(1, Math.floor(wordlist.length / 50)) === 0) {
          addLog(`  Trying: ${word.padEnd(30)} ... ${hash === target.hash ? "MATCH!" : "no"}`, "try");
        }

        if (hash === target.hash) {
          addLog(``, "info");
          addLog(`[!!!] PASSWORD FOUND: "${word}"`, "success");
          addLog(`[+] Username: ${target.username}`, "success");
          addLog(`[+] Hash: ${target.hash}`, "success");
          addLog(`[+] Attempts: ${attemptsRef.current} | Time: ${formatTime(elapsed)}`, "success");
          setResults(prev => [...prev, { hash: target.hash, password: word, username: target.username }]);
          foundCount++;
          break;
        }

        await new Promise(r => setTimeout(r, 1));
      }
    }

    if (foundCount === 0) {
      addLog(``, "info");
      addLog(`[-] No passwords found in wordlist`, "fail");
    } else {
      addLog(``, "info");
      addLog(`[+] TOTAL CRACKED: ${foundCount}/${targets.length}`, "success");
    }
  };

  const runBruteForceAttack = async (signal: AbortSignal) => {
    if (!targetHash.trim()) {
      addLog("[-] No target hash provided", "error");
      return;
    }

    addLog("╔═══════════════════════════════════════╗", "header");
    addLog("║  BRUTE-FORCE ATTACK - REAL LOGIC  ║", "header");
    addLog("╚═══════════════════════════════════════╝", "header");
    addLog(`[*] Charset: ${bruteCharset}`, "info");
    addLog(`[*] Max length: ${bruteMaxLen}`, "info");
    addLog(`[*] Algorithm: ${targetHashAlgo.toUpperCase()}`, "info");
    addLog(`[*] Target hash: ${targetHash.slice(0, 16)}...`, "info");
    addLog(`[*] Starting brute-force...`, "info");
    await new Promise(r => setTimeout(r, 300));

    startTimeRef.current = Date.now();
    attemptsRef.current = 0;

    const tryCandidate = async (candidate: string): Promise<boolean> => {
      const hash = await generateHash(candidate, targetHashAlgo);
      attemptsRef.current++;

      const elapsed = Date.now() - startTimeRef.current;
      const apsVal = Math.round((attemptsRef.current / Math.max(elapsed, 1)) * 1000);
      setAttempts(attemptsRef.current);
      setAps(apsVal);
      setElapsed(elapsed);

      if (attemptsRef.current % Math.max(1, Math.floor(100000 / bruteMaxLen)) === 0) {
        addLog(`  Trying: ${candidate.padEnd(10)} ... no`, "try");
      }

      if (hash === targetHash) {
        addLog(``, "info");
        addLog(`[!!!] PASSWORD CRACKED: "${candidate}"`, "success");
        addLog(`[+] Hash: ${targetHash}`, "success");
        addLog(`[+] Attempts: ${attemptsRef.current} | Time: ${formatTime(elapsed)}`, "success");
        setResults(prev => [...prev, { hash: targetHash, password: candidate }]);
        return true;
      }

      return false;
    };

    const generate = async (len: number, prefix: string = ""): Promise<boolean> => {
      if (signal.aborted) return false;

      if (len === 0) {
        return await tryCandidate(prefix);
      }

      for (let i = 0; i < bruteCharset.length; i++) {
        if (signal.aborted) {
          addLog(`[-] Attack aborted`, "error");
          return false;
        }
        const found = await generate(len - 1, prefix + bruteCharset[i]);
        if (found) return true;
      }
      return false;
    };

    for (let len = 1; len <= bruteMaxLen; len++) {
      addLog(`[*] Testing length ${len}...`, "info");
      const found = await generate(len);
      if (found) return;
    }

    addLog(``, "info");
    addLog(`[-] Password not found in range`, "fail");
  };

  const startAttack = async () => {
    if (mode === "dictionary" && !wordlist.length) {
      addLog("[-] Upload a wordlist first", "error");
      return;
    }
    if (!targetHash.trim() && !hashFile.length) {
      addLog("[-] Provide a target hash", "error");
      return;
    }

    abortRef.current = new AbortController();
    setRunning(true);
    setLogs([]);
    logIdRef.current = 0;
    setResults([]);
    setProgress(0);
    setAttempts(0);

    try {
      if (mode === "dictionary") {
        await runDictionaryAttack(abortRef.current.signal);
      } else {
        await runBruteForceAttack(abortRef.current.signal);
      }
    } catch (err: unknown) {
      if (err instanceof Error) {
        addLog(`[!] Error: ${err.message}`, "error");
      }
    } finally {
      setRunning(false);
    }
  };

  const stopAttack = () => {
    abortRef.current?.abort();
    setRunning(false);
    addLog(`[!] Attack stopped by user`, "fail");
  };

  const logColors: Record<LogEntry["type"], string> = {
    header: "text-blue-400",
    info: "text-cyan-400",
    try: "text-gray-400",
    fail: "text-red-400",
    success: "text-green-400",
    error: "text-red-500",
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-white mb-1 flex items-center gap-2">
          <Terminal size={24} className="text-green-400" />
          Advanced Attack Simulator
        </h2>
        <p className="text-gray-400 text-sm">Real johntheripper & hashcat-style attacks with actual hash computation</p>
      </div>

      {/* Safety warning */}
      <div className="bg-red-950/40 border border-red-700/60 rounded-xl p-4 flex items-start gap-3">
        <AlertTriangle size={18} className="text-red-400 mt-0.5 shrink-0" />
        <div>
          <p className="text-red-300 font-bold text-sm">EDUCATIONAL USE ONLY</p>
          <p className="text-red-400/80 text-xs mt-1">
            This tool performs REAL password cracking using actual hash algorithms (MD5, SHA-256, SHA-1, NTLM).
            Unauthorized access to computer systems is ILLEGAL. Use only on systems you own or have explicit written permission to test.
            Misuse can result in criminal charges. By using this tool, you agree to use it legally and ethically.
          </p>
        </div>
      </div>

      {/* File uploads */}
      <FileUploadPanel
        wordlistFile={wordlist.length > 0 ? new File([], "wordlist.txt") : null}
        hashFile={hashFile.length > 0 ? new File([], "hashes.txt") : null}
        onWordlistUpload={setWordlist}
        onHashFileUpload={setHashFile}
        onClearWordlist={() => setWordlist([])}
        onClearHashFile={() => setHashFile([])}
      />

      {/* Manual hash input or select from file */}
      <div className="bg-gray-900 border border-gray-700 rounded-xl p-4 space-y-3">
        <label className="block text-xs text-gray-500 uppercase tracking-widest">Target Hash or Manual Input</label>
        <textarea
          value={targetHash}
          onChange={e => setTargetHash(e.target.value)}
          placeholder="Paste hash here (or use uploaded file)"
          className="w-full bg-gray-950 border border-gray-700 rounded-lg px-3 py-2 text-white text-sm
            placeholder-gray-600 focus:outline-none focus:border-blue-500 font-mono h-20 resize-none"
        />
        <select
          value={targetHashAlgo}
          onChange={e => setTargetHashAlgo(e.target.value as HashAlgorithm)}
          className="w-full bg-gray-800 border border-gray-600 rounded-lg px-3 py-2 text-gray-300 text-sm
            focus:outline-none focus:border-blue-500"
        >
          <option value="md5">MD5</option>
          <option value="sha1">SHA-1</option>
          <option value="sha256">SHA-256</option>
          <option value="ntlm">NTLM (Windows)</option>
        </select>
      </div>

      {/* Attack mode selection */}
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-xs text-gray-500 uppercase tracking-widest mb-2">Attack Mode</label>
          <div className="flex gap-2">
            {(["dictionary", "bruteforce"] as AttackMode[]).map(m => (
              <button
                key={m}
                onClick={() => setMode(m)}
                disabled={running}
                className={`flex-1 py-2 rounded-lg text-sm font-medium transition-all border
                  ${mode === m
                    ? "bg-blue-600/20 border-blue-500/60 text-blue-300"
                    : "bg-gray-800 border-gray-700 text-gray-400 hover:text-gray-200"}`}
              >
                {m === "dictionary" ? "Dictionary" : "Brute Force"}
              </button>
            ))}
          </div>
        </div>

        {mode === "bruteforce" && (
          <div>
            <label className="block text-xs text-gray-500 uppercase tracking-widest mb-2">Max Length</label>
            <input
              type="number"
              min="1"
              max="6"
              value={bruteMaxLen}
              onChange={e => setBruteMaxLen(Math.min(6, Math.max(1, parseInt(e.target.value) || 1)))}
              className="w-full bg-gray-800 border border-gray-600 rounded-lg px-3 py-2 text-white text-sm
                focus:outline-none focus:border-blue-500"
            />
          </div>
        )}
      </div>

      {mode === "bruteforce" && (
        <div className="bg-gray-900 border border-gray-700 rounded-xl p-4 space-y-3">
          <label className="block text-xs text-gray-500 uppercase tracking-widest">Character Set</label>
          <div className="grid grid-cols-2 gap-2">
            {[
              { name: "Lowercase", val: "abcdefghijklmnopqrstuvwxyz" },
              { name: "Uppercase", val: "ABCDEFGHIJKLMNOPQRSTUVWXYZ" },
              { name: "Digits", val: "0123456789" },
              { name: "Symbols", val: "!@#$%^&*" },
            ].map(({ name, val }) => (
              <button
                key={val}
                onClick={() => setBruteCharset(prev =>
                  prev.includes(val) ? prev.replace(val, "") : prev + val
                )}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all border
                  ${bruteCharset.includes(val)
                    ? "bg-green-600/20 border-green-500/60 text-green-300"
                    : "bg-gray-800 border-gray-700 text-gray-400"}`}
              >
                {name}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Controls */}
      <div className="flex items-center gap-4">
        {!running ? (
          <button
            onClick={startAttack}
            className="flex items-center gap-2 px-6 py-3 bg-green-600 hover:bg-green-500
              rounded-lg text-white font-medium transition-all shadow-[0_0_16px_rgba(34,197,94,0.3)]"
          >
            <Play size={16} /> Start Attack
          </button>
        ) : (
          <button
            onClick={stopAttack}
            className="flex items-center gap-2 px-6 py-3 bg-red-600 hover:bg-red-500
              rounded-lg text-white font-medium transition-all"
          >
            <Square size={16} /> Stop
          </button>
        )}
        {running && <span className="text-yellow-400 text-sm flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-yellow-400 animate-pulse" />Running...</span>}
      </div>

      {/* Stats */}
      {running || attempts > 0 && (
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
            <div className="text-lg font-bold font-mono text-cyan-400">{formatTime(elapsed)}</div>
          </div>
        </div>
      )}

      {/* Progress */}
      {progress > 0 && (
        <div className="space-y-1.5">
          <div className="flex justify-between text-xs text-gray-500">
            <span>Progress</span><span>{progress}%</span>
          </div>
          <div className="h-2 bg-gray-800 rounded-full overflow-hidden">
            <div
              className="h-full rounded-full transition-all duration-300 bg-blue-500 shadow-[0_0_10px_rgba(5,103,252,0.5)]"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>
      )}

      {/* Terminal */}
      {logs.length > 0 && (
        <div
          ref={terminalRef}
          className="bg-gray-950 border border-gray-800 rounded-xl p-4 h-80 overflow-y-auto font-mono text-xs space-y-0.5
            shadow-inner scrollbar-thin scrollbar-thumb-gray-700"
        >
          {logs.map(log => (
            <div key={log.id} className={logColors[log.type]}>
              {log.text || "\u00A0"}
            </div>
          ))}
        </div>
      )}

      {/* Results */}
      {results.length > 0 && (
        <div className="bg-green-950/40 border border-green-600/60 rounded-xl p-4 space-y-3">
          <h3 className="text-green-300 font-bold text-sm">Found {results.length} Password(s)</h3>
          <div className="space-y-2">
            {results.map((r, i) => (
              <div key={i} className="bg-gray-950 border border-green-800/40 rounded-lg p-3 font-mono text-xs">
                <div className="text-green-400 font-bold">Password: {r.password}</div>
                {r.username && <div className="text-gray-500 mt-1">Username: {r.username}</div>}
                <div className="text-gray-600 mt-1 break-all">Hash: {r.hash.slice(0, 40)}...</div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
