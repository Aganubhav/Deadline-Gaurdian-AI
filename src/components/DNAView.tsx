import { useState } from "react";
import { motion } from "motion/react";
import { Dna, Sparkles, Clock, Calendar, Zap, RefreshCw, Compass, Info, BarChart2, Loader2 } from "lucide-react";
import { Task } from "../types";

interface DNAViewProps {
  tasks: Task[];
  dnaProfile: any;
  loadingDNA: boolean;
  onGenerateDNA: () => void;
}

export default function DNAView({ tasks, dnaProfile, loadingDNA, onGenerateDNA }: DNAViewProps) {
  const completedTasks = tasks.filter(t => t.status === "completed");

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-xl font-bold text-white flex items-center gap-2">
            <Dna className="w-5 h-5 text-indigo-400" /> AI Productivity DNA
          </h1>
          <p className="text-xs text-slate-500 mt-1">Our AI learns your execution velocity, procrastination points, and task difficulty thresholds to build a personalized cognitive profile.</p>
        </div>
        <button
          onClick={onGenerateDNA}
          disabled={loadingDNA}
          className="px-4 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-semibold flex items-center gap-2 cursor-pointer shadow-lg shadow-indigo-600/10 active:scale-95 transition-all disabled:opacity-50"
        >
          {loadingDNA ? (
            <>
              <Loader2 className="w-3.5 h-3.5 animate-spin" /> Sequencing DNA...
            </>
          ) : (
            <>
              <RefreshCw className="w-3.5 h-3.5" /> Re-Analyze DNA
            </>
          )}
        </button>
      </div>

      {tasks.length === 0 ? (
        <div className="p-12 border border-dashed border-slate-800 rounded-3xl text-center text-slate-500 bg-slate-900/10">
          <Compass className="w-10 h-10 mx-auto text-slate-700 mb-3" />
          <p className="text-xs font-mono">Create and complete tasks first to let the AI build your Productivity DNA profile.</p>
        </div>
      ) : (
        <div className="space-y-6">
          {/* Active DNA block */}
          {dnaProfile ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* Core Profiling Parameters */}
              <div className="md:col-span-1 space-y-4">
                <div className="bg-slate-900/10 border border-slate-900 rounded-3xl p-5 space-y-4">
                  <span className="text-[10px] font-mono font-bold text-slate-500 uppercase tracking-wider block border-b border-slate-900 pb-2">Cognitive Core Metrics</span>
                  
                  <div>
                    <span className="text-[10px] text-slate-500 font-mono block">Optimal Work window:</span>
                    <strong className="text-xs text-indigo-300 block mt-1">{dnaProfile.bestWorkingHours}</strong>
                  </div>

                  <div>
                    <span className="text-[10px] text-slate-500 font-mono block">Procrastination Weak point:</span>
                    <strong className="text-xs text-rose-400 block mt-1">{dnaProfile.weakestDays}</strong>
                  </div>

                  <div>
                    <span className="text-[10px] text-slate-500 font-mono block">Completion Velocity:</span>
                    <strong className="text-xs text-emerald-400 block mt-1">{dnaProfile.averageSpeed}</strong>
                  </div>

                  <div>
                    <span className="text-[10px] text-slate-500 font-mono block">Preferred Task Chunk:</span>
                    <strong className="text-xs text-slate-200 block mt-1">{dnaProfile.preferredTaskSize}</strong>
                  </div>

                  <div>
                    <span className="text-[10px] text-slate-500 font-mono block">Recommended Focus rhythm:</span>
                    <strong className="text-xs text-slate-200 block mt-1">{dnaProfile.focusPattern}</strong>
                  </div>
                </div>
              </div>

              {/* Insights List */}
              <div className="md:col-span-2 bg-slate-900/10 border border-slate-900 rounded-3xl p-6 space-y-5">
                <div className="flex justify-between items-center border-b border-slate-900 pb-3">
                  <h3 className="font-bold text-white text-sm flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-indigo-400" /> Behavioral DNA Insights
                  </h3>
                  <span className="text-[10px] font-mono bg-indigo-500/10 text-indigo-400 border border-indigo-500/10 px-2.5 py-0.5 rounded">WEEKLY UPDATE</span>
                </div>

                <div className="space-y-4">
                  {dnaProfile.insights?.map((insight: string, idx: number) => (
                    <div key={idx} className="p-4 bg-slate-950 border border-slate-900 rounded-2xl flex items-start gap-3 hover:border-indigo-500/20 transition-all">
                      <div className="p-2 bg-indigo-500/10 border border-indigo-500/25 rounded-xl text-indigo-400 shrink-0 text-xs font-mono font-bold">
                        {idx + 1}
                      </div>
                      <p className="text-xs text-slate-300 leading-relaxed mt-1">
                        {insight}
                      </p>
                    </div>
                  ))}
                </div>

                <div className="p-3 bg-indigo-950/20 border border-indigo-500/20 rounded-xl text-[10px] text-slate-400 leading-relaxed flex items-center gap-2">
                  <Info className="w-4 h-4 text-indigo-400 shrink-0" />
                  <span>These insights are updated weekly. Keep completing tasks to feed behavioral patterns to the profile builder!</span>
                </div>
              </div>
            </div>
          ) : (
            <div className="p-8 border border-dashed border-slate-800 rounded-3xl text-center space-y-4 bg-slate-900/10">
              <BarChart2 className="w-10 h-10 mx-auto text-slate-700 animate-pulse" />
              <p className="text-xs text-slate-500">Your behavior metrics are queued. Sequences require completed logs to execute.</p>
              <button
                onClick={onGenerateDNA}
                disabled={loadingDNA}
                className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold rounded-xl cursor-pointer shadow-lg shadow-indigo-600/10 active:scale-95 transition-all"
              >
                Trigger First DNA Profile
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
