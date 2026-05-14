import { useState, useEffect } from "react";
import { Hash, Copy, CheckCheck, AlertCircle } from "lucide-react";
import { hashPassword, md5, sha256 } from "../utils/crypto";
import { COMMON_PASSWORDS } from "../utils/passwordAnalysis";

interface Props {
  password: string;
}

interface Hashes {
  md5: string;
  sha256: string;
}

function CopyButton({ value }: { value: string }) {
  const [copied, setCopied] = useState(false);
  const copy = () => {
    navigator.clipboard.writeText(value);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };
  return (
    <button onClick={copy} className="text-gray-500 hover:text-gray-300 transition-colors p-1">
      {copied ? <CheckCheck size={14} className="text-green-400" /> : <Copy size={14} />}
    </button>
  );
}

export default function HashingModule({ password }: Props) {
  const [input, setInput] = useState(password);
  const [hashes, setHashes] = useState<Hashes | null>(null);
  const [crackResult, setCrackResult] = useState<string | null>(null);
  const [cracking, setCracking] = useState(false);
  const [crackedWith, setCrackedWith] = useState<"md5" | "sha256">("md5");

  useEffect(() => {
    setInput(password);
  }, [password]);

  useEffect(() => {
    if (!input) { setHashes(null); return; }
    hashPassword(input).then(setHashes);
    setCrackResult(null);
  }, [input]);

  const simulateCrack = async () => {
    if (!hashes) return;
    setCracking(true);
    setCrackResult(null);
    await new Promise(r => setTimeout(r, 1200));

    const targetHash = crackedWith === "md5" ? hashes.md5 : hashes.sha256;

    let found: string | null = null;
    for (const pw of COMMON_PASSWORDS) {
      if (crackedWith === "md5") {
        if (md5(pw) === targetHash) { found = pw; break; }
      } else {
        const h = await sha256(pw);
        if (h === targetHash) { found = pw; break; }
      }
    }

    setCrackResult(found ? `CRACKED: "${found}"` : "Not found in common password list");
    setCracking(false);
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-white mb-1 flex items-center gap-2">
          <Hash size={24} className="text-cyan-400" />
          Hashing Module
        </h2>
        <p className="text-gray-400 text-sm">Visualize how passwords are transformed into hash values</p>
      </div>

      <div>
        <label className="block text-xs text-gray-500 uppercase tracking-widest mb-2">Input Password</label>
        <input
          type="text"
          value={input}
          onChange={e => setInput(e.target.value)}
          placeholder="Type a password to hash..."
          className="w-full bg-gray-900 border border-gray-700 rounded-xl px-4 py-3 text-white font-mono
            placeholder-gray-600 focus:outline-none focus:border-cyan-500
            focus:shadow-[0_0_20px_rgba(34,211,238,0.2)] transition-all"
        />
      </div>

      {hashes && input && (
        <div className="space-y-4">
          <HashDisplay label="MD5" algo="MD5" hash={hashes.md5} color="text-orange-400" borderColor="border-orange-800/40" bg="bg-orange-950/20" />
          <HashDisplay label="SHA-256" algo="SHA-256" hash={hashes.sha256} color="text-cyan-400" borderColor="border-cyan-800/40" bg="bg-cyan-950/20" />
        </div>
      )}

      {/* Weakness explainer */}
      <div className="bg-gray-900 border border-gray-700 rounded-xl p-4 space-y-2">
        <h3 className="text-white font-semibold text-sm flex items-center gap-2">
          <AlertCircle size={14} className="text-yellow-400" /> Hash Algorithm Comparison
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs text-gray-400">
          <div className="space-y-1">
            <p className="text-orange-400 font-semibold">MD5 (128-bit)</p>
            <p>Fast — 50+ billion hashes/sec on GPU</p>
            <p>Collision vulnerabilities known</p>
            <p className="text-red-400">NOT recommended for passwords</p>
          </div>
          <div className="space-y-1">
            <p className="text-cyan-400 font-semibold">SHA-256 (256-bit)</p>
            <p>~10 billion hashes/sec on GPU</p>
            <p>No known practical collisions</p>
            <p className="text-yellow-400">Better, but use bcrypt/Argon2 for passwords</p>
          </div>
        </div>
      </div>

      {/* Simulate hash crack */}
      {hashes && input && (
        <div className="bg-gray-900 border border-gray-700 rounded-xl p-4 space-y-3">
          <h3 className="text-white font-semibold text-sm">Simulate Hash Lookup Attack</h3>
          <p className="text-gray-400 text-xs">
            Check if this hash exists in a simulated rainbow table of common passwords.
          </p>
          <div className="flex items-center gap-3">
            <select
              value={crackedWith}
              onChange={e => { setCrackedWith(e.target.value as "md5" | "sha256"); setCrackResult(null); }}
              className="bg-gray-800 border border-gray-600 text-gray-300 text-sm rounded-lg px-3 py-2
                focus:outline-none focus:border-blue-500"
            >
              <option value="md5">MD5</option>
              <option value="sha256">SHA-256</option>
            </select>
            <button
              onClick={simulateCrack}
              disabled={cracking}
              className="px-4 py-2 bg-blue-600 hover:bg-blue-500 disabled:opacity-60 rounded-lg text-white text-sm
                font-medium transition-all shadow-[0_0_12px_rgba(5,103,252,0.3)]"
            >
              {cracking ? "Searching..." : "Crack Hash"}
            </button>
          </div>

          {crackResult && (
            <div className={`rounded-lg px-4 py-3 font-mono text-sm font-bold border
              ${crackResult.startsWith("CRACKED")
                ? "bg-green-950/40 border-green-600/40 text-green-300"
                : "bg-gray-800 border-gray-600 text-gray-400"}`}>
              {crackResult}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function HashDisplay({
  label, algo, hash, color, borderColor, bg,
}: {
  label: string; algo: string; hash: string; color: string; borderColor: string; bg: string;
}) {
  return (
    <div className={`${bg} border ${borderColor} rounded-xl p-4 space-y-2`}>
      <div className="flex items-center justify-between">
        <span className={`text-sm font-semibold ${color}`}>{algo}</span>
        <CopyButton value={hash} />
      </div>
      <div className={`font-mono text-xs break-all ${color} opacity-90 bg-black/30 rounded-lg p-2 leading-relaxed`}>
        {hash}
      </div>
      <div className="text-xs text-gray-500">{label} — {hash.length * 4} bits</div>
    </div>
  );
}
