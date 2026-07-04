import React, { useEffect, useState } from "react";
import { 
  Sprout, Calendar, MapPin, Camera, AlertCircle, History, 
  Plus, CheckSquare, Square, Check, Loader2, BookOpen, LogOut, ArrowRight, ShieldCheck, FileText, Edit3
} from "lucide-react";
import { FarmProfile, ScanHistory, Reminder, AgentThinkingStep, User } from "../types.js";
import { MOCK_LEAF_IMAGES } from "../constants.js";
import FarmProfileForm from "./FarmProfileForm.js";
import AgentVisualizer from "./AgentVisualizer.js";
import DiagnosisResult from "./DiagnosisResult.js";
import DocsView from "./DocsView.js";

interface DashboardProps {
  user: User;
  onLogout: () => void;
}

export default function Dashboard({ user, onLogout }: DashboardProps) {
  const [farms, setFarms] = useState<FarmProfile[]>([]);
  const [selectedFarmId, setSelectedFarmId] = useState<string>("");
  const [scans, setScans] = useState<ScanHistory[]>([]);
  const [reminders, setReminders] = useState<Reminder[]>([]);
  const [isCreatingFarm, setIsCreatingFarm] = useState(false);
  
  // Active Scan and Documentation States
  const [activeScan, setActiveScan] = useState<ScanHistory | null>(null);
  const [isViewingDocs, setIsViewingDocs] = useState(false);
  const [editingFarm, setEditingFarm] = useState<FarmProfile | null>(null);

  // Upload States
  const [imageUrl, setImageUrl] = useState<string>("");
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [pipelineSteps, setPipelineSteps] = useState<AgentThinkingStep[]>([]);
  const [analysisCompleted, setAnalysisCompleted] = useState(false);
  const [newScanResult, setNewScanResult] = useState<ScanHistory | null>(null);
  const [uploadError, setUploadError] = useState("");

  // Loading States
  const [loadingFarms, setLoadingFarms] = useState(true);
  const [loadingScans, setLoadingScans] = useState(false);
  const [loadingReminders, setLoadingReminders] = useState(false);

  // Fetch Farms
  const fetchFarms = async () => {
    setLoadingFarms(true);
    try {
      const response = await fetch("/api/farms", {
        headers: { "x-user-id": user.id }
      });
      const data = await response.json();
      if (response.ok) {
        setFarms(data.farms || []);
        if (data.farms && data.farms.length > 0 && !selectedFarmId) {
          setSelectedFarmId(data.farms[0].id);
        }
      }
    } catch (err) {
      console.error("Failed to load farms:", err);
    } finally {
      setLoadingFarms(false);
    }
  };

  // Fetch Reminders
  const fetchReminders = async () => {
    setLoadingReminders(true);
    try {
      const response = await fetch("/api/reminders", {
        headers: { "x-user-id": user.id }
      });
      const data = await response.json();
      if (response.ok) {
        setReminders(data.reminders || []);
      }
    } catch (err) {
      console.error("Failed to load reminders:", err);
    } finally {
      setLoadingReminders(false);
    }
  };

  // Fetch Scans for Selected Farm
  const fetchScans = async (farmId: string) => {
    if (!farmId) return;
    setLoadingScans(true);
    try {
      const url = farmId === "all" ? "/api/scans" : `/api/scans?farmId=${farmId}`;
      const response = await fetch(url, {
        headers: { "x-user-id": user.id }
      });
      const data = await response.json();
      if (response.ok) {
        setScans(data.scans || []);
      }
    } catch (err) {
      console.error("Failed to load scans:", err);
    } finally {
      setLoadingScans(false);
    }
  };

  useEffect(() => {
    fetchFarms();
    fetchReminders();
  }, [user.id]);

  useEffect(() => {
    if (selectedFarmId) {
      fetchScans(selectedFarmId);
    }
  }, [selectedFarmId]);

  // Handle file capture
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 8 * 1024 * 1024) {
      setUploadError("Image is too large. Please upload an image under 8MB.");
      return;
    }

    setUploadError("");
    const reader = new FileReader();
    reader.onloadend = () => {
      setImageUrl(reader.result as string);
    };
    reader.onerror = () => {
      setUploadError("Failed to parse leaf photo.");
    };
    reader.readAsDataURL(file);
  };

  // Preset Leaf Chooser
  const selectPresetLeaf = (preset: typeof MOCK_LEAF_IMAGES[0]) => {
    setUploadError("");
    setImageUrl(preset.dataUrl);
    
    // Auto-select corresponding crop farm profile if it exists, to make demo super smooth!
    const matchingFarm = farms.find(
      f => f.cropType.toLowerCase().includes(preset.crop.toLowerCase()) || 
           preset.crop.toLowerCase().includes(f.cropType.toLowerCase())
    );
    if (matchingFarm) {
      setSelectedFarmId(matchingFarm.id);
    }
  };

  // Trigger diagnostic multi-agent pipeline
  const handleStartAnalysis = async () => {
    if (!imageUrl) {
      setUploadError("Please capture/select a crop leaf photo first.");
      return;
    }
    if (!selectedFarmId || selectedFarmId === "all") {
      setUploadError("Please select a valid farm profile to link this scan.");
      return;
    }

    setUploadError("");
    setIsAnalyzing(true);
    setAnalysisCompleted(false);
    setNewScanResult(null);

    // Initial simulated setup phase trace to match the orchestrator launch
    setPipelineSteps([
      {
        agent: "Orchestrator",
        status: "running",
        message: "Initiating AgriScout multi-agent pathological diagnostic service...",
        timestamp: new Date().toISOString()
      }
    ]);

    try {
      const response = await fetch("/api/scans", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-user-id": user.id
        },
        body: JSON.stringify({
          imageUrl,
          farmId: selectedFarmId
        })
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "Diagnosis pipeline failed");
      }

      // Populate pipelineSteps for the stagger visualizer animation
      setPipelineSteps(data.scan.thinkingSteps || []);
      setNewScanResult(data.scan);
    } catch (err: any) {
      setUploadError(err.message || "Failed to complete crop diagnosis pipeline.");
      setIsAnalyzing(false);
    }
  };

  // Handle completion of agent reveal animation
  const handleRevealComplete = () => {
    if (newScanResult) {
      setAnalysisCompleted(true);
      setIsAnalyzing(false);
      // Automatically refresh scanned list
      fetchScans(selectedFarmId);
      // Render details view
      setActiveScan(newScanResult);
      // Reset image capture zone
      setImageUrl("");
    }
  };

  // Resolve reminder alert
  const handleCompleteReminder = async (remId: string) => {
    try {
      const response = await fetch(`/api/reminders/${remId}/complete`, {
        method: "POST",
        headers: { "x-user-id": user.id }
      });
      if (response.ok) {
        // Optimistically update
        setReminders(prev => prev.map(r => r.id === remId ? { ...r, status: "completed" } : r));
        fetchReminders();
      }
    } catch (err) {
      console.error("Failed to complete reminder:", err);
    }
  };

  // Form hooks
  const handleFarmCreated = (newFarm: FarmProfile) => {
    setIsCreatingFarm(false);
    fetchFarms().then(() => {
      setSelectedFarmId(newFarm.id);
    });
  };

  const activeFarm = farms.find(f => f.id === selectedFarmId);

  // Render specific scan record detail overlay
  if (activeScan) {
    return (
      <DiagnosisResult
        scan={activeScan}
        userId={user.id}
        onBack={() => {
          setActiveScan(null);
          fetchScans(selectedFarmId);
          fetchReminders();
        }}
        onReminderScheduled={() => {
          fetchReminders();
        }}
      />
    );
  }

  // Render project documentation
  if (isViewingDocs) {
    return (
      <div className="space-y-4 fade-in">
        <div className="max-w-4xl mx-auto px-4 pt-4">
          <button
            onClick={() => setIsViewingDocs(false)}
            className="px-3.5 py-2 bg-earth-100 hover:bg-earth-200 text-earth-800 rounded-lg text-xs font-bold uppercase tracking-wider cursor-pointer transition flex items-center gap-1.5"
          >
            <ArrowRight className="w-4 h-4 rotate-180" />
            Return to Fields Dashboard
          </button>
        </div>
        <DocsView />
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 py-6 space-y-6 fade-in">
      {/* Top Welcome Banner */}
      <div className="bg-white rounded-xl border border-earth-200 p-5 shadow-sm flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <div className="flex items-center gap-2">
            <Sprout className="w-6 h-6 text-sprout-600" />
            <h2 className="text-2xl font-bold text-earth-900 tracking-tight font-display">AgriScout Fields</h2>
          </div>
          <p className="text-xs text-earth-500 mt-0.5 font-sans">
            Welcome back, <strong>{user.name}</strong>. Scan leaves to generate crop plans.
          </p>
        </div>
        
        {/* Navigation actions */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => setIsViewingDocs(true)}
            className="inline-flex items-center gap-1.5 px-3 py-2 bg-earth-100 hover:bg-earth-200 active:bg-earth-300 text-earth-800 rounded-lg text-xs font-bold cursor-pointer transition font-sans uppercase tracking-wider"
          >
            <FileText className="w-4 h-4" />
            Capstone Docs
          </button>
          
          <button
            onClick={onLogout}
            className="inline-flex items-center gap-1.5 px-3 py-2 bg-red-50 hover:bg-red-100 active:bg-red-200 text-red-700 rounded-lg text-xs font-bold cursor-pointer transition font-sans uppercase tracking-wider"
          >
            <LogOut className="w-4 h-4" />
            Log Out
          </button>
        </div>
      </div>

      {/* Main active pipeline animation block */}
      {isAnalyzing && (
        <div className="fade-in">
          <AgentVisualizer 
            steps={pipelineSteps} 
            onCompleteReveal={handleRevealComplete} 
          />
        </div>
      )}

      {!isAnalyzing && (
        <div className="grid grid-cols-12 gap-6">
          {/* LEFT COLUMN: Farm Profiles selector & Active Reminders alerts */}
          <div className="col-span-12 lg:col-span-4 xl:col-span-3 flex flex-col gap-4">
            {/* Farm Profile bento panel */}
            <div className="bg-white rounded-xl shadow-sm border border-earth-200 p-5">
              <div className="flex items-center justify-between gap-3 mb-4">
                <h3 className="text-xs font-bold text-sprout-400 uppercase tracking-widest">Farm Profiles</h3>
                <button
                  onClick={() => setIsCreatingFarm(true)}
                  className="p-1.5 bg-sprout-50 hover:bg-sprout-100 text-sprout-700 rounded-lg transition cursor-pointer"
                  title="Add Farm Profile"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>

              {isCreatingFarm ? (
                <div className="fade-in">
                  <FarmProfileForm 
                    userId={user.id} 
                    onSuccess={handleFarmCreated} 
                    onCancel={() => setIsCreatingFarm(false)} 
                  />
                </div>
              ) : loadingFarms ? (
                <div className="py-8 flex justify-center text-earth-500">
                  <Loader2 className="w-6 h-6 animate-spin" />
                </div>
              ) : farms.length === 0 ? (
                <div className="text-center py-6 border-2 border-dashed border-earth-200 rounded-lg">
                  <Sprout className="w-8 h-8 text-earth-300 mx-auto mb-2" />
                  <p className="text-xs text-earth-600 font-sans">No farm profiles yet.</p>
                  <button
                    onClick={() => setIsCreatingFarm(true)}
                    className="mt-3 inline-flex items-center gap-1 px-3 py-1.5 bg-sprout-600 hover:bg-sprout-700 text-white text-xs font-bold uppercase tracking-wider rounded-lg transition cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    Create First Profile
                  </button>
                </div>
              ) : (
                <div className="space-y-2">
                  {farms.map((farm) => {
                    const isSelected = farm.id === selectedFarmId;
                    return (
                      <button
                        key={farm.id}
                        onClick={() => setSelectedFarmId(farm.id)}
                        className={`w-full text-left p-3.5 rounded-lg border transition cursor-pointer flex justify-between items-center ${
                          isSelected 
                            ? "bg-sprout-50 border-sprout-300 shadow-xs" 
                            : "bg-earth-50 hover:bg-earth-100/70 border-earth-200"
                        }`}
                      >
                        <div className="space-y-0.5">
                          <h4 className="text-sm font-bold text-earth-900">{farm.name}</h4>
                          <div className="flex items-center gap-1.5 text-[11px] text-earth-600 font-sans">
                            <span className="font-bold text-sprout-700 bg-sprout-100 px-1.5 py-0.5 rounded-sm uppercase tracking-wider text-[10px]">
                              {farm.cropType}
                            </span>
                            <span className="flex items-center gap-0.5 text-earth-500">
                              <MapPin className="w-3 h-3 shrink-0" />
                              {farm.locationName.split(",")[0]}
                            </span>
                          </div>
                        </div>
                        <ArrowRight className={`w-4 h-4 text-earth-400 transition ${isSelected ? "translate-x-1 text-sprout-700" : ""}`} />
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* In-app active reminders alert checklists */}
            <div className="bg-white rounded-xl shadow-sm border border-earth-200 p-5">
              <h3 className="text-xs font-bold text-sprout-400 uppercase tracking-widest mb-4 flex items-center gap-1.5">
                <Calendar className="w-4 h-4 text-sprout-600" />
                Active Alerts
              </h3>
              
              {loadingReminders ? (
                <div className="py-4 flex justify-center text-earth-400">
                  <Loader2 className="w-5 h-5 animate-spin" />
                </div>
              ) : reminders.filter(r => r.status === "pending").length === 0 ? (
                <p className="text-xs text-earth-500 font-sans italic">
                  No pending field alerts. Reminders will pop up here when scheduled.
                </p>
              ) : (
                <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
                  {reminders.filter(r => r.status === "pending").map((rem) => (
                    <div 
                      key={rem.id} 
                      className="p-3 bg-earth-50 border-l-4 border-[#D4A373] rounded-r-lg flex items-start gap-3 justify-between shadow-xs"
                    >
                      <button
                        onClick={() => handleCompleteReminder(rem.id)}
                        className="p-0.5 hover:text-sprout-700 text-earth-400 shrink-0 mt-0.5 transition cursor-pointer"
                        title="Mark Complete"
                      >
                        <Square className="w-4.5 h-4.5" />
                      </button>
                      <div className="flex-1 min-w-0 font-sans text-xs">
                        <span className="font-bold text-earth-900 block truncate">
                          Check {rem.cropType} Field
                        </span>
                        <span className="text-earth-600 text-[11px] block mt-0.5">
                          Follow-up on <strong>{rem.diseaseName}</strong> at <strong>{rem.farmName}</strong>
                        </span>
                        <span className="text-sprout-500 text-[10px] uppercase font-bold tracking-wider block mt-1">
                          Alert: {new Date(rem.scheduledDate).toLocaleDateString([], { dateStyle: 'short' })}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* RIGHT COLUMN: Upload portal & historical records list */}
          <div className="col-span-12 lg:col-span-8 xl:col-span-9 flex flex-col gap-4">
            
            {/* Active Farm Profile Detailed Specifications */}
            {activeFarm && (
              <div className="bg-white rounded-xl shadow-sm border border-earth-200 p-5 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 fade-in">
                <div className="space-y-2 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-[10px] font-bold text-sprout-700 bg-sprout-100 px-2 py-0.5 rounded uppercase tracking-wider">
                      Selected Segment Details
                    </span>
                    <h3 className="text-lg font-bold text-earth-950 leading-tight">
                      {activeFarm.name}
                    </h3>
                  </div>
                  
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-xs font-sans pt-1">
                    <div className="space-y-0.5">
                      <span className="block text-[10px] uppercase font-bold text-earth-400">Crop Type</span>
                      <span className="font-bold text-earth-800 bg-earth-50 border border-earth-200 px-2 py-0.5 rounded inline-block">
                        {activeFarm.cropType}
                      </span>
                    </div>
                    <div className="space-y-0.5">
                      <span className="block text-[10px] uppercase font-bold text-earth-400">Timeline</span>
                      <span className="font-semibold text-earth-800">
                        {new Date(activeFarm.plantingDate).toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' })}
                        <span className="block text-[10px] text-sprout-600 font-bold mt-0.5">
                          ({Math.max(0, Math.ceil((new Date().getTime() - new Date(activeFarm.plantingDate).getTime()) / (1000 * 60 * 60 * 24)))} days since planting)
                        </span>
                      </span>
                    </div>
                    <div className="space-y-0.5">
                      <span className="block text-[10px] uppercase font-bold text-earth-400">Region Name</span>
                      <span className="font-semibold text-earth-800 block truncate max-w-[160px]" title={activeFarm.locationName}>
                        {activeFarm.locationName}
                      </span>
                    </div>
                    <div className="space-y-0.5">
                      <span className="block text-[10px] uppercase font-bold text-earth-400">GPS Coordinates</span>
                      <span className="font-mono text-earth-700 text-[11px] block mt-0.5">
                        {activeFarm.latitude.toFixed(4)}°, {activeFarm.longitude.toFixed(4)}°
                      </span>
                    </div>
                  </div>
                </div>

                <div className="shrink-0 w-full md:w-auto">
                  <button
                    onClick={() => setEditingFarm(activeFarm)}
                    className="w-full md:w-auto inline-flex items-center justify-center gap-1.5 px-4 py-2.5 bg-sprout-50 hover:bg-sprout-100 active:bg-sprout-200 text-sprout-800 rounded-lg text-xs font-bold uppercase tracking-wider cursor-pointer transition border border-sprout-200"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                    Modify Details
                  </button>
                </div>
              </div>
            )}
            
            {/* Image Upload Capture Section */}
            {activeFarm ? (
              <div className="bg-white rounded-xl shadow-sm border border-earth-200 p-6 space-y-5">
                <div className="border-b border-earth-100 pb-3">
                  <span className="text-xs font-bold text-sprout-400 uppercase tracking-widest font-sans">
                    Core Action Portal
                  </span>
                  <h3 className="text-xl font-bold text-earth-900 tracking-tight">
                    Analyze {activeFarm.cropType} crop in {activeFarm.name}
                  </h3>
                </div>

                {uploadError && (
                  <div className="p-3 bg-red-50 border border-red-200 text-red-700 text-xs rounded-lg font-sans">
                    {uploadError}
                  </div>
                )}

                <div className="grid md:grid-cols-5 gap-4">
                  {/* File selector or current preview */}
                  <div className="md:col-span-3">
                    {imageUrl ? (
                      <div className="relative rounded-lg border border-earth-300 overflow-hidden bg-earth-50 h-56 group">
                        <img 
                          src={imageUrl} 
                          alt="Leaf Preview" 
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover" 
                        />
                        <button
                          type="button"
                          onClick={() => setImageUrl("")}
                          className="absolute top-2 right-2 bg-black/60 hover:bg-black text-white text-xs px-2.5 py-1.5 rounded-lg font-semibold transition cursor-pointer"
                        >
                          Clear Photo
                        </button>
                      </div>
                    ) : (
                      <label className="flex flex-col items-center justify-center border-2 border-dashed border-earth-300 rounded-lg h-56 bg-earth-50/40 hover:bg-earth-50 hover:border-sprout-400 transition cursor-pointer select-none">
                        <Camera className="w-10 h-10 text-earth-400 mb-2" />
                        <span className="text-sm font-bold text-earth-800 uppercase tracking-wider">Capture Leaf Photo</span>
                        <span className="text-[11px] text-earth-500 font-sans mt-1">
                          Click to browse or take snapshot with phone camera
                        </span>
                        <input
                          type="file"
                          accept="image/*"
                          capture="environment"
                          onChange={handleFileChange}
                          className="hidden"
                        />
                      </label>
                    )}
                  </div>

                  {/* Preset list and instructions helper */}
                  <div className="md:col-span-2 space-y-3 flex flex-col justify-between">
                    <div>
                      <h4 className="text-xs font-bold text-sprout-400 uppercase tracking-widest mb-2 font-sans">
                        Quick Demo Presets
                      </h4>
                      <p className="text-[11px] text-earth-500 font-sans leading-relaxed mb-3">
                        Testing in an iframe? Tap one of these high-fidelity diseased plant samples to test our pipeline instantly:
                      </p>
                      
                      <div className="space-y-1.5">
                        {MOCK_LEAF_IMAGES.map((preset) => (
                          <button
                            key={preset.name}
                            type="button"
                            onClick={() => selectPresetLeaf(preset)}
                            className="w-full text-left p-2 rounded-lg border border-earth-200 hover:border-sprout-300 hover:bg-sprout-50/30 text-xs text-earth-800 truncate transition cursor-pointer font-sans font-medium"
                          >
                            🌿 {preset.name}
                          </button>
                        ))}
                      </div>
                    </div>

                    <button
                      onClick={handleStartAnalysis}
                      disabled={!imageUrl}
                      className="w-full bg-[#D4A373] hover:bg-[#BC8A5F] active:bg-[#A3774C] disabled:bg-[#DCD7CC] disabled:text-earth-400 disabled:cursor-not-allowed text-white font-bold tracking-wider py-3 px-4 rounded-lg shadow-sm transition flex items-center justify-center gap-2 cursor-pointer uppercase min-h-[44px]"
                    >
                      <span>Diagnose Crop Leaf</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <div className="bg-white rounded-xl border border-earth-200 p-8 text-center shadow-sm">
                <Sprout className="w-12 h-12 text-earth-300 mx-auto mb-3 animate-pulse" />
                <h3 className="text-lg font-bold text-earth-800">Select or Create a Farm Profile</h3>
                <p className="text-xs text-earth-500 max-w-sm mx-auto mt-1 font-sans leading-relaxed">
                  To trigger weather-aware treatments, we need to know the location and crop species. Click or add a farm profile in the left panel to begin.
                </p>
              </div>
            )}

            {/* Historical Scans List */}
            <div className="bg-white rounded-xl shadow-sm border border-earth-200 p-5">
              <h3 className="text-xs font-bold text-sprout-400 uppercase tracking-widest mb-4 flex items-center gap-1.5">
                <History className="w-4 h-4 text-sprout-600" />
                Field Diagnostics Log ({scans.length})
              </h3>

              {loadingScans ? (
                <div className="py-8 flex justify-center text-earth-400">
                  <Loader2 className="w-6 h-6 animate-spin" />
                </div>
              ) : scans.length === 0 ? (
                <div className="text-center py-8 font-sans">
                  <p className="text-xs text-earth-500 italic">No historical records on file for this segment.</p>
                  <p className="text-[10px] text-earth-400 mt-1">Diagnosed scan results will compile persistently here.</p>
                </div>
              ) : (
                <div className="grid sm:grid-cols-2 gap-3.5">
                  {scans.map((scan) => {
                    const isHealthy = scan.analysis.diseaseName.toLowerCase().includes("healthy");
                    return (
                      <button
                        key={scan.id}
                        onClick={() => setActiveScan(scan)}
                        className="w-full text-left bg-earth-50/50 hover:bg-earth-50 hover:shadow-xs border border-earth-200 rounded-lg p-3 flex gap-3 transition cursor-pointer"
                      >
                        {/* Compact thumbnail */}
                        <div className="w-16 h-16 rounded-md bg-earth-100 overflow-hidden shrink-0 border border-earth-200">
                          <img 
                            src={scan.imageUrl} 
                            alt="Crop Scan thumbnail" 
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-cover" 
                          />
                        </div>
                        
                        {/* Scan summaries */}
                        <div className="flex-1 min-w-0 flex flex-col justify-between font-sans py-0.5">
                          <div className="space-y-0.5">
                            <span className="block text-[9px] font-bold text-[#A3B18A] uppercase tracking-wider">
                              {scan.cropType}
                            </span>
                            <h4 className="text-xs font-bold text-earth-900 truncate leading-tight">
                              {scan.analysis.diseaseName}
                            </h4>
                          </div>
                          
                          <div className="flex items-center justify-between text-[10px] text-earth-600 mt-2 border-t border-earth-200 pt-1">
                            <span>{new Date(scan.createdAt).toLocaleDateString([], { month: 'short', day: 'numeric' })}</span>
                            <span className="font-bold flex items-center gap-0.5 text-sprout-700 bg-[#E9EDC9] px-1.5 py-0.5 rounded text-[9px] uppercase tracking-wider">
                              {scan.analysis.confidence}% conf
                            </span>
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Edit Profile Modal Overlay */}
      {editingFarm && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 overflow-y-auto">
          <div className="bg-white rounded-xl shadow-xl border border-earth-200 p-2 max-w-xl w-full max-h-[90vh] overflow-y-auto relative fade-in">
            <FarmProfileForm
              userId={user.id}
              farm={editingFarm}
              onSuccess={(updated) => {
                setEditingFarm(null);
                fetchFarms().then(() => {
                  setSelectedFarmId(updated.id);
                });
              }}
              onCancel={() => setEditingFarm(null)}
            />
          </div>
        </div>
      )}
    </div>
  );
}
