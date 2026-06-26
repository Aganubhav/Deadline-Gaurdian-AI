import { useState } from "react";
import { motion } from "motion/react";
import { Shield, RefreshCw, Sparkles, CheckCircle2, AlertTriangle, Calendar, Clock, Compass, HelpCircle, Loader2 } from "lucide-react";
import { Task, RecoveryPlan } from "../types";

interface RecoveryViewProps {
  tasks: Task[];
  recoveryPlans: Record<string, RecoveryPlan>;
  onTriggerRecoveryPlan: (taskId: string) => Promise<void>;
  loadingRecovery: string | null; // taskId currently generating recovery plan
}

export default function RecoveryView({
  tasks,
  recoveryPlans,
  onTriggerRecoveryPlan,
  loadingRecovery
}: RecoveryViewProps) {
  const [selectedTaskId, setSelectedTaskId] = useState<string | null>(null);

  // Filter tasks that have risk score computed
  const highRiskTasks = tasks.filter(t => t.status !== "completed" && t.riskScore !== undefined && t.riskScore > 40);
  const otherTasks = tasks.filter(t => t.status !== "completed" && (t.riskScore === undefined || t.riskScore <= 40));

  // Determine active task selection
  const currentTaskId = selectedTaskId || (highRiskTasks.length > 0 ? highRiskTasks[0].id : null);
  const activeTask = tasks.find(t => t.id === currentTaskId);
  const activePlan = currentTaskId ? recoveryPlans[currentTaskId] : null;

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      <div>
        <h1 className="text-xl font-bold text-white">Gemini Recovery Planner</h1>
        <p className="text-xs text-slate-500 mt-1">If active tasks fall behind, our AI compiles emergency sprint timelines to safeguard your commitment.</p>
      </div>

      {tasks.length === 0 ? (
        <div className="p-12 border border-dashed border-slate-800 rounded-3xl text-center text-slate-500 bg-slate-900/10">
          <Compass className="w-10 h-10 mx-auto text-slate-700 mb-3" />
          <p className="text-xs font-mono">No tasks recorded in your workspace yet. Recovery Planner activates when tasks exist.</p>
        </div>
      ) : highRiskTasks.length === 0 ? (
        <div className="p-8 bg-emerald-500/10 border border-emerald-500/20 rounded-3xl flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-emerald-500/10 border border-emerald-500/25 rounded-2xl text-emerald-400">
              <CheckCircle2 className="w-8 h-8" />
            </div>
            <div>
              <h3 className="font-bold text-white text-sm">Status: Complete Safety</h3>
              <p className="text-xs text-slate-400 mt-0.5">All tasks are currently tracking within their safety boundaries. No recovery planning is necessary.</p>
            </div>
          </div>
          {otherTasks.length > 0 && (
            <div className="flex gap-3">
              <span className="text-xs text-slate-400 self-center">Force plan simulation for:</span>
              <select
                onChange={(e) => {
                  const val = e.target.value;
                  if (val) {
                    onTriggerRecoveryPlan(val);
                    setSelectedTaskId(val);
                  }
                }}
                className="px-3 py-2 bg-slate-950 border border-slate-900 rounded-xl text-xs text-slate-200 cursor-pointer outline-none"
              >
                <option value="">Select a task...</option>
                {otherTasks.map(t => (
                  <option key={t.id} value={t.id}>{t.name} (Risk: {t.riskScore || 15}%)</option>
                ))}
              </select>
            </div>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* High Risk Task Selector Column */}
          <div className="space-y-3">
            <span className="text-[10px] font-mono font-bold text-slate-500 uppercase tracking-wider block">Threatening Deadlines</span>
            
            {highRiskTasks.map(task => {
              const isSelected = currentTaskId === task.id;
              const hasPlan = !!recoveryPlans[task.id];
              return (
                <div
                  key={task.id}
                  onClick={() => setSelectedTaskId(task.id)}
                  className={`p-4 border rounded-2xl cursor-pointer transition-all ${
                    isSelected 
                      ? "bg-rose-950/20 border-rose-500" 
                      : "bg-slate-900/10 border-slate-900/60 hover:border-slate-800"
                  }`}
                >
                  <div className="flex justify-between items-start gap-2">
                    <h3 className="font-bold text-white text-xs truncate">{task.name}</h3>
                    <span className="text-[9px] font-mono font-bold px-1.5 py-0.5 bg-rose-500/10 border border-rose-500/20 text-rose-400 rounded">
                      RISK {task.riskScore}%
                    </span>
                  </div>
                  <p className="text-[10px] text-slate-500 mt-2">Deadline: {task.deadline}</p>

                  <div className="mt-3 flex justify-between items-center text-[9px] font-mono text-slate-400">
                    <span>{task.estimatedHours}h effort</span>
                    {hasPlan ? (
                      <span className="text-emerald-400 font-bold uppercase flex items-center gap-0.5"><CheckCircle2 className="w-3 h-3" /> PLAN READY</span>
                    ) : (
                      <span className="text-amber-400 font-bold uppercase flex items-center gap-0.5"><AlertTriangle className="w-3 h-3" /> NO PLAN YET</span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Recovery Plan Visualizer Column */}
          <div className="lg:col-span-2">
            {activeTask ? (
              <div className="bg-slate-900/10 border border-slate-900 rounded-3xl p-6 space-y-6">
                <div className="flex justify-between items-start border-b border-slate-900 pb-4">
                  <div>
                    <span className="text-[10px] font-mono text-slate-500 uppercase tracking-wider font-bold">EMERGENCY RECOVERY BLUEPRINT</span>
                    <h2 className="text-base font-bold text-white mt-1">{activeTask.name}</h2>
                    <p className="text-[11px] text-slate-400 mt-0.5">Catch-up strategy computed by Gemini Core Reasoning.</p>
                  </div>
                  <button
                    onClick={() => onTriggerRecoveryPlan(activeTask.id)}
                    disabled={loadingRecovery === activeTask.id}
                    className="px-3.5 py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-mono text-[10px] font-bold uppercase rounded-xl flex items-center gap-1.5 cursor-pointer shadow-lg shadow-indigo-600/15 disabled:opacity-50 transition-all"
                  >
                    {loadingRecovery === activeTask.id ? (
                      <>
                        <Loader2 className="w-3.5 h-3.5 animate-spin" /> Drafting Plan...
                      </>
                    ) : (
                      <>
                        <RefreshCw className="w-3.5 h-3.5" /> Re-Draft Plan
                      </>
                    )}
                  </button>
                </div>

                {activePlan ? (
                  <div className="space-y-6">
                    {/* Catchup Plan coaching text */}
                    <div className="p-4 bg-indigo-950/20 border border-indigo-500/20 rounded-2xl">
                      <h4 className="text-xs font-bold text-indigo-300 uppercase font-mono tracking-wider mb-1">AI Coaching Instruction</h4>
                      <p className="text-xs text-slate-300 leading-relaxed italic">"{activePlan.catchupPlan}"</p>
                    </div>

                    {/* Daily target checklist */}
                    <div className="space-y-2.5">
                      <span className="text-[10px] font-mono font-bold text-slate-400 uppercase tracking-wider block">Daily Target Focus Checklist</span>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        {activePlan.dailyTargets?.map((target, idx) => (
                          <div key={idx} className="p-3 bg-slate-950 border border-slate-900 rounded-xl flex items-start gap-2">
                            <input
                              type="checkbox"
                              className="rounded border-slate-800 text-indigo-600 accent-indigo-500 mt-0.5 cursor-pointer"
                            />
                            <span className="text-xs text-slate-300 leading-tight">{target}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Hourly/Daily Plan schedule cards */}
                    <div className="space-y-2.5">
                      <span className="text-[10px] font-mono font-bold text-slate-400 uppercase tracking-wider block">Schedules & Blocks</span>
                      <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
                        {activePlan.schedule?.map((item, idx) => (
                          <div key={idx} className="p-3.5 bg-slate-950 border border-slate-900 rounded-xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 hover:border-indigo-500/20 transition-all">
                            <div className="flex items-center gap-3">
                              <div className="w-7 h-7 bg-indigo-500/10 border border-indigo-500/20 rounded-lg flex items-center justify-center font-mono font-bold text-[10px] text-indigo-400">
                                {idx + 1}
                              </div>
                              <div>
                                <h4 className="text-xs font-bold text-white">{item.day}</h4>
                                <p className="text-[11px] text-slate-400 mt-0.5">{item.target}</p>
                              </div>
                            </div>
                            <div className="flex items-center gap-3 text-right shrink-0">
                              <span className="text-[10px] font-mono text-indigo-300 bg-indigo-500/10 px-2 py-0.5 rounded border border-indigo-500/10">{item.focusSession}</span>
                              <span className="text-[11px] font-mono text-slate-500 font-bold">{item.hours} hrs</span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Side parameters (Priority changes & weekend recovery) */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 border-t border-slate-900 pt-5">
                      <div className="space-y-1.5">
                        <span className="text-[10px] font-mono font-bold text-slate-500 uppercase tracking-wider block">What to Say 'No' To:</span>
                        <p className="text-xs text-slate-400 leading-relaxed bg-slate-950 p-3 border border-slate-900 rounded-xl">{activePlan.priorityChanges}</p>
                      </div>
                      <div className="space-y-1.5">
                        <span className="text-[10px] font-mono font-bold text-slate-500 uppercase tracking-wider block">Weekend Catchup Strategy:</span>
                        <p className="text-xs text-slate-400 leading-relaxed bg-slate-950 p-3 border border-slate-900 rounded-xl">{activePlan.weekendRecovery}</p>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="h-64 border border-dashed border-slate-800 rounded-3xl flex flex-col items-center justify-center text-center p-6 space-y-4">
                    <AlertTriangle className="w-10 h-10 text-amber-500 animate-pulse" />
                    <p className="text-xs text-slate-500 max-w-sm">No Recovery Schedule drafted yet. Trigger Gemini to organize an emergency sprint plan.</p>
                    <button
                      onClick={() => onTriggerRecoveryPlan(activeTask.id)}
                      disabled={loadingRecovery === activeTask.id}
                      className="px-4 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold rounded-xl flex items-center gap-2 cursor-pointer shadow-lg shadow-indigo-600/10 active:scale-95 transition-all"
                    >
                      {loadingRecovery === activeTask.id ? (
                        <>
                          <Loader2 className="w-3.5 h-3.5 animate-spin" /> Drafting Schedule...
                        </>
                      ) : (
                        <>
                          <Sparkles className="w-3.5 h-3.5" /> Generate Catch-Up Plan
                        </>
                      )}
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div className="h-96 flex items-center justify-center text-center text-slate-500 border border-dashed border-slate-800 rounded-3xl">
                <p className="text-xs font-mono">Select a threatening task to display recovery logs.</p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
