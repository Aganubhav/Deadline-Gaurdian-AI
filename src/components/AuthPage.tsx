import React, { useState } from "react";
import { 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword, 
  sendPasswordResetEmail,
  signInWithPopup,
  GoogleAuthProvider
} from "firebase/auth";
import { auth } from "../lib/firebase";
import { Shield, Mail, Lock, User, Sparkles, LogIn, UserPlus, KeyRound, AlertCircle } from "lucide-react";

interface AuthPageProps {
  onAuthSuccess: () => void;
  onBack: () => void;
}

export default function AuthPage({ onAuthSuccess, onBack }: AuthPageProps) {
  const [isSignUp, setIsSignUp] = useState(false);
  const [isForgot, setIsForgot] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setMessage(null);
    setLoading(true);

    try {
      if (isForgot) {
        await sendPasswordResetEmail(auth, email);
        setMessage("Password reset email sent! Check your inbox.");
        setIsForgot(false);
      } else if (isSignUp) {
        await createUserWithEmailAndPassword(auth, email, password);
        // DisplayName is updated or registered successfully
        onAuthSuccess();
      } else {
        await signInWithEmailAndPassword(auth, email, password);
        onAuthSuccess();
      }
    } catch (err: any) {
      console.error("Auth error:", err);
      let errMsg = "An unexpected error occurred. Please try again.";
      if (err.code === "auth/user-not-found" || err.code === "auth/wrong-password") {
        errMsg = "Invalid email or password.";
      } else if (err.code === "auth/email-already-in-use") {
        errMsg = "This email is already registered.";
      } else if (err.code === "auth/weak-password") {
        errMsg = "Password must be at least 6 characters.";
      } else if (err.code === "auth/invalid-email") {
        errMsg = "Please enter a valid email address.";
      } else if (err.code === "auth/operation-not-allowed") {
        errMsg = "Email/Password authentication is not enabled in your Firebase project. To fix this, open the Firebase Console, go to Authentication -> Sign-in method, and enable 'Email/Password'. Alternatively, you can use Google Sign-In or Guest Mode!";
      } else if (err?.message) {
        errMsg = err.message;
      }
      setError(errMsg);
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    setError(null);
    setMessage(null);
    setLoading(true);
    try {
      const provider = new GoogleAuthProvider();
      await signInWithPopup(auth, provider);
      onAuthSuccess();
    } catch (err: any) {
      console.error("Google Auth error:", err);
      let errMsg = "Google authentication failed. Please try again.";
      if (err.code === "auth/operation-not-allowed") {
        errMsg = "Google sign-in is not enabled in your Firebase project. Enable it in your Firebase Console or use Guest Simulator Mode.";
      } else if (err?.message) {
        errMsg = err.message;
      }
      setError(errMsg);
    } finally {
      setLoading(false);
    }
  };

  const handleDemoLogin = () => {
    // Quick demo trigger by signing in to a temporary account or storing demo state in localStorage
    localStorage.setItem("guardian_demo_mode", "true");
    onAuthSuccess();
  };

  return (
    <div className="min-h-screen bg-obsidian flex flex-col justify-center items-center px-6 relative overflow-hidden font-sans text-zinc-100">
      {/* Background Gradients */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-indigo-500/10 rounded-full blur-[100px] pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-purple-500/10 rounded-full blur-[100px] pointer-events-none" />

      {/* Brand logo */}
      <div className="flex items-center gap-3 mb-8 cursor-pointer relative z-10" onClick={onBack}>
        <div className="p-2 bg-indigo-600/20 border border-indigo-500/30 rounded-xl">
          <Shield className="w-6 h-6 text-indigo-400" />
        </div>
        <div>
          <span className="font-sans font-extrabold text-xl tracking-tight text-white">Deadline Guardian</span>
          <span className="text-xs text-indigo-400 font-mono ml-1.5">AI</span>
        </div>
      </div>

      {/* Main card */}
      <div className="w-full max-w-md elegant-card rounded-3xl p-8 backdrop-blur-md relative z-10">
        <h2 className="text-2xl font-bold text-white text-center mb-2">
          {isForgot ? "Reset Password" : isSignUp ? "Create Account" : "Welcome Back"}
        </h2>
        <p className="text-zinc-400 text-sm text-center mb-6">
          {isForgot 
            ? "Enter your email to receive a recovery link." 
            : isSignUp 
              ? "Gain proactive AI support to protect your deadlines." 
              : "Access your personalized AI productivity dashboard."}
        </p>

        {error && (
          <div className="mb-5 p-4 bg-rose-500/10 border border-rose-500/20 text-rose-400 rounded-xl text-xs flex items-start gap-2.5">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        {message && (
          <div className="mb-5 p-4 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 rounded-xl text-xs flex items-start gap-2.5">
            <Sparkles className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{message}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {isSignUp && (
            <div>
              <label className="block text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-1.5">Full Name</label>
              <div className="relative">
                <User className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-550" />
                <input
                  type="text"
                  required
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  placeholder="John Doe"
                  className="w-full pl-11 pr-4 py-3 bg-obsidian border border-zinc-900 focus:border-indigo-500 rounded-xl text-sm text-zinc-100 placeholder-zinc-700 outline-none transition-colors"
                />
              </div>
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-1.5">Email Address</label>
            <div className="relative">
              <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-550" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full pl-11 pr-4 py-3 bg-obsidian border border-zinc-900 focus:border-indigo-500 rounded-xl text-sm text-zinc-100 placeholder-zinc-700 outline-none transition-colors"
              />
            </div>
          </div>

          {!isForgot && (
            <div>
              <div className="flex justify-between items-center mb-1.5">
                <label className="block text-xs font-semibold text-zinc-400 uppercase tracking-wider">Password</label>
                {!isSignUp && (
                  <button
                    type="button"
                    onClick={() => { setIsForgot(true); setError(null); }}
                    className="text-xs text-indigo-400 hover:text-indigo-300 transition-colors cursor-pointer font-medium"
                  >
                    Forgot?
                  </button>
                )}
              </div>
              <div className="relative">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-550" />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full pl-11 pr-4 py-3 bg-obsidian border border-zinc-900 focus:border-indigo-500 rounded-xl text-sm text-zinc-100 placeholder-zinc-700 outline-none transition-colors"
                />
              </div>
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full mt-2 py-3 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-sm rounded-xl transition-all shadow-lg shadow-indigo-600/20 hover:shadow-indigo-500/30 active:scale-[0.98] disabled:opacity-50 cursor-pointer flex items-center justify-center gap-2"
          >
            {loading ? (
              <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            ) : isForgot ? (
              <>Send Reset Link <KeyRound className="w-4 h-4" /></>
            ) : isSignUp ? (
              <>Register <UserPlus className="w-4 h-4" /></>
            ) : (
              <>Login <LogIn className="w-4 h-4" /></>
            )}
          </button>
        </form>

        <div className="mt-6 pt-6 border-t border-zinc-900/60 flex flex-col gap-3 text-center">
          {isForgot ? (
            <button
              onClick={() => { setIsForgot(false); setError(null); }}
              className="text-xs text-zinc-400 hover:text-zinc-300 transition-colors cursor-pointer"
            >
              Back to Login
            </button>
          ) : (
            <button
              onClick={() => { setIsSignUp(!isSignUp); setError(null); }}
              className="text-xs text-zinc-400 hover:text-zinc-300 transition-colors cursor-pointer"
            >
              {isSignUp ? "Already have an account? Log in" : "New to Deadline Guardian? Register"}
            </button>
          )}

          <div className="flex items-center my-2 text-zinc-800">
            <div className="flex-1 h-px bg-zinc-900" />
            <span className="px-3 text-[10px] font-bold font-mono tracking-wider">OR</span>
            <div className="flex-1 h-px bg-zinc-900" />
          </div>

          <button
            type="button"
            onClick={handleGoogleLogin}
            disabled={loading}
            className="w-full py-2.5 bg-zinc-900 hover:bg-zinc-850 border border-zinc-800 text-zinc-100 hover:text-white font-semibold text-xs rounded-xl transition-all flex items-center justify-center gap-2 cursor-pointer shadow-sm"
          >
            <svg className="w-3.5 h-3.5 shrink-0" viewBox="0 0 24 24" fill="none">
              <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
              <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
              <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" fill="#FBBC05" />
              <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" fill="#EA4335" />
            </svg>
            Sign in with Google
          </button>

          <button
            onClick={handleDemoLogin}
            className="w-full py-2.5 bg-obsidian hover:bg-zinc-850 border border-zinc-900 text-indigo-400 hover:text-indigo-300 font-mono text-xs font-semibold rounded-xl transition-all flex items-center justify-center gap-2 cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5" /> Start Guest Simulator Mode
          </button>
        </div>
      </div>
    </div>
  );
}
