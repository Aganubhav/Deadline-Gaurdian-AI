import { motion } from "motion/react";
import { Shield, Zap, TrendingUp, Sparkles, Brain, Clock, ChevronRight, Lock, Bell, Star } from "lucide-react";

interface LandingPageProps {
  onStart: () => void;
  onDemoLogin: () => void;
}

export default function LandingPage({ onStart, onDemoLogin }: LandingPageProps) {
  const features = [
    {
      icon: <Brain className="w-6 h-6 text-indigo-500" />,
      title: "AI Risk Prediction",
      description: "Uses Gemini to continuously analyze task complexity, available hours, and previous velocity to predict delays before they occur."
    },
    {
      icon: <Zap className="w-6 h-6 text-amber-500" />,
      title: "Dynamic Recovery Plans",
      description: "When a deadline goes off-track, our AI instantly drafts an hour-by-hour sprint schedule to guarantee completion."
    },
    {
      icon: <Clock className="w-6 h-6 text-rose-500" />,
      title: "Emergency Mode",
      description: "When a critical deadline is under 24 hours away, the interface shifts to a high-contrast red mode designed to enforce focus."
    },
    {
      icon: <TrendingUp className="w-6 h-6 text-emerald-500" />,
      title: "Behavioral DNA Profiling",
      description: "Learns your peak working hours, procrastination tendencies, and task completion speed over time to give personalized tips."
    }
  ];

  return (
    <div className="min-h-screen bg-obsidian text-zinc-100 font-sans overflow-x-hidden selection:bg-indigo-500 selection:text-white">
      {/* Header */}
      <header className="border-b border-carbon-border bg-obsidian/85 backdrop-blur-xl sticky top-0 z-50 px-6 py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-indigo-600/20 border border-indigo-500/30 rounded-xl">
              <Shield className="w-6 h-6 text-indigo-400" />
            </div>
            <div>
              <span className="font-sans font-bold text-lg tracking-tight text-white">Deadline Guardian</span>
              <span className="text-xs text-indigo-400 font-mono ml-2">AI</span>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <button
              onClick={onDemoLogin}
              className="px-4 py-2 text-sm font-medium text-slate-300 hover:text-white transition-colors cursor-pointer"
            >
              Demo Preview
            </button>
            <button
              onClick={onStart}
              className="px-5 py-2.5 text-sm font-semibold bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl shadow-lg shadow-indigo-600/20 hover:shadow-indigo-500/30 active:scale-95 transition-all cursor-pointer flex items-center gap-2"
            >
              Get Started <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative pt-24 pb-20 px-6 text-center overflow-hidden">
        {/* Background Gradients */}
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-indigo-500/10 rounded-full blur-[120px] pointer-events-none" />
        <div className="absolute top-1/3 left-1/3 w-[300px] h-[300px] bg-rose-500/5 rounded-full blur-[100px] pointer-events-none" />

        <div className="max-w-4xl mx-auto relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="inline-flex items-center gap-2 px-3 py-1 bg-indigo-500/10 border border-indigo-500/20 rounded-full text-xs font-mono text-indigo-300 mb-6"
          >
            <Sparkles className="w-3.5 h-3.5" /> Next-Gen AI Productivity Coach
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.1 }}
            className="text-5xl md:text-7xl font-sans font-extrabold tracking-tight text-white mb-6 leading-tight"
          >
            Predict. Plan. <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 via-purple-400 to-rose-400">Finish.</span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.2 }}
            className="text-lg md:text-xl text-slate-400 max-w-2xl mx-auto mb-10 leading-relaxed"
          >
            Stop reacting to missed deadlines. Our proactive AI analyzes your work velocity, difficulty, and scheduling habits to prevent failure <span className="text-slate-200 underline decoration-indigo-400 decoration-2">before</span> it happens.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5, delay: 0.3 }}
            className="flex flex-col sm:flex-row items-center justify-center gap-4"
          >
            <button
              onClick={onStart}
              className="w-full sm:w-auto px-8 py-4 text-base font-semibold bg-indigo-600 hover:bg-indigo-500 text-white rounded-2xl shadow-xl shadow-indigo-600/20 hover:shadow-indigo-500/30 active:scale-95 transition-all cursor-pointer"
            >
              Start Free Today
            </button>
            <button
              onClick={onDemoLogin}
              className="w-full sm:w-auto px-8 py-4 text-base font-semibold bg-slate-900 border border-slate-800 hover:bg-slate-800 hover:border-slate-700 text-slate-200 hover:text-white rounded-2xl active:scale-95 transition-all cursor-pointer flex items-center justify-center gap-2"
            >
              Try Interactive Demo
            </button>
          </motion.div>
        </div>

        {/* Mockup Dashboard Preview */}
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.4 }}
          className="max-w-5xl mx-auto mt-16 p-2 bg-carbon-dark border border-carbon-border rounded-3xl shadow-2xl relative"
        >
          <div className="absolute inset-x-0 -top-px h-px bg-gradient-to-r from-transparent via-indigo-500/30 to-transparent" />
          <div className="bg-obsidian rounded-2xl overflow-hidden aspect-[16/10] border border-zinc-900 flex flex-col p-6 text-left select-none">
            {/* Mock Header */}
            <div className="flex justify-between items-center pb-6 border-b border-zinc-900">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-rose-500" />
                <div className="w-3 h-3 rounded-full bg-amber-500" />
                <div className="w-3 h-3 rounded-full bg-emerald-500" />
              </div>
              <div className="h-6 w-32 bg-slate-900 rounded-lg" />
            </div>
            {/* Mock Columns */}
            <div className="grid grid-cols-3 gap-6 mt-6 flex-1">
              <div className="col-span-2 bg-carbon-dark/80 rounded-2xl p-5 border border-zinc-900 flex flex-col justify-between">
                <div>
                  <div className="flex justify-between items-center">
                    <span className="font-semibold text-white">Project Guardian Pitch</span>
                    <span className="text-xs px-2 py-0.5 bg-rose-500/10 text-rose-400 border border-rose-500/20 rounded font-mono font-bold">CRITICAL RISK</span>
                  </div>
                  <p className="text-xs text-zinc-400 mt-2">Due in 24 hours. Required deep execution: 6.5 hours remaining.</p>
                </div>
                {/* Visual Graph Mock */}
                <div className="h-28 bg-obsidian border border-zinc-900 rounded-xl p-4 flex flex-col justify-end gap-1 mt-4">
                  <div className="flex justify-between items-end h-full gap-2">
                    <div className="w-full bg-indigo-500/20 h-[30%] rounded-sm" />
                    <div className="w-full bg-indigo-500/20 h-[50%] rounded-sm" />
                    <div className="w-full bg-indigo-500/20 h-[45%] rounded-sm" />
                    <div className="w-full bg-indigo-500/20 h-[70%] rounded-sm" />
                    <div className="w-full bg-indigo-600 h-[95%] rounded-sm relative">
                      <div className="absolute -top-6 left-1/2 -translate-x-1/2 text-[9px] font-mono text-indigo-400 font-bold bg-slate-900 px-1 border border-slate-800 rounded">Fail Point</div>
                    </div>
                  </div>
                </div>
              </div>
              <div className="bg-indigo-950/20 rounded-2xl p-5 border border-indigo-500/20 flex flex-col justify-between text-indigo-200">
                <div>
                  <div className="flex items-center gap-1 text-indigo-400 font-mono text-xs font-bold uppercase tracking-wider mb-2">
                    <Sparkles className="w-3 h-3" /> AI Recovery Plan
                  </div>
                  <h4 className="font-semibold text-white text-sm">Emergency Sprint Schedule</h4>
                  <ul className="text-xs space-y-2.5 mt-4 text-slate-300">
                    <li className="flex items-center gap-2"><div className="w-1.5 h-1.5 rounded-full bg-indigo-400" /> 09:00 AM - Refactor main engine</li>
                    <li className="flex items-center gap-2"><div className="w-1.5 h-1.5 rounded-full bg-indigo-400" /> 11:30 AM - Run validation scripts</li>
                    <li className="flex items-center gap-2"><div className="w-1.5 h-1.5 rounded-full bg-indigo-400" /> 02:00 PM - Deploy to staging</li>
                  </ul>
                </div>
                <div className="p-3 bg-indigo-600/20 rounded-xl border border-indigo-500/20 text-xs text-indigo-300">
                  ⚡ Scheduled block activated. All non-essential notifications paused.
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      </section>

      {/* Feature Bento Grid */}
      <section className="py-24 px-6 border-t border-carbon-border bg-obsidian">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-sans font-bold text-white mb-4">A complete ecosystem to safeguard your time</h2>
            <p className="text-zinc-400 max-w-xl mx-auto">We combined advanced behavioral science with Gemini to build a tool that feels like a full-time professional assistant.</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {features.map((feature, idx) => (
              <div key={idx} className="elegant-card p-8 hover:border-indigo-500/30 rounded-3xl transition-all flex gap-5">
                <div className="shrink-0 p-3 bg-obsidian border border-zinc-900 rounded-2xl h-12 w-12 flex items-center justify-center">
                  {feature.icon}
                </div>
                <div>
                  <h3 className="text-xl font-semibold text-white mb-2">{feature.title}</h3>
                  <p className="text-slate-400 text-sm leading-relaxed">{feature.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-20 px-6 border-t border-carbon-border bg-carbon-dark/30">
        <div className="max-w-5xl mx-auto text-center">
          <div className="flex justify-center gap-1 mb-6 text-amber-400">
            {[...Array(5)].map((_, i) => <Star key={i} className="w-5 h-5 fill-amber-400" />)}
          </div>
          <p className="text-xl md:text-2xl text-zinc-300 italic font-medium leading-relaxed max-w-3xl mx-auto mb-8">
            "We were on the verge of missing our launch milestone. I hooked our backlog into Deadline Guardian, and the AI immediately flagged a 70% risk rate and gave us a catch-up roadmap. We shipped on time. Pure magic."
          </p>
          <div className="text-sm">
            <span className="block font-bold text-white">Sarah Lin</span>
            <span className="text-zinc-500 font-mono">Lead Engineer, HyperScale SaaS</span>
          </div>
        </div>
      </section>

      {/* Pricing Section (UI only) */}
      <section className="py-24 px-6 border-t border-carbon-border">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-sans font-bold text-white mb-4">Transparent Pricing</h2>
            <p className="text-zinc-400">Free to start, upgrade only when your project volume expands.</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-3xl mx-auto">
            {/* Free */}
            <div className="elegant-card p-8 rounded-3xl flex flex-col justify-between">
              <div>
                <span className="text-sm font-bold text-zinc-500 uppercase tracking-wider font-mono">Individual</span>
                <h3 className="text-2xl font-bold text-white mt-1">Guardian Standard</h3>
                <p className="text-slate-400 text-sm mt-2">Perfect for freelancers and builders.</p>
                <div className="my-6">
                  <span className="text-4xl font-extrabold text-white">$0</span>
                  <span className="text-slate-500 font-mono"> / lifetime</span>
                </div>
                <ul className="space-y-3.5 text-sm text-slate-300">
                  <li className="flex items-center gap-2 text-slate-400"><Shield className="w-4 h-4 text-emerald-400" /> Up to 25 active tasks</li>
                  <li className="flex items-center gap-2 text-slate-400"><Shield className="w-4 h-4 text-emerald-400" /> Basic Gemini Predictions</li>
                  <li className="flex items-center gap-2 text-slate-400"><Shield className="w-4 h-4 text-emerald-400" /> Full Gamification Dashboard</li>
                  <li className="flex items-center gap-2 text-slate-400"><Shield className="w-4 h-4 text-emerald-400" /> Recovery Schedule Generator</li>
                </ul>
              </div>
              <button
                onClick={onStart}
                className="w-full mt-8 py-3 bg-slate-800 hover:bg-slate-700 text-white font-semibold rounded-2xl cursor-pointer transition-colors"
              >
                Start For Free
              </button>
            </div>

            {/* Premium */}
            <div className="elegant-card-gold p-8 rounded-3xl flex flex-col justify-between relative overflow-hidden border-2 border-indigo-500/40">
              <div className="absolute top-4 right-4 bg-indigo-500/30 border border-indigo-500/40 text-white text-[10px] uppercase font-mono font-bold tracking-wider px-2 py-0.5 rounded-full">
                RECOMMENDED
              </div>
              <div>
                <span className="text-sm font-bold text-gold-accent uppercase tracking-wider font-mono">Power Builder</span>
                <h3 className="text-2xl font-bold text-white mt-1">Guardian Premium</h3>
                <p className="text-zinc-400 text-sm mt-2">Unlimited power for extreme high-achievers.</p>
                <div className="my-6">
                  <span className="text-4xl font-extrabold text-white">$12</span>
                  <span className="text-indigo-400 font-mono"> / month</span>
                </div>
                <ul className="space-y-3.5 text-sm text-zinc-300">
                  <li className="flex items-center gap-2 text-zinc-200"><Shield className="w-4 h-4 text-indigo-400" /> Unlimited tasks and projects</li>
                  <li className="flex items-center gap-2 text-zinc-200"><Shield className="w-4 h-4 text-indigo-400" /> Priority Gemini Reasoning</li>
                  <li className="flex items-center gap-2 text-zinc-200"><Shield className="w-4 h-4 text-indigo-400" /> Emergency Mode visual lockouts</li>
                  <li className="flex items-center gap-2 text-zinc-200"><Shield className="w-4 h-4 text-indigo-400" /> Real-time Procrastination Alerts</li>
                  <li className="flex items-center gap-2 text-zinc-200"><Shield className="w-4 h-4 text-indigo-400" /> Full Behavioral DNA reports</li>
                </ul>
              </div>
              <button
                onClick={onStart}
                className="w-full mt-8 py-3 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold rounded-2xl cursor-pointer transition-all shadow-lg shadow-indigo-600/30"
              >
                Upgrade to Premium
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section className="py-24 px-6 border-t border-carbon-border bg-obsidian">
        <div className="max-w-4xl mx-auto">
          <h2 className="text-3xl font-sans font-bold text-white text-center mb-12">Frequently Asked Questions</h2>
          <div className="space-y-8">
            <div>
              <h4 className="text-lg font-semibold text-white mb-2">How does Gemini predict task completion?</h4>
              <p className="text-zinc-400 text-sm leading-relaxed">It analyzes a composite set of inputs: the category-specific complexity, difficulty, estimated hours, calendar density, daily activity history, and streaks. It calculates the workload and alerts you if you're slipping behind your optimal velocity.</p>
            </div>
            <div>
              <h4 className="text-lg font-semibold text-white mb-2">Can I connect my own Google account?</h4>
              <p className="text-zinc-400 text-sm leading-relaxed">Yes! Simply log in via our integrated secure Firebase Authentication. All your tasks, milestones, XP, and coaching parameters will sync instantly in real-time across your sessions.</p>
            </div>
            <div>
              <h4 className="text-lg font-semibold text-white mb-2">What is Emergency Mode?</h4>
              <p className="text-zinc-400 text-sm leading-relaxed">If a highly important task is due within 24 hours, you can trigger Emergency Mode. The entire interface changes into a focus center, hiding distractions, opening a Pomodoro focus timer, and placing a step-by-step catch-up checklist at the absolute center of your workspace.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 border-t border-carbon-border px-6 text-center text-zinc-600 text-xs font-mono bg-obsidian">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <span>&copy; 2026 Deadline Guardian AI. Built for the Google AI Studio Hackathon.</span>
          <div className="flex gap-4">
            <span className="hover:text-zinc-400 cursor-pointer">Privacy</span>
            <span className="hover:text-zinc-400 cursor-pointer">Terms of Service</span>
            <span className="hover:text-zinc-400 cursor-pointer">API Keys</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
