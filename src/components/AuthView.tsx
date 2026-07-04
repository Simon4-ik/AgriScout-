import React, { useState } from "react";
import { Leaf, LogIn, Phone, Mail, User as UserIcon, Loader2 } from "lucide-react";
import { User } from "../types.js";

interface AuthViewProps {
  onLoginSuccess: (user: User) => void;
}

export default function AuthView({ onLoginSuccess }: AuthViewProps) {
  const [emailOrPhone, setEmailOrPhone] = useState("");
  const [name, setName] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [isNewUser, setIsNewUser] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!emailOrPhone.trim()) {
      setError("Please enter your email or phone number");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          emailOrPhone: emailOrPhone.trim(),
          name: isNewUser ? name.trim() || "Farmer" : undefined,
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "Failed to log in");
      }

      onLoginSuccess(data.user);
    } catch (err: any) {
      setError(err.message || "An error occurred during sign in.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4 bg-earth-50">
      <div className="w-full max-w-md bg-white rounded-xl shadow-sm border border-earth-200 p-6 sm:p-8">
        <div className="text-center mb-8">
          <div className="inline-flex p-3 bg-sprout-50 text-sprout-700 rounded mb-4 border border-earth-200">
            <Leaf className="w-8 h-8" />
          </div>
          <h1 className="text-3xl font-bold text-earth-900 tracking-tight font-display">AgriScout</h1>
          <p className="text-earth-500 mt-1 font-sans text-xs uppercase tracking-wider font-semibold">
            AI Crop Diagnosis & Weather-Aware Planner
          </p>
        </div>

        {error && (
          <div className="p-3 bg-red-50 text-red-700 text-xs rounded border border-red-100 mb-4 font-sans">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-[10px] font-bold text-sprout-400 mb-1 font-sans uppercase tracking-widest">
              Email or Phone Number
            </label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-earth-400">
                {emailOrPhone.includes("@") ? (
                  <Mail className="w-5 h-5" />
                ) : (
                  <Phone className="w-5 h-5" />
                )}
              </span>
              <input
                type="text"
                placeholder="farmer@field.com or +1234567"
                value={emailOrPhone}
                onChange={(e) => setEmailOrPhone(e.target.value)}
                className="w-full pl-10 pr-4 py-3 bg-earth-100/50 border border-earth-300 rounded-lg text-earth-900 placeholder-earth-400 focus:outline-hidden focus:ring-2 focus:ring-sprout-500 focus:border-transparent text-sm font-sans"
                required
              />
            </div>
          </div>

          {isNewUser && (
            <div className="fade-in">
              <label className="block text-[10px] font-bold text-sprout-400 mb-1 font-sans uppercase tracking-widest">
                Your Full Name / Farm Name
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-earth-400">
                  <UserIcon className="w-5 h-5" />
                </span>
                <input
                  type="text"
                  placeholder="e.g. John Doe or Green Fields Farm"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 bg-earth-100/50 border border-earth-300 rounded-lg text-earth-900 placeholder-earth-400 focus:outline-hidden focus:ring-2 focus:ring-sprout-500 focus:border-transparent text-sm font-sans"
                  required={isNewUser}
                />
              </div>
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-[#D4A373] hover:bg-[#BC8A5F] active:bg-[#A3774C] text-white font-bold tracking-wider py-3 px-4 rounded-lg shadow-sm transition flex items-center justify-center gap-2 cursor-pointer uppercase min-h-[44px]"
          >
            {loading ? (
              <Loader2 className="w-5 h-5 animate-spin" />
            ) : (
              <>
                <LogIn className="w-5 h-5" />
                <span>{isNewUser ? "Create Farm Account" : "Access AgriScout"}</span>
              </>
            )}
          </button>
        </form>

        <div className="mt-6 text-center border-t border-earth-200 pt-4">
          <button
            type="button"
            onClick={() => setIsNewUser(!isNewUser)}
            className="text-xs font-bold text-sprout-600 hover:text-sprout-700 transition cursor-pointer font-sans uppercase tracking-wider"
          >
            {isNewUser
              ? "Already registered? Sign In"
              : "Register your farm profile"}
          </button>
        </div>
      </div>
    </div>
  );
}
