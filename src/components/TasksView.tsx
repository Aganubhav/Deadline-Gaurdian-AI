import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  Plus, Calendar, AlertTriangle, Shield, CheckSquare, Clock, ArrowRight, Sparkles, 
  Trash2, PlusCircle, CheckCircle2, RefreshCw, Layers, Dumbbell, PlayCircle, Loader2, Info 
} from "lucide-react";
import { Task, TaskPriority, TaskDifficulty, TaskStatus, Milestone, RiskReport } from "../types";

interface TasksViewProps {
  tasks: Task[];
  milestones: Milestone[];
  riskReports: Record<string, RiskReport>;
  onCreateTask: (taskData: Omit<Task, "id" | "userId" | "createdAt" | "postponedCount" | "lastActiveTime">) => Promise<any>;
  onDeleteTask: (taskId: string) => Promise<void>;
  onUpdateTaskProgress: (taskId: string, progress: number, status: TaskStatus) => Promise<void>;
  onTriggerIntelligence: (taskId: string) => Promise<void>;
  onToggleMilestone: (milestoneId: string, completed: boolean) => Promise<void>;
  onAddMilestone: (taskId: string, name: string, dueDate: string) => Promise<void>;
  loadingIntelligence: string | null; // taskId currently analyzing
}

export default function TasksView({
  tasks,
  milestones,
  riskReports,
  onCreateTask,
  onDeleteTask,
  onUpdateTaskProgress,
  onTriggerIntelligence,
  onToggleMilestone,
  onAddMilestone,
  loadingIntelligence
}: TasksViewProps) {
  const [showModal, setShowModal] = useState(false);
  const [selectedTaskId, setSelectedTaskId] = useState<string | null>(null);

  // Form states
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [deadline, setDeadline] = useState("");
  const [priority, setPriority] = useState<TaskPriority>("medium");
  const [estimatedHours, setEstimatedHours] = useState(3);
  const [category, setCategory] = useState("Development");
  const [difficulty, setDifficulty] = useState<TaskDifficulty>("medium");
  const [notes, setNotes] = useState("");
  const [recurring, setRecurring] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // New manual milestone state
  const [newMilestoneName, setNewMilestoneName] = useState("");
  const [newMilestoneDue, setNewMilestoneDue] = useState("");

  const [activeTab, setActiveTab] = useState<"all" | "pending" | "completed">("all");

  const filteredTasks = tasks.filter(t => {
    if (activeTab === "pending") return t.status !== "completed";
    if (activeTab === "completed") return t.status === "completed";
    return true;
  });

  const selectedTask = tasks.find(t => t.id === selectedTaskId);
  const selectedTaskMilestones = milestones.filter(m => m.taskId === selectedTaskId);
  const selectedTaskReport = selectedTaskId ? riskReports[selectedTaskId] : null;

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !deadline) return;
    setIsSubmitting(true);

    try {
      await onCreateTask({
        name,
        description,
        deadline,
        priority,
        estimatedHours,
        category,
        difficulty,
        notes,
        recurring,
        progress: 0,
        status: "pending"
      });
      // Reset form
      setName("");
      setDescription("");
      setDeadline("");
      setPriority("medium");
      setEstimatedHours(3);
      setCategory("Development");
      setDifficulty("medium");
      setNotes("");
      setRecurring(false);
      setShowModal(false);
    } catch (err) {
      console.error(err);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleAddMilestoneSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTaskId || !newMilestoneName) return;

    try {
      await onAddMilestone(
        selectedTaskId,
        newMilestoneName,
        newMilestoneDue || selectedTask?.deadline || ""
      );
      setNewMilestoneName("");
      setNewMilestoneDue("");
    } catch (err) {
      console.error(err);
    }
  };

  const getPriorityColor = (p: TaskPriority) => {
    switch (p) {
      case "critical": return "text-rose-400 bg-rose-500/10 border-rose-500/20";
      case "high": return "text-amber-400 bg-amber-500/10 border-amber-500/20";
      case "medium": return "text-indigo-400 bg-indigo-500/10 border-indigo-500/20";
      case "low": return "text-slate-400 bg-slate-500/10 border-slate-500/20";
    }
  };

  const getDifficultyIcon = (d: TaskDifficulty) => {
    switch (d) {
      case "easy": return <span className="text-emerald-400">● Easy</span>;
      case "medium": return <span className="text-indigo-400">● Medium</span>;
      case "hard": return <span className="text-amber-400">● Hard</span>;
      case "expert": return <span className="text-rose-400">● Expert</span>;
    }
  };

  return (
    <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-3 gap-8">
      {/* Task List column */}
      <div className="lg:col-span-2 space-y-6">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="text-xl font-bold text-white">Your Workspace Tasks</h1>
            <p className="text-xs text-slate-500 mt-1">Manage active deadlines and check AI-generated plans.</p>
          </div>
          <button
            onClick={() => setShowModal(true)}
            className="px-4 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-semibold flex items-center gap-2 cursor-pointer shadow-lg shadow-indigo-600/20 active:scale-95 transition-all"
          >
            <Plus className="w-4 h-4" /> Add Task
          </button>
        </div>

        {/* Tab Filters */}
        <div className="flex bg-[#0d0d10] p-1 border border-zinc-900 rounded-xl max-w-xs">
          {(["all", "pending", "completed"] as const).map(tab => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`flex-1 py-1.5 text-[11px] font-mono font-bold uppercase rounded-lg transition-colors cursor-pointer ${
                activeTab === tab ? "bg-indigo-600/25 border border-indigo-500/30 text-white" : "text-zinc-400 hover:text-zinc-200"
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        {/* Tasks Stack */}
        <div className="space-y-3">
          {filteredTasks.length === 0 ? (
            <div className="p-12 border border-dashed border-zinc-800 rounded-2xl text-center text-zinc-500 bg-carbon-dark/20">
              <CheckSquare className="w-10 h-10 mx-auto text-zinc-850 mb-3" />
              <p className="text-xs font-mono">No tasks found matching your criteria.</p>
            </div>
          ) : (
            filteredTasks.map(task => {
              const isActive = selectedTaskId === task.id;
              const hasReport = !!riskReports[task.id];
              return (
                <div
                  key={task.id}
                  onClick={() => setSelectedTaskId(task.id)}
                  className={`p-5 border rounded-2xl cursor-pointer transition-all duration-300 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 relative ${
                    isActive 
                      ? "bg-indigo-950/15 border-indigo-500 shadow-[0_0_15px_rgba(99,102,241,0.08)]" 
                      : "bg-carbon-dark/40 border-zinc-900/60 hover:border-zinc-800"
                  }`}
                >
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="font-bold text-white text-sm truncate">{task.name}</h3>
                      <span className={`text-[9px] font-mono px-2 py-0.5 border rounded uppercase ${getPriorityColor(task.priority)}`}>
                        {task.priority}
                      </span>
                      <span className="text-[10px] font-mono text-indigo-400 bg-indigo-500/5 px-2 py-0.5 rounded border border-indigo-500/10">{task.category}</span>
                    </div>
                    <p className="text-[11px] text-zinc-400 mt-2 truncate max-w-md">{task.description || "No description provided."}</p>
                    
                    <div className="flex items-center gap-4 mt-3 text-[10px] text-zinc-500 font-mono">
                      <span className="flex items-center gap-1"><Calendar className="w-3.5 h-3.5 text-zinc-600" /> Deadline: {task.deadline}</span>
                      <span className="flex items-center gap-1"><Clock className="w-3.5 h-3.5 text-zinc-600" /> {task.estimatedHours} hrs</span>
                      {getDifficultyIcon(task.difficulty)}
                    </div>
                  </div>

                  <div className="flex items-center gap-4 w-full md:w-auto justify-between md:justify-end shrink-0 pt-3 md:pt-0 border-t md:border-0 border-zinc-900/60">
                    {/* Progress Slider or Gauge */}
                    <div className="text-right">
                      <span className="block text-[10px] font-mono text-zinc-400">{task.progress}% Done</span>
                      <span className={`block text-[9px] font-mono font-bold ${task.riskScore && task.riskScore > 60 ? 'text-rose-400' : 'text-zinc-500'}`}>
                        Risk: {task.riskScore !== undefined ? `${task.riskScore}%` : "Unrated"}
                      </span>
                    </div>

                    <div className="flex gap-2">
                      {!hasReport && task.status !== "completed" && (
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            onTriggerIntelligence(task.id);
                          }}
                          disabled={loadingIntelligence === task.id}
                          className="p-2 bg-indigo-600/10 hover:bg-indigo-600 border border-indigo-500/20 rounded-xl text-indigo-400 hover:text-white transition-all cursor-pointer"
                          title="Generate Gemini Intelligence Report"
                        >
                          {loadingIntelligence === task.id ? (
                            <Loader2 className="w-4 h-4 animate-spin" />
                          ) : (
                            <Sparkles className="w-4 h-4" />
                          )}
                        </button>
                      )}
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          if(confirm("Delete this task? This is irreversible.")) {
                            onDeleteTask(task.id);
                            if (isActive) setSelectedTaskId(null);
                          }
                        }}
                        className="p-2 bg-obsidian border border-zinc-900 hover:border-rose-500/20 text-zinc-600 hover:text-rose-400 rounded-xl transition-all cursor-pointer"
                        title="Delete Task"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* Task Intelligence Side Panel */}
      <div className="elegant-card rounded-3xl p-6 h-fit space-y-6">
        {selectedTask ? (
          <div className="space-y-6">
            <div className="border-b border-zinc-900/60 pb-4">
              <span className="text-[10px] font-mono text-zinc-500 uppercase tracking-wider block font-bold">Selected Task Overview</span>
              <h2 className="text-base font-bold text-white mt-1">{selectedTask.name}</h2>
              <div className="flex gap-2 mt-2">
                <span className="text-[10px] px-2 py-0.5 bg-indigo-600/10 border border-indigo-500/20 text-indigo-400 rounded-lg">{selectedTask.status.replace("_", " ")}</span>
                <span className="text-[10px] px-2 py-0.5 bg-obsidian border border-zinc-900 text-zinc-400 rounded-lg">Category: {selectedTask.category}</span>
              </div>
            </div>

            {/* Manual progress slider */}
            <div className="space-y-2">
              <div className="flex justify-between items-center text-xs">
                <span className="text-zinc-400 font-mono">Completed Progress:</span>
                <span className="font-bold text-white font-mono">{selectedTask.progress}%</span>
              </div>
              <input
                type="range"
                min="0"
                max="100"
                step="5"
                value={selectedTask.progress}
                onChange={(e) => {
                  const val = parseInt(e.target.value);
                  const newStatus: TaskStatus = val === 100 ? "completed" : val > 0 ? "in_progress" : "pending";
                  onUpdateTaskProgress(selectedTask.id, val, newStatus);
                }}
                className="w-full accent-indigo-500 cursor-ew-resize bg-obsidian border border-zinc-900 h-2 rounded-lg outline-none"
              />
            </div>

            {/* Sub-Milestones Checklist */}
            <div className="space-y-3">
              <span className="text-[11px] font-bold text-zinc-400 uppercase tracking-wider block">Milestones & Checklist</span>
              
              {selectedTaskMilestones.length === 0 ? (
                <p className="text-xs text-zinc-500 italic p-3 bg-obsidian rounded-xl border border-zinc-900 text-center">No milestones registered yet. Click the magic Sparkle button to generate milestones using Gemini!</p>
              ) : (
                <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                  {selectedTaskMilestones.map(m => (
                    <div key={m.id} className="flex items-center justify-between p-3 bg-obsidian border border-zinc-900/60 rounded-xl">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <input
                          type="checkbox"
                          checked={m.completed}
                          onChange={(e) => onToggleMilestone(m.id, e.target.checked)}
                          className="rounded border-zinc-850 text-indigo-600 accent-indigo-500 focus:ring-0 cursor-pointer shrink-0 w-4 h-4"
                        />
                        <span className={`text-[11px] truncate ${m.completed ? 'line-through text-zinc-600' : 'text-zinc-300'}`}>
                          {m.name}
                        </span>
                      </div>
                      <span className="text-[9px] font-mono text-zinc-500 shrink-0">{m.dueDate}</span>
                    </div>
                  ))}
                </div>
              )}

              {/* Add manual milestone form */}
              <form onSubmit={handleAddMilestoneSubmit} className="grid grid-cols-3 gap-2">
                <input
                  type="text"
                  placeholder="New milestone..."
                  value={newMilestoneName}
                  onChange={(e) => setNewMilestoneName(e.target.value)}
                  className="col-span-2 px-3 py-2 bg-obsidian border border-zinc-900 rounded-lg text-xs placeholder-zinc-700 focus:border-indigo-500 outline-none text-zinc-100"
                />
                <button
                  type="submit"
                  className="px-2 py-2 bg-carbon-light hover:bg-zinc-800 text-indigo-400 font-mono text-[10px] font-bold uppercase rounded-lg cursor-pointer border border-zinc-800 transition-colors"
                >
                  Add
                </button>
              </form>
            </div>

            {/* AI Report Section */}
            <div className="space-y-3.5 border-t border-zinc-900 pt-5">
              <div className="flex justify-between items-center">
                <span className="text-[11px] font-bold text-zinc-400 uppercase tracking-wider block">AI Intelligence Report</span>
                {loadingIntelligence === selectedTask.id && (
                  <span className="text-[10px] font-mono text-indigo-400 flex items-center gap-1 animate-pulse">
                    <Loader2 className="w-3 h-3 animate-spin" /> Analyzing...
                  </span>
                )}
              </div>

              {selectedTaskReport ? (
                <div className="space-y-4 text-xs bg-indigo-950/15 border border-indigo-500/20 p-4 rounded-2xl text-zinc-300 leading-relaxed">
                  <div className="flex justify-between items-center text-[10px] font-mono border-b border-indigo-500/20 pb-2">
                    <span>Complexity: <strong className="text-white">{selectedTaskReport.complexity}</strong></span>
                    <span>Safety: <strong className="text-emerald-400">{selectedTaskReport.successProbability}</strong></span>
                  </div>

                  <div>
                    <span className="block font-bold text-zinc-200 text-[10px] uppercase font-mono tracking-wider mb-1">Execution Strategy:</span>
                    <p className="text-[11px] leading-relaxed text-zinc-300">{selectedTaskReport.bestStrategy}</p>
                  </div>

                  {selectedTaskReport.sessions && selectedTaskReport.sessions.length > 0 && (
                    <div>
                      <span className="block font-bold text-zinc-200 text-[10px] uppercase font-mono tracking-wider mb-1">Ideal Study Blocks:</span>
                      <div className="flex gap-2 flex-wrap">
                        {selectedTaskReport.sessions.map((s, i) => (
                          <span key={i} className="px-2 py-0.5 bg-obsidian border border-zinc-900 text-[10px] font-mono text-zinc-400 rounded-md">{s}</span>
                        ))}
                      </div>
                    </div>
                  )}

                  {selectedTaskReport.blockers && selectedTaskReport.blockers.length > 0 && (
                    <div>
                      <span className="block font-bold text-zinc-200 text-[10px] uppercase font-mono tracking-wider mb-1">Potential Blockers:</span>
                      <ul className="list-disc pl-4 space-y-1 text-[11px] text-zinc-455">
                        {selectedTaskReport.blockers.map((b, i) => (
                          <li key={i}>{b}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              ) : (
                <div className="p-5 border border-dashed border-zinc-900 rounded-2xl text-center space-y-3 bg-obsidian/40">
                  <p className="text-[11px] text-zinc-555">Gemini hasn't compiled a report for this task yet. Get real-time complexity and timeline analysis.</p>
                  <button
                    onClick={() => onTriggerIntelligence(selectedTask.id)}
                    disabled={loadingIntelligence === selectedTask.id}
                    className="mx-auto px-4 py-2 bg-indigo-600/10 border border-indigo-500/20 hover:bg-indigo-600 text-indigo-300 hover:text-white transition-colors text-[10px] font-bold font-mono uppercase rounded-xl flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                  >
                    <Sparkles className="w-3.5 h-3.5" /> Analyze with Gemini
                  </button>
                </div>
              )}
            </div>
          </div>
        ) : (
          <div className="h-96 flex flex-col items-center justify-center text-center text-zinc-500 space-y-2">
            <CheckSquare className="w-12 h-12 text-zinc-800" />
            <p className="text-xs">Select a task from the list to view milestones, AI strategy reports, and adjust progress.</p>
          </div>
        )}
      </div>

      {/* Creation Modal */}
      <AnimatePresence>
        {showModal && (
          <div className="fixed inset-0 bg-black/75 backdrop-blur-md z-50 flex justify-center items-center p-4">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-carbon-dark border border-carbon-border rounded-3xl w-full max-w-xl p-6 md:p-8 overflow-y-auto max-h-[90vh] shadow-2xl relative"
            >
              <div className="absolute inset-x-0 -top-px h-px bg-gradient-to-r from-transparent via-indigo-500/30 to-transparent" />
              <div className="flex justify-between items-center mb-6">
                <div>
                  <h2 className="text-lg font-bold text-white flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-indigo-400" /> Secure New Deadline
                  </h2>
                  <p className="text-[11px] text-zinc-400">Initialize a task. Gemini will immediately estimate risk indices.</p>
                </div>
                <button
                  onClick={() => setShowModal(false)}
                  className="p-1.5 text-zinc-400 hover:text-white bg-obsidian border border-zinc-900 rounded-lg cursor-pointer"
                >
                  &times;
                </button>
              </div>

              <form onSubmit={handleCreate} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="md:col-span-2">
                    <label className="block text-[10px] font-mono font-bold text-zinc-400 uppercase tracking-wider mb-1">Task Name</label>
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="e.g., HyperScale SaaS Final Refactoring"
                      className="w-full px-4 py-2.5 bg-obsidian border border-zinc-900 focus:border-indigo-500 rounded-xl text-xs text-zinc-100 outline-none placeholder-zinc-750"
                    />
                  </div>

                  <div className="md:col-span-2">
                    <label className="block text-[10px] font-mono font-bold text-zinc-400 uppercase tracking-wider mb-1">Description</label>
                    <textarea
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      placeholder="Specify project objectives, links, and goals..."
                      rows={2}
                      className="w-full px-4 py-2.5 bg-obsidian border border-zinc-900 focus:border-indigo-500 rounded-xl text-xs text-zinc-100 outline-none placeholder-zinc-750 resize-none"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-mono font-bold text-zinc-400 uppercase tracking-wider mb-1">Target Deadline</label>
                    <input
                      type="date"
                      required
                      value={deadline}
                      onChange={(e) => setDeadline(e.target.value)}
                      className="w-full px-4 py-2.5 bg-obsidian border border-zinc-900 focus:border-indigo-500 rounded-xl text-xs text-zinc-100 outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-mono font-bold text-zinc-400 uppercase tracking-wider mb-1">Estimated Hours</label>
                    <input
                      type="number"
                      required
                      min="1"
                      value={estimatedHours}
                      onChange={(e) => setEstimatedHours(parseInt(e.target.value) || 1)}
                      className="w-full px-4 py-2.5 bg-obsidian border border-zinc-900 focus:border-indigo-500 rounded-xl text-xs text-zinc-100 outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-mono font-bold text-zinc-400 uppercase tracking-wider mb-1">Category</label>
                    <select
                      value={category}
                      onChange={(e) => setCategory(e.target.value)}
                      className="w-full px-4 py-2.5 bg-obsidian border border-zinc-900 focus:border-indigo-500 rounded-xl text-xs text-zinc-100 outline-none cursor-pointer"
                    >
                      <option>Development</option>
                      <option>Design</option>
                      <option>Academics</option>
                      <option>Business</option>
                      <option>Personal</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-[10px] font-mono font-bold text-zinc-400 uppercase tracking-wider mb-1">Priority</label>
                    <select
                      value={priority}
                      onChange={(e) => setPriority(e.target.value as TaskPriority)}
                      className="w-full px-4 py-2.5 bg-obsidian border border-zinc-900 focus:border-indigo-500 rounded-xl text-xs text-zinc-100 outline-none cursor-pointer"
                    >
                      <option value="low">Low</option>
                      <option value="medium">Medium</option>
                      <option value="high">High</option>
                      <option value="critical">Critical</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-[10px] font-mono font-bold text-zinc-400 uppercase tracking-wider mb-1">Complexity / Difficulty</label>
                    <select
                      value={difficulty}
                      onChange={(e) => setDifficulty(e.target.value as TaskDifficulty)}
                      className="w-full px-4 py-2.5 bg-obsidian border border-zinc-900 focus:border-indigo-500 rounded-xl text-xs text-zinc-100 outline-none cursor-pointer"
                    >
                      <option value="easy">Easy</option>
                      <option value="medium">Medium</option>
                      <option value="hard">Hard</option>
                      <option value="expert">Expert</option>
                    </select>
                  </div>

                  <div className="flex items-center gap-3 pt-6 pl-2">
                    <input
                      type="checkbox"
                      id="recurring"
                      checked={recurring}
                      onChange={(e) => setRecurring(e.target.checked)}
                      className="rounded border-zinc-800 text-indigo-600 accent-indigo-500 focus:ring-0 cursor-pointer w-4 h-4"
                    />
                    <label htmlFor="recurring" className="text-xs text-zinc-400 cursor-pointer">Recurring Task</label>
                  </div>

                  <div className="md:col-span-2">
                    <label className="block text-[10px] font-mono font-bold text-zinc-400 uppercase tracking-wider mb-1">Additional Notes</label>
                    <input
                      type="text"
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      placeholder="Any passwords, credentials, or reference URLs..."
                      className="w-full px-4 py-2.5 bg-obsidian border border-zinc-900 focus:border-indigo-500 rounded-xl text-xs text-zinc-100 outline-none placeholder-zinc-750"
                    />
                  </div>
                </div>

                <div className="flex justify-end gap-3 pt-4 border-t border-zinc-900 mt-6">
                  <button
                    type="button"
                    onClick={() => setShowModal(false)}
                    className="px-4 py-2 bg-obsidian hover:bg-zinc-800 text-zinc-400 hover:text-white rounded-xl text-xs font-semibold cursor-pointer border border-zinc-900 transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="px-6 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-semibold cursor-pointer transition-all active:scale-95 disabled:opacity-50 flex items-center gap-1.5"
                  >
                    {isSubmitting ? (
                      <>
                        <Loader2 className="w-3.5 h-3.5 animate-spin" /> Securing...
                      </>
                    ) : (
                      <>
                        Secure Task <ArrowRight className="w-3.5 h-3.5" />
                      </>
                    )}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
