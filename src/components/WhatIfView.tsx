import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { HelpCircle, Sparkles, TrendingDown, Clock, AlertTriangle, RefreshCw, Compass, Shield, ArrowRight, Loader2 } from "lucide-react";
import { Task } from "../types";

interface WhatIfViewProps {
  tasks: Task[];
  onSimulate: (scenario: string) => Promise<any>;
}

export default function WhatIfView({ tasks, onSimulate }: WhatIfViewProps) {
  const [scenario, setScenario] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<any | null>(null);

  const presets = [
    "I take tomorrow off completely to rest.",
    "I postpone starting my high priority tasks by 3 days.",
    "I can only work 1 hour a day this week due to exams.",
    "My external developer leaves and I do the coding myself."
  ];

  const handleSimulateSubmit = async (e?: React.FormEvent, selectedScenario?: string) => {
    if (e) e.preventDefault();
    const query = selectedScenario || scenario;
    if (!query) return;

    setLoading(true);
    setResult(null);

    try {
      const res = await onSimulate(query);
      setResult(res);
      if (selectedScenario) setScenario(selectedScenario);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const getProbabilityColor = (prob: number) => {
    if (prob > 75) return "text-emerald-400";
    if (prob > 45) return "text-amber-400";
    return "text-rose-400";
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div>
        <h1 className="text-xl font-bold text-white flex items-center gap-2">
          <HelpCircle className="w-5 h-5 text-indigo-400" /> "What If" Behavioral Simulator
        </h1>
        <p className="text-xs text-slate-500 mt-1">Run hypothetical scenarios to simulate their impact on your deadlines. Our AI recalculates risk scores, delay projections, and offers recovery solutions.</p>
      </div>

      {tasks.length === 0 ? (
        <div className="p-12 border border-dashed border-slate-800 rounded-3xl text-center text-slate-500 bg-slate-900/10">
          <Compass className="w-10 h-10 mx-auto text-slate-700 mb-3" />
          <p className="text-xs font-mono">Create tasks first to run simulations against real deadlines.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Controls Panel */}
          <div className="space-y-6 md:col-span-1">
            <div className="bg-slate-900/10 border border-slate-900 rounded-3xl p-5 space-y-4">
              <span className="text-[10px] font-mono font-bold text-slate-500 uppercase tracking-wider block">Hypothetical Scenario</span>
              
              <form onSubmit={(e) => handleSimulateSubmit(e)} className="space-y-3">
                <textarea
                  value={scenario}
                  onChange={(e) => setScenario(e.target.value)}
                  placeholder="e.g., What if I spend all weekend playing video games instead of writing code?"
                  rows={4}
                  className="w-full px-4 py-3 bg-slate-950 border border-slate-900 rounded-2xl text-xs text-slate-100 placeholder-slate-700 outline-none focus:border-indigo-500 resize-none"
                />
                <button
                  type="submit"
                  disabled={loading || !scenario}
                  className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs rounded-xl cursor-pointer flex items-center justify-center gap-1.5 transition-all disabled:opacity-50"
                >
                  {loading ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin" /> Simulating...
                    </>
                  ) : (
                    <>
                      Calculate Impact <ArrowRight className="w-3.5 h-3.5" />
                    </>
                  )}
                </button>
              </form>
            </div>

            <div className="space-y-2.5">
              <span className="text-[10px] font-mono font-bold text-slate-500 uppercase tracking-wider block">Try Presets</span>
              <div className="space-y-2">
                {presets.map((preset, idx) => (
                  <button
                    key={idx}
                    disabled={loading}
                    onClick={() => handleSimulateSubmit(undefined, preset)}
                    className="w-full text-left p-3.5 bg-slate-900/20 hover:bg-indigo-950/10 border border-slate-900 hover:border-indigo-500/30 text-xs text-slate-300 rounded-2xl transition-all cursor-pointer"
                  >
                    "{preset}"
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Results Visualizer Column */}
          <div className="md:col-span-2">
            <AnimatePresence mode="wait">
              {loading ? (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="h-96 border border-slate-900 rounded-3xl flex flex-col items-center justify-center text-center p-6 space-y-4 bg-slate-900/5"
                >
                  <RefreshCw className="w-10 h-10 text-indigo-500 animate-spin" />
                  <div>
                    <h3 className="font-bold text-white text-sm">Querying Gemini Core Engine</h3>
                    <p className="text-xs text-slate-500 mt-0.5">Recalculating task networks, completion timelines, and busy load indices...</p>
                  </div>
                </motion.div>
              ) : result ? (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="bg-slate-900/10 border border-slate-900 rounded-3xl p-6 space-y-6"
                >
                  <div className="flex justify-between items-center border-b border-slate-900 pb-4">
                    <div>
                      <span className="text-[10px] font-mono text-slate-500 uppercase tracking-wider font-bold">SIMULATION REPORT</span>
                      <h4 className="font-bold text-white text-sm mt-0.5">Hypothetical Outlook</h4>
                    </div>
                    <span className="text-[10px] font-mono bg-indigo-500/15 text-indigo-400 border border-indigo-500/15 px-2 py-0.5 rounded uppercase">Success probability report</span>
                  </div>

                  {/* Impact gauges */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div className="p-4 bg-slate-950 border border-slate-900 rounded-2xl text-center">
                      <span className="text-[10px] text-slate-500 font-mono block">New Probability</span>
                      <strong className={`text-2xl font-extrabold block mt-1.5 ${getProbabilityColor(result.newProbability)}`}>
                        {result.newProbability}%
                      </strong>
                    </div>
                    <div className="p-4 bg-slate-950 border border-slate-900 rounded-2xl text-center">
                      <span className="text-[10px] text-slate-500 font-mono block">Projected Delay</span>
                      <strong className="text-2xl font-extrabold text-white block mt-1.5">
                        +{result.delayHours} hrs
                      </strong>
                    </div>
                    <div className="p-4 bg-slate-950 border border-slate-900 rounded-2xl text-center">
                      <span className="text-[10px] text-slate-500 font-mono block">New Risk Index</span>
                      <strong className={`text-2xl font-extrabold block mt-1.5 ${result.newRiskScore > 70 ? 'text-rose-400' : 'text-slate-200'}`}>
                        {result.newRiskScore}%
                      </strong>
                    </div>
                  </div>

                  {/* Verbal explanation */}
                  <div className="space-y-1.5">
                    <span className="text-[10px] font-mono font-bold text-slate-500 uppercase tracking-wider block">Mathematical Modeling Insight</span>
                    <p className="text-xs text-slate-300 leading-relaxed bg-slate-950 border border-slate-900 p-4 rounded-2xl italic">
                      "{result.impactExplanation}"
                    </p>
                  </div>

                  {/* Suggested schedule shifts */}
                  <div className="space-y-2.5">
                    <span className="text-[10px] font-mono font-bold text-slate-500 uppercase tracking-wider block">Compensatory Timeline Tasks</span>
                    <div className="space-y-2">
                      {result.newSchedule?.map((sched: string, i: number) => (
                        <div key={i} className="p-3 bg-slate-950 border border-slate-900 rounded-xl flex items-center gap-3">
                          <div className="w-5 h-5 bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 rounded-md flex items-center justify-center font-mono text-[9px] font-bold">
                            {i + 1}
                          </div>
                          <span className="text-xs text-slate-300 leading-tight">{sched}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* AI Recovery Action strategy */}
                  <div className="p-4 bg-indigo-950/20 border border-indigo-500/20 rounded-2xl space-y-1.5">
                    <span className="text-[10px] font-mono font-bold text-indigo-300 uppercase tracking-wider block">Recovery Action Plan</span>
                    <p className="text-xs text-slate-300 leading-relaxed">
                      {result.recoveryStrategy}
                    </p>
                  </div>
                </motion.div>
              ) : (
                <div className="h-96 border border-dashed border-slate-800 rounded-3xl flex flex-col items-center justify-center text-center p-6 text-slate-500">
                  <Sparkles className="w-10 h-10 text-indigo-600 mb-3" />
                  <p className="text-xs">Submit a custom scenario or click a preset to simulate deadline impacts instantly.</p>
                </div>
              )}
            </AnimatePresence>
          </div>
        </div>
      )}
    </div>
  );
}
