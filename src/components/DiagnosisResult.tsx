import React, { useState } from "react";
import { 
  ShieldCheck, AlertTriangle, CloudSun, CalendarCheck, Check, 
  ArrowLeft, Calendar, HelpCircle, Loader2, Sparkles, Droplets, Thermometer, Info
} from "lucide-react";
import { ScanHistory, WeatherForecast } from "../types.js";

interface DiagnosisResultProps {
  scan: ScanHistory;
  onBack: () => void;
  userId: string;
  onReminderScheduled?: () => void;
}

export default function DiagnosisResult({ scan, onBack, userId, onReminderScheduled }: DiagnosisResultProps) {
  const [selectedDays, setSelectedDays] = useState<number>(7);
  const [scheduling, setScheduling] = useState(false);
  const [scheduleSuccess, setScheduleSuccess] = useState(false);
  const [error, setError] = useState("");

  const { analysis, weatherForecast, imageUrl, cropType } = scan;

  // Assign appropriate color based on confidence & disease status
  const isHealthy = analysis.diseaseName.toLowerCase().includes("healthy");
  const confidenceColor = analysis.confidence > 80 
    ? "bg-emerald-600" 
    : analysis.confidence > 50 
    ? "bg-amber-500" 
    : "bg-red-500";

  const handleScheduleReminder = async () => {
    setScheduling(true);
    setError("");
    try {
      const response = await fetch(`/api/scans/${scan.id}/reminder`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-user-id": userId
        },
        body: JSON.stringify({ daysCount: selectedDays })
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "Failed to schedule follow-up");
      }

      setScheduleSuccess(true);
      if (onReminderScheduled) {
        setTimeout(() => {
          onReminderScheduled();
        }, 1500);
      }
    } catch (err: any) {
      setError(err.message || "Failed to establish reminder schedule.");
    } finally {
      setScheduling(false);
    }
  };

  // Helper to map weather condition name to simple visual indicator
  const getWeatherIcon = (cond: string) => {
    const clean = cond.toLowerCase();
    if (clean.includes("sun") || clean.includes("clear")) return "☀️";
    if (clean.includes("rain") || clean.includes("drizzle") || clean.includes("shower")) return "🌧️";
    if (clean.includes("cloud") || clean.includes("overcast")) return "⛅";
    if (clean.includes("thunder") || clean.includes("storm")) return "⛈️";
    if (clean.includes("fog") || clean.includes("mist")) return "🌫️";
    return "☁️";
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6 px-4 py-4 pb-12 fade-in">
      {/* Header back navigation */}
      <button
        onClick={onBack}
        className="inline-flex items-center gap-1.5 text-earth-700 hover:text-earth-900 font-semibold text-sm cursor-pointer py-1 font-sans"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to Dashboard
      </button>

      {/* Main Diagnosis Summary Card */}
      <div className="bg-white rounded-xl shadow-sm border border-earth-200 overflow-hidden">
        <div className="md:flex">
          {/* Crop image capture block */}
          <div className="md:w-1/3 h-52 md:h-auto relative bg-earth-100 flex items-center justify-center border-r border-earth-200">
            <img
              src={imageUrl}
              alt="Scanned crop leaf"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
            <span className="absolute bottom-2 left-2 px-2.5 py-1 bg-black/60 backdrop-blur-xs text-white rounded text-xs font-semibold font-sans uppercase tracking-wider">
              {cropType} Leaf
            </span>
          </div>

          {/* Pathology result summary */}
          <div className="p-6 md:w-2/3 flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-2 mb-2">
                {isHealthy ? (
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 bg-sprout-100 text-sprout-700 rounded text-xs font-bold font-sans uppercase tracking-wider">
                    <ShieldCheck className="w-3.5 h-3.5" /> Normal / Healthy
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 bg-[#FEFAE0] text-[#BC6C25] rounded border border-[#D4A373] text-xs font-bold font-sans uppercase tracking-wider">
                    <AlertTriangle className="w-3.5 h-3.5" /> Pathology Identified
                  </span>
                )}
              </div>

              <h2 className="text-2xl font-bold text-earth-900 tracking-tight leading-tight font-display">
                {analysis.diseaseName}
              </h2>
              <p className="text-xs text-earth-500 mt-0.5 font-sans">
                Diagnosed on {new Date(scan.createdAt).toLocaleDateString([], { dateStyle: 'medium' })}
              </p>

              {/* Confidence Meter */}
              <div className="mt-4 bg-earth-100 rounded-full h-2 w-full relative overflow-hidden">
                <div 
                  className={`h-full rounded-full transition-all duration-1000 ${confidenceColor}`}
                  style={{ width: `${analysis.confidence}%` }}
                ></div>
              </div>
              <div className="flex justify-between items-center text-[10px] mt-1.5 text-earth-500 font-mono uppercase tracking-wider font-bold">
                <span>Confidence Assessment</span>
                <span className="font-bold text-earth-800">{analysis.confidence}%</span>
              </div>
            </div>

            <p className="text-sm text-earth-900 leading-relaxed font-sans mt-4 border-t border-earth-100 pt-3">
              {analysis.description}
            </p>
          </div>
        </div>
      </div>

      {/* Weather-Aware Advisory Alert Banner */}
      <div className="bg-[#FEFAE0] rounded-xl border-l-4 border-[#D4A373] p-5 shadow-sm flex items-start gap-3">
        <div className="p-2 bg-[#F4E9C1] text-[#BC6C25] rounded shrink-0">
          <Info className="w-5 h-5" />
        </div>
        <div className="space-y-1">
          <h4 className="text-xs font-bold text-[#BC6C25] uppercase tracking-widest">Weather-Aware Treatment Advisory</h4>
          <p className="text-sm text-[#BC6C25] italic leading-relaxed font-sans">
            "{analysis.weatherImpact}"
          </p>
        </div>
      </div>

      {/* Weather Forecast Dashboard Segment */}
      <div className="bg-white rounded-xl shadow-sm border border-earth-200 p-5">
        <h3 className="text-xs font-bold text-sprout-400 uppercase tracking-widest mb-4 flex items-center gap-1.5">
          <CloudSun className="w-4 h-4 text-sprout-500" />
          5-Day Weather Outlook
        </h3>
        
        {/* Simple Weather Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
          {weatherForecast.map((w, idx) => {
            const isRainy = w.rainChance > 30 || w.condition.toLowerCase().includes("rain") || w.condition.toLowerCase().includes("shower");
            return (
              <div 
                key={idx} 
                className={`p-3 rounded-lg border text-center font-sans ${
                  isRainy 
                    ? "bg-[#F28482] bg-opacity-20 border-[#F28482] shadow-xs text-earth-900" 
                    : "bg-[#F9F7F2] border-earth-200 shadow-xs"
                }`}
              >
                <span className="block text-[10px] font-bold uppercase text-earth-500 mb-1">
                  {idx === 0 ? "Today" : w.date.split(",")[0]}
                </span>
                <span className="block text-2xl my-2 select-none" role="img" aria-label={w.condition}>
                  {getWeatherIcon(w.condition)}
                </span>
                <div className="flex justify-center items-center gap-1 text-sm font-bold text-earth-900">
                  <Thermometer className="w-3.5 h-3.5 text-red-500 shrink-0" />
                  <span>{w.temp}°C</span>
                </div>
                <div className="flex justify-center items-center gap-0.5 text-[10px] text-blue-600 font-semibold mt-1">
                  <Droplets className="w-3 h-3 shrink-0" />
                  <span>{w.rainChance}% rain</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Treatments Grid */}
      <div className="grid md:grid-cols-2 gap-4">
        {/* Organic Options */}
        <div className="bg-white rounded-xl shadow-sm border border-earth-200 p-5 flex flex-col justify-between">
          <div>
            <span className="inline-block px-2.5 py-1 bg-[#E9EDC9] text-sprout-700 text-[10px] font-bold rounded uppercase tracking-widest mb-3">
              Organic & Eco Options
            </span>
            <h4 className="text-base font-bold text-earth-900 mb-2 font-display">Biological Treatment Recommendation</h4>
            <p className="text-xs text-earth-700 leading-relaxed font-sans">
              {analysis.organicTreatment}
            </p>
          </div>
        </div>

        {/* Chemical Options */}
        <div className="bg-white rounded-xl shadow-sm border border-earth-200 p-5 flex flex-col justify-between">
          <div>
            <span className="inline-block px-2.5 py-1 bg-red-50 text-red-700 text-[10px] font-bold rounded uppercase tracking-widest mb-3">
              Chemical & Mineral Controls
            </span>
            <h4 className="text-base font-bold text-earth-900 mb-2 font-display">Targeted Chemical Treatment</h4>
            <p className="text-xs text-red-900/90 leading-relaxed font-sans">
              {analysis.chemicalTreatment}
            </p>
          </div>
        </div>
      </div>

      {/* Step-by-Step Action Plan */}
      <div className="bg-white rounded-xl shadow-sm border border-earth-200 p-5">
        <h3 className="text-xs font-bold text-sprout-400 uppercase tracking-widest mb-4 flex items-center gap-1.5">
          <Sparkles className="w-4 h-4 text-sprout-600" />
          Recommended Action Plan
        </h3>
        <p className="text-xs text-earth-500 mb-4 font-sans">
          Follow these chronological field guidelines carefully. Each step incorporates the current weather forecast to maximize spray efficiency and crop health.
        </p>

        <div className="space-y-3 font-sans">
          {analysis.actionPlan.map((step, idx) => (
            <div key={idx} className="flex gap-3 items-start">
              <span className="flex h-6 w-6 bg-[#2D5A27] text-white font-bold text-xs rounded-sm items-center justify-center shrink-0 mt-0.5">
                {idx + 1}
              </span>
              <p className="text-xs text-earth-900 leading-relaxed">{step}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Follow-up Scheduler Panel */}
      <div className="bg-[#2C3E2D] text-earth-50 rounded-xl shadow-md p-6 border border-[#2D5A27]">
        <h3 className="text-xs font-bold text-[#A3B18A] uppercase tracking-widest mb-2 flex items-center gap-1.5">
          <CalendarCheck className="w-4 h-4 text-sprout-400" />
          Schedule a Follow-Up Reminder
        </h3>
        <p className="text-xs text-earth-300 mb-5 font-sans leading-relaxed">
          The Scheduler Agent recommends returning to inspect this plant in several days to monitor treatment progress and reassess symptoms.
        </p>

        {error && (
          <div className="p-3 bg-red-950/50 border border-red-700 text-red-200 text-xs rounded mb-4 font-sans">
            {error}
          </div>
        )}

        {scan.reminderScheduled || scheduleSuccess ? (
          <div className="p-4 bg-sprout-900/60 border border-sprout-700/60 text-sprout-200 text-xs rounded flex items-center gap-2.5 font-sans fade-in">
            <Check className="w-5 h-5 text-sprout-400 shrink-0" />
            <div>
              <span className="font-bold block uppercase tracking-wider text-[11px]">Follow-up Reminder Scheduled!</span>
              <span>We'll trigger an in-app alert on your dashboard to inspect this {cropType} crop again.</span>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <div>
              <div className="flex justify-between items-center text-[10px] font-bold uppercase tracking-widest text-[#A3B18A] mb-1.5 font-sans">
                <span>Observation Window</span>
                <span>Wait {selectedDays} Days</span>
              </div>
              <div className="grid grid-cols-4 gap-2">
                {[3, 5, 7, 10].map((days) => (
                  <button
                    key={days}
                    type="button"
                    onClick={() => setSelectedDays(days)}
                    className={`py-2 px-3 rounded text-xs font-bold font-sans transition cursor-pointer ${
                      selectedDays === days
                        ? "bg-[#2D5A27] text-white shadow-xs"
                        : "bg-[#425C43] text-earth-100 hover:bg-[#527053]"
                    }`}
                  >
                    {days} days
                  </button>
                ))}
              </div>
            </div>

            <button
              onClick={handleScheduleReminder}
              disabled={scheduling}
              className="w-full bg-[#D4A373] hover:bg-[#BC8A5F] active:bg-[#A3774C] text-white font-bold py-3 px-4 rounded text-xs uppercase tracking-wider transition cursor-pointer flex items-center justify-center gap-2 min-h-[44px]"
            >
              {scheduling ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <>
                  <Calendar className="w-4 h-4" />
                  <span>Establish In-App Scouting Alert</span>
                </>
              )}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
