"use client";

import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";

interface ControlsPanelProps {
  pressure: number; // Always stored in hPa internally
  temperature: number;
  elevation: number;
  humidity: number;
  showMolecules: boolean;
  showConvectionLayer: boolean;
  useMetric: boolean;
  region: "equator" | "midlatitude" | "polar";
  onPressureChange: (value: number) => void;
  onTemperatureChange: (value: number) => void;
  onElevationChange: (value: number) => void;
  onHumidityChange: (value: number) => void;
  onShowMoleculesChange: (value: boolean) => void;
  onShowConvectionLayerChange: (value: boolean) => void;
  onUseMetricChange: (value: boolean) => void;
  onRegionChange: (value: "equator" | "midlatitude" | "polar") => void;
  onResetToISA: () => void;
}

// Conversion functions
const hPaToInHg = (hPa: number) => hPa / 33.8639;
const inHgToHPa = (inHg: number) => inHg * 33.8639;

export function ControlsPanel({
  pressure,
  temperature,
  elevation,
  humidity,
  showMolecules,
  showConvectionLayer,
  useMetric,
  region,
  onPressureChange,
  onTemperatureChange,
  onElevationChange,
  onHumidityChange,
  onShowMoleculesChange,
  onShowConvectionLayerChange,
  onUseMetricChange,
  onRegionChange,
  onResetToISA,
}: ControlsPanelProps) {
  // Display values based on unit preference
  const pressureDisplay = useMetric
    ? pressure.toFixed(0)
    : hPaToInHg(pressure).toFixed(2);

  const pressureUnit = useMetric ? "hPa" : "\" Hg";

  // Slider ranges based on unit
  const pressureMin = useMetric ? 914 : 27.00;
  const pressureMax = useMetric ? 1067 : 31.50;
  const pressureStep = useMetric ? 1 : 0.01;
  const pressureValue = useMetric ? pressure : hPaToInHg(pressure);

  const handlePressureSlider = (value: number) => {
    // Convert to hPa if in imperial mode
    const hPaValue = useMetric ? value : inHgToHPa(value);
    onPressureChange(hPaValue);
  };

  const isaValue = useMetric ? "1013 hPa" : "29.92\"";

  return (
    <div className="bg-card border border-border rounded-lg p-4">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-semibold text-foreground flex items-center gap-2">
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4" />
          </svg>
          Atmospheric Controls
        </h3>
        <button
          onClick={onResetToISA}
          className="text-xs text-muted-foreground hover:text-foreground font-medium transition-colors underline"
        >
          Reset to ISA
        </button>
      </div>

      <div className="space-y-5">
        {/* Pressure Control */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <Label className="text-xs text-muted-foreground">
              Atmospheric Pressure
            </Label>
            <span className="text-sm font-mono font-semibold text-foreground">
              {pressureDisplay}{pressureUnit}
            </span>
          </div>
          <Slider
            value={[pressureValue]}
            onValueChange={([v]) => handlePressureSlider(v)}
            min={pressureMin}
            max={pressureMax}
            step={pressureStep}
            className="w-full"
          />
          <div className="flex justify-between text-[10px] text-muted-foreground mt-1">
            <span>Low ({useMetric ? "914 hPa" : "27.00\""})</span>
            <span className="text-foreground font-medium">ISA: {isaValue}</span>
            <span>High ({useMetric ? "1067 hPa" : "31.50\""})</span>
          </div>
        </div>

        {/* Temperature Control */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <Label className="text-xs text-muted-foreground">
              Outside Air Temperature (OAT)
            </Label>
            <span className="text-sm font-mono font-semibold text-foreground">
              {temperature}°C ({Math.round(temperature * 9 / 5 + 32)}°F)
            </span>
          </div>
          <Slider
            value={[temperature]}
            onValueChange={([v]) => onTemperatureChange(v)}
            min={-30}
            max={45}
            step={1}
            className="w-full"
          />
          <div className="flex justify-between text-[10px] text-muted-foreground mt-1">
            <span>Cold (-30°C)</span>
            <span className="text-foreground font-medium">ISA: 15°C</span>
            <span>Hot (45°C)</span>
          </div>
        </div>

        {/* Elevation Control */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <Label className="text-xs text-muted-foreground">
              Airport/Field Elevation
            </Label>
            <span className="text-sm font-mono font-semibold text-foreground">
              {elevation.toLocaleString()} ft MSL
            </span>
          </div>
          <Slider
            value={[elevation]}
            onValueChange={([v]) => onElevationChange(v)}
            min={-500}
            max={14000}
            step={100}
            className="w-full"
          />
          <div className="flex justify-between text-[10px] text-muted-foreground mt-1">
            <span>Below SL</span>
            <span>Sea Level</span>
            <span>14,000 ft</span>
          </div>
        </div>

        {/* Humidity Control */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <Label className="text-xs text-muted-foreground">
              Relative Humidity
            </Label>
            <span className="text-sm font-mono font-semibold text-foreground">
              {humidity}%
            </span>
          </div>
          <Slider
            value={[humidity]}
            onValueChange={([v]) => onHumidityChange(v)}
            min={0}
            max={100}
            step={5}
            className="w-full"
          />
          <div className="flex justify-between text-[10px] text-muted-foreground mt-1">
            <span>Dry (0%)</span>
            <span>Humid (100%)</span>
          </div>
        </div>

        {/* Region Selection for Tropopause */}
        <div>
          <Label className="text-xs text-muted-foreground mb-2 block">
            Latitude Region (affects Tropopause height)
          </Label>
          <div className="grid grid-cols-3 gap-2">
            <button
              onClick={() => onRegionChange("polar")}
              className={`text-xs px-2 py-2 rounded transition-colors border ${region === "polar"
                  ? "bg-foreground text-background border-foreground"
                  : "bg-muted hover:bg-muted/80 text-foreground border-border"
                }`}
            >
              <div className="font-medium">Polar</div>
              <div className="text-[9px] opacity-70">~25,000 ft</div>
            </button>
            <button
              onClick={() => onRegionChange("midlatitude")}
              className={`text-xs px-2 py-2 rounded transition-colors border ${region === "midlatitude"
                  ? "bg-foreground text-background border-foreground"
                  : "bg-muted hover:bg-muted/80 text-foreground border-border"
                }`}
            >
              <div className="font-medium">Mid-lat</div>
              <div className="text-[9px] opacity-70">~36,000 ft</div>
            </button>
            <button
              onClick={() => onRegionChange("equator")}
              className={`text-xs px-2 py-2 rounded transition-colors border ${region === "equator"
                  ? "bg-foreground text-background border-foreground"
                  : "bg-muted hover:bg-muted/80 text-foreground border-border"
                }`}
            >
              <div className="font-medium">Equator</div>
              <div className="text-[9px] opacity-70">~55,000 ft</div>
            </button>
          </div>
          <p className="text-[9px] text-muted-foreground mt-1.5">
            Stronger solar heating at the equator deepens the convective layer and lifts the tropopause.
          </p>
        </div>

        {/* Toggles */}
        <div className="pt-2 border-t border-border space-y-3">
          <div className="flex items-center justify-between">
            <Label className="text-xs text-muted-foreground">
              Show Air Molecules
            </Label>
            <Switch
              checked={showMolecules}
              onCheckedChange={onShowMoleculesChange}
            />
          </div>
          <div className="flex items-center justify-between">
            <Label className="text-xs text-muted-foreground">
              Show Convection Layer
            </Label>
            <Switch
              checked={showConvectionLayer}
              onCheckedChange={onShowConvectionLayerChange}
            />
          </div>
          <p className="text-[9px] text-muted-foreground">
            This layer shows warm, rising air near the surface. Turn it off to compare a neutral column.
          </p>
        </div>
      </div>

      {/* Quick presets */}
      {/* <div className="mt-4 pt-4 border-t border-border">
        <h4 className="text-xs font-semibold text-foreground mb-2">Quick Presets</h4>
        <div className="grid grid-cols-2 gap-2">
          <button
            onClick={() => {
              onPressureChange(1013.25);
              onTemperatureChange(15);
              onElevationChange(0);
              onHumidityChange(0);
            }}
            className="text-[10px] bg-muted hover:bg-muted/80 text-foreground px-2 py-1.5 rounded transition-colors"
          >
            ISA Sea Level
          </button>
          <button
            onClick={() => {
              onPressureChange(977);
              onTemperatureChange(35);
              onElevationChange(5000);
              onHumidityChange(70);
            }}
            className="text-[10px] bg-muted hover:bg-muted/80 text-foreground px-2 py-1.5 rounded transition-colors"
          >
            Hot & High Day
          </button>
          <button
            onClick={() => {
              onPressureChange(1033);
              onTemperatureChange(-5);
              onElevationChange(500);
              onHumidityChange(20);
            }}
            className="text-[10px] bg-muted hover:bg-muted/80 text-foreground px-2 py-1.5 rounded transition-colors"
          >
            Cold & Dense Day
          </button>
          <button
            onClick={() => {
              onPressureChange(997);
              onTemperatureChange(30);
              onElevationChange(8000);
              onHumidityChange(80);
            }}
            className="text-[10px] bg-muted hover:bg-muted/80 text-foreground px-2 py-1.5 rounded transition-colors"
          >
            Mountain Airport
          </button>
        </div>
      </div> */}
    </div>
  );
}
