import React, { useEffect, useState } from "react";
import { Loader2, Sprout } from "lucide-react";
import { User } from "./types.js";
import AuthView from "./components/AuthView.js";
import Dashboard from "./components/Dashboard.js";

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  // Initialize and check user session from LocalStorage
  useEffect(() => {
    const savedUser = localStorage.getItem("agriscout_user");
    if (savedUser) {
      try {
        const parsed = JSON.parse(savedUser) as User;
        if (parsed && parsed.id) {
          // Verify with server
          fetch("/api/auth/me", {
            headers: {
              "x-user-id": parsed.id,
            },
          })
            .then((res) => {
              if (res.ok) {
                return res.json();
              }
              throw new Error("Session expired");
            })
            .then((data) => {
              setUser(data.user);
              setLoading(false);
            })
            .catch((err) => {
              console.warn("Session verification failed, clearing cache", err);
              localStorage.removeItem("agriscout_user");
              setUser(null);
              setLoading(false);
            });
          return;
        }
      } catch (e) {
        localStorage.removeItem("agriscout_user");
      }
    }
    setLoading(false);
  }, []);

  const handleLoginSuccess = (loggedInUser: User) => {
    localStorage.setItem("agriscout_user", JSON.stringify(loggedInUser));
    setUser(loggedInUser);
  };

  const handleLogout = () => {
    localStorage.removeItem("agriscout_user");
    setUser(null);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-earth-50 flex flex-col items-center justify-center">
        <div className="text-center space-y-4">
          <div className="inline-flex p-3 bg-sprout-100 text-sprout-700 rounded-full animate-bounce">
            <Sprout className="w-8 h-8" />
          </div>
          <h2 className="text-lg font-bold text-earth-900 font-display">Initializing AgriScout...</h2>
          <Loader2 className="w-6 h-6 animate-spin text-sprout-600 mx-auto" />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-earth-50 flex flex-col justify-between text-[#2C3E2D]">
      {/* Top Main Navigation Bar - Geometric Balance Theme */}
      <header className="bg-[#2D5A27] text-white shadow-md sticky top-0 z-40">
        <div className="max-w-5xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-[#A3B18A] rounded-lg flex items-center justify-center shadow-xs shrink-0">
              <div className="w-6 h-6 border-2 border-white rounded-full flex items-center justify-center">
                <div className="w-2 h-2 bg-white rounded-full"></div>
              </div>
            </div>
            <div className="flex flex-col sm:flex-row sm:items-center">
              <h1 className="text-xl sm:text-2xl font-bold tracking-tight uppercase font-display">
                AgriScout
              </h1>
              <span className="text-[9px] sm:text-xs bg-[#4F772D] px-2 py-0.5 sm:py-1 rounded tracking-widest sm:ml-2 mt-0.5 sm:mt-0 font-sans uppercase font-bold text-center">
                AI AGENT SYSTEM
              </span>
            </div>
          </div>

          <div className="flex items-center gap-4 text-xs font-sans">
            {user ? (
              <div className="flex items-center gap-3">
                <div className="text-right hidden sm:block">
                  <p className="text-[10px] opacity-80 uppercase font-semibold tracking-wider">Farm Office</p>
                  <p className="text-xs font-medium">{user.name}</p>
                </div>
                <div className="w-9 h-9 bg-[#4F772D] rounded-full border-2 border-[#A3B18A] flex items-center justify-center font-bold text-sm text-white shadow-xs">
                  {user.name.charAt(0).toUpperCase()}
                </div>
              </div>
            ) : (
              <span className="text-[#A3B18A] font-mono text-[10px]">
                v1.4 (Sandbox)
              </span>
            )}
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 w-full bg-earth-50">
        {user ? (
          <Dashboard user={user} onLogout={handleLogout} />
        ) : (
          <AuthView onLoginSuccess={handleLoginSuccess} />
        )}
      </main>

      {/* Bottom Humble Humanistic Footer - Geometric Balance Theme */}
      <footer className="bg-white border-t border-[#DCD7CC] py-5 text-[10px] text-[#A3B18A] uppercase font-bold font-sans">
        <div className="max-w-5xl mx-auto px-4 flex flex-col sm:flex-row justify-between items-center gap-2">
          <span>AgriScout v1.4 • Powered by Gemini Vision & Multi-Agent Orchestration</span>
          <span>© 2026 Sustainable AgriTech Solutions</span>
        </div>
      </footer>
    </div>
  );
}
