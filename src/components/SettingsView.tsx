import React, { useState } from "react";
import { Settings, Shield, User, Clock, Brain, Bell, Check, Loader2 } from "lucide-react";
import { UserProfile, UserSettings } from "../types";

interface SettingsViewProps {
  user: UserProfile | null;
  onUpdateSettings: (settings: UserSettings) => Promise<void>;
}

export default function SettingsView({ user, onUpdateSettings }: SettingsViewProps) {
  const [theme, setTheme] = useState<"dark" | "light">(user?.settings?.theme || "dark");
  const [workingHoursStart, setWorkingHoursStart] = useState(user?.settings?.workingHoursStart || "09:00");
  const [workingHoursEnd, setWorkingHoursEnd] = useState(user?.settings?.workingHoursEnd || "18:00");
  const [aggressionLevel, setAggressionLevel] = useState<"supportive" | "assertive" | "drill_sergeant">(
    user?.settings?.aiPreferences?.aggressionLevel || "assertive"
  );
  const [coachingStyle, setCoachingStyle] = useState(
    user?.settings?.aiPreferences?.coachingStyle || "Highly structured with hourly check-ins"
  );
  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState(false);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSuccess(false);

    try {
      await onUpdateSettings({
        theme,
        workingHoursStart,
        workingHoursEnd,
        aiPreferences: {
          aggressionLevel,
          coachingStyle
        }
      });
      setSuccess(true);
      setTimeout(() => setSuccess(false), 3000);
    } catch (err) {
      console.error(err);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div>
        <h1 className="text-xl font-bold text-white flex items-center gap-2">
          <Settings className="w-5 h-5 text-indigo-400" /> Preferences & Settings
        </h1>
        <p className="text-xs text-slate-500 mt-1">Configure your active working intervals, profile statistics, and AI Coach coaching personalities.</p>
      </div>

      <form onSubmit={handleSave} className="bg-slate-900/10 border border-slate-900 rounded-3xl p-6 space-y-6">
        {success && (
          <div className="p-4 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 rounded-2xl text-xs flex items-center gap-2">
            <Check className="w-4 h-4" /> Preferences synchronized successfully!
          </div>
        )}

        {/* User Account Profile */}
        <div className="space-y-4">
          <h3 className="font-bold text-white text-sm flex items-center gap-2 border-b border-slate-900 pb-2">
            <User className="w-4 h-4 text-indigo-400" /> Guardian Account Statistics
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <span className="text-[10px] text-slate-500 font-mono block">Registered Display Name:</span>
              <strong className="text-xs text-slate-200 block mt-1">{user?.displayName || "Guardian Hero"}</strong>
            </div>
            <div>
              <span className="text-[10px] text-slate-500 font-mono block">Registered Email:</span>
              <strong className="text-xs text-slate-200 block mt-1">{user?.email || "guest@guardian.ai"}</strong>
            </div>
          </div>
        </div>

        {/* Working Hours */}
        <div className="space-y-4 pt-4">
          <h3 className="font-bold text-white text-sm flex items-center gap-2 border-b border-slate-900 pb-2">
            <Clock className="w-4 h-4 text-indigo-400" /> Active Working Hours
          </h3>
          <p className="text-[11px] text-slate-400">Specify your general working times so the Deadline Prediction Engine knows when you are active.</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-[10px] font-mono font-bold text-slate-400 uppercase tracking-wider mb-1">Shift Start</label>
              <input
                type="time"
                value={workingHoursStart}
                onChange={(e) => setWorkingHoursStart(e.target.value)}
                className="w-full px-4 py-2.5 bg-slate-950 border border-slate-900 rounded-xl text-xs text-slate-200 outline-none focus:border-indigo-500"
              />
            </div>
            <div>
              <label className="block text-[10px] font-mono font-bold text-slate-400 uppercase tracking-wider mb-1">Shift End</label>
              <input
                type="time"
                value={workingHoursEnd}
                onChange={(e) => setWorkingHoursEnd(e.target.value)}
                className="w-full px-4 py-2.5 bg-slate-950 border border-slate-900 rounded-xl text-xs text-slate-200 outline-none focus:border-indigo-500"
              />
            </div>
          </div>
        </div>

        {/* AI Preferences */}
        <div className="space-y-4 pt-4">
          <h3 className="font-bold text-white text-sm flex items-center gap-2 border-b border-slate-900 pb-2">
            <Brain className="w-4 h-4 text-indigo-400" /> AI Coach Persona & Intensity
          </h3>
          <p className="text-[11px] text-slate-400">Choose the intensity level of your virtual coach. Extreme settings will trigger assertive prompts and alerts.</p>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div
              onClick={() => setAggressionLevel("supportive")}
              className={`p-4 border rounded-2xl cursor-pointer transition-all ${
                aggressionLevel === "supportive" 
                  ? "bg-indigo-950/20 border-indigo-500 text-indigo-300" 
                  : "bg-slate-950 border-slate-900 text-slate-400 hover:border-slate-800"
              }`}
            >
              <h4 className="font-bold text-white text-xs">Supportive Companion</h4>
              <p className="text-[10px] text-slate-400 mt-1.5 leading-relaxed">Gives gentle, encouraging feedback and helpful suggestions without pressure.</p>
            </div>

            <div
              onClick={() => setAggressionLevel("assertive")}
              className={`p-4 border rounded-2xl cursor-pointer transition-all ${
                aggressionLevel === "assertive" 
                  ? "bg-indigo-950/20 border-indigo-500 text-indigo-300" 
                  : "bg-slate-950 border-slate-900 text-slate-400 hover:border-slate-800"
              }`}
            >
              <h4 className="font-bold text-white text-xs">Assertive Guardian</h4>
              <p className="text-[10px] text-slate-400 mt-1.5 leading-relaxed">Firm suggestions, direct risk calculations, and structured weekly checkpoints.</p>
            </div>

            <div
              onClick={() => setAggressionLevel("drill_sergeant")}
              className={`p-4 border rounded-2xl cursor-pointer transition-all ${
                aggressionLevel === "drill_sergeant" 
                  ? "bg-rose-950/20 border-rose-500 text-rose-300" 
                  : "bg-slate-950 border-slate-900 text-slate-400 hover:border-slate-800"
              }`}
            >
              <h4 className="font-bold text-white text-xs">Drill Sergeant AI</h4>
              <p className="text-[10px] text-slate-400 mt-1.5 leading-relaxed">Extreme accountability. Uses blunt, high-pressure coaching messages to prevent complacency.</p>
            </div>
          </div>

          <div>
            <label className="block text-[10px] font-mono font-bold text-slate-400 uppercase tracking-wider mb-1">Additional Coaching Directives</label>
            <input
              type="text"
              value={coachingStyle}
              onChange={(e) => setCoachingStyle(e.target.value)}
              placeholder="e.g., Focus primarily on software deployment deadlines..."
              className="w-full px-4 py-2.5 bg-slate-950 border border-slate-900 rounded-xl text-xs text-slate-200 outline-none focus:border-indigo-500 placeholder-slate-700"
            />
          </div>
        </div>

        {/* Form Submission */}
        <div className="flex justify-end pt-4 border-t border-slate-900 mt-6">
          <button
            type="submit"
            disabled={saving}
            className="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-semibold cursor-pointer active:scale-95 transition-all disabled:opacity-50 flex items-center gap-1.5"
          >
            {saving ? (
              <>
                <Loader2 className="w-3.5 h-3.5 animate-spin" /> Synchronizing...
              </>
            ) : (
              <>
                Save Preferences <Check className="w-4 h-4" />
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
