"use client";

import { useState, useMemo } from "react";
import { AltitudeVisualizer } from "@/components/altitude-visualizer";
import { FormulaCalculator } from "@/components/formula-calculator";
import { ISAReference } from "@/components/isa-reference";
import { ControlsPanel } from "@/components/controls-panel";
import { ConceptCards } from "@/components/concept-cards";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { PlaneIcon } from "lucide-react";

// Conversion helper
const hPaToInHg = (hPa: number) => hPa / 33.8639;

export default function AltimetrySimulation() {
  // Atmospheric conditions (pressure stored in hPa internally)
  const [pressure, setPressure] = useState(1013.25); // hPa
  const [temperature, setTemperature] = useState(15);
  const [elevation, setElevation] = useState(100);
  const [humidity, setHumidity] = useState(50);

  // Display toggles
  const [showMolecules, setShowMolecules] = useState(true);
  const [showConvectionLayer, setShowConvectionLayer] = useState(true);
  const [useMetric, setUseMetric] = useState(false); // false = inHg, true = hPa
  const [region, setRegion] = useState<"equator" | "midlatitude" | "polar">("midlatitude");

  // Calculate Pressure Altitude
  // Using appropriate formula based on unit system
  const pressureInHg = hPaToInHg(pressure);
  const pressureAltitude = useMemo(() => {
    if (useMetric) {
      return elevation + (1013.25 - pressure) * 30;
    } else {
      return elevation + (29.92 - pressureInHg) * 1000;
    }
  }, [elevation, pressure, pressureInHg, useMetric]);

  // Calculate ISA temperature at pressure altitude
  const isaTemperature = useMemo(() => {
    return 15 - (pressureAltitude / 1000) * 2;
  }, [pressureAltitude]);

  // Calculate Density Altitude
  const densityAltitude = useMemo(() => {
    return pressureAltitude + 120 * (temperature - isaTemperature);
  }, [pressureAltitude, temperature, isaTemperature]);

  // Reset to ISA standard
  const handleResetToISA = () => {
    setPressure(1013.25);
    setTemperature(15);
    setElevation(0);
    setHumidity(0);
  };

  // Apply values from calculator
  const handleCalculatorApply = (newPressure: number, newTemperature: number, newElevation: number) => {
    setPressure(newPressure);
    setTemperature(newTemperature);
    setElevation(newElevation);
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border bg-card sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-primary flex items-center justify-center">
                <PlaneIcon className="w-5 h-5 text-white" />
              </div>
              <div>
                <h1 className="text-lg font-bold text-foreground">Altimetry & Atmosphere</h1>
                <p className="text-xs text-muted-foreground">Simulation to consolidate learnings on Altimetry and Atmosphere</p>
              </div>
            </div>

            {/* Unit Selector */}
            <div className="flex items-center gap-2">
              <span className="text-xs text-muted-foreground mr-1">Units:</span>
              <div className="flex bg-muted rounded-lg p-0.5">
                <button
                  onClick={() => setUseMetric(false)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${!useMetric
                      ? "bg-background text-foreground shadow-sm"
                      : "text-muted-foreground hover:text-foreground"
                    }`}
                >
                  inHg
                </button>
                <button
                  onClick={() => setUseMetric(true)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${useMetric
                      ? "bg-background text-foreground shadow-sm"
                      : "text-muted-foreground hover:text-foreground"
                    }`}
                >
                  hPa/mb
                </button>
              </div>
            </div>
          </div>

          {/* Quick stats row */}
          <div className="flex items-center justify-between mt-3 pt-3 border-t border-border">
            <div className="flex items-center gap-6">
              <div className="text-center">
                <p className="text-[10px] text-muted-foreground uppercase tracking-wide">Pressure</p>
                <p className="text-sm font-mono font-bold text-foreground">
                  {useMetric ? `${pressure.toFixed(0)} hPa` : `${pressureInHg.toFixed(2)}"`}
                </p>
              </div>
              <div className="text-center">
                <p className="text-[10px] text-muted-foreground uppercase tracking-wide">OAT</p>
                <p className="text-sm font-mono font-bold text-foreground">
                  {temperature}°C
                </p>
              </div>
              <div className="text-center">
                <p className="text-[10px] text-muted-foreground uppercase tracking-wide">Elevation</p>
                <p className="text-sm font-mono font-bold text-foreground">
                  {elevation.toLocaleString()} ft
                </p>
              </div>
            </div>
            <div className="flex items-center gap-6">
              <div className="text-center">
                <p className="text-[10px] text-muted-foreground uppercase tracking-wide">Pressure Alt</p>
                <p className="text-lg font-mono font-bold text-foreground">
                  {Math.round(pressureAltitude).toLocaleString()} ft
                </p>
              </div>
              <div className="text-center">
                <p className="text-[10px] text-muted-foreground uppercase tracking-wide">Density Alt</p>
                <p className="text-lg font-mono font-bold text-foreground">
                  {Math.round(densityAltitude).toLocaleString()} ft
                </p>
              </div>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-6">
        {/* Mobile stats */}
        <div className="md:hidden grid grid-cols-2 gap-3 mb-6">
          <div className="bg-card border border-border rounded-lg p-3 text-center">
            <p className="text-[10px] text-muted-foreground">Pressure Alt</p>
            <p className="text-sm font-mono font-bold text-foreground">{Math.round(pressureAltitude).toLocaleString()} ft</p>
          </div>
          <div className="bg-card border border-border rounded-lg p-3 text-center">
            <p className="text-[10px] text-muted-foreground">Density Alt</p>
            <p className="text-sm font-mono font-bold text-foreground">{Math.round(densityAltitude).toLocaleString()} ft</p>
          </div>
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Left column - Visualization */}
          <div className="lg:col-span-2 space-y-6">
            <div>
              <h2 className="text-sm font-semibold text-foreground mb-2 flex items-center gap-2">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                </svg>
                Altitude Visualization
              </h2>
              <AltitudeVisualizer
                trueAltitudeFt={elevation + 1000}
                airportElevationFt={elevation}
                pressureAltitudeFt={Math.round(pressureAltitude)}
                densityAltitudeFt={Math.round(densityAltitude)}
                pressureHPa={pressure}
                temperatureC={temperature}
                showMolecules={showMolecules}
                showConvectionLayer={showConvectionLayer}
                useMetric={useMetric}
                region={region}
              />
            </div>
          </div>

          {/* Right column - Controls & Info */}
          <div className="space-y-6">
            <Tabs defaultValue="controls" className="w-full">
              <TabsList className="grid w-full grid-cols-3">
                <TabsTrigger value="controls" className="text-xs">Controls</TabsTrigger>
                <TabsTrigger value="calculator" className="text-xs">Calculator</TabsTrigger>
                <TabsTrigger value="reference" className="text-xs">ISA Ref</TabsTrigger>
              </TabsList>

              <TabsContent value="controls" className="mt-4">
                <ControlsPanel
                  pressure={pressure}
                  temperature={temperature}
                  elevation={elevation}
                  humidity={humidity}
                  showMolecules={showMolecules}
                  showConvectionLayer={showConvectionLayer}
                  useMetric={useMetric}
                  region={region}
                  onPressureChange={setPressure}
                  onTemperatureChange={setTemperature}
                  onElevationChange={setElevation}
                  onHumidityChange={setHumidity}
                  onShowMoleculesChange={setShowMolecules}
                  onShowConvectionLayerChange={setShowConvectionLayer}
                  onUseMetricChange={setUseMetric}
                  onRegionChange={setRegion}
                  onResetToISA={handleResetToISA}
                />
              </TabsContent>

              <TabsContent value="calculator" className="mt-4">
                <FormulaCalculator
                  currentPressure={pressure}
                  currentTemperature={temperature}
                  currentElevation={elevation}
                  useMetric={useMetric}
                  onApplyToVisualization={handleCalculatorApply}
                />
              </TabsContent>

              <TabsContent value="reference" className="mt-4">
                <ISAReference
                  currentPressureHPa={pressure}
                  currentTemperature={temperature}
                  currentAltitude={elevation}
                  useMetric={useMetric}
                />
              </TabsContent>
            </Tabs>

            {/* Concept Cards */}
            <ConceptCards />
          </div>
        </div>

        {/* Summary explanation */}
        <div className="mt-8 bg-card border border-border rounded-lg p-6">
          <h2 className="text-sm font-semibold text-foreground mb-4">Understanding the Relationship</h2>
          <div className="grid md:grid-cols-3 gap-6 text-xs text-muted-foreground">
            <div>
              <h3 className="font-semibold text-foreground mb-2">The Problem</h3>
              <p>
                Atmospheric conditions vary constantly. An aircraft at 5,000 ft MSL on a hot day
                experiences very different air density than on a cold day at the same altitude.
                Pilots need a standardized way to predict aircraft behaviour.
              </p>
            </div>
            <div>
              <h3 className="font-semibold text-foreground mb-2">The Solution</h3>
              <p>
                Convert actual conditions to an equivalent altitude in the International Standard
                Atmosphere (ISA). This &quot;density altitude&quot; indicates the altitude at which
                the aircraft will behave as if it were flying in ISA conditions.
              </p>
            </div>
            <div>
              <h3 className="font-semibold text-foreground mb-2">The Takeaway</h3>
              <p>
                High pressure + low temperature = dense air. Low pressure + high temperature +
                humidity = less dense air. Always calculate density altitude before critical
                operations like takeoff and landing.
              </p>
            </div>
          </div>

          {/* Quick formula reminder */}
          <div className="mt-6 p-4 bg-muted/50 rounded-lg">
            <h3 className="font-semibold text-foreground text-xs mb-3">Quick Formulas</h3>
            <div className="grid md:grid-cols-2 gap-4 font-mono text-xs">
              <div>
                <p className="text-muted-foreground text-[10px] mb-1">Imperial (inHg):</p>
                <span className="font-semibold">PA</span> = Field Elevation + (29.92 - Pressure) × 1000
              </div>
              <div>
                <p className="text-muted-foreground text-[10px] mb-1">Metric (hPa):</p>
                <span className="font-semibold">PA</span> = Field Elevation + (1013.25 - Pressure) × 30
              </div>
            </div>
            <div className="mt-3 font-mono text-xs">
              <span className="font-semibold">DA</span> = PA + 120 × (OAT - ISA Temp at PA)
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-border bg-card mt-8">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <p className="text-xs text-muted-foreground text-center">
            Simulation for understanding altimetry concepts. Not for actual flight planning.
          </p>
        </div>
      </footer>
    </div>
  );
}
