import { Shield, LayoutDashboard, CheckSquare, RefreshCw, BarChart3, HelpCircle, Dna, Settings, LogOut, Flame, Sparkles } from "lucide-react";
import { UserProfile } from "../types";

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  user: UserProfile | null;
  onLogout: () => void;
  isEmergency: boolean;
}

export default function Sidebar({ activeTab, setActiveTab, user, onLogout, isEmergency }: SidebarProps) {
  const menuItems = [
    { id: "dashboard", label: "Dashboard", icon: <LayoutDashboard className="w-4 h-4" /> },
    { id: "tasks", label: "Tasks & AI", icon: <CheckSquare className="w-4 h-4" /> },
    { id: "recovery", label: "Recovery Planner", icon: <RefreshCw className="w-4 h-4" /> },
    { id: "whatif", label: "What If Simulator", icon: <HelpCircle className="w-4 h-4" /> },
    { id: "dna", label: "Productivity DNA", icon: <Dna className="w-4 h-4" /> },
    { id: "analytics", label: "Analytics", icon: <BarChart3 className="w-4 h-4" /> },
    { id: "settings", label: "Settings", icon: <Settings className="w-4 h-4" /> },
  ];

  // Calculate XP percentage
  const currentXP = user?.xp || 0;
  const level = user?.level || 1;
  const nextLevelXP = level * 1000;
  const xpPercentage = Math.min(100, Math.round((currentXP / nextLevelXP) * 100));

  return (
    <aside className={`w-64 border-r flex flex-col justify-between shrink-0 h-screen sticky top-0 transition-colors duration-300 ${isEmergency ? 'bg-zinc-950 border-red-950 text-zinc-100' : 'bg-obsidian border-carbon-border text-zinc-100'}`}>
      <div className="flex flex-col flex-1 overflow-y-auto">
        {/* Header Branding */}
        <div className="p-6 border-b border-carbon-border flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className={`p-1.5 border rounded-lg ${isEmergency ? 'bg-red-950 border-red-500 text-red-500' : 'bg-indigo-950/40 border-indigo-500/30 text-indigo-400'}`}>
              <Shield className="w-5 h-5" />
            </div>
            <div>
              <span className="font-bold tracking-tight text-white block text-sm">Deadline Guardian</span>
              <span className={`text-[10px] font-mono block ${isEmergency ? 'text-red-400 font-bold animate-pulse' : 'text-gold-accent font-semibold'}`}>
                {isEmergency ? "● EMERGENCY ACTIVE" : "● AI GUARDIAN ONLINE"}
              </span>
            </div>
          </div>
        </div>
 
        {/* User Leveling & Gamification Mini-widget */}
        {user && (
          <div className={`mx-4 mt-6 p-4 rounded-2xl border transition-all duration-300 ${isEmergency ? 'bg-red-950/20 border-red-900/30' : 'elegant-card-gold'}`}>
            <div className="flex justify-between items-center mb-1">
              <span className="text-xs font-mono text-zinc-400">Level {level} Guardian</span>
              <span className="text-xs font-mono font-bold text-gold-accent flex items-center gap-1">
                <Flame className="w-3.5 h-3.5 fill-gold-accent text-gold-accent animate-pulse" /> {user.streak}d Streak
              </span>
            </div>
            <div className="flex justify-between text-[10px] text-zinc-500 font-mono mb-2">
              <span>XP: {currentXP} / {nextLevelXP}</span>
              <span>{xpPercentage}%</span>
            </div>
            {/* ProgressBar */}
            <div className="w-full bg-obsidian h-1.5 rounded-full overflow-hidden border border-zinc-900">
              <div 
                className={`h-full transition-all duration-500 ${isEmergency ? 'bg-red-500' : 'bg-gradient-to-r from-amber-500 to-gold-accent'}`}
                style={{ width: `${xpPercentage}%` }}
              />
            </div>
          </div>
        )}
 
        {/* Menu Items */}
        <nav className="mt-6 px-3 space-y-1 flex-1">
          {menuItems.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`w-full flex items-center gap-3 px-4 py-3 text-xs font-medium rounded-xl transition-all duration-150 cursor-pointer ${
                  isActive 
                    ? isEmergency
                      ? "bg-red-650 text-white shadow-lg shadow-red-900/20 border border-red-500/30"
                      : "bg-indigo-600/15 text-white shadow-lg shadow-indigo-950/30 border border-indigo-500/30"
                    : isEmergency
                      ? "text-zinc-400 hover:bg-zinc-900 hover:text-white"
                      : "text-zinc-400 hover:bg-carbon-light/50 hover:text-white"
                }`}
              >
                <span className={isActive ? "text-white" : isEmergency ? "text-red-500" : "text-indigo-400"}>
                  {item.icon}
                </span>
                {item.label}
              </button>
            );
          })}
        </nav>
      </div>
 
      {/* Footer Profile & Logout */}
      <div className="p-4 border-t border-carbon-border space-y-3">
        {user && (
          <div className="flex items-center gap-3 px-2 py-1">
            <div className="w-8 h-8 rounded-full bg-indigo-950/40 border border-indigo-500/30 flex items-center justify-center font-bold text-xs text-indigo-300 uppercase">
              {user.displayName.substring(0, 2)}
            </div>
            <div className="flex-1 min-w-0">
              <span className="block text-xs font-bold text-white truncate">{user.displayName}</span>
              <span className="block text-[10px] text-zinc-500 truncate">{user.email}</span>
            </div>
          </div>
        )}
        <button
          onClick={onLogout}
          className={`w-full flex items-center justify-center gap-2 py-2.5 rounded-xl text-xs font-medium border transition-colors cursor-pointer ${isEmergency ? 'border-zinc-800 text-zinc-400 hover:bg-red-950/20 hover:text-red-400' : 'border-zinc-900 text-zinc-400 hover:bg-carbon-light/60 hover:text-white hover:border-zinc-800'}`}
        >
          <LogOut className="w-3.5 h-3.5" /> Logout
        </button>
      </div>
    </aside>
  );
}
