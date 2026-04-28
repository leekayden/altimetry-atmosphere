"use client";

import { useState, useMemo, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

interface FormulaCalculatorProps {
  currentPressure: number; // hPa
  currentTemperature: number;
  currentElevation: number;
  useMetric: boolean;
  onApplyToVisualization: (pressure: number, temperature: number, elevation: number) => void;
}

// Conversion functions
const hPaToInHg = (hPa: number) => hPa / 33.8639;
const inHgToHPa = (inHg: number) => inHg * 33.8639;

export function FormulaCalculator({
  currentPressure = 1013.25,
  currentTemperature = 15,
  currentElevation = 0,
  useMetric = false,
  onApplyToVisualization,
}: FormulaCalculatorProps) {
  // Internal state for calculator inputs with safe defaults
  const [elevation, setElevation] = useState(() => (currentElevation ?? 0).toString());
  const [pressure, setPressure] = useState(() => 
    useMetric ? (currentPressure ?? 1013.25).toFixed(0) : hPaToInHg(currentPressure ?? 1013.25).toFixed(2)
  );
  const [temperature, setTemperature] = useState(() => (currentTemperature ?? 15).toString());
  const [showSteps, setShowSteps] = useState(true);

  // Sync with parent when values change externally
  useEffect(() => {
    if (currentElevation !== undefined) setElevation(currentElevation.toString());
    if (currentPressure !== undefined) {
      setPressure(useMetric ? currentPressure.toFixed(0) : hPaToInHg(currentPressure).toFixed(2));
    }
    if (currentTemperature !== undefined) setTemperature(currentTemperature.toString());
  }, [currentPressure, currentTemperature, currentElevation, useMetric]);

  // Parse values
  const elevNum = parseFloat(elevation) || 0;
  const pressureNum = parseFloat(pressure) || (useMetric ? 1013 : 29.92);
  const tempNum = parseFloat(temperature) || 15;
  
  // Convert pressure based on unit system
  const pressureInHg = useMetric ? hPaToInHg(pressureNum) : pressureNum;
  const pressureHPa = useMetric ? pressureNum : inHgToHPa(pressureNum);

  // Calculate Pressure Altitude
  // Imperial: PA = Field Elev + (29.92 - Pressure in inHg) × 1000
  // Metric: PA = Field Elev + (1013.25 - Pressure in hPa) × 30
  const pressureAltitude = useMemo(() => {
    if (useMetric) {
      return elevNum + (1013.25 - pressureHPa) * 30;
    } else {
      return elevNum + (29.92 - pressureInHg) * 1000;
    }
  }, [elevNum, pressureInHg, pressureHPa, useMetric]);

  // Calculate ISA temperature at pressure altitude
  // ISA temp at sea level = 15°C, decreases 2°C per 1000ft
  const isaTemperature = useMemo(() => {
    return 15 - (pressureAltitude / 1000) * 2;
  }, [pressureAltitude]);

  // Calculate Density Altitude
  // DA = PA + 120 × (OAT - ISA Temperature)
  const densityAltitude = useMemo(() => {
    return pressureAltitude + 120 * (tempNum - isaTemperature);
  }, [pressureAltitude, tempNum, isaTemperature]);

  const handleApply = () => {
    const hPaValue = useMetric ? pressureNum : inHgToHPa(pressureNum);
    onApplyToVisualization(hPaValue, tempNum, elevNum);
  };

  const pressureUnit = useMetric ? "hPa" : "inHg";
  const standardPressure = useMetric ? "1013.25" : "29.92";
  const multiplier = useMetric ? "30" : "1000";

  return (
    <div className="bg-card border border-border rounded-lg p-4">
      <h3 className="text-sm font-semibold text-foreground mb-4 flex items-center gap-2">
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 7h6m0 10v-3m-3 3h.01M9 17h.01M9 14h.01M12 14h.01M15 11h.01M12 11h.01M9 11h.01M7 21h10a2 2 0 002-2V5a2 2 0 00-2-2H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
        </svg>
        PA & DA Calculator
      </h3>

      {/* Input fields */}
      <div className="space-y-3 mb-4">
        <div>
          <Label htmlFor="elevation" className="text-xs text-muted-foreground">
            Airport/Field Elevation (ft MSL)
          </Label>
          <Input
            id="elevation"
            type="number"
            value={elevation}
            onChange={(e) => setElevation(e.target.value)}
            className="mt-1 font-mono"
            placeholder="e.g., 100"
          />
        </div>

        <div>
          <Label htmlFor="pressure" className="text-xs text-muted-foreground">
            Atmospheric Pressure ({pressureUnit})
          </Label>
          <Input
            id="pressure"
            type="number"
            step={useMetric ? "1" : "0.01"}
            value={pressure}
            onChange={(e) => setPressure(e.target.value)}
            className="mt-1 font-mono"
            placeholder={useMetric ? "e.g., 1013" : "e.g., 29.92"}
          />
        </div>

        <div>
          <Label htmlFor="temperature" className="text-xs text-muted-foreground">
            Outside Air Temperature (°C)
          </Label>
          <Input
            id="temperature"
            type="number"
            value={temperature}
            onChange={(e) => setTemperature(e.target.value)}
            className="mt-1 font-mono"
            placeholder="e.g., 15"
          />
        </div>
      </div>

      {/* Toggle for step-by-step */}
      <Button
        variant="outline"
        size="sm"
        onClick={() => setShowSteps(!showSteps)}
        className="w-full mb-4 text-xs"
      >
        {showSteps ? "Hide" : "Show"} Step-by-Step Calculation
      </Button>

      {/* Formulas and calculations */}
      {showSteps && (
        <div className="space-y-4 text-sm">
          {/* Pressure Altitude Formula */}
          <div className="bg-muted/50 border border-border rounded-lg p-3">
            <h4 className="font-semibold text-foreground text-xs mb-2">
              Step 1: Pressure Altitude (PA)
            </h4>
            <div className="bg-card rounded p-2 mb-2 font-mono text-xs">
              <p className="text-muted-foreground">Formula:</p>
              <p className="text-foreground font-semibold">
                PA = Field Elev + ({standardPressure} - Pressure) × {multiplier}
              </p>
            </div>
            <div className="font-mono text-xs space-y-1">
              <p className="text-muted-foreground">Calculation:</p>
              {useMetric ? (
                <>
                  <p>PA = {elevNum.toLocaleString()} + (1013.25 - {pressureHPa.toFixed(0)}) × 30</p>
                  <p>PA = {elevNum.toLocaleString()} + ({(1013.25 - pressureHPa).toFixed(2)}) × 30</p>
                  <p>PA = {elevNum.toLocaleString()} + {((1013.25 - pressureHPa) * 30).toLocaleString()}</p>
                </>
              ) : (
                <>
                  <p>PA = {elevNum.toLocaleString()} + (29.92 - {pressureInHg.toFixed(2)}) × 1000</p>
                  <p>PA = {elevNum.toLocaleString()} + ({(29.92 - pressureInHg).toFixed(2)}) × 1000</p>
                  <p>PA = {elevNum.toLocaleString()} + {((29.92 - pressureInHg) * 1000).toLocaleString()}</p>
                </>
              )}
              <p className="text-foreground font-bold">
                PA = {Math.round(pressureAltitude).toLocaleString()} ft
              </p>
            </div>
          </div>

          {/* ISA Temperature */}
          <div className="bg-muted/50 border border-border rounded-lg p-3">
            <h4 className="font-semibold text-foreground text-xs mb-2">
              Step 2: ISA Temperature at PA
            </h4>
            <div className="bg-card rounded p-2 mb-2 font-mono text-xs">
              <p className="text-muted-foreground">Formula (Lapse Rate: 2°C/1000ft):</p>
              <p className="text-foreground font-semibold">
                ISA Temp = 15°C - (PA ÷ 1000) × 2°C
              </p>
            </div>
            <div className="font-mono text-xs space-y-1">
              <p className="text-muted-foreground">Calculation:</p>
              <p>ISA Temp = 15 - ({Math.round(pressureAltitude).toLocaleString()} ÷ 1000) × 2</p>
              <p>ISA Temp = 15 - ({(pressureAltitude / 1000).toFixed(2)}) × 2</p>
              <p className="text-foreground font-bold">
                ISA Temp = {isaTemperature.toFixed(1)}°C
              </p>
            </div>
          </div>

          {/* Density Altitude Formula */}
          <div className="bg-muted/50 border border-border rounded-lg p-3">
            <h4 className="font-semibold text-foreground text-xs mb-2">
              Step 3: Density Altitude (DA)
            </h4>
            <div className="bg-card rounded p-2 mb-2 font-mono text-xs">
              <p className="text-muted-foreground">Formula:</p>
              <p className="text-foreground font-semibold">
                DA = PA + 120 × (OAT - ISA Temp)
              </p>
            </div>
            <div className="font-mono text-xs space-y-1">
              <p className="text-muted-foreground">Calculation:</p>
              <p>DA = {Math.round(pressureAltitude).toLocaleString()} + 120 × ({tempNum} - {isaTemperature.toFixed(1)})</p>
              <p>DA = {Math.round(pressureAltitude).toLocaleString()} + 120 × {(tempNum - isaTemperature).toFixed(1)}</p>
              <p>DA = {Math.round(pressureAltitude).toLocaleString()} + {Math.round(120 * (tempNum - isaTemperature)).toLocaleString()}</p>
              <p className="text-foreground font-bold">
                DA = {Math.round(densityAltitude).toLocaleString()} ft
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Results summary */}
      <div className="mt-4 grid grid-cols-2 gap-3">
        <div className="bg-muted/50 rounded-lg p-3 text-center border border-border">
          <p className="text-[10px] text-muted-foreground uppercase tracking-wide">Pressure Altitude</p>
          <p className="text-xl font-mono font-bold text-foreground">
            {Math.round(pressureAltitude).toLocaleString()}
          </p>
          <p className="text-[10px] text-muted-foreground">feet</p>
        </div>
        <div className="bg-muted/50 rounded-lg p-3 text-center border border-border">
          <p className="text-[10px] text-muted-foreground uppercase tracking-wide">Density Altitude</p>
          <p className="text-xl font-mono font-bold text-foreground">
            {Math.round(densityAltitude).toLocaleString()}
          </p>
          <p className="text-[10px] text-muted-foreground">feet</p>
        </div>
      </div>

      <Button onClick={handleApply} className="w-full mt-4">
        Apply to Visualization
      </Button>
    </div>
  );
}
