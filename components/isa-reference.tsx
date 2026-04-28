"use client";

import { useMemo } from "react";

interface ISAReferenceProps {
  currentPressureHPa: number;
  currentTemperature: number;
  currentAltitude: number;
  useMetric: boolean;
}

// Conversion
const hPaToInHg = (hPa: number) => hPa / 33.8639;

export function ISAReference({
  currentPressureHPa,
  currentTemperature,
  currentAltitude,
  useMetric,
}: ISAReferenceProps) {
  const isaLevels = useMemo(() => [
    { altitude: 0, pressureHPa: 1013.25, temp: 15 },
    { altitude: 1000, pressureHPa: 977, temp: 13 },
    { altitude: 2000, pressureHPa: 942, temp: 11 },
    { altitude: 3000, pressureHPa: 908, temp: 9 },
    { altitude: 5000, pressureHPa: 843, temp: 5 },
    { altitude: 10000, pressureHPa: 697, temp: -5 },
    { altitude: 18000, pressureHPa: 506, temp: -21 },
  ], []);

  const isaAtCurrentAlt = useMemo(() => {
    const tempAtAlt = 15 - (currentAltitude / 1000) * 2;
    // Barometric formula approximation
    const pressureAtAltHPa = 1013.25 * Math.pow(1 - (currentAltitude * 0.0000225577), 5.25588);
    return { temp: tempAtAlt, pressureHPa: pressureAtAltHPa };
  }, [currentAltitude]);

  const tempDeviation = currentTemperature - isaAtCurrentAlt.temp;
  const pressureDeviationHPa = currentPressureHPa - isaAtCurrentAlt.pressureHPa;

  const formatPressure = (hPa: number) => {
    if (useMetric) {
      return `${hPa.toFixed(0)} hPa`;
    }
    return `${hPaToInHg(hPa).toFixed(2)}"`;
  };

  return (
    <div className="bg-card border border-border rounded-lg p-4">
      <h3 className="text-sm font-semibold text-foreground mb-3 flex items-center gap-2">
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
        </svg>
        ISA Standard Reference
      </h3>

      {/* ISA Description */}
      <div className="bg-muted/50 rounded-lg p-3 mb-4 text-xs text-muted-foreground">
        <p className="font-semibold text-foreground mb-1">International Standard Atmosphere (ISA)</p>
        <p>A standardized model of atmospheric conditions used for calibrating instruments and comparing aircraft performance.</p>
      </div>

      {/* ISA Baseline */}
      <div className="grid grid-cols-2 gap-2 mb-4">
        <div className="bg-muted/30 border border-border rounded p-2">
          <p className="text-[10px] text-muted-foreground">Sea Level Pressure</p>
          <p className="text-sm font-mono font-semibold text-foreground">
            {useMetric ? "1013.25 hPa" : "29.92\" Hg"}
          </p>
          <p className="text-[9px] text-muted-foreground">
            {useMetric ? "(29.92\" Hg)" : "(1013.25 hPa)"}
          </p>
        </div>
        <div className="bg-muted/30 border border-border rounded p-2">
          <p className="text-[10px] text-muted-foreground">Sea Level Temp</p>
          <p className="text-sm font-mono font-semibold text-foreground">15°C</p>
          <p className="text-[9px] text-muted-foreground">59°F</p>
        </div>
      </div>

      {/* ISA Lapse Rates */}
      <div className="mb-4">
        <h4 className="text-xs font-semibold text-foreground mb-2">Standard Lapse Rates</h4>
        <div className="grid grid-cols-2 gap-2 text-xs">
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-neutral-400" />
            <span className="text-muted-foreground">Temperature:</span>
            <span className="font-mono text-foreground">-2°C / 1000 ft</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-neutral-600" />
            <span className="text-muted-foreground">Pressure:</span>
            <span className="font-mono text-foreground">~1&quot; / 1000 ft</span>
          </div>
        </div>
      </div>

      {/* ISA Table */}
      <div className="mb-4">
        <h4 className="text-xs font-semibold text-foreground mb-2">ISA Values by Altitude</h4>
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr className="bg-muted/50">
                <th className="px-2 py-1 text-left font-semibold">Altitude</th>
                <th className="px-2 py-1 text-left font-semibold">Pressure</th>
                <th className="px-2 py-1 text-left font-semibold">Temp</th>
              </tr>
            </thead>
            <tbody>
              {isaLevels.map((level) => (
                <tr key={level.altitude} className="border-b border-border/50">
                  <td className="px-2 py-1 font-mono">{level.altitude.toLocaleString()} ft</td>
                  <td className="px-2 py-1 font-mono">{formatPressure(level.pressureHPa)}</td>
                  <td className="px-2 py-1 font-mono">{level.temp}°C</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Current Deviation from ISA */}
      <div className="bg-muted/30 rounded-lg p-3 border border-border">
        <h4 className="text-xs font-semibold text-foreground mb-2">
          Current Deviation from ISA (at {currentAltitude.toLocaleString()} ft)
        </h4>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <p className="text-[10px] text-muted-foreground">Temperature Deviation</p>
            <p className="text-sm font-mono font-semibold text-foreground">
              {tempDeviation > 0 ? '+' : ''}{tempDeviation.toFixed(1)}°C
            </p>
            <p className="text-[9px] text-muted-foreground">
              ISA: {isaAtCurrentAlt.temp.toFixed(1)}°C | Actual: {currentTemperature}°C
            </p>
          </div>
          <div>
            <p className="text-[10px] text-muted-foreground">Pressure Deviation</p>
            <p className="text-sm font-mono font-semibold text-foreground">
              {pressureDeviationHPa > 0 ? '+' : ''}{formatPressure(pressureDeviationHPa)}
            </p>
            <p className="text-[9px] text-muted-foreground">
              ISA: {formatPressure(isaAtCurrentAlt.pressureHPa)} | Actual: {formatPressure(currentPressureHPa)}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
