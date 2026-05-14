import { Shield, Terminal, Hash, GitCompare, Cpu, BookOpen, BarChart2, Menu, X } from "lucide-react";
import { useState } from "react";

const SECTIONS = [
  { id: "strength", label: "Strength Checker", icon: Shield },
  { id: "attack", label: "Attack Simulator", icon: Terminal },
  { id: "advanced", label: "Advanced Attack", icon: Terminal },
  { id: "hashing", label: "Hashing", icon: Hash },
  { id: "compare", label: "Comparison", icon: GitCompare },
  { id: "suggestions", label: "AI Suggestions", icon: Cpu },
  { id: "learn", label: "Learning Mode", icon: BookOpen },
  { id: "dashboard", label: "Dashboard", icon: BarChart2 },
];

interface Props {
  active: string;
  onNavigate: (id: string) => void;
}

export default function Navigation({ active, onNavigate }: Props) {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <nav className="sticky top-0 z-50 bg-gray-950/95 backdrop-blur border-b border-blue-900/40">
      <div className="max-w-7xl mx-auto px-4 flex items-center justify-between h-16">
        {/* Logo */}
        <div className="flex items-center gap-2">
          <div className="relative">
            <Shield size={28} className="text-blue-500" />
            <span className="absolute -top-1 -right-1 w-2 h-2 rounded-full bg-green-400 animate-pulse" />
          </div>
          <span className="text-white font-bold text-lg tracking-tight hidden sm:block">
            Pass<span className="text-blue-400">Guard</span>
          </span>
        </div>

        {/* Desktop nav */}
        <div className="hidden lg:flex items-center gap-1">
          {SECTIONS.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              onClick={() => onNavigate(id)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition-all duration-200
                ${active === id
                  ? "bg-blue-600/20 text-blue-400 shadow-[0_0_12px_rgba(5,103,252,0.3)]"
                  : "text-gray-400 hover:text-gray-200 hover:bg-gray-800"
                }`}
            >
              <Icon size={14} />
              {label}
            </button>
          ))}
        </div>

        {/* Mobile toggle */}
        <button
          className="lg:hidden text-gray-400 hover:text-white p-2"
          onClick={() => setMobileOpen(o => !o)}
        >
          {mobileOpen ? <X size={22} /> : <Menu size={22} />}
        </button>
      </div>

      {/* Mobile menu */}
      {mobileOpen && (
        <div className="lg:hidden bg-gray-950 border-b border-blue-900/40 px-4 py-3 grid grid-cols-2 gap-2">
          {SECTIONS.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              onClick={() => { onNavigate(id); setMobileOpen(false); }}
              className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-all
                ${active === id
                  ? "bg-blue-600/20 text-blue-400"
                  : "text-gray-400 hover:text-gray-200 hover:bg-gray-800"
                }`}
            >
              <Icon size={14} />
              {label}
            </button>
          ))}
        </div>
      )}
    </nav>
  );
}
