import { AlertTriangle, BookOpen, Check } from "lucide-react";
import { useState } from "react";

interface Props {
  onAccept: () => void;
}

export default function LegalDisclaimer({ onAccept }: Props) {
  const [agreed, setAgreed] = useState(false);

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-gray-900 border border-red-700/60 rounded-xl max-w-2xl w-full max-h-96 overflow-y-auto shadow-2xl">
        <div className="p-6 space-y-4">
          <div className="flex items-center gap-3">
            <AlertTriangle size={24} className="text-red-500" />
            <h2 className="text-xl font-bold text-white">EDUCATIONAL USE AGREEMENT</h2>
          </div>

          <div className="space-y-3 text-sm text-gray-300">
            <section className="space-y-2">
              <h3 className="text-red-400 font-bold flex items-center gap-2">
                <AlertTriangle size={14} /> LEGAL NOTICE
              </h3>
              <p>
                PassGuard is an EDUCATIONAL TOOL designed strictly for learning cybersecurity concepts.
                All real password cracking functionality (hashing, dictionary attacks, brute-force) is
                provided for AUTHORIZED SECURITY TESTING ONLY on systems you own or have explicit written permission to test.
              </p>
            </section>

            <section className="space-y-2">
              <h3 className="text-yellow-400 font-bold">PROHIBITED USES:</h3>
              <ul className="space-y-1 ml-4">
                <li>• Unauthorized access to any computer system (ILLEGAL)</li>
                <li>• Testing security on systems without written permission</li>
                <li>• Using credentials obtained through this tool against others</li>
                <li>• Interfering with, disrupting, or damaging computer systems</li>
                <li>• Any form of network intrusion, data theft, or fraud</li>
              </ul>
            </section>

            <section className="space-y-2">
              <h3 className="text-green-400 font-bold flex items-center gap-2">
                <Check size={14} /> AUTHORIZED USES:
              </h3>
              <ul className="space-y-1 ml-4">
                <li>• Penetration testing (with written authorization)</li>
                <li>• CTF (Capture The Flag) competitions</li>
                <li>• Security research on your own systems</li>
                <li>• Learning cybersecurity concepts</li>
                <li>• Authorized vulnerability assessments</li>
              </ul>
            </section>

            <section className="space-y-2">
              <h3 className="text-orange-400 font-bold">LEGAL LIABILITY:</h3>
              <p>
                The creators of PassGuard are NOT responsible for any illegal, unethical, or
                unauthorized use of this tool. Users assume ALL legal responsibility and liability
                for their actions. Unauthorized computer access is a federal crime punishable by:
              </p>
              <ul className="space-y-1 ml-4 mt-2">
                <li>• Up to 10+ years imprisonment</li>
                <li>• Fines up to $250,000+</li>
                <li>• Permanent criminal record</li>
                <li>• Civil lawsuits and damages</li>
              </ul>
            </section>

            <section className="space-y-2 bg-gray-800/50 p-3 rounded-lg border border-gray-700">
              <p className="text-xs text-gray-400">
                <strong>Relevant Laws:</strong> Computer Fraud and Abuse Act (CFAA, US), Computer Misuse Act (CMA, UK),
                and equivalent laws in your jurisdiction.
              </p>
            </section>
          </div>

          <div className="space-y-3 pt-4 border-t border-gray-700">
            <label className="flex items-center gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={agreed}
                onChange={e => setAgreed(e.target.checked)}
                className="w-4 h-4 rounded border-gray-600 focus:ring-blue-500 accent-red-600"
              />
              <span className="text-gray-300 text-sm">
                I understand the legal implications and agree to use this tool ONLY for authorized,
                legal, and ethical purposes.
              </span>
            </label>

            <button
              onClick={onAccept}
              disabled={!agreed}
              className={`w-full py-2.5 rounded-lg font-medium transition-all
                ${agreed
                  ? "bg-blue-600 hover:bg-blue-500 text-white cursor-pointer"
                  : "bg-gray-700 text-gray-500 cursor-not-allowed"
                }`}
            >
              I Accept and Understand the Risks
            </button>

            <p className="text-xs text-gray-600 text-center">
              By clicking accept, you confirm you will use this tool legally and ethically.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
