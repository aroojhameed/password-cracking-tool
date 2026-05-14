import { BarChart2 } from "lucide-react";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  RadialLinearScale,
  PointElement,
  LineElement,
  Filler,
  ArcElement,
} from "chart.js";
import { Bar, Radar, Doughnut } from "react-chartjs-2";
import { type PasswordAnalysis, strengthColor } from "../utils/passwordAnalysis";

ChartJS.register(
  CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend,
  RadialLinearScale, PointElement, LineElement, Filler, ArcElement
);

const CHART_DEFAULTS = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: {
      labels: { color: "#9ca3af", font: { family: "monospace" } },
    },
    tooltip: {
      backgroundColor: "#111827",
      borderColor: "#374151",
      borderWidth: 1,
      titleColor: "#f9fafb",
      bodyColor: "#d1d5db",
    },
  },
};

interface Props {
  analysis: PasswordAnalysis;
  password: string;
}

export default function Dashboard({ analysis, password }: Props) {
  const color = strengthColor(analysis.strength);

  const charTypesData = {
    labels: ["Uppercase", "Lowercase", "Numbers", "Symbols"],
    datasets: [{
      label: "Present",
      data: [
        analysis.hasUppercase ? 1 : 0,
        analysis.hasLowercase ? 1 : 0,
        analysis.hasNumbers ? 1 : 0,
        analysis.hasSymbols ? 1 : 0,
      ],
      backgroundColor: ["#0567fc80", "#22c55e80", "#eab30880", "#ef444480"],
      borderColor: ["#0567fc", "#22c55e", "#eab308", "#ef4444"],
      borderWidth: 2,
    }],
  };

  const radarData = {
    labels: ["Length", "Complexity", "Randomness", "Uniqueness", "Symbols", "No Common"],
    datasets: [{
      label: "Your Password",
      data: [
        Math.min((analysis.length / 20) * 10, 10),
        [analysis.hasUppercase, analysis.hasLowercase, analysis.hasNumbers, analysis.hasSymbols].filter(Boolean).length * 2.5,
        Math.min((analysis.entropy / 80) * 10, 10),
        analysis.isCommon ? 2 : 9,
        analysis.hasSymbols ? 9 : 3,
        !analysis.hasCommonWord ? 8 : 3,
      ],
      backgroundColor: `${color}20`,
      borderColor: color,
      pointBackgroundColor: color,
      pointBorderColor: "#fff",
      pointHoverBackgroundColor: "#fff",
      pointHoverBorderColor: color,
      borderWidth: 2,
    }],
  };

  const barData = {
    labels: ["Score", "Entropy/80", "Length/20", "Char Types×25"],
    datasets: [{
      label: "Metric",
      data: [
        analysis.score,
        Math.min((analysis.entropy / 80) * 100, 100),
        Math.min((analysis.length / 20) * 100, 100),
        [analysis.hasUppercase, analysis.hasLowercase, analysis.hasNumbers, analysis.hasSymbols].filter(Boolean).length * 25,
      ],
      backgroundColor: ["#0567fc80", "#22c55e80", "#f9731680", "#a855f780"],
      borderColor: ["#0567fc", "#22c55e", "#f97316", "#a855f7"],
      borderWidth: 2,
      borderRadius: 6,
    }],
  };

  const doughnutData = {
    labels: ["Strong", "Needs Work"],
    datasets: [{
      data: [analysis.score, 100 - analysis.score],
      backgroundColor: [`${color}cc`, "#1f2937"],
      borderColor: [color, "#374151"],
      borderWidth: 2,
    }],
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-white mb-1 flex items-center gap-2">
          <BarChart2 size={24} className="text-blue-400" />
          Visual Dashboard
        </h2>
        <p className="text-gray-400 text-sm">Password security metrics visualized</p>
      </div>

      {password.length === 0 ? (
        <div className="text-center py-16 text-gray-600">
          <BarChart2 size={48} className="mx-auto mb-3 opacity-30" />
          <p>Enter a password in the Strength Checker to see graphs</p>
        </div>
      ) : (
        <>
          {/* Summary cards */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {[
              { label: "Score", value: analysis.score, suffix: "/100", color },
              { label: "Entropy", value: analysis.entropy, suffix: " bits", color: "#22c55e" },
              { label: "Length", value: analysis.length, suffix: " chars", color: "#f97316" },
              { label: "Char Types", value: [analysis.hasUppercase, analysis.hasLowercase, analysis.hasNumbers, analysis.hasSymbols].filter(Boolean).length, suffix: "/4", color: "#06b6d4" },
            ].map(({ label, value, suffix, color: c }) => (
              <div key={label} className="bg-gray-900 border border-gray-700 rounded-xl p-4 text-center">
                <div className="text-xs text-gray-500 uppercase tracking-widest mb-2">{label}</div>
                <div className="text-2xl font-bold font-mono" style={{ color: c, textShadow: `0 0 20px ${c}60` }}>
                  {value}<span className="text-sm text-gray-500">{suffix}</span>
                </div>
              </div>
            ))}
          </div>

          {/* Charts grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="bg-gray-900 border border-gray-700 rounded-xl p-4">
              <h3 className="text-gray-400 text-xs uppercase tracking-widest mb-3">Security Metrics</h3>
              <div className="h-52">
                <Bar
                  data={barData}
                  options={{
                    ...CHART_DEFAULTS,
                    scales: {
                      y: { max: 100, grid: { color: "#1f2937" }, ticks: { color: "#6b7280" } },
                      x: { grid: { color: "#1f2937" }, ticks: { color: "#6b7280" } },
                    },
                  }}
                />
              </div>
            </div>

            <div className="bg-gray-900 border border-gray-700 rounded-xl p-4">
              <h3 className="text-gray-400 text-xs uppercase tracking-widest mb-3">Security Score</h3>
              <div className="h-52 flex items-center justify-center">
                <Doughnut
                  data={doughnutData}
                  options={{
                    ...CHART_DEFAULTS,
                    cutout: "70%",
                    plugins: {
                      ...CHART_DEFAULTS.plugins,
                      legend: { ...CHART_DEFAULTS.plugins.legend, position: "bottom" as const },
                    },
                  }}
                />
              </div>
            </div>

            <div className="bg-gray-900 border border-gray-700 rounded-xl p-4">
              <h3 className="text-gray-400 text-xs uppercase tracking-widest mb-3">Character Types Present</h3>
              <div className="h-52">
                <Bar
                  data={charTypesData}
                  options={{
                    ...CHART_DEFAULTS,
                    scales: {
                      y: { max: 1, ticks: { stepSize: 1, color: "#6b7280", callback: (v) => v === 1 ? "Yes" : "No" }, grid: { color: "#1f2937" } },
                      x: { grid: { color: "#1f2937" }, ticks: { color: "#6b7280" } },
                    },
                  }}
                />
              </div>
            </div>

            <div className="bg-gray-900 border border-gray-700 rounded-xl p-4">
              <h3 className="text-gray-400 text-xs uppercase tracking-widest mb-3">Security Radar</h3>
              <div className="h-52">
                <Radar
                  data={radarData}
                  options={{
                    ...CHART_DEFAULTS,
                    scales: {
                      r: {
                        min: 0, max: 10,
                        grid: { color: "#374151" },
                        ticks: { display: false },
                        pointLabels: { color: "#9ca3af", font: { size: 10 } },
                        angleLines: { color: "#374151" },
                      },
                    },
                  }}
                />
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
