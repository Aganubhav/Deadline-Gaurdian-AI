export interface UserProfile {
  uid: string;
  email: string;
  displayName: string;
  xp: number;
  level: number;
  streak: number;
  createdAt: string;
  settings?: UserSettings;
}

export interface UserSettings {
  theme: "dark" | "light";
  workingHoursStart: string;
  workingHoursEnd: string;
  aiPreferences: {
    aggressionLevel: "supportive" | "assertive" | "drill_sergeant";
    coachingStyle: string;
  };
}

export type TaskPriority = "low" | "medium" | "high" | "critical";
export type TaskDifficulty = "easy" | "medium" | "hard" | "expert";
export type TaskStatus = "pending" | "in_progress" | "completed";

export interface Task {
  id: string;
  userId: string;
  name: string;
  description: string;
  deadline: string; // YYYY-MM-DD
  priority: TaskPriority;
  estimatedHours: number;
  category: string;
  difficulty: TaskDifficulty;
  recurring: boolean;
  notes: string;
  progress: number; // 0-100
  status: TaskStatus;
  createdAt: string;
  completedAt?: string;
  postponedCount: number;
  lastActiveTime: string;
  riskScore?: number; // 0-100
  successProbability?: "Very Safe" | "Safe" | "Risky" | "Critical";
  hasIntelligence?: boolean;
}

export interface Milestone {
  id: string;
  taskId: string;
  userId: string;
  name: string;
  completed: boolean;
  dueDate: string; // YYYY-MM-DD
}

export interface RiskReport {
  id: string;
  taskId: string;
  userId: string;
  riskScore: number;
  successProbability: "Very Safe" | "Safe" | "Risky" | "Critical";
  complexity: string;
  bestStrategy: string;
  blockers: string[];
  sessions: string[];
  createdAt: string;
}

export interface RecoveryPlan {
  id: string;
  taskId: string;
  userId: string;
  schedule: {
    day: string;
    target: string;
    hours: number;
    focusSession: string;
  }[];
  dailyTargets: string[];
  priorityChanges: string;
  weekendRecovery: string;
  catchupPlan: string;
  createdAt: string;
}

export interface Achievement {
  id: string;
  userId: string;
  badgeId: string;
  name: string;
  description: string;
  unlockedAt: string;
}

export interface Notification {
  id: string;
  userId: string;
  title: string;
  message: string;
  type: "risk" | "recovery" | "milestone" | "badge" | "general";
  read: boolean;
  createdAt: string;
}

export interface ChatMessage {
  id: string;
  sender: "user" | "ai";
  text: string;
  createdAt: string;
}
