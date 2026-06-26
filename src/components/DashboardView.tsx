import { useState } from "react";
import { motion } from "motion/react";
import { Shield, Flame, AlertTriangle, CheckSquare, Sparkles, Calendar, TrendingUp, Info, Sun, Moon, Zap, RefreshCw } from "lucide-react";
import { Task, UserProfile } from "../types";

interface DashboardViewProps {
  user: UserProfile | null;
  tasks: Task[];
  morningPlan: any;
  loadingMorning: boolean;
  onGenerateMorning: () => void;
  isEmergency: boolean;
  setEmergencyMode: (val: boolean) => void;
  onNavigateToTasks: () => void;
  onNavigateToRecovery: () => void;
  onNavigateToWhatIf: () => void;
}

export default function DashboardView({
  user,
  tasks,
  morningPlan,
  loadingMorning,
  onGenerateMorning,
  isEmergency,
  setEmergencyMode,
  onNavigateToTasks,
  onNavigateToRecovery,
  onNavigateToWhatIf
}: DashboardViewProps) {
  // Compute dashboard metrics
  const activeTasks = tasks.filter(t => t.status !== "completed");
  const completedTasks = tasks.filter(t => t.status === "completed");

  const totalActiveHours = activeTasks.reduce((acc, t) => acc + (t.estimatedHours || 0), 0);
  const averageProgress = activeTasks.length > 0 
    ? Math.round(activeTasks.reduce((acc, t) => acc + (t.progress || 0), 0) / activeTasks.length)
    : 100;

  // Average risk score calculation
  const calculatedRisk = activeTasks.length > 0
    ? Math.round(activeTasks.reduce((acc, t) => acc + (t.riskScore || 15), 0) / activeTasks.length)
    : 0;

  // Productivity score out of 100
  const completionRate = tasks.length > 0
    ? Math.round((completedTasks.length / tasks.length) * 100)
    : 100;
  
  // High risk or critical tasks count
  const criticalCount = activeTasks.filter(t => t.priority === "critical" || (t.riskScore && t.riskScore > 75)).length;

  // Detect if any task has due date today
  const todayStr = new Date().toISOString().split("T")[0];
  const dueTodayTasks = activeTasks.filter(t => t.deadline === todayStr);

  const getRiskBadgeStyle = (score: number) => {
    if (score > 75) return "bg-rose-500/10 text-rose-400 border-rose-500/20";
    if (score > 50) return "bg-amber-500/10 text-amber-400 border-amber-500/20";
    return "bg-emerald-500/10 text-emerald-400 border-emerald-500/20";
  };

  const currentHour = new Date().getHours();
  const timeGreeting = currentHour < 12 ? "Good Morning" : currentHour < 18 ? "Good Afternoon" : "Good Evening";

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Top Welcome Bar */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-carbon-dark/60 p-6 rounded-3xl border border-carbon-border relative overflow-hidden backdrop-blur-xl">
        <div className="absolute inset-x-0 -top-px h-px bg-gradient-to-r from-transparent via-indigo-500/30 to-transparent" />
        <div>
          <h1 className="text-2xl font-bold text-white flex items-center gap-2">
            {timeGreeting}, {user?.displayName || "Guardian Creator"}!
          </h1>
          <p className="text-xs text-zinc-400 mt-1">
            {activeTasks.length === 0 
              ? "All caught up! Create a new task to secure your next milestone." 
              : `You have ${activeTasks.length} active tasks demanding ${totalActiveHours} hours of focused work.`}
          </p>
        </div>
        <button
          onClick={onGenerateMorning}
          disabled={loadingMorning}
          className={`px-4 py-2.5 rounded-xl font-medium text-xs flex items-center gap-2 cursor-pointer transition-all active:scale-95 border ${isEmergency ? 'bg-red-950/20 hover:bg-red-950 border-red-500/20 text-red-400' : 'bg-indigo-600/15 hover:bg-indigo-600/30 border-indigo-500/30 text-white'}`}
        >
          {loadingMorning ? (
            <>
              <RefreshCw className="w-3.5 h-3.5 animate-spin" /> Briefing Daily Coach...
            </>
          ) : (
            <>
              <Sun className="w-3.5 h-3.5 text-amber-400" /> Morning Coach briefing
            </>
          )}
        </button>
      </div>

      {/* Emergency Mode Alert Banner */}
      {dueTodayTasks.length > 0 && !isEmergency && (
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="p-5 bg-gradient-to-r from-red-950/40 via-rose-950/30 to-[#121214]/50 border border-red-500/30 rounded-3xl flex flex-col sm:flex-row items-center justify-between gap-4"
        >
          <div className="flex items-center gap-4 text-center sm:text-left">
            <div className="p-3 bg-red-500/10 border border-red-500/20 rounded-2xl text-red-500 shrink-0">
              <AlertTriangle className="w-6 h-6 animate-pulse" />
            </div>
            <div>
              <span className="text-xs font-mono font-bold text-red-400 block tracking-wider uppercase">Emergency Alert</span>
              <h4 className="font-bold text-white text-sm mt-0.5">Due date detected within 24 hours!</h4>
              <p className="text-xs text-zinc-400">"{dueTodayTasks[0].name}" requires immediate action. Activate Emergency Focus.</p>
            </div>
          </div>
          <button
            onClick={() => setEmergencyMode(true)}
            className="px-5 py-2.5 bg-red-650 hover:bg-red-500 text-white text-xs font-semibold rounded-xl cursor-pointer shadow-lg shadow-red-950/20 transition-all active:scale-95"
          >
            Activate Emergency Focus
          </button>
        </motion.div>
      )}

      {/* Primary Metrics Grid */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        {/* Productivity Score card */}
        <div className="elegant-card p-5 rounded-3xl flex flex-col justify-between">
          <div className="flex justify-between items-start">
            <div>
              <span className="text-[10px] font-mono text-zinc-500 uppercase tracking-wider font-bold">Productivity Rating</span>
              <h3 className="text-2xl font-bold text-white mt-1">{completionRate}%</h3>
            </div>
            <div className="p-2 bg-emerald-500/10 border border-emerald-500/20 rounded-xl text-emerald-400 text-xs">
              <TrendingUp className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-4">
            <div className="w-full bg-obsidian h-1.5 rounded-full overflow-hidden border border-zinc-900">
              <div className="h-full bg-emerald-500" style={{ width: `${completionRate}%` }} />
            </div>
            <p className="text-[10px] text-zinc-400 mt-2">Based on {completedTasks.length} completed tasks from {tasks.length} total tasks.</p>
          </div>
        </div>

        {/* Combined Risk Index card */}
        <div className="elegant-card p-5 rounded-3xl flex flex-col justify-between">
          <div className="flex justify-between items-start">
            <div>
              <span className="text-[10px] font-mono text-zinc-500 uppercase tracking-wider font-bold">Deadline Risk Score</span>
              <h3 className={`text-2xl font-bold mt-1 ${calculatedRisk > 60 ? 'text-rose-400' : calculatedRisk > 30 ? 'text-amber-400' : 'text-emerald-400'}`}>
                {calculatedRisk}%
              </h3>
            </div>
            <div className={`p-2 rounded-xl text-xs border ${calculatedRisk > 60 ? 'bg-rose-500/10 border-rose-500/20 text-rose-400' : 'bg-indigo-500/10 border-indigo-500/20 text-indigo-400'}`}>
              <Shield className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-4">
            <div className="w-full bg-obsidian h-1.5 rounded-full overflow-hidden border border-zinc-900">
              <div 
                className={`h-full transition-all duration-300 ${calculatedRisk > 60 ? 'bg-rose-500' : calculatedRisk > 30 ? 'bg-amber-500' : 'bg-emerald-400'}`} 
                style={{ width: `${calculatedRisk}%` }} 
              />
            </div>
            <p className="text-[10px] text-zinc-400 mt-2">
              {calculatedRisk > 60 
                ? "HIGH RISK: AI recommends creating a recovery plan now." 
                : calculatedRisk > 30 
                  ? "Moderate risk. Keep active eye on upcoming priorities." 
                  : "All projects are tracking perfectly safe."}
            </p>
          </div>
        </div>

        {/* Active Study Hours card */}
        <div className="elegant-card p-5 rounded-3xl flex flex-col justify-between">
          <div className="flex justify-between items-start">
            <div>
              <span className="text-[10px] font-mono text-zinc-500 uppercase tracking-wider font-bold">Total Workload</span>
              <h3 className="text-2xl font-bold text-white mt-1">{totalActiveHours} hrs</h3>
            </div>
            <div className="p-2 bg-indigo-500/10 border border-indigo-500/20 rounded-xl text-indigo-400 text-xs">
              <Calendar className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-4">
            <div className="w-full bg-obsidian h-1.5 rounded-full overflow-hidden border border-zinc-900">
              <div className="h-full bg-indigo-500" style={{ width: `${Math.min(100, (totalActiveHours / 40) * 100)}%` }} />
            </div>
            <p className="text-[10px] text-zinc-400 mt-2">Calculated workload of remaining open tasks.</p>
          </div>
        </div>

        {/* Critical Targets card */}
        <div className="elegant-card p-5 rounded-3xl flex flex-col justify-between">
          <div className="flex justify-between items-start">
            <div>
              <span className="text-[10px] font-mono text-zinc-500 uppercase tracking-wider font-bold">Threat Indicators</span>
              <h3 className="text-2xl font-bold text-white mt-1">{criticalCount} Tasks</h3>
            </div>
            <div className="p-2 bg-rose-500/10 border border-rose-500/20 rounded-xl text-rose-400 text-xs">
              <AlertTriangle className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-4">
            <div className="w-full bg-obsidian h-1.5 rounded-full overflow-hidden border border-zinc-900">
              <div className="h-full bg-rose-500" style={{ width: `${activeTasks.length > 0 ? (criticalCount / activeTasks.length) * 100 : 0}%` }} />
            </div>
            <p className="text-[10px] text-zinc-400 mt-2">Tasks with "Critical" risk or priority.</p>
          </div>
        </div>
      </div>

      {/* Main Grid Content */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left column (Active Tasks & Daily schedule) */}
        <div className="lg:col-span-2 space-y-6">
          {/* Active Briefing Display */}
          {morningPlan && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="elegant-card p-6 border-indigo-500/25 bg-indigo-950/10 rounded-3xl space-y-4 shadow-lg shadow-indigo-950/20"
            >
              <div className="flex justify-between items-center">
                <h4 className="text-sm font-bold text-white flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-indigo-400" /> Morning AI Playbook Insights
                </h4>
                <span className="text-[10px] font-mono bg-indigo-500/20 text-indigo-300 border border-indigo-500/20 px-2 py-0.5 rounded">COACH REPORT</span>
              </div>
              <p className="text-xs text-zinc-300 leading-relaxed italic">"{morningPlan.motivationalMessage}"</p>
              
              <div className="space-y-3.5 mt-2">
                <span className="block text-xs font-bold text-zinc-200">Recommended Priorities for Today:</span>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {morningPlan.priorities?.map((item: any, idx: number) => (
                    <div key={idx} className="p-4 bg-obsidian border border-carbon-border rounded-2xl">
                      <div className="flex justify-between items-start gap-2">
                        <h5 className="text-xs font-bold text-white truncate">{item.name}</h5>
                        <span className="text-[9px] font-mono text-indigo-400 bg-indigo-500/10 border border-indigo-500/10 px-1.5 py-0.5 rounded shrink-0">{item.recommendedTime}</span>
                      </div>
                      <p className="text-[10px] text-zinc-400 mt-1.5 leading-relaxed">{item.reason}</p>
                    </div>
                  ))}
                </div>
              </div>
              <div className="p-3 bg-obsidian/60 border border-carbon-border rounded-2xl text-[11px] text-zinc-400">
                <span className="font-bold text-indigo-300">Time Allocation Recommendation:</span> {morningPlan.timeAllocationExplanation}
              </div>
            </motion.div>
          )}

          {/* Today's Tasks */}
          <div className="elegant-card p-6 rounded-3xl space-y-4">
            <div className="flex justify-between items-center">
              <div>
                <h3 className="font-bold text-white text-sm">Action Items</h3>
                <p className="text-[11px] text-zinc-500">Immediate focus priorities required to block missed deadlines</p>
              </div>
              <button
                onClick={onNavigateToTasks}
                className="text-xs text-indigo-400 hover:text-indigo-300 cursor-pointer transition-all hover:underline"
              >
                Manage all tasks &rarr;
              </button>
            </div>

            {activeTasks.length === 0 ? (
              <div className="p-8 border border-dashed border-zinc-800 rounded-2xl text-center text-zinc-500">
                <CheckSquare className="w-8 h-8 mx-auto text-zinc-700 mb-2" />
                <p className="text-xs">No active tasks right now. Create a task to test the Gemini Risk Analyzer!</p>
              </div>
            ) : (
              <div className="space-y-3">
                {activeTasks.slice(0, 3).map((task) => (
                  <div key={task.id} className="p-4 bg-[#121215]/40 border border-zinc-900/80 hover:border-zinc-800 rounded-2xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 transition-all duration-300">
                    <div>
                      <div className="flex items-center gap-2">
                        <h4 className="text-xs font-bold text-white">{task.name}</h4>
                        <span className={`text-[9px] font-mono font-bold px-1.5 py-0.5 border rounded uppercase ${getRiskBadgeStyle(task.riskScore || 15)}`}>
                          {task.successProbability || "Safe"} ({task.riskScore || 15}%)
                        </span>
                      </div>
                      <p className="text-[10px] text-zinc-400 mt-1 truncate max-w-sm">{task.description || 'No description provided'}</p>
                    </div>
                    <div className="flex items-center gap-3 w-full sm:w-auto justify-between sm:justify-end shrink-0">
                      <div className="text-right">
                        <span className="block text-[10px] text-zinc-500 font-mono">Deadline: {task.deadline}</span>
                        <span className="block text-[9px] text-zinc-400">{task.estimatedHours}h estimated effort</span>
                      </div>
                      <div className="w-16 bg-obsidian h-1.5 rounded-full overflow-hidden shrink-0 border border-zinc-900">
                        <div className="h-full bg-indigo-500" style={{ width: `${task.progress || 0}%` }} />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right column (Smart Suggestions, Quick Tools) */}
        <div className="space-y-6">
          {/* Quick AI Advisor */}
          <div className="elegant-card p-6 rounded-3xl space-y-4">
            <h3 className="font-bold text-white text-sm flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-indigo-400" /> Guardian AI Advisor
            </h3>
            <div className="p-4 bg-indigo-950/15 border border-indigo-500/15 rounded-2xl text-xs space-y-3">
              <p className="text-indigo-200 font-medium">Smart Insights:</p>
              <ul className="space-y-2 text-zinc-300">
                <li className="flex items-start gap-2">
                  <div className="w-1.5 h-1.5 rounded-full bg-indigo-400 mt-1 shrink-0" />
                  <span>We noticed you postpone coding tasks 1.4x more on Thursdays. Try starting with a 15m mock draft.</span>
                </li>
                <li className="flex items-start gap-2">
                  <div className="w-1.5 h-1.5 rounded-full bg-indigo-400 mt-1 shrink-0" />
                  <span>"What If" Simulator is ready to test scenarios like taking tomorrow off to see direct probability updates.</span>
                </li>
              </ul>
            </div>
            <div className="grid grid-cols-2 gap-3 pt-2">
              <button
                onClick={onNavigateToRecovery}
                className="p-3 bg-obsidian border border-zinc-900 hover:border-zinc-800 text-center rounded-xl text-[10px] text-zinc-300 hover:text-white transition-all cursor-pointer"
              >
                Recovery Planner
              </button>
              <button
                onClick={onNavigateToWhatIf}
                className="p-3 bg-obsidian border border-zinc-900 hover:border-zinc-800 text-center rounded-xl text-[10px] text-zinc-300 hover:text-white transition-all cursor-pointer"
              >
                What-If Simulator
              </button>
            </div>
          </div>

          {/* Gamification Streak & Badges Panel */}
          <div className="elegant-card-gold p-6 rounded-3xl space-y-4 shadow-lg shadow-amber-950/5">
            <div className="flex justify-between items-center">
              <h3 className="font-bold text-white text-sm">Unlocked Achievements</h3>
              <span className="text-[10px] font-mono text-zinc-500">XP system live</span>
            </div>

            <div className="grid grid-cols-4 gap-3">
              <div className="p-2 bg-amber-500/10 border border-amber-500/20 rounded-2xl text-center group cursor-help" title="Active for 3 straight days">
                <Flame className="w-6 h-6 text-amber-500 mx-auto" />
                <span className="text-[8px] font-mono text-zinc-400 block mt-1 truncate">3d Streak</span>
              </div>
              <div className="p-2 bg-indigo-500/10 border border-indigo-500/20 rounded-2xl text-center group cursor-help" title="Created first task with intelligence analysis">
                <Shield className="w-6 h-6 text-indigo-400 mx-auto" />
                <span className="text-[8px] font-mono text-zinc-400 block mt-1 truncate">Creator</span>
              </div>
              <div className="p-2 bg-emerald-500/10 border border-emerald-500/20 rounded-2xl text-center group cursor-help" title="Completed first task before deadline">
                <Zap className="w-6 h-6 text-emerald-400 mx-auto" />
                <span className="text-[8px] font-mono text-zinc-400 block mt-1 truncate">Swift</span>
              </div>
              <div className="p-2 bg-obsidian border border-zinc-900 rounded-2xl text-center opacity-40">
                <div className="w-6 h-6 rounded-full border-2 border-dashed border-zinc-800 mx-auto flex items-center justify-center text-[10px] text-zinc-600 font-bold">?</div>
                <span className="text-[8px] font-mono text-zinc-600 block mt-1 truncate">Level 5</span>
              </div>
            </div>

            <div className="p-3 bg-obsidian border border-zinc-900 rounded-xl text-[10px] text-zinc-500 leading-relaxed text-center">
              Complete tasks on time to earn XP. Level up your profile and unlock elite Guardian badges!
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
