import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, PieChart, Pie, Cell } from "recharts";
import { BarChart3, PieChart as PieIcon, TrendingUp, Sparkles, CheckCircle2, Clock } from "lucide-react";
import { Task } from "../types";

interface AnalyticsViewProps {
  tasks: Task[];
}

const COLORS = ["#6366f1", "#f59e0b", "#10b981", "#ec4899", "#8b5cf6"];

export default function AnalyticsView({ tasks }: AnalyticsViewProps) {
  const completed = tasks.filter(t => t.status === "completed");
  const active = tasks.filter(t => t.status !== "completed");

  // 1. Completion Rate Metric
  const completionRate = tasks.length > 0 
    ? Math.round((completed.length / tasks.length) * 100) 
    : 100;

  // 2. Prepare Category Data
  const categoriesMap: Record<string, number> = {};
  tasks.forEach(t => {
    categoriesMap[t.category] = (categoriesMap[t.category] || 0) + 1;
  });
  const categoryData = Object.keys(categoriesMap).map(cat => ({
    name: cat,
    value: categoriesMap[cat]
  }));

  // 3. Prepare Workload Data (Hours per category)
  const categoryHoursMap: Record<string, number> = {};
  tasks.forEach(t => {
    categoryHoursMap[t.category] = (categoryHoursMap[t.category] || 0) + (t.estimatedHours || 0);
  });
  const categoryHoursData = Object.keys(categoryHoursMap).map(cat => ({
    category: cat,
    hours: categoryHoursMap[cat]
  }));

  // 4. Risk Distribution Data
  let safeCount = 0;
  let riskyCount = 0;
  let criticalCount = 0;
  active.forEach(t => {
    const score = t.riskScore || 15;
    if (score > 75) criticalCount++;
    else if (score > 40) riskyCount++;
    else safeCount++;
  });
  const riskDistributionData = [
    { name: "Very Safe", value: safeCount, color: "#10b981" },
    { name: "Risky", value: riskyCount, color: "#f59e0b" },
    { name: "Critical", value: criticalCount, color: "#ef4444" }
  ].filter(d => d.value > 0);

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      <div>
        <h1 className="text-xl font-bold text-white flex items-center gap-2">
          <BarChart3 className="w-5 h-5 text-indigo-400" /> Advanced Analytics
        </h1>
        <p className="text-xs text-slate-500 mt-1">Deep analysis of workload, category distributions, risk trends, and task completions.</p>
      </div>

      {tasks.length === 0 ? (
        <div className="p-12 border border-dashed border-slate-800 rounded-3xl text-center text-slate-500 bg-slate-900/10">
          <BarChart3 className="w-10 h-10 mx-auto text-slate-700 mb-3" />
          <p className="text-xs font-mono">Create and configure tasks to generate animated analytical performance models.</p>
        </div>
      ) : (
        <div className="space-y-6">
          {/* Top High Level metrics */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-slate-900/10 border border-slate-900 p-5 rounded-3xl text-center">
              <span className="text-[10px] text-slate-500 uppercase tracking-wider font-mono">Completion Velocity</span>
              <strong className="text-2xl font-bold text-white block mt-1.5">{completionRate}%</strong>
              <p className="text-[10px] text-slate-400 mt-2">Overall success rate of registered deliverables.</p>
            </div>
            <div className="bg-slate-900/10 border border-slate-900 p-5 rounded-3xl text-center">
              <span className="text-[10px] text-slate-500 uppercase tracking-wider font-mono">Active Commitment</span>
              <strong className="text-2xl font-bold text-white block mt-1.5">{active.length} Tasks</strong>
              <p className="text-[10px] text-slate-400 mt-2">Open deadlines currently under AI guardian monitoring.</p>
            </div>
            <div className="bg-slate-900/10 border border-slate-900 p-5 rounded-3xl text-center">
              <span className="text-[10px] text-slate-500 uppercase tracking-wider font-mono">Aggregated Workload</span>
              <strong className="text-2xl font-bold text-white block mt-1.5">
                {tasks.reduce((acc, t) => acc + (t.estimatedHours || 0), 0)} hrs
              </strong>
              <p className="text-[10px] text-slate-400 mt-2">Accumulated development time across all categories.</p>
            </div>
          </div>

          {/* Recharts Graphs */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Hours Workload per Category */}
            <div className="bg-slate-900/10 border border-slate-900 p-6 rounded-3xl space-y-4">
              <h3 className="font-bold text-white text-sm flex items-center gap-2">
                <Clock className="w-4 h-4 text-indigo-400" /> Workload per Category (Hours)
              </h3>
              {categoryHoursData.length > 0 ? (
                <div className="h-64 flex items-center justify-center">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={categoryHoursData}>
                      <XAxis dataKey="category" stroke="#475569" fontSize={10} tickLine={false} />
                      <YAxis stroke="#475569" fontSize={10} tickLine={false} />
                      <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#1e293b', borderRadius: '12px' }} itemStyle={{ color: '#fff' }} />
                      <Bar dataKey="hours" fill="#6366f1" radius={[8, 8, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              ) : (
                <p className="text-xs text-slate-500 italic text-center py-10">No category hours calculated.</p>
              )}
            </div>

            {/* Tasks category breakdown */}
            <div className="bg-slate-900/10 border border-slate-900 p-6 rounded-3xl space-y-4">
              <h3 className="font-bold text-white text-sm flex items-center gap-2">
                <PieIcon className="w-4 h-4 text-emerald-400" /> Category Distribution (Tasks Count)
              </h3>
              {categoryData.length > 0 ? (
                <div className="h-64 flex items-center justify-center">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={categoryData}
                        cx="50%"
                        cy="50%"
                        innerRadius={60}
                        outerRadius={80}
                        paddingAngle={5}
                        dataKey="value"
                      >
                        {categoryData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#1e293b', borderRadius: '12px' }} />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              ) : (
                <p className="text-xs text-slate-500 italic text-center py-10">No categories to map.</p>
              )}
            </div>

            {/* Risk Distribution Chart */}
            <div className="bg-slate-900/10 border border-slate-900 p-6 rounded-3xl space-y-4 md:col-span-2">
              <h3 className="font-bold text-white text-sm flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-indigo-400" /> Active Deadline Risk Distribution
              </h3>
              {riskDistributionData.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-center">
                  <div className="h-48 md:col-span-2">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={riskDistributionData}>
                        <XAxis dataKey="name" stroke="#475569" fontSize={10} tickLine={false} />
                        <YAxis stroke="#475569" fontSize={10} tickLine={false} />
                        <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#1e293b', borderRadius: '12px' }} />
                        <Bar dataKey="value" fill="#312e81" radius={[8, 8, 0, 0]}>
                          {riskDistributionData.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={entry.color} />
                          ))}
                        </Bar>
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                  <div className="space-y-3.5 md:col-span-1">
                    <span className="text-[10px] font-mono text-slate-500 block uppercase tracking-wider font-bold">Threat distribution checklist</span>
                    {riskDistributionData.map((d, i) => (
                      <div key={i} className="flex justify-between items-center text-xs p-2.5 bg-slate-950 border border-slate-900 rounded-xl">
                        <span className="flex items-center gap-2 text-slate-300">
                          <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: d.color }} />
                          {d.name}
                        </span>
                        <strong className="text-white font-mono">{d.value} tasks</strong>
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <p className="text-xs text-slate-500 italic text-center py-10">All active tasks completed or uncalculated.</p>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
