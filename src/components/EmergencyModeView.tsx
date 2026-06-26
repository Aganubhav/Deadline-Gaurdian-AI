import { useState, useEffect } from "react";
import { Shield, Play, Pause, RotateCcw, AlertOctagon, CheckSquare, Zap, EyeOff, LogOut, Sparkles } from "lucide-react";
import { Task, Milestone } from "../types";

interface EmergencyModeViewProps {
  tasks: Task[];
  milestones: Milestone[];
  onToggleMilestone: (id: string, completed: boolean) => Promise<void>;
  onExitEmergency: () => void;
}

export default function EmergencyModeView({
  tasks,
  milestones,
  onToggleMilestone,
  onExitEmergency
}: EmergencyModeViewProps) {
  // Only critical/due today tasks
  const todayStr = new Date().toISOString().split("T")[0];
  const criticalTasks = tasks.filter(t => t.status !== "completed" && (t.priority === "critical" || t.deadline === todayStr));

  // Focus Timer States (default 25 mins Pomodoro)
  const [secondsLeft, setSecondsLeft] = useState(25 * 60);
  const [isActive, setIsActive] = useState(false);

  useEffect(() => {
    let interval: NodeJS.Timeout | null = null;
    if (isActive && secondsLeft > 0) {
      interval = setInterval(() => {
        setSecondsLeft(prev => prev - 1);
      }, 1000);
    } else if (secondsLeft === 0) {
      setIsActive(false);
      alert("Pomodoro focus block completed! Take a 5-minute break.");
      setSecondsLeft(25 * 60);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isActive, secondsLeft]);

  const formatTime = (secs: number) => {
    const mins = Math.floor(secs / 60);
    const remainingSecs = secs % 60;
    return `${mins.toString().padStart(2, "0")}:${remainingSecs.toString().padStart(2, "0")}`;
  };

  const [blockers, setBlockers] = useState([
    { id: "1", text: "Turn on phone 'Do Not Disturb' mode", checked: false },
    { id: "2", text: "Close all irrelevant browser tabs (Social media, emails)", checked: false },
    { id: "3", text: "Inform teammates or family you are entering a deep execution block", checked: false },
    { id: "4", text: "Put on high-focus music (Lofi / Synthwave)", checked: false }
  ]);

  const toggleBlocker = (id: string) => {
    setBlockers(prev => prev.map(b => b.id === id ? { ...b, checked: !b.checked } : b));
  };

  const getActiveTaskMilestones = () => {
    if (criticalTasks.length === 0) return [];
    const activeIds = criticalTasks.map(t => t.id);
    return milestones.filter(m => activeIds.includes(m.taskId));
  };

  const activeMilestones = getActiveTaskMilestones();

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 font-sans p-6 md:p-12 relative overflow-hidden flex flex-col justify-between">
      {/* Visual Glitch/Warning Background Lines */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-red-950/20 via-zinc-950 to-zinc-950 pointer-events-none z-0" />
      <div className="absolute top-0 inset-x-0 h-[2px] bg-red-600/30 animate-pulse z-0" />

      {/* Header */}
      <header className="flex justify-between items-center border-b border-red-950/60 pb-6 relative z-10 shrink-0">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-red-950 border border-red-500 rounded-xl text-red-500 animate-pulse">
            <AlertOctagon className="w-6 h-6" />
          </div>
          <div>
            <span className="font-extrabold text-lg tracking-tight text-white block">Emergency Focus Zone</span>
            <span className="text-[10px] font-mono text-red-400 font-bold block animate-pulse">● CRITICAL SPRINT ACTIVE</span>
          </div>
        </div>
        <button
          onClick={onExitEmergency}
          className="px-4 py-2 bg-zinc-900 border border-red-950/40 text-red-400 hover:text-white hover:bg-red-950/20 text-xs font-semibold rounded-xl cursor-pointer transition-colors flex items-center gap-2"
        >
          Exit Emergency Mode <LogOut className="w-3.5 h-3.5" />
        </button>
      </header>

      {/* Body HUD */}
      <main className="grid grid-cols-1 lg:grid-cols-3 gap-8 my-8 relative z-10 flex-1 items-stretch">
        
        {/* Column 1: Core Countdown Timer */}
        <div className="bg-red-950/10 border border-red-950/40 p-6 rounded-3xl flex flex-col justify-between text-center items-center h-full">
          <div className="w-full">
            <span className="text-[10px] font-mono font-bold text-red-400 uppercase tracking-wider block">ACTIVE SPRINT BLOCKS</span>
            <h3 className="text-sm font-bold text-white mt-1">Pomodoro Execution Block</h3>
          </div>

          <div className="my-8">
            <div className="text-6xl md:text-7xl font-mono font-extrabold text-red-500 tracking-tighter drop-shadow-[0_0_15px_rgba(239,68,68,0.2)]">
              {formatTime(secondsLeft)}
            </div>
            <p className="text-[10px] font-mono text-zinc-500 mt-2">TIME REMAINING IN ITERATION</p>
          </div>

          {/* Controls */}
          <div className="flex gap-4 w-full">
            <button
              onClick={() => setIsActive(!isActive)}
              className="flex-1 py-3 bg-red-600 hover:bg-red-500 text-white rounded-xl text-xs font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              {isActive ? (
                <>
                  <Pause className="w-4 h-4" /> Pause Block
                </>
              ) : (
                <>
                  <Play className="w-4 h-4 fill-white" /> Start Block
                </>
              )}
            </button>
            <button
              onClick={() => {
                setIsActive(false);
                setSecondsLeft(25 * 60);
              }}
              className="p-3 bg-zinc-900 border border-red-950/40 text-red-400 hover:text-white rounded-xl transition-colors cursor-pointer"
              title="Reset Timer"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Column 2: Critical Checklists only */}
        <div className="bg-red-950/10 border border-red-950/40 p-6 rounded-3xl flex flex-col justify-between h-full">
          <div className="space-y-4 w-full">
            <span className="text-[10px] font-mono font-bold text-red-400 uppercase tracking-wider block border-b border-red-950/40 pb-2">Active Targets</span>
            
            {criticalTasks.length === 0 ? (
              <div className="p-8 border border-dashed border-red-950/20 rounded-2xl text-center text-zinc-500">
                <CheckSquare className="w-8 h-8 mx-auto text-zinc-800 mb-2" />
                <p className="text-xs">No critical tasks left for today! Excellent job.</p>
              </div>
            ) : (
              <div className="space-y-3.5 max-h-72 overflow-y-auto pr-1">
                {criticalTasks.map((t) => (
                  <div key={t.id} className="p-3.5 bg-zinc-950/50 border border-red-950/30 rounded-2xl">
                    <div className="flex justify-between items-center gap-2">
                      <h4 className="text-xs font-bold text-white truncate">{t.name}</h4>
                      <span className="text-[9px] font-mono text-red-400 font-bold bg-red-500/10 px-1.5 py-0.5 rounded uppercase">DUE</span>
                    </div>
                    {/* Sub milestones list */}
                    <div className="space-y-2 mt-3.5">
                      {activeMilestones.filter(m => m.taskId === t.id).map(m => (
                        <div key={m.id} className="flex items-center gap-2.5">
                          <input
                            type="checkbox"
                            checked={m.completed}
                            onChange={(e) => onToggleMilestone(m.id, e.target.checked)}
                            className="rounded border-red-950 text-red-600 accent-red-600 cursor-pointer w-3.5 h-3.5"
                          />
                          <span className={`text-[11px] truncate ${m.completed ? 'line-through text-zinc-600' : 'text-zinc-300'}`}>
                            {m.name}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="p-3 bg-red-950/20 border border-red-900/30 rounded-xl text-[10px] text-red-300 leading-relaxed mt-4">
            ⚠️ Non-critical deadlines have been completely filtered from your view to maximize cognitive flow.
          </div>
        </div>

        {/* Column 3: Distraction Blockers */}
        <div className="bg-red-950/10 border border-red-950/40 p-6 rounded-3xl flex flex-col justify-between h-full">
          <div className="space-y-4 w-full">
            <span className="text-[10px] font-mono font-bold text-red-400 uppercase tracking-wider block border-b border-red-950/40 pb-2">Distraction blocker checklists</span>
            <p className="text-[10px] text-zinc-400">Lock down your physical and digital environments before booting execution.</p>

            <div className="space-y-2.5">
              {blockers.map((b) => (
                <div
                  key={b.id}
                  onClick={() => toggleBlocker(b.id)}
                  className={`p-3 border rounded-xl flex items-center gap-3 cursor-pointer transition-all ${
                    b.checked 
                      ? "bg-red-950/20 border-red-500/30 text-zinc-400 line-through" 
                      : "bg-zinc-950/50 border-red-950/30 text-zinc-200"
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={b.checked}
                    readOnly
                    className="rounded border-red-950 text-red-600 accent-red-600 cursor-pointer w-4 h-4 shrink-0"
                  />
                  <span className="text-[11px] leading-tight select-none">{b.text}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="p-3 bg-zinc-900 border border-red-950/20 rounded-xl text-[10px] text-zinc-500 text-center mt-4">
            "Extreme focus is the ultimate competitive advantage."
          </div>
        </div>

      </main>

      {/* Footer System Credits */}
      <footer className="py-4 border-t border-red-950/60 text-center text-red-500/30 text-xs font-mono shrink-0 relative z-10">
        SECURITY LOCKOUT MODE ACTIVE. PAUSED SYNC NOTIFICATIONS FOR MAXIMUM COGNITIVE EXECUTION.
      </footer>
    </div>
  );
}
