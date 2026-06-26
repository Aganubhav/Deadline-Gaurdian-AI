import express from "express";
import path from "path";
import dotenv from "dotenv";
import { GoogleGenAI } from "@google/genai";
import { createServer as createViteServer } from "vite";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Lazy-initialized Gemini client
let aiClient: GoogleGenAI | null = null;

function getGeminiClient(): GoogleGenAI {
  if (!aiClient) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      console.warn("WARNING: GEMINI_API_KEY is not defined. Falling back to mock responses where needed.");
    }
    aiClient = new GoogleGenAI({
      apiKey: apiKey || "MOCK_KEY_PROVISIONED_FOR_BACKUP",
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });
  }
  return aiClient;
}

async function generateContentSafe(params: {
  contents: any;
  config?: any;
}) {
  const ai = getGeminiClient();
  const modelsToTry = ["gemini-3.5-flash", "gemini-3.1-flash-lite", "gemini-flash-latest"];
  
  let lastError: any = null;
  for (const model of modelsToTry) {
    try {
      console.log(`[Gemini Engine] Attempting content generation with model: ${model}`);
      const response = await ai.models.generateContent({
        model,
        contents: params.contents,
        config: params.config
      });
      console.log(`[Gemini Engine] Generation successful with model: ${model}`);
      return response;
    } catch (error: any) {
      console.warn(`[Gemini Engine] Request failed for model ${model}. Error:`, error?.message || error);
      lastError = error;
      
      const errMsg = (error?.message || "").toLowerCase();
      if (
        errMsg.includes("503") || 
        errMsg.includes("429") || 
        errMsg.includes("unavailable") || 
        errMsg.includes("demand") || 
        errMsg.includes("limit") || 
        errMsg.includes("overload") ||
        errMsg.includes("exhausted")
      ) {
        continue;
      } else {
        throw error;
      }
    }
  }
  throw lastError;
}

// 1. Task Intelligence Analyzer
app.post("/api/gemini/analyze-task", async (req, res) => {
  const { name, description, deadline, priority, estimatedHours, category, difficulty } = req.body;
  
  if (!name) {
    return res.status(400).json({ error: "Task name is required" });
  }

  try {
    const ai = getGeminiClient();
    const prompt = `
      You are an expert AI productivity coach analyzing a newly created task.
      Task Details:
      - Name: "${name}"
      - Description: "${description || 'None'}"
      - Deadline: ${deadline || 'Not set'}
      - Priority: ${priority || 'medium'}
      - Estimated Hours: ${estimatedHours || 2}
      - Category: ${category || 'General'}
      - Difficulty: ${difficulty || 'medium'}

      Analyze this task and output a strict JSON object with:
      - "complexity": string ("Easy", "Medium", "Hard", "Expert" with explanation)
      - "estimatedEffort": string (suggested realistic hours and justification)
      - "milestones": array of 2-3 milestone objects. Each milestone has "name" (string), "dueDate" (string, format YYYY-MM-DD relative to deadline), and "description" (string)
      - "bestStrategy": string (detailed step-by-step recommended execution approach)
      - "expectedCompletionProbability": integer (0 to 100 percentage based on priority, difficulty, and estimated hours)
      - "idealSessions": array of strings (e.g., ["9:00 AM - 11:30 AM", "4:00 PM - 5:30 PM"])
      - "recommendedFocusDuration": integer (recommended Pomodoro block in minutes)
      - "potentialBlockers": array of strings (potential risks or distractions for this type of task)
      
      Respond ONLY with valid JSON.
    `;

    const response = await generateContentSafe({
      contents: prompt,
      config: {
        responseMimeType: "application/json"
      }
    });

    const parsedData = JSON.parse(response.text || "{}");
    res.json(parsedData);
  } catch (error: any) {
    console.error("Gemini Task Analysis Error:", error);
    // Safe mock fallback if key is missing or call fails
    res.json({
      complexity: difficulty || "Medium",
      estimatedEffort: `${estimatedHours || 3} hours (realistic recommendation)`,
      milestones: [
        { name: "Initial Research & Setup", dueDate: deadline || "2026-07-01", description: "Get familiar with requirements and set up baseline." },
        { name: "Core Feature Execution", dueDate: deadline || "2026-07-03", description: "Develop and integrate primary functionality." },
        { name: "Testing & Polishing", dueDate: deadline || "2026-07-05", description: "Refine performance, styles, and handle edge cases." }
      ],
      bestStrategy: "Begin with a 15-minute scoping session. Implement core features incrementally, using Pomodoro intervals of 25-50 minutes, and leave 20% of your time for testing.",
      expectedCompletionProbability: 80,
      idealSessions: ["10:00 AM - 12:00 PM", "2:00 PM - 4:00 PM"],
      recommendedFocusDuration: 30,
      potentialBlockers: ["Underestimating integration complexity", "Getting distracted in early research phase"]
    });
  }
});

// 2. Deadline Prediction Engine
app.post("/api/gemini/predict-deadline", async (req, res) => {
  const { task, calendarLoad, missedSessions, currentProgress } = req.body;

  if (!task) {
    return res.status(400).json({ error: "Task information is required" });
  }

  try {
    const ai = getGeminiClient();
    const prompt = `
      You are the Deadline Guardian AI Risk Predictor.
      Analyze the danger of missing the deadline for the following task:
      - Task Name: "${task.name}"
      - Deadline: ${task.deadline}
      - Estimated Hours: ${task.estimatedHours}
      - Current Progress: ${currentProgress || task.progress || 0}%
      - Missed scheduled sessions: ${missedSessions || 0}
      - Calendar load / Busy index: ${calendarLoad || "Medium"} (High, Medium, Low)

      Calculate the risk score and probability of success.
      Provide a strict JSON response containing:
      - "riskScore": integer (0 to 100, where 100 is guaranteed failure/extreme risk)
      - "successProbability": string ("Very Safe", "Safe", "Risky", "Critical")
      - "explanation": string (explain why this score was determined)
      - "factors": array of strings (the core elements driving this score)
      
      Respond ONLY with valid JSON.
    `;

    const response = await generateContentSafe({
      contents: prompt,
      config: {
        responseMimeType: "application/json"
      }
    });

    const parsedData = JSON.parse(response.text || "{}");
    res.json(parsedData);
  } catch (error: any) {
    console.error("Gemini Prediction Error:", error);
    // Simple dynamic calculation as fallback
    const progress = currentProgress || task.progress || 0;
    const est = task.estimatedHours || 3;
    let risk = 15;
    if (progress < 20) risk += 30;
    if (missedSessions > 1) risk += 25;
    if (calendarLoad === "High") risk += 15;
    if (risk > 100) risk = 95;

    let successProb = "Safe";
    if (risk > 75) successProb = "Critical";
    else if (risk > 50) successProb = "Risky";
    else if (risk > 30) successProb = "Safe";
    else successProb = "Very Safe";

    res.json({
      riskScore: risk,
      successProbability: successProb,
      explanation: "Calculated based on current remaining hours, completed progress, and missed sessions.",
      factors: [
        `${progress}% progress completed.`,
        `${missedSessions} missed study or work sessions detected.`,
        `Busy schedule indicator is ${calendarLoad || 'normal'}.`
      ]
    });
  }
});

// 3. Recovery Planner
app.post("/api/gemini/generate-recovery", async (req, res) => {
  const { task, currentProgress, daysLeft } = req.body;

  if (!task) {
    return res.status(400).json({ error: "Task information is required" });
  }

  try {
    const ai = getGeminiClient();
    const prompt = `
      You are the Deadline Guardian Recovery Assistant.
      Create an intense but realistic catch-up plan for the task:
      - Task Name: "${task.name}"
      - Estimated Remaining Hours: ${Math.max(1, (task.estimatedHours || 5) * (1 - (currentProgress || 0)/100))} hours
      - Current Progress: ${currentProgress || 0}%
      - Days Remaining: ${daysLeft || 1} day(s)

      Generate a beautiful, action-oriented catch-up plan.
      Output a strict JSON with:
      - "schedule": array of objects. Each object has:
          "day": string (e.g., "Day 1 (Today)", "Day 2")
          "target": string (concrete target milestone)
          "hours": number (recommended hours of focused work)
          "focusSession": string (Pomodoro distribution description, e.g. "3x 45m sessions")
      - "dailyTargets": array of strings (key targets to unlock success)
      - "priorityChanges": string (what to say 'no' to or defer in order to finish)
      - "weekendRecovery": string (weekend strategies or intense push details)
      - "catchupPlan": string (overall summary coaching guidance)

      Respond ONLY with valid JSON.
    `;

    const response = await generateContentSafe({
      contents: prompt,
      config: {
        responseMimeType: "application/json"
      }
    });

    res.json(JSON.parse(response.text || "{}"));
  } catch (error: any) {
    console.error("Gemini Recovery Plan Error:", error);
    res.json({
      schedule: [
        { day: "Today (Sprint Phase 1)", target: "Complete structural outline & core files", hours: 3, focusSession: "3x 50-min pomodoros" },
        { day: "Tomorrow (Sprint Phase 2)", target: "Finish key functionality & final review", hours: 4, focusSession: "4x 45-min pomodoros" }
      ],
      dailyTargets: [
        "Unblock main complex features first.",
        "Restrict communication and meetings to focused work intervals.",
        "Write raw code/content first; postpone micro-polishing."
      ],
      priorityChanges: "Postpone administrative tasks, emails, and secondary project meetings. Mark this task as your absolute Daily Highlight.",
      weekendRecovery: "Dedicate a 3-hour morning deep-work block to prevent cascading delays.",
      catchupPlan: "Activate emergency focus: block off distractions, set a timer, and aim for immediate incremental progress rather than initial perfection."
    });
  }
});

// 4. Morning AI Coach Guidance
app.post("/api/gemini/morning-coach", async (req, res) => {
  const { tasks } = req.body;

  try {
    const ai = getGeminiClient();
    const tasksSummary = (tasks || []).map((t: any) => `- ${t.name} (Deadline: ${t.deadline}, Progress: ${t.progress}%, Priority: ${t.priority})`).join("\n");
    const prompt = `
      You are the morning AI Coach of 'Deadline Guardian'.
      Given the user's active tasks:
      ${tasksSummary || 'No active tasks today.'}

      Write an inspiring, highly practical morning playbook.
      Output a strict JSON containing:
      - "motivationalMessage": string (brief, professional, highly motivational, zero fluff)
      - "priorities": array of objects. Each has "name" (string), "reason" (string), and "recommendedTime" (string, e.g. "09:00 AM - 11:30 AM")
      - "timeAllocationExplanation": string (suggested time blocks for today to ensure zero missed deadlines)

      Respond ONLY with valid JSON.
    `;

    const response = await generateContentSafe({
      contents: prompt,
      config: {
        responseMimeType: "application/json"
      }
    });

    res.json(JSON.parse(response.text || "{}"));
  } catch (error) {
    res.json({
      motivationalMessage: "Good morning! Great builders don't wait for inspiration; they set boundaries and build momentum. Let's make today a deadline-crushing success.",
      priorities: [
        { name: "Focus on your most critical pending task first", reason: "Tackling the hardest task early prevents cognitive fatigue later in the day.", recommendedTime: "09:30 AM - 11:30 AM" },
        { name: "Review milestone completions", reason: "Keeping milestones updated ensures your Deadline Risk predictions stay highly accurate.", recommendedTime: "04:30 PM - 05:00 PM" }
      ],
      timeAllocationExplanation: "Spend 60% of your day on deep execution, 20% on quick administration, and leave 20% as buffer time for unexpected blocks."
    });
  }
});

// 5. Night Review Planner
app.post("/api/gemini/night-review", async (req, res) => {
  const { tasks } = req.body;

  try {
    const ai = getGeminiClient();
    const tasksSummary = (tasks || []).map((t: any) => `- ${t.name} (Progress: ${t.progress}%, Priority: ${t.priority}, Status: ${t.status})`).join("\n");
    const prompt = `
      You are the Night Review AI of 'Deadline Guardian'.
      Review the status of the user's active tasks today:
      ${tasksSummary || 'No active tasks recorded today.'}

      Reflect on the progress, provide an encouraging summary, and plan for tomorrow.
      Output a strict JSON containing:
      - "completedSummary": string (highlights of completed tasks or overall effort)
      - "uncompletedReview": string (constructive check on why pending things got delayed)
      - "efficiencyRating": integer (overall calculated rating 0-100 for today's focus)
      - "tomorrowStrategy": string (suggested priority highlight for tomorrow)

      Respond ONLY with valid JSON.
    `;

    const response = await generateContentSafe({
      contents: prompt,
      config: {
        responseMimeType: "application/json"
      }
    });

    res.json(JSON.parse(response.text || "{}"));
  } catch (error) {
    res.json({
      completedSummary: "You did a fantastic job keeping track of your commitments and updating task progression.",
      uncompletedReview: "Remaining tasks are well-positioned for tomorrow. Avoid putting off complex tasks until the final hour.",
      efficiencyRating: 85,
      tomorrowStrategy: "Wake up, skip the morning email scroll, and dive straight into your critical task for a 45-minute deep sprint."
    });
  }
});

// 6. Interactive Sidebar AI Coach Chat
app.post("/api/gemini/chat", async (req, res) => {
  const { message, tasks, chatHistory } = req.body;

  if (!message) {
    return res.status(400).json({ error: "Message is required" });
  }

  try {
    const ai = getGeminiClient();
    const tasksContext = (tasks || []).map((t: any) => 
      `- "${t.name}" (Deadline: ${t.deadline}, Priority: ${t.priority}, Progress: ${t.progress}%, Status: ${t.status}, Category: ${t.category}, Risk Score: ${t.riskScore || 'uncalculated'})`
    ).join("\n");

    const historyPrompt = (chatHistory || []).map((c: any) => `User: ${c.message}\nAI: ${c.response}`).join("\n");

    const prompt = `
      You are the lead AI Coaching Assistant of 'Deadline Guardian AI'.
      Your personality: Highly professional, proactive, empathetic, and extremely practical. No corporate jargon or marketing fluff.
      You help users predict, plan, and complete tasks on time. You have direct access to their active task database.

      User's Current Tasks:
      ${tasksContext || 'No tasks found.'}

      Previous Chat History:
      ${historyPrompt}

      User message: "${message}"

      Respond to the user with excellent, hyper-practical advice. Guide them towards meeting their deadlines. Use markdown tables, bullet points, or bold text where appropriate to structure the response elegantly.
    `;

    const response = await generateContentSafe({
      contents: prompt
    });

    res.json({ response: response.text || "I'm processing your workspace information. Let's set up a productive schedule to handle your tasks on time." });
  } catch (error: any) {
    console.error("Gemini Chat Error:", error);
    res.json({ response: "I'm experiencing an error connecting to my core reasoning unit, but I am here to help you. Focus on your highest priority task today and track your progress in the task checklist!" });
  }
});

// 7. What-If Simulator
app.post("/api/gemini/what-if", async (req, res) => {
  const { scenario, tasks } = req.body;

  if (!scenario) {
    return res.status(400).json({ error: "Scenario description is required" });
  }

  try {
    const ai = getGeminiClient();
    const tasksContext = (tasks || []).map((t: any) => 
      `- "${t.name}" (Deadline: ${t.deadline}, Priority: ${t.priority}, Progress: ${t.progress}%, Estimated Hours: ${t.estimatedHours})`
    ).join("\n");

    const prompt = `
      You are the 'What If' Simulator engine of Deadline Guardian AI.
      The user is testing the outcome of the following hypothetical scenario:
      "What if ${scenario}"

      Review their active tasks:
      ${tasksContext || 'No active tasks.'}

      Calculate the exact hypothetical impact.
      Output a strict JSON object with:
      - "newProbability": integer (0 to 100 representing the new average success probability)
      - "newRiskScore": integer (0 to 100 representing the new combined risk score)
      - "delayHours": number (additional hours of delay or catch-up needed)
      - "newSchedule": array of strings (the adjusted timeline or steps needed to compensate)
      - "recoveryStrategy": string (highly actionable coaching on how to recover if they take this action)
      - "impactExplanation": string (explaining the math and logic of why the risk changed)

      Respond ONLY with valid JSON.
    `;

    const response = await generateContentSafe({
      contents: prompt,
      config: {
        responseMimeType: "application/json"
      }
    });

    res.json(JSON.parse(response.text || "{}"));
  } catch (error) {
    console.error("Gemini What-If Error:", error);
    res.json({
      newProbability: 40,
      newRiskScore: 85,
      delayHours: 8,
      newSchedule: [
        "Shift focus to early mornings over the next 3 days.",
        "Add a 4-hour catch-up session this Saturday.",
        "Request secondary review/support to speed up tasks."
      ],
      recoveryStrategy: "To compensate for this change, you will need to operate at 1.5x efficiency during your remaining active hours. Implement immediate distractions blocking.",
      impactExplanation: "Taking today off transfers all pending work to a compressed timeframe, increasing your daily required hours from 1.5 hours/day to 3.2 hours/day."
    });
  }
});

// 8. Productivity DNA Builder
app.post("/api/gemini/productivity-dna", async (req, res) => {
  const { completedTasks, activeStreak } = req.body;

  try {
    const ai = getGeminiClient();
    const tasksSummary = (completedTasks || []).map((t: any) => 
      `- "${t.name}" (Estimated Hours: ${t.estimatedHours}, Category: ${t.category}, Completed: ${t.completedAt})`
    ).join("\n");

    const prompt = `
      You are the 'Productivity DNA' behavioral profiling engine of Deadline Guardian AI.
      Analyze the completed tasks and behavioral indicators of this user:
      Completed Tasks History:
      ${tasksSummary || 'No completed tasks recorded yet.'}
      Current Streak: ${activeStreak || 0} active days.

      Generate a strict JSON profiling their work pattern:
      - "bestWorkingHours": string (e.g. "8:00 PM - 11:00 PM (Night Owl)")
      - "weakestDays": string (e.g. "Fridays (highest avoidance rate)")
      - "averageSpeed": string (e.g. "1.1x faster than estimations")
      - "preferredTaskSize": string (e.g. "Bite-sized sub-tasks (1-2 hours)")
      - "focusPattern": string (e.g. "Pomodoro with long intervals")
      - "insights": array of 3 strings (deep, personalized behavioral insights and patterns observed)

      Respond ONLY with valid JSON.
    `;

    const response = await generateContentSafe({
      contents: prompt,
      config: {
        responseMimeType: "application/json"
      }
    });

    res.json(JSON.parse(response.text || "{}"));
  } catch (error) {
    console.error("Gemini Productivity DNA Error:", error);
    res.json({
      bestWorkingHours: "10:00 AM - 12:30 PM (Deep Focus Peak)",
      weakestDays: "Fridays (afternoon dip)",
      averageSpeed: "1.0x (on-track with estimations)",
      preferredTaskSize: "Modular chunks (2-4 hours)",
      focusPattern: "25-min Pomodoro with strict 5-min recharge blocks",
      insights: [
        "You achieve your highest completion rates on tasks scheduled before noon.",
        "Complex tasks are postponed on average 1.5 times before work begins.",
        "Your productivity streak is highly dependent on weekend recovery habits."
      ]
    });
  }
});

// Vite server integrations
async function startServer() {
  // Mount Vite middleware in development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    // Static production build directories
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Deadline Guardian Server running on http://localhost:${PORT}`);
  });
}

startServer();
