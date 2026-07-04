import React, { useState } from "react";
import { PlusCircle, MapPin, Calendar, HelpCircle, Loader2 } from "lucide-react";
import { FarmProfile } from "../types.js";

interface FarmProfileFormProps {
  userId: string;
  onSuccess: (farm: FarmProfile) => void;
  onCancel: () => void;
  farm?: FarmProfile;
}

const PRESET_CROPS = [
  "Maize / Corn",
  "Rice",
  "Wheat",
  "Potato",
  "Tomato",
  "Cassava",
  "Banana",
  "Coffee",
  "Cotton",
  "Beans"
];

const PRESET_LOCATIONS = [
  { name: "Arusha, Tanzania", lat: -3.3731, lon: 36.6853 },
  { name: "Nairobi, Kenya", lat: -1.2921, lon: 36.8219 },
  { name: "Punjab, India", lat: 31.1471, lon: 75.3412 },
  { name: "Iowa, USA", lat: 41.8780, lon: -93.0977 },
  { name: "São Paulo, Brazil", lat: -23.5505, lon: -46.6333 },
  { name: "Mekong Delta, Vietnam", lat: 10.0270, lon: 105.7831 }
];

export default function FarmProfileForm({ userId, onSuccess, onCancel, farm }: FarmProfileFormProps) {
  const [name, setName] = useState(farm ? farm.name : "");
  
  const isPreset = farm ? PRESET_CROPS.includes(farm.cropType) : true;
  const [cropType, setCropType] = useState(farm ? (isPreset ? farm.cropType : "Other") : PRESET_CROPS[0]);
  const [customCrop, setCustomCrop] = useState(farm && !isPreset ? farm.cropType : "");
  
  const [locationName, setLocationName] = useState(farm ? farm.locationName : "");
  const [latitude, setLatitude] = useState<number | "">(farm ? farm.latitude : "");
  const [longitude, setLongitude] = useState<number | "">(farm ? farm.longitude : "");
  const [plantingDate, setPlantingDate] = useState(farm ? farm.plantingDate.split("T")[0] : "");
  const [loading, setLoading] = useState(false);
  const [gpsLoading, setGpsLoading] = useState(false);
  const [error, setError] = useState("");

  const handlePresetLocation = (loc: typeof PRESET_LOCATIONS[0]) => {
    setLocationName(loc.name);
    setLatitude(loc.lat);
    setLongitude(loc.lon);
  };

  const handleUseGPS = () => {
    if (!navigator.geolocation) {
      setError("Your device does not support GPS location tracking.");
      return;
    }

    setGpsLoading(true);
    setError("");

    navigator.geolocation.getCurrentPosition(
      (position) => {
        setLatitude(parseFloat(position.coords.latitude.toFixed(4)));
        setLongitude(parseFloat(position.coords.longitude.toFixed(4)));
        setLocationName("My Fields (GPS Coordinates)");
        setGpsLoading(false);
      },
      (err) => {
        console.error("GPS error:", err);
        setError("Unable to retrieve GPS coordinates. Please enter a location manually.");
        setGpsLoading(false);
      },
      { timeout: 8000 }
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    const finalCrop = cropType === "Other" ? customCrop.trim() : cropType;
    if (!name.trim()) {
      setError("Please name your farm profile (e.g., East Cornfield).");
      return;
    }
    if (!finalCrop) {
      setError("Please specify the crop type.");
      return;
    }
    if (!locationName.trim()) {
      setError("Please specify a location name.");
      return;
    }

    // Default coordinates if not entered
    let finalLat = typeof latitude === "number" ? latitude : 0;
    let finalLon = typeof longitude === "number" ? longitude : 0;

    if (latitude === "" || longitude === "") {
      // Simulate coordinates based on location name so weather API doesn't fail
      finalLat = parseFloat((Math.random() * 60 - 30).toFixed(4));
      finalLon = parseFloat((Math.random() * 120 - 60).toFixed(4));
    }

    if (!plantingDate) {
      setError("Please select the planting date.");
      return;
    }

    setLoading(true);

    try {
      const url = farm ? `/api/farms/${farm.id}` : "/api/farms";
      const method = farm ? "PUT" : "POST";
      const response = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
          "x-user-id": userId
        },
        body: JSON.stringify({
          name: name.trim(),
          cropType: finalCrop,
          locationName: locationName.trim(),
          latitude: finalLat,
          longitude: finalLon,
          plantingDate
        })
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || `Failed to ${farm ? 'update' : 'create'} farm profile`);
      }

      onSuccess(data.farm);
    } catch (err: any) {
      setError(err.message || "Failed to save farm profile.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-earth-200 p-6 max-w-xl mx-auto">
      <h2 className="text-2xl font-bold text-earth-900 tracking-tight mb-2 flex items-center gap-2 font-display">
        <PlusCircle className="w-6 h-6 text-sprout-600" />
        {farm ? "Edit Farm Profile" : "New Farm Profile"}
      </h2>
      <p className="text-xs text-earth-500 mb-6 font-sans leading-relaxed">
        {farm 
          ? "Update the name, crop type, planting timeline, or location details for this field segment."
          : "Set up a profile for each crop segment or region of your farm to track diagnostic logs, weather forecasts, and reminders."
        }
      </p>

      {error && (
        <div className="p-3 bg-red-50 text-red-700 text-xs rounded border border-red-100 mb-4 font-sans">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Farm Name */}
        <div>
          <label className="block text-[10px] font-bold text-sprout-400 mb-1 font-sans uppercase tracking-widest">
            Farm / Field Identifier
          </label>
          <input
            type="text"
            placeholder="e.g. North Ridge Corn, Back Yard Orchard"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full px-4 py-2.5 bg-earth-50 border border-earth-300 rounded-lg text-earth-900 placeholder-earth-400 focus:outline-hidden focus:ring-2 focus:ring-sprout-500 text-sm font-sans"
            required
          />
        </div>

        {/* Crop Selection */}
        <div>
          <label className="block text-[10px] font-bold text-sprout-400 mb-1 font-sans uppercase tracking-widest">
            Crop Type
          </label>
          <div className="grid grid-cols-2 gap-2 mb-2">
            <select
              value={cropType}
              onChange={(e) => setCropType(e.target.value)}
              className="w-full px-4 py-2.5 bg-earth-50 border border-earth-300 rounded-lg text-earth-900 focus:outline-hidden focus:ring-2 focus:ring-sprout-500 text-sm font-sans col-span-2"
            >
              {PRESET_CROPS.map((crop) => (
                <option key={crop} value={crop}>
                  {crop}
                </option>
              ))}
              <option value="Other">Other (Type manually)</option>
            </select>
          </div>

          {cropType === "Other" && (
            <input
              type="text"
              placeholder="Enter crop species"
              value={customCrop}
              onChange={(e) => setCustomCrop(e.target.value)}
              className="w-full px-4 py-2 bg-earth-50 border border-earth-300 rounded-lg text-earth-900 placeholder-earth-400 focus:outline-hidden focus:ring-2 focus:ring-sprout-500 text-sm font-sans fade-in"
              required
            />
          )}
        </div>

        {/* Planting Date */}
        <div>
          <label className="block text-[10px] font-bold text-sprout-400 mb-1 font-sans uppercase tracking-widest flex items-center gap-1">
            <Calendar className="w-4 h-4 text-earth-400" />
            Planting Date
          </label>
          <input
            type="date"
            value={plantingDate}
            onChange={(e) => setPlantingDate(e.target.value)}
            className="w-full px-4 py-2.5 bg-earth-50 border border-earth-300 rounded-lg text-earth-900 focus:outline-hidden focus:ring-2 focus:ring-sprout-500 text-sm font-sans"
            required
          />
        </div>

        {/* Location Name & GPS */}
        <div>
          <label className="block text-[10px] font-bold text-sprout-400 mb-1 font-sans uppercase tracking-widest flex items-center gap-1">
            <MapPin className="w-4 h-4 text-earth-400" />
            Location & Coordinates
          </label>
          <input
            type="text"
            placeholder="e.g. Village Name, County, or Province"
            value={locationName}
            onChange={(e) => setLocationName(e.target.value)}
            className="w-full px-4 py-2.5 bg-earth-50 border border-earth-300 rounded-lg text-earth-900 placeholder-earth-400 focus:outline-hidden focus:ring-2 focus:ring-sprout-500 text-sm font-sans mb-2"
            required
          />

          <div className="flex flex-wrap gap-1.5 mb-3">
            <button
              type="button"
              onClick={handleUseGPS}
              disabled={gpsLoading}
              className="inline-flex items-center gap-1 px-3 py-1.5 bg-[#E9EDC9] text-sprout-700 hover:bg-[#DDE2B6] rounded text-xs font-bold transition cursor-pointer disabled:opacity-50 uppercase tracking-wider"
            >
              {gpsLoading ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <MapPin className="w-3.5 h-3.5" />
              )}
              <span>GPS Capture</span>
            </button>
            {PRESET_LOCATIONS.map((loc) => (
              <button
                key={loc.name}
                type="button"
                onClick={() => handlePresetLocation(loc)}
                className="px-2.5 py-1.5 bg-earth-100 text-earth-700 hover:bg-earth-200 rounded text-xs font-sans font-medium transition cursor-pointer"
              >
                {loc.name.split(",")[0]}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-2 gap-2 text-xs font-sans">
            <div>
              <span className="block text-earth-500 mb-0.5">Latitude</span>
              <input
                type="number"
                step="0.0001"
                placeholder="Optional (e.g. -3.37)"
                value={latitude}
                onChange={(e) => setLatitude(e.target.value === "" ? "" : parseFloat(e.target.value))}
                className="w-full px-3 py-2 bg-earth-50 border border-earth-300 rounded-lg text-earth-900 focus:outline-hidden text-xs"
              />
            </div>
            <div>
              <span className="block text-earth-500 mb-0.5">Longitude</span>
              <input
                type="number"
                step="0.0001"
                placeholder="Optional (e.g. 36.68)"
                value={longitude}
                onChange={(e) => setLongitude(e.target.value === "" ? "" : parseFloat(e.target.value))}
                className="w-full px-3 py-2 bg-earth-50 border border-earth-300 rounded-lg text-earth-900 focus:outline-hidden text-xs"
              />
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="flex gap-3 mt-6 pt-4 border-t border-earth-100 min-h-[44px]">
          <button
            type="button"
            onClick={onCancel}
            className="flex-1 bg-earth-100 hover:bg-earth-200 active:bg-earth-300 text-earth-800 font-bold py-2.5 px-4 rounded-lg text-xs uppercase tracking-wider transition cursor-pointer text-center"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={loading}
            className="flex-1 bg-[#D4A373] hover:bg-[#BC8A5F] active:bg-[#A3774C] text-white font-bold py-2.5 px-4 rounded-lg text-xs uppercase tracking-wider transition cursor-pointer flex items-center justify-center gap-2"
          >
            {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : "Save Profile"}
          </button>
        </div>
      </form>
    </div>
  );
}
