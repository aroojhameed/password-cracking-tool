import { Upload, X, FileText, Hash } from "lucide-react";
import { useState } from "react";

interface Props {
  onWordlistUpload: (words: string[]) => void;
  onHashFileUpload: (hashes: Array<{ hash: string; salt?: string; username?: string }>) => void;
  wordlistFile: File | null;
  hashFile: File | null;
  onClearWordlist: () => void;
  onClearHashFile: () => void;
}

export default function FileUploadPanel({
  onWordlistUpload,
  onHashFileUpload,
  wordlistFile,
  hashFile,
  onClearWordlist,
  onClearHashFile,
}: Props) {
  const [wordlistLoading, setWordlistLoading] = useState(false);
  const [hashLoading, setHashLoading] = useState(false);

  const handleWordlistUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setWordlistLoading(true);
    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result as string;
      const words = content.split('\n').map(w => w.trim()).filter(w => w.length > 0);
      onWordlistUpload(words);
      setWordlistLoading(false);
    };
    reader.readAsText(file);
  };

  const handleHashFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setHashLoading(true);
    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result as string;
      const lines = content.split('\n').filter(l => l.trim());
      const hashes = lines.map(line => {
        const parts = line.split(':');
        return {
          hash: parts[1] || parts[0],
          salt: parts[2] || undefined,
          username: parts[0],
        };
      });
      onHashFileUpload(hashes);
      setHashLoading(false);
    };
    reader.readAsText(file);
  };

  return (
    <div className="bg-gray-900 border border-gray-700 rounded-xl p-6 space-y-4">
      <h3 className="text-white font-semibold text-sm flex items-center gap-2">
        <FileText size={16} className="text-cyan-400" /> Upload Files
      </h3>

      {/* Wordlist upload */}
      <div>
        <label className="block text-xs text-gray-500 uppercase tracking-widest mb-3">Wordlist File (one word per line)</label>
        {wordlistFile ? (
          <div className="bg-green-950/30 border border-green-800/40 rounded-lg p-3 flex items-center justify-between">
            <span className="text-green-400 text-sm flex items-center gap-2">
              <FileText size={14} /> {wordlistFile.name}
            </span>
            <button
              onClick={onClearWordlist}
              className="text-green-600 hover:text-red-400 transition-colors p-1"
            >
              <X size={16} />
            </button>
          </div>
        ) : (
          <div className="relative">
            <input
              type="file"
              accept=".txt,.dic,.lst,.wordlist"
              onChange={handleWordlistUpload}
              disabled={wordlistLoading}
              className="hidden"
              id="wordlist-input"
            />
            <label
              htmlFor="wordlist-input"
              className="flex items-center justify-center gap-2 px-4 py-8 border-2 border-dashed border-gray-600
                hover:border-cyan-500 rounded-lg cursor-pointer transition-colors bg-gray-800/30 hover:bg-gray-800/50"
            >
              <Upload size={18} className="text-gray-400" />
              <div className="text-center">
                <p className="text-gray-400 text-sm font-medium">
                  {wordlistLoading ? "Loading..." : "Click to upload wordlist"}
                </p>
                <p className="text-gray-600 text-xs mt-1">TXT, DIC, or LST format</p>
              </div>
            </label>
          </div>
        )}
      </div>

      {/* Hash file upload */}
      <div>
        <label className="block text-xs text-gray-500 uppercase tracking-widest mb-3">Hash File (hash or user:hash:salt format)</label>
        {hashFile ? (
          <div className="bg-orange-950/30 border border-orange-800/40 rounded-lg p-3 flex items-center justify-between">
            <span className="text-orange-400 text-sm flex items-center gap-2">
              <Hash size={14} /> {hashFile.name}
            </span>
            <button
              onClick={onClearHashFile}
              className="text-orange-600 hover:text-red-400 transition-colors p-1"
            >
              <X size={16} />
            </button>
          </div>
        ) : (
          <div className="relative">
            <input
              type="file"
              accept=".txt,.hash,.hashes"
              onChange={handleHashFileUpload}
              disabled={hashLoading}
              className="hidden"
              id="hash-input"
            />
            <label
              htmlFor="hash-input"
              className="flex items-center justify-center gap-2 px-4 py-8 border-2 border-dashed border-gray-600
                hover:border-orange-500 rounded-lg cursor-pointer transition-colors bg-gray-800/30 hover:bg-gray-800/50"
            >
              <Upload size={18} className="text-gray-400" />
              <div className="text-center">
                <p className="text-gray-400 text-sm font-medium">
                  {hashLoading ? "Loading..." : "Click to upload hash file"}
                </p>
                <p className="text-gray-600 text-xs mt-1">TXT or HASH format</p>
              </div>
            </label>
          </div>
        )}
      </div>

      {/* Info */}
      <div className="bg-blue-950/20 border border-blue-800/30 rounded-lg p-3 text-xs text-blue-300 space-y-1">
        <p className="font-semibold">Supported formats:</p>
        <ul className="space-y-1 ml-2">
          <li>• Wordlist: One word per line (no limit)</li>
          <li>• Hash: Plain hash OR user:hash OR user:hash:salt</li>
        </ul>
      </div>
    </div>
  );
}
