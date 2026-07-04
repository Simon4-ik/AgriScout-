import React from "react";
import { BookOpen, Cpu, Shield, CloudSun, CalendarCheck, HelpCircle } from "lucide-react";

export default function DocsView() {
  return (
    <div className="max-w-4xl mx-auto py-8 px-6 bg-white text-earth-900 rounded-xl shadow-sm border border-earth-200 font-sans">
      <div className="flex items-center gap-3 mb-6 border-b border-earth-200 pb-4">
        <BookOpen className="w-8 h-8 text-sprout-600" />
        <div>
          <h1 className="text-3xl font-bold text-earth-900 tracking-tight font-display">AgriScout Documentation</h1>
          <p className="text-xs text-earth-500 uppercase tracking-wider font-semibold mt-1">Course Capstone Project Dossier & System Architecture</p>
        </div>
      </div>

      <div className="space-y-8">
        {/* Abstract */}
        <section className="bg-[#FEFAE0] p-5 rounded-lg border border-[#D4A373] shadow-xs">
          <h2 className="text-xs font-bold text-[#BC6C25] uppercase tracking-widest mb-3 flex items-center gap-2">
            <Shield className="w-4 h-4 text-[#BC6C25]" />
            Project Abstract & Problem Statement
          </h2>
          <p className="text-[#BC6C25] leading-relaxed text-xs">
            Smallholder farmers lose an estimated 20-40% of their crop yields to pests and diseases annually. 
            Access to professional agricultural agronomists is extremely limited, and conventional visual 
            recognition tools do not factor in real-world local weather conditions. 
            <strong> AgriScout</strong> addresses this by introducing a multi-agent system that synthesizes computer vision 
            crop diagnostics with live 5-day weather timelines to construct actionable, safe, weather-aware treatment schedules.
          </p>
        </section>

        {/* Multi-Agent System */}
        <section>
          <h2 className="text-xs font-bold text-sprout-400 uppercase tracking-widest mb-4 flex items-center gap-2">
            <Cpu className="w-5 h-5 text-sprout-600" />
            Multi-Agent Pipeline Architecture
          </h2>
          <p className="text-xs text-earth-500 mb-4 font-sans">
            Instead of submitting a single monolithic prompt, AgriScout coordinates specialized agent roles 
            sequentially using a deterministic Orchestrator pattern. This replicates robust enterprise system designs.
          </p>

          <div className="grid md:grid-cols-2 gap-4">
            <div className="p-4 bg-[#F9F7F2] rounded-lg border border-[#DCD7CC] shadow-xs">
              <span className="inline-block px-2 py-0.5 bg-[#E9EDC9] text-sprout-700 text-[10px] font-bold rounded uppercase tracking-wider mb-2">
                1. Orchestrator Agent
              </span>
              <p className="text-xs text-earth-700 leading-relaxed">
                Acts as the coordinator. Receives the crop specifications, manages the chronological state transitions, 
                passes state outputs between specialist agents, handles runtime recovery, and stores records in the JSON database.
              </p>
            </div>

            <div className="p-4 bg-[#F9F7F2] rounded-lg border border-[#DCD7CC] shadow-xs">
              <span className="inline-block px-2 py-0.5 bg-[#E9EDC9] text-sprout-700 text-[10px] font-bold rounded uppercase tracking-wider mb-2">
                2. Diagnosis Agent (Gemini)
              </span>
              <p className="text-xs text-earth-700 leading-relaxed">
                Uses **Gemini 3.5 Flash** computer vision capabilities. Inspects base64 crop leaf uploads to 
                determine pest or disease, assesses a confidence score (0-100%), and summarizes symptoms in simple, clear language.
              </p>
            </div>

            <div className="p-4 bg-[#F9F7F2] rounded-lg border border-[#DCD7CC] shadow-xs">
              <span className="inline-block px-2 py-0.5 bg-[#E9EDC9] text-sprout-700 text-[10px] font-bold rounded uppercase tracking-wider mb-2">
                3. Weather Agent (MCP Tool Integration)
              </span>
              <p className="text-xs text-earth-700 leading-relaxed">
                Demonstrates tool calling / service integration. Queries live external REST API endpoints 
                (supporting **OpenWeatherMap** with custom keys, or falling back dynamically to high-fidelity **Open-Meteo**) 
                to compile 5-day daily forecasts (temp, conditions, precipitation probability).
              </p>
            </div>

            <div className="p-4 bg-[#F9F7F2] rounded-lg border border-[#DCD7CC] shadow-xs">
              <span className="inline-block px-2 py-0.5 bg-[#E9EDC9] text-sprout-700 text-[10px] font-bold rounded uppercase tracking-wider mb-2">
                4. Treatment Agent
              </span>
              <p className="text-xs text-earth-700 leading-relaxed">
                Fuses diagnosis findings with the 5-day weather outlook. It reasons about weather constraints (e.g., delaying 
                liquid foliage sprays if heavy rain is forecasted in 24 hours to prevent runoff, or avoiding spray in extreme midday heat).
              </p>
            </div>

            <div className="p-4 bg-[#F9F7F2] rounded-lg border border-[#DCD7CC] shadow-xs md:col-span-2">
              <span className="inline-block px-2 py-0.5 bg-[#E9EDC9] text-sprout-700 text-[10px] font-bold rounded uppercase tracking-wider mb-2">
                5. Scheduler Agent
              </span>
              <p className="text-xs text-earth-700 leading-relaxed">
                Analyses pathological severity, weather windows, and treatment intervals to recommend customized, dynamic follow-up 
                check intervals (e.g. re-scouting in 5 or 7 days), which the farmer can schedule with one click as an in-app reminder.
              </p>
            </div>
          </div>
        </section>

        {/* MCP-Style Tool Integration */}
        <section className="bg-[#F9F7F2] p-5 rounded-lg border border-[#DCD7CC] shadow-xs">
          <h2 className="text-xs font-bold text-sprout-400 uppercase tracking-widest mb-2 flex items-center gap-2">
            <CloudSun className="w-4 h-4 text-sprout-600" />
            Model Context Protocol (MCP) Tool Pattern
          </h2>
          <p className="text-earth-700 leading-relaxed text-xs mb-3 font-sans">
            To ensure clear separation of concerns, the Weather Agent doesn't fabricate or guess weather conditions. 
            It is equipped with a distinct, modular tool called <code>fetchWeatherForecast</code>. 
            This represents an MCP-style service integration:
          </p>
          <pre className="p-3 bg-earth-900 text-earth-100 text-xs rounded-lg overflow-x-auto font-mono">
{`// Weather Agent Tool Call Interface
export async function fetchWeatherForecast(lat: number, lon: number): Promise<WeatherForecast[]> {
  const apiKey = process.env.WEATHER_API_KEY;
  if (apiKey) {
    return fetchOpenWeatherMap(lat, lon, apiKey);
  }
  return fetchOpenMeteo(lat, lon); // Real API fallback
}`}
          </pre>
        </section>

        {/* Setup and Environment Variables */}
        <section>
          <h2 className="text-xs font-bold text-sprout-400 uppercase tracking-widest mb-3 flex items-center gap-2">
            <CalendarCheck className="w-4 h-4 text-sprout-600" />
            Local Setup & System Requirements
          </h2>
          <div className="text-xs text-earth-700 space-y-2 leading-relaxed font-sans">
            <p>To run AgriScout locally or configure keys, use the following environment variables:</p>
            <ul className="list-disc pl-5 space-y-1">
              <li><code>GEMINI_API_KEY</code>: Used for Gemini AI Pathology, Treatment and Scheduler reasoning.</li>
              <li><code>WEATHER_API_KEY</code> or <code>OPENWEATHERMAP_API_KEY</code>: (Optional) Configures OpenWeatherMap. If blank, automatically utilizes Open-Meteo REST service seamlessly.</li>
            </ul>
          </div>
        </section>

        {/* Capstone Review checklist */}
        <section className="p-4 bg-[#FEFAE0] rounded-lg border border-[#D4A373] shadow-xs">
          <h3 className="text-xs font-bold text-[#BC6C25] uppercase tracking-wider mb-2">Course Evaluation Checklist</h3>
          <ul className="text-xs text-[#BC6C25] space-y-2 font-mono">
            <li className="flex items-center gap-2">
              <span className="text-[#BC6C25] font-bold">✓</span> Multi-agent pipelines structured in decoupled functions (<code>/src/server/agents.ts</code>).
            </li>
            <li className="flex items-center gap-2">
              <span className="text-[#BC6C25] font-bold">✓</span> Real external REST endpoints integrated (OpenWeather / Open-Meteo).
            </li>
            <li className="flex items-center gap-2">
              <span className="text-[#BC6C25] font-bold">✓</span> Dynamic visual process "thinking trace" for diagnostic transparency.
            </li>
            <li className="flex items-center gap-2">
              <span className="text-[#BC6C25] font-bold">✓</span> Durable file-persisted JSON schema database with user profile boundaries.
            </li>
          </ul>
        </section>
      </div>
    </div>
  );
}
