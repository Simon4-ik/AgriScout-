import React, { useEffect, useState } from "react";
import { Cpu, BrainCircuit, CloudSun, ShieldAlert, CalendarClock, CheckCircle, Loader2 } from "lucide-react";
import { AgentThinkingStep, AgentName } from "../types.js";

interface AgentVisualizerProps {
  steps: AgentThinkingStep[];
  onCompleteReveal: () => void;
}

const AGENT_META: Record<AgentName, { icon: React.ComponentType<any>; color: string; bg: string; border: string; title: string }> = {
  Orchestrator: {
    icon: Cpu,
    color: "text-amber-600",
    bg: "bg-amber-50",
    border: "border-amber-200",
    title: "Orchestrator Agent"
  },
  Diagnosis: {
    icon: BrainCircuit,
    color: "text-blue-600",
    bg: "bg-blue-50",
    border: "border-blue-200",
    title: "Pathology Diagnosis Agent"
  },
  Weather: {
    icon: CloudSun,
    color: "text-indigo-600",
    bg: "bg-indigo-50",
    border: "border-indigo-200",
    title: "Meteorological Agent"
  },
  Treatment: {
    icon: ShieldAlert,
    color: "text-emerald-600",
    bg: "bg-emerald-50",
    border: "border-emerald-200",
    title: "Agronomic Treatment Agent"
  },
  Scheduler: {
    icon: CalendarClock,
    color: "text-purple-600",
    bg: "bg-purple-50",
    border: "border-purple-200",
    title: "Proactive Scheduler Agent"
  }
};

export default function AgentVisualizer({ steps, onCompleteReveal }: AgentVisualizerProps) {
  const [revealedCount, setRevealedCount] = useState(0);

  useEffect(() => {
    // If we have steps, stagger their appearance to let the farmer digest the multi-agent pipeline
    if (steps.length === 0) return;

    setRevealedCount(0);
    let current = 0;
    
    const interval = setInterval(() => {
      current += 1;
      if (current <= steps.length) {
        setRevealedCount(current);
      } else {
        clearInterval(interval);
        onCompleteReveal();
      }
    }, 1500); // 1.5 seconds stagger between agents for highly readable pacing

    return () => clearInterval(interval);
  }, [steps, onCompleteReveal]);

  return (
    <div className="bg-white rounded-xl shadow-sm border border-earth-200 p-6 max-w-xl mx-auto my-4">
      <div className="text-center mb-6">
        <div className="inline-flex p-3 bg-[#FEFAE0] text-[#BC6C25] rounded mb-3 animate-pulse border border-[#D4A373]">
          <Cpu className="w-7 h-7 text-[#BC6C25]" />
        </div>
        <h3 className="text-xl font-bold text-earth-900 tracking-tight font-display">AI Agent Multi-Core Execution</h3>
        <p className="text-xs text-earth-500 mt-1 font-sans">
          AgriScout's Orchestrator is running your request through specialized agronomist and weather tools.
        </p>
      </div>

      <div className="relative pl-6 border-l-2 border-earth-200 space-y-6 py-2">
        {steps.slice(0, Math.max(revealedCount, 1)).map((step, idx) => {
          const meta = AGENT_META[step.agent] || AGENT_META.Orchestrator;
          const Icon = meta.icon;
          const isLastRevealed = idx === revealedCount - 1 || (revealedCount === 0 && idx === 0);
          const isComplete = step.status === "completed" && !isLastRevealed;

          return (
            <div key={idx} className="relative fade-in">
              {/* Timeline Indicator Node */}
              <div className="absolute -left-10 top-0.5 flex items-center justify-center">
                {isLastRevealed && step.status === "running" ? (
                  <span className="flex h-7 w-7 relative">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-sprout-400 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-7 w-7 bg-[#2D5A27] items-center justify-center text-white">
                      <Loader2 className="w-4 h-4 animate-spin" />
                    </span>
                  </span>
                ) : isComplete || step.status === "completed" ? (
                  <span className="flex h-7 w-7 bg-[#E9EDC9] rounded-full items-center justify-center text-[#2D5A27] border border-[#2D5A27] shadow-xs">
                    <CheckCircle className="w-4 h-4 fill-[#E9EDC9]" />
                  </span>
                ) : (
                  <span className="flex h-7 w-7 bg-red-100 rounded-full items-center justify-center text-red-600 border border-red-300">
                    <ShieldAlert className="w-4 h-4" />
                  </span>
                )}
              </div>

              {/* Card content */}
              <div className={`p-4 rounded-lg border ${meta.border} ${meta.bg} shadow-xs`}>
                <div className="flex items-center justify-between gap-2 mb-1.5">
                  <div className="flex items-center gap-2">
                    <Icon className={`w-5 h-5 ${meta.color}`} />
                    <span className="text-sm font-bold text-earth-900">{meta.title}</span>
                  </div>
                  <span className="text-[10px] font-mono text-earth-500">
                    {new Date(step.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                  </span>
                </div>
                
                <p className="text-xs text-earth-800 leading-relaxed font-sans">
                  {step.message}
                </p>

                {isLastRevealed && step.status === "running" && (
                  <div className="mt-2 flex items-center gap-1.5">
                    <span className="h-1.5 w-1.5 rounded-full bg-sprout-500 animate-bounce" style={{ animationDelay: '0ms' }}></span>
                    <span className="h-1.5 w-1.5 rounded-full bg-sprout-500 animate-bounce" style={{ animationDelay: '150ms' }}></span>
                    <span className="h-1.5 w-1.5 rounded-full bg-sprout-500 animate-bounce" style={{ animationDelay: '300ms' }}></span>
                    <span className="text-[10px] font-medium text-earth-500 font-sans italic ml-1">Analyzing...</span>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
