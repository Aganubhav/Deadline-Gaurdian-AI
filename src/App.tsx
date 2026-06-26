import { useState, useEffect } from "react";
import { onAuthStateChanged, signOut } from "firebase/auth";
import { 
  collection, query, where, onSnapshot, doc, setDoc, addDoc, getDoc, updateDoc, deleteDoc, serverTimestamp 
} from "firebase/firestore";
import { auth, db } from "./lib/firebase";
import { 
  Task, Milestone, RiskReport, RecoveryPlan, UserProfile, UserSettings, ChatMessage, TaskStatus 
} from "./types";

// Component Views
import LandingPage from "./components/LandingPage";
import AuthPage from "./components/AuthPage";
import Sidebar from "./components/Sidebar";
import DashboardView from "./components/DashboardView";
import TasksView from "./components/TasksView";
import RecoveryView from "./components/RecoveryView";
import WhatIfView from "./components/WhatIfView";
import DNAView from "./components/DNAView";
import AnalyticsView from "./components/AnalyticsView";
import SettingsView from "./components/SettingsView";
import AIChatSidebar from "./components/AIChatSidebar";
import EmergencyModeView from "./components/EmergencyModeView";

// Lucide Icons for quick main toolbar
import { MessageSquare, ShieldAlert, Sparkles, Sun, HelpCircle } from "lucide-react";

export default function App() {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [authChecked, setAuthChecked] = useState(false);
  const [showAuth, setShowAuth] = useState(false);

  // App routing and HUD flags
  const [activeTab, setActiveTab] = useState<string>("dashboard");
  const [isEmergency, setIsEmergency] = useState<boolean>(false);
  const [isChatOpen, setIsChatOpen] = useState<boolean>(false);

  // Firestore & Application states
  const [tasks, setTasks] = useState<Task[]>([]);
  const [milestones, setMilestones] = useState<Milestone[]>([]);
  const [riskReports, setRiskReports] = useState<Record<string, RiskReport>>({});
  const [recoveryPlans, setRecoveryPlans] = useState<Record<string, RecoveryPlan>>({});
  const [chatHistory, setChatHistory] = useState<ChatMessage[]>([]);

  // AI Generated Playbooks
  const [morningPlan, setMorningPlan] = useState<any | null>(null);
  const [loadingMorning, setLoadingMorning] = useState(false);

  const [dnaProfile, setDnaProfile] = useState<any | null>(null);
  const [loadingDNA, setLoadingDNA] = useState(false);

  const [loadingIntelligence, setLoadingIntelligence] = useState<string | null>(null);
  const [loadingRecovery, setLoadingRecovery] = useState<string | null>(null);

  // 1. Listen to Authentication State
  useEffect(() => {
    // Check if demo/guest mode was active
    const isDemo = localStorage.getItem("guardian_demo_mode") === "true";
    if (isDemo) {
      setUser({
        uid: "demo-guardian-user",
        displayName: "Demo Guardian",
        email: "guest@guardian.ai",
        xp: 1450,
        level: 2,
        streak: 4,
        createdAt: new Date().toISOString(),
        settings: {
          theme: "dark",
          workingHoursStart: "09:00",
          workingHoursEnd: "18:00",
          aiPreferences: {
            aggressionLevel: "assertive",
            coachingStyle: "Direct coaching with risk indicators"
          }
        }
      });
      // Populates some beautiful mock tasks to start the preview immediately
      setupDemoTasks();
      setAuthChecked(true);
      return;
    }

    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        // Fetch or create user record in Firestore
        const userDocRef = doc(db, "users", firebaseUser.uid);
        const userSnap = await getDoc(userDocRef);

        let profile: UserProfile;
        if (userSnap.exists()) {
          profile = userSnap.data() as UserProfile;
        } else {
          profile = {
            uid: firebaseUser.uid,
            displayName: firebaseUser.displayName || firebaseUser.email?.split("@")[0] || "Guardian Champion",
            email: firebaseUser.email || "",
            xp: 200,
            level: 1,
            streak: 1,
            createdAt: new Date().toISOString(),
            settings: {
              theme: "dark",
              workingHoursStart: "09:00",
              workingHoursEnd: "18:00",
              aiPreferences: {
                aggressionLevel: "assertive",
                coachingStyle: "Regular alerts with structured recovery checkpoints"
              }
            }
          };
          await setDoc(userDocRef, profile);
        }
        setUser(profile);
      } else {
        setUser(null);
      }
      setAuthChecked(true);
    });

    return () => unsubscribe();
  }, []);

  // 2. Listen to Firestore collections when Authenticated
  useEffect(() => {
    if (!user || user.uid === "demo-guardian-user") return;

    // Real-time listener for tasks
    const tasksQuery = query(collection(db, "tasks"), where("userId", "==", user.uid));
    const unsubTasks = onSnapshot(tasksQuery, (snap) => {
      const taskList: Task[] = [];
      snap.forEach(doc => {
        taskList.push({ id: doc.id, ...doc.data() } as Task);
      });
      setTasks(taskList);
    });

    // Real-time milestones
    const milestonesQuery = query(collection(db, "milestones"), where("userId", "==", user.uid));
    const unsubMilestones = onSnapshot(milestonesQuery, (snap) => {
      const milestoneList: Milestone[] = [];
      snap.forEach(doc => {
        milestoneList.push({ id: doc.id, ...doc.data() } as Milestone);
      });
      setMilestones(milestoneList);
    });

    // Risk Reports
    const reportsQuery = query(collection(db, "riskReports"), where("userId", "==", user.uid));
    const unsubReports = onSnapshot(reportsQuery, (snap) => {
      const reports: Record<string, RiskReport> = {};
      snap.forEach(doc => {
        const rep = doc.data() as RiskReport;
        reports[rep.taskId] = { id: doc.id, ...rep };
      });
      setRiskReports(reports);
    });

    // Recovery Plans
    const plansQuery = query(collection(db, "recoveryPlans"), where("userId", "==", user.uid));
    const unsubPlans = onSnapshot(plansQuery, (snap) => {
      const plans: Record<string, RecoveryPlan> = {};
      snap.forEach(doc => {
        const pl = doc.data() as RecoveryPlan;
        plans[pl.taskId] = { id: doc.id, ...pl };
      });
      setRecoveryPlans(plans);
    });

    // Chat History
    const chatQuery = query(collection(db, "chatHistory"), where("userId", "==", user.uid));
    const unsubChat = onSnapshot(chatQuery, (snap) => {
      const chats: ChatMessage[] = [];
      snap.forEach(doc => {
        const c = doc.data();
        chats.push({ id: doc.id, sender: "user", text: c.message, createdAt: c.createdAt });
        chats.push({ id: doc.id + "-ai", sender: "ai", text: c.response, createdAt: c.createdAt });
      });
      setChatHistory(chats);
    });

    return () => {
      unsubTasks();
      unsubMilestones();
      unsubReports();
      unsubPlans();
      unsubChat();
    };
  }, [user]);

  // Demo Tasks Seeder for Guest mode
  const setupDemoTasks = () => {
    const dTasks: Task[] = [
      {
        id: "demo-task-1",
        userId: "demo-guardian-user",
        name: "React 19 Dashboard Integration",
        description: "Review and integrate motion states, context parameters, and chart containers.",
        deadline: new Date(Date.now() + 86400000).toISOString().split("T")[0], // Due tomorrow
        priority: "critical",
        estimatedHours: 8,
        category: "Development",
        difficulty: "hard",
        recurring: false,
        notes: "Integrate tailwind responsive wrappers",
        progress: 15,
        status: "in_progress",
        createdAt: new Date().toISOString(),
        lastActiveTime: new Date().toISOString(),
        postponedCount: 1,
        riskScore: 78,
        successProbability: "Critical"
      },
      {
        id: "demo-task-2",
        userId: "demo-guardian-user",
        name: "Security Auditing Rules Deployment",
        description: "Deploy firestore.rules and configure ESLint attribute checkups.",
        deadline: new Date(Date.now() + 345600000).toISOString().split("T")[0], // 4 days out
        priority: "high",
        estimatedHours: 4,
        category: "Development",
        difficulty: "medium",
        recurring: false,
        notes: "Reference Zero Trust manuals",
        progress: 60,
        status: "in_progress",
        createdAt: new Date().toISOString(),
        lastActiveTime: new Date().toISOString(),
        postponedCount: 0,
        riskScore: 25,
        successProbability: "Safe"
      },
      {
        id: "demo-task-3",
        userId: "demo-guardian-user",
        name: "Marketing Launch Slide deck",
        description: "Polish hero visual branding for presentation deck",
        deadline: new Date(Date.now() + 518400000).toISOString().split("T")[0],
        priority: "low",
        estimatedHours: 3,
        category: "Business",
        difficulty: "easy",
        recurring: false,
        notes: "Export in 4K mockup",
        progress: 100,
        status: "completed",
        createdAt: new Date().toISOString(),
        lastActiveTime: new Date().toISOString(),
        postponedCount: 0,
        riskScore: 5,
        successProbability: "Very Safe"
      }
    ];

    const dMilestones: Milestone[] = [
      { id: "dm-1", taskId: "demo-task-1", userId: "demo-guardian-user", name: "Create component outline", completed: true, dueDate: dTasks[0].deadline },
      { id: "dm-2", taskId: "demo-task-1", userId: "demo-guardian-user", name: "Integrate charts animations", completed: false, dueDate: dTasks[0].deadline },
      { id: "dm-3", taskId: "demo-task-1", userId: "demo-guardian-user", name: "Verify production bundle sizing", completed: false, dueDate: dTasks[0].deadline }
    ];

    setTasks(dTasks);
    setMilestones(dMilestones);
  };

  // 3. User actions
  const handleCreateTask = async (taskData: Omit<Task, "id" | "userId" | "createdAt" | "postponedCount" | "lastActiveTime">) => {
    if (!user) return;

    const newTask: Omit<Task, "id"> = {
      ...taskData,
      userId: user.uid,
      createdAt: new Date().toISOString(),
      lastActiveTime: new Date().toISOString(),
      postponedCount: 0,
      riskScore: 25, // initial default risk
      successProbability: "Safe"
    };

    if (user.uid === "demo-guardian-user") {
      const id = "demo-" + Math.random().toString(36).substring(4);
      const generated = { id, ...newTask } as Task;
      setTasks(prev => [generated, ...prev]);
      // Instantly trigger analysis in the background for demo
      handleTriggerIntelligence(id, generated);
      return;
    }

    try {
      const docRef = await addDoc(collection(db, "tasks"), newTask);
      // Award XP
      await awardXP(100);
      // Trigger Gemini intelligence right away
      handleTriggerIntelligence(docRef.id, { id: docRef.id, ...newTask } as Task);
    } catch (err) {
      console.error("Error creating task:", err);
    }
  };

  const handleDeleteTask = async (taskId: string) => {
    if (user?.uid === "demo-guardian-user") {
      setTasks(prev => prev.filter(t => t.id !== taskId));
      setMilestones(prev => prev.filter(m => m.taskId !== taskId));
      return;
    }

    try {
      await deleteDoc(doc(db, "tasks", taskId));
    } catch (err) {
      console.error("Error deleting task:", err);
    }
  };

  const handleUpdateTaskProgress = async (taskId: string, progress: number, status: TaskStatus) => {
    if (user?.uid === "demo-guardian-user") {
      setTasks(prev => prev.map(t => t.id === taskId ? { ...t, progress, status } : t));
      return;
    }

    try {
      await updateDoc(doc(db, "tasks", taskId), { progress, status, lastActiveTime: new Date().toISOString() });
      if (progress === 100) {
        await awardXP(300); // larger XP for finishing tasks!
      }
    } catch (err) {
      console.error("Error updating progress:", err);
    }
  };

  const handleTriggerIntelligence = async (taskId: string, optionalTaskObject?: Task) => {
    const taskObj = optionalTaskObject || tasks.find(t => t.id === taskId);
    if (!taskObj) return;

    setLoadingIntelligence(taskId);

    try {
      const response = await fetch("/api/gemini/analyze-task", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(taskObj)
      });
      const data = await response.json();

      // Write risk report
      const report: Omit<RiskReport, "id"> = {
        taskId,
        userId: user?.uid || "demo-user",
        riskScore: 100 - data.expectedCompletionProbability,
        successProbability: data.expectedCompletionProbability > 80 ? "Very Safe" : data.expectedCompletionProbability > 60 ? "Safe" : data.expectedCompletionProbability > 45 ? "Risky" : "Critical",
        complexity: data.complexity,
        bestStrategy: data.bestStrategy,
        blockers: data.potentialBlockers,
        sessions: data.idealSessions,
        createdAt: new Date().toISOString()
      };

      if (user?.uid === "demo-guardian-user") {
        setRiskReports(prev => ({ ...prev, [taskId]: { id: "demo-report-" + taskId, ...report } }));
        // Add Milestones
        const demoMils: Milestone[] = (data.milestones || []).map((m: any, i: number) => ({
          id: `demo-mil-${taskId}-${i}`,
          taskId,
          userId: user.uid,
          name: m.name,
          completed: false,
          dueDate: m.dueDate
        }));
        setMilestones(prev => [...prev, ...demoMils]);
        // Update task with risk details
        setTasks(prev => prev.map(t => t.id === taskId ? { 
          ...t, 
          riskScore: report.riskScore, 
          successProbability: report.successProbability 
        } : t));
      } else {
        await addDoc(collection(db, "riskReports"), report);
        // Write milestones
        for (const m of (data.milestones || [])) {
          await addDoc(collection(db, "milestones"), {
            taskId,
            userId: user?.uid,
            name: m.name,
            completed: false,
            dueDate: m.dueDate
          });
        }
        // Update Task doc
        await updateDoc(doc(db, "tasks", taskId), {
          riskScore: report.riskScore,
          successProbability: report.successProbability,
          hasIntelligence: true
        });
      }
    } catch (err) {
      console.error("Error generating intelligence:", err);
    } finally {
      setLoadingIntelligence(null);
    }
  };

  const handleToggleMilestone = async (milestoneId: string, completed: boolean) => {
    if (user?.uid === "demo-guardian-user") {
      setMilestones(prev => prev.map(m => m.id === milestoneId ? { ...m, completed } : m));
      return;
    }

    try {
      await updateDoc(doc(db, "milestones", milestoneId), { completed });
      await awardXP(50);
    } catch (err) {
      console.error(err);
    }
  };

  const handleAddMilestone = async (taskId: string, name: string, dueDate: string) => {
    const newM = {
      taskId,
      userId: user?.uid || "demo-user",
      name,
      completed: false,
      dueDate
    };

    if (user?.uid === "demo-guardian-user") {
      setMilestones(prev => [...prev, { id: "dmil-" + Math.random().toString(), ...newM }]);
      return;
    }

    try {
      await addDoc(collection(db, "milestones"), newM);
    } catch (err) {
      console.error(err);
    }
  };

  const handleTriggerRecoveryPlan = async (taskId: string) => {
    const taskObj = tasks.find(t => t.id === taskId);
    if (!taskObj) return;

    setLoadingRecovery(taskId);

    try {
      const response = await fetch("/api/gemini/generate-recovery", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          task: taskObj,
          currentProgress: taskObj.progress,
          daysLeft: Math.max(1, Math.round((new Date(taskObj.deadline).getTime() - Date.now()) / 86400000))
        })
      });
      const data = await response.json();

      const plan: Omit<RecoveryPlan, "id"> = {
        taskId,
        userId: user?.uid || "demo-user",
        schedule: data.schedule,
        dailyTargets: data.dailyTargets,
        priorityChanges: data.priorityChanges,
        weekendRecovery: data.weekendRecovery,
        catchupPlan: data.catchupPlan,
        createdAt: new Date().toISOString()
      };

      if (user?.uid === "demo-guardian-user") {
        setRecoveryPlans(prev => ({ ...prev, [taskId]: { id: "demo-plan-" + taskId, ...plan } }));
      } else {
        await addDoc(collection(db, "recoveryPlans"), plan);
        await awardXP(150);
      }
    } catch (err) {
      console.error("Error generating recovery plan:", err);
    } finally {
      setLoadingRecovery(null);
    }
  };

  const handleGenerateMorningCoach = async () => {
    setLoadingMorning(true);
    try {
      const response = await fetch("/api/gemini/morning-coach", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ tasks })
      });
      const data = await response.json();
      setMorningPlan(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingMorning(false);
    }
  };

  const handleGenerateDNA = async () => {
    setLoadingDNA(true);
    try {
      const completed = tasks.filter(t => t.status === "completed");
      const response = await fetch("/api/gemini/productivity-dna", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          completedTasks: completed,
          activeStreak: user?.streak || 1
        })
      });
      const data = await response.json();
      setDnaProfile(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingDNA(false);
    }
  };

  const handleSendMessage = async (msg: string): Promise<string> => {
    // Optimistic user bubble append
    const userMsg: ChatMessage = {
      id: "opt-" + Date.now(),
      sender: "user",
      text: msg,
      createdAt: new Date().toISOString()
    };
    setChatHistory(prev => [...prev, userMsg]);

    try {
      const response = await fetch("/api/gemini/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: msg,
          tasks,
          chatHistory: chatHistory.slice(-5) // Send last 5 exchanges
        })
      });
      const data = await response.json();

      const aiMsg: ChatMessage = {
        id: "ai-" + Date.now(),
        sender: "ai",
        text: data.response,
        createdAt: new Date().toISOString()
      };

      setChatHistory(prev => [...prev, aiMsg]);

      if (user && user.uid !== "demo-guardian-user") {
        await addDoc(collection(db, "chatHistory"), {
          userId: user.uid,
          message: msg,
          response: data.response,
          createdAt: new Date().toISOString()
        });
      }

      return data.response;
    } catch (err) {
      console.error(err);
      return "I could not analyze your requests properly right now. Keep building momentum!";
    }
  };

  const handleSimulateScenario = async (scenario: string): Promise<any> => {
    try {
      const response = await fetch("/api/gemini/what-if", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ scenario, tasks })
      });
      return await response.json();
    } catch (err) {
      console.error(err);
      return {
        newProbability: 35,
        newRiskScore: 90,
        delayHours: 12,
        newSchedule: ["Rearrange commitments tomorrow", "Activate deep work block"],
        recoveryStrategy: "Emergency recovery required due to simulated shift.",
        impactExplanation: "Simulated scenario forces timeline compressibility."
      };
    }
  };

  const handleUpdateSettings = async (settings: UserSettings) => {
    if (!user) return;

    if (user.uid === "demo-guardian-user") {
      setUser(prev => prev ? { ...prev, settings } : null);
      return;
    }

    try {
      await updateDoc(doc(db, "users", user.uid), { settings });
      setUser(prev => prev ? { ...prev, settings } : null);
    } catch (err) {
      console.error(err);
    }
  };

  const awardXP = async (amount: number) => {
    if (!user) return;

    const newXP = (user.xp || 0) + amount;
    const currentLevel = user.level || 1;
    const nextLevelXP = currentLevel * 1000;

    let finalLevel = currentLevel;
    let finalXP = newXP;

    if (finalXP >= nextLevelXP) {
      finalXP -= nextLevelXP;
      finalLevel += 1;
      alert(`🎉 LEVEL UP! You reached Level ${finalLevel} Guardian! Keep finishing deadlines.`);
    }

    if (user.uid === "demo-guardian-user") {
      setUser(prev => prev ? { ...prev, xp: finalXP, level: finalLevel } : null);
      return;
    }

    try {
      await updateDoc(doc(db, "users", user.uid), { xp: finalXP, level: finalLevel });
      setUser(prev => prev ? { ...prev, xp: finalXP, level: finalLevel } : null);
    } catch (err) {
      console.error(err);
    }
  };

  const handleLogout = async () => {
    localStorage.removeItem("guardian_demo_mode");
    await signOut(auth);
    setUser(null);
    setShowAuth(false);
    setActiveTab("dashboard");
    setIsEmergency(false);
  };

  // 4. Render main components based on Active Tab routing
  const renderTabContent = () => {
    switch (activeTab) {
      case "dashboard":
        return (
          <DashboardView
            user={user}
            tasks={tasks}
            morningPlan={morningPlan}
            loadingMorning={loadingMorning}
            onGenerateMorning={handleGenerateMorningCoach}
            isEmergency={isEmergency}
            setEmergencyMode={setIsEmergency}
            onNavigateToTasks={() => setActiveTab("tasks")}
            onNavigateToRecovery={() => setActiveTab("recovery")}
            onNavigateToWhatIf={() => setActiveTab("whatif")}
          />
        );
      case "tasks":
        return (
          <TasksView
            tasks={tasks}
            milestones={milestones}
            riskReports={riskReports}
            onCreateTask={handleCreateTask}
            onDeleteTask={handleDeleteTask}
            onUpdateTaskProgress={handleUpdateTaskProgress}
            onTriggerIntelligence={handleTriggerIntelligence}
            onToggleMilestone={handleToggleMilestone}
            onAddMilestone={handleAddMilestone}
            loadingIntelligence={loadingIntelligence}
          />
        );
      case "recovery":
        return (
          <RecoveryView
            tasks={tasks}
            recoveryPlans={recoveryPlans}
            onTriggerRecoveryPlan={handleTriggerRecoveryPlan}
            loadingRecovery={loadingRecovery}
          />
        );
      case "whatif":
        return (
          <WhatIfView
            tasks={tasks}
            onSimulate={handleSimulateScenario}
          />
        );
      case "dna":
        return (
          <DNAView
            tasks={tasks}
            dnaProfile={dnaProfile}
            loadingDNA={loadingDNA}
            onGenerateDNA={handleGenerateDNA}
          />
        );
      case "analytics":
        return <AnalyticsView tasks={tasks} />;
      case "settings":
        return <SettingsView user={user} onUpdateSettings={handleUpdateSettings} />;
      default:
        return <div className="text-white text-xs">Standard Sandbox Workspace</div>;
    }
  };

  // 5. Initial auth loader
  if (!authChecked) {
    return (
      <div className="min-h-screen bg-slate-950 flex flex-col justify-center items-center font-sans text-slate-400 gap-4">
        <div className="w-10 h-10 border-4 border-indigo-600/30 border-t-indigo-500 rounded-full animate-spin" />
        <span className="text-xs font-mono tracking-widest text-slate-500">SYNCHRONIZING SECURE KEYSTORE...</span>
      </div>
    );
  }

  // Render Landing page or Authentication Page if not logged in
  if (!user) {
    if (showAuth) {
      return (
        <AuthPage 
          onAuthSuccess={() => setShowAuth(false)} 
          onBack={() => setShowAuth(false)} 
        />
      );
    }
    return (
      <LandingPage 
        onStart={() => setShowAuth(true)} 
        onDemoLogin={() => {
          localStorage.setItem("guardian_demo_mode", "true");
          window.location.reload();
        }} 
      />
    );
  }

  // Render dedicated Emergency mode HUD if activated
  if (isEmergency) {
    return (
      <EmergencyModeView
        tasks={tasks}
        milestones={milestones}
        onToggleMilestone={handleToggleMilestone}
        onExitEmergency={() => setIsEmergency(false)}
      />
    );
  }

  return (
    <div className="min-h-screen bg-obsidian text-zinc-100 font-sans flex overflow-hidden">
      {/* Sidebar Navigation */}
      <Sidebar 
        activeTab={activeTab} 
        setActiveTab={setActiveTab} 
        user={user} 
        onLogout={handleLogout}
        isEmergency={false}
      />

      {/* Main content viewport */}
      <div className="flex-1 flex flex-col min-w-0 h-screen overflow-hidden">
        {/* Top Mini Header */}
        <header className="border-b border-zinc-900/60 bg-carbon-dark/60 backdrop-blur-xl px-6 py-4 flex justify-between items-center shrink-0">
          <div className="flex items-center gap-2">
            <span className="text-xs text-zinc-500 font-mono">Workspace /</span>
            <span className="text-xs font-bold text-white uppercase font-mono tracking-wider">{activeTab}</span>
          </div>
          
          <div className="flex items-center gap-3">
            {/* Quick action buttons */}
            <button
              onClick={() => setIsChatOpen(!isChatOpen)}
              className={`p-2 border rounded-xl text-zinc-400 hover:text-white transition-all cursor-pointer relative ${isChatOpen ? 'bg-indigo-600 border-indigo-500 text-white shadow-lg shadow-indigo-600/20' : 'bg-carbon-light/50 border-zinc-900 hover:border-zinc-800'}`}
              title="Open AI Coach chat"
            >
              <MessageSquare className="w-4 h-4" />
            </button>
          </div>
        </header>

        {/* View content container */}
        <div className="flex-1 overflow-y-auto p-6 md:p-8 bg-gradient-to-b from-carbon-dark to-obsidian">
          {renderTabContent()}
        </div>
      </div>

      {/* AI Chat Sidebar */}
      <AIChatSidebar
        tasks={tasks}
        onSendMessage={handleSendMessage}
        chatHistory={chatHistory}
        isOpen={isChatOpen}
        onClose={() => setIsChatOpen(false)}
        isEmergency={false}
      />
    </div>
  );
}
