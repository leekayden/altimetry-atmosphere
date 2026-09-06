"use client";

import { useMemo, type CSSProperties } from "react";

interface AltitudeVisualizerProps {
  trueAltitudeFt: number;
  airportElevationFt: number;
  pressureAltitudeFt: number;
  densityAltitudeFt: number;
  pressureHPa: number;
  temperatureC: number;
  showMolecules: boolean;
  showConvectionLayer: boolean;
  useMetric: boolean;
  region: "equator" | "midlatitude" | "polar";
}

type ConvectionParticle = {
  x: number;
  bottom: number;
  size: number;
  delay: number;
  duration: number;
  rise: number;
  opacity: number;
};

type ConvectionColumn = {
  x: number;
  width: number;
  opacity: number;
};

const hashSeed = (...parts: Array<string | number | boolean>) => {
  let hash = 2166136261;

  for (const part of parts) {
    const text = String(part);

    for (let index = 0; index < text.length; index++) {
      hash ^= text.charCodeAt(index);
      hash = Math.imul(hash, 16777619);
    }
  }

  return hash >>> 0;
};

const createRng = (seed: number) => {
  let state = seed || 1;

  return () => {
    state ^= state << 13;
    state ^= state >>> 17;
    state ^= state << 5;
    return (state >>> 0) / 4294967296;
  };
};

export function AltitudeVisualizer({
  trueAltitudeFt,
  airportElevationFt,
  pressureAltitudeFt,
  densityAltitudeFt,
  pressureHPa,
  temperatureC,
  showMolecules,
  showConvectionLayer,
  useMetric,
  region,
}: AltitudeVisualizerProps) {
  const maxAlt = 60000;
  const minAlt = -2000;
  const range = maxAlt - minAlt;

  const getPosition = (alt: number) => {
    const clamped = Math.max(minAlt, Math.min(maxAlt, alt));
    return ((maxAlt - clamped) / range) * 100;
  };

  // Tropopause height varies by region
  const tropopauseHeight = useMemo(() => {
    switch (region) {
      case "equator": return 55000;
      case "midlatitude": return 36000;
      case "polar": return 25000;
    }
  }, [region]);

  const convectionTopHeight = useMemo(() => {
    const regionalTop =
      region === "equator"
        ? 48000
        : region === "midlatitude"
          ? 30000
          : 18000;

    const temperatureLift = (temperatureC - 15) * 120;
    return Math.min(
      tropopauseHeight - 1500,
      Math.max(airportElevationFt + 4000, regionalTop + temperatureLift)
    );
  }, [airportElevationFt, region, temperatureC, tropopauseHeight]);

  // Convert hPa to inHg for display if needed
  const pressureInHg = pressureHPa / 33.8639;
  const pressureDisplay = useMetric
    ? `${pressureHPa.toFixed(0)} hPa`
    : `${pressureInHg.toFixed(2)}" Hg`;

  const pressureAtAlt = useMemo(() => {
    if (useMetric) {
      return [
        { alt: 50000, pressure: "116 hPa" },
        { alt: 36000, pressure: "226 hPa" },
        { alt: 18000, pressure: "506 hPa" },
        { alt: 10000, pressure: "697 hPa" },
        { alt: 5000, pressure: "843 hPa" },
        { alt: 0, pressure: "1013 hPa" },
      ];
    }
    return [
      { alt: 50000, pressure: "3.44\"" },
      { alt: 36000, pressure: "6.68\"" },
      { alt: 18000, pressure: "14.96\"" },
      { alt: 10000, pressure: "20.58\"" },
      { alt: 5000, pressure: "24.92\"" },
      { alt: 0, pressure: "29.92\"" },
    ];
  }, [useMetric]);

  const aglFt = trueAltitudeFt - airportElevationFt;

  // Generate molecules with density distribution based on altitude
  // More molecules at lower altitudes (higher pressure/density)
  // Exponential decrease with altitude to match real atmosphere
  const molecules = useMemo(() => {
    if (!showMolecules) return [];

    const rng = createRng(hashSeed("molecules", region, temperatureC, pressureHPa, airportElevationFt));
    const mols: { x: number; y: number; size: number; delay: number }[] = [];
    const totalMolecules = 150;

    for (let i = 0; i < totalMolecules; i++) {
      // Use exponential distribution - density roughly halves every 18,000 ft
      // This means most molecules should be in the lower portion
      const rawY = rng();
      // Stronger exponential bias: cube root pushes more toward bottom (lower altitude = higher y%)
      const biasedY = Math.pow(rawY, 0.35);
      const y = biasedY * 100;

      mols.push({
        x: rng() * 100,
        y: Math.min(98, y),
        size: 0.12 + rng() * 0.15,
        delay: rng() * 4,
      });
    }
    return mols;
  }, [airportElevationFt, pressureHPa, region, showMolecules, temperatureC]);

  const convectionProfile = useMemo(() => {
    const regionEnergy =
      region === "equator"
        ? 1
        : region === "midlatitude"
          ? 0.68
          : 0.42;

    const temperatureBoost = Math.max(0.8, Math.min(1.35, 1 + (temperatureC - 15) / 60));
    const energy = regionEnergy * temperatureBoost;

    return {
      energy,
      layerOpacity: 0.12 + energy * 0.2,
      plumeCount: Math.max(2, Math.round(2 + energy * 4)),
      updraftCount: Math.max(5, Math.round(6 + energy * 8)),
      downdraftCount: Math.max(3, Math.round(3 + energy * 5)),
      updraftRise: 48 + energy * 120,
      downdraftSink: 22 + energy * 76,
      cycleSeconds: Math.max(3.2, 6.5 - energy * 2.4),
    };
  }, [region, temperatureC]);

  const convectionColumns = useMemo<ConvectionColumn[]>(() => {
    const rng = createRng(hashSeed("columns", region, temperatureC, airportElevationFt));
    const columnCount = convectionProfile.plumeCount;

    return Array.from({ length: columnCount }, (_, index) => {
      const laneBase = 16 + (index / Math.max(1, columnCount - 1)) * 68;
      const laneJitter = (index % 2 === 0 ? -1 : 1) * (2 + rng() * 3);

      return {
        x: Math.max(10, Math.min(88, laneBase + laneJitter)),
        width: 10 + convectionProfile.energy * 4 + (index % 2),
        opacity: 0.14 + convectionProfile.energy * 0.22,
      };
    });
  }, [convectionProfile]);

  const convectionParticles = useMemo(() => {
    const updraftRng = createRng(hashSeed("updrafts", region, temperatureC, airportElevationFt));
    const downdraftRng = createRng(hashSeed("downdrafts", region, temperatureC, airportElevationFt));

    const makeParticle = (direction: "up" | "down", index: number) => {
      const laneCount = Math.max(2, convectionProfile.plumeCount);
      const lane = 16 + (index % laneCount) * (68 / Math.max(1, laneCount - 1));
      const rng = direction === "up" ? updraftRng : downdraftRng;
      const laneOffset = (rng() - 0.5) * (direction === "up" ? 5 : 7);
      const sizeBase = direction === "up" ? 0.16 : 0.14;
      const riseBase = direction === "up" ? convectionProfile.updraftRise : convectionProfile.downdraftSink;

      return {
        x: Math.max(8, Math.min(90, lane + laneOffset)),
        bottom:
          direction === "up"
            ? 4 + rng() * 18
            : 42 + rng() * 36,
        size: sizeBase + rng() * 0.14 + convectionProfile.energy * 0.06,
        delay: rng() * 3.5,
        duration: convectionProfile.cycleSeconds - rng() * 0.9 + (direction === "down" ? 0.8 : 0),
        rise: riseBase * (0.72 + rng() * 0.4),
        opacity:
          direction === "up"
            ? 0.5 + convectionProfile.energy * 0.3
            : 0.34 + convectionProfile.energy * 0.2,
      } satisfies ConvectionParticle;
    };

    const updrafts = Array.from({ length: convectionProfile.updraftCount }, (_, index) =>
      makeParticle("up", index)
    );
    const downdrafts = Array.from({ length: convectionProfile.downdraftCount }, (_, index) =>
      makeParticle("down", index + 1)
    );

    return { updrafts, downdrafts };
  }, [convectionProfile]);

  return (
    <div className="relative w-full h-162.5 bg-linear-to-b from-neutral-950 via-neutral-800 to-neutral-600 rounded-lg overflow-hidden border border-border">
      {/* Convection / heating layer */}
      {showConvectionLayer && (
        <div
          className="absolute left-0 right-0 pointer-events-none overflow-hidden z-10"
          style={{
            top: `${getPosition(convectionTopHeight)}%`,
            height: `${getPosition(airportElevationFt) - getPosition(convectionTopHeight)}%`,
          }}
        >
          <div
            className="absolute inset-0 bg-linear-to-t from-amber-500/30 via-orange-400/12 to-transparent"
            style={{ opacity: convectionProfile.layerOpacity }}
          />
          <div className="absolute inset-x-0 bottom-0 h-24 bg-[radial-gradient(circle_at_50%_100%,rgba(251,191,36,0.38),transparent_72%)]" />

          {convectionColumns.map((column, index) => (
            <div
              key={`column-${index}`}
              className="absolute inset-y-0 rounded-full bg-linear-to-t from-amber-400/35 via-orange-300/12 to-transparent blur-2xl"
              style={{
                left: `${column.x}%`,
                width: `${column.width}%`,
                opacity: column.opacity,
              }}
            />
          ))}

          <div className="absolute left-4 top-4 rounded bg-black/35 px-2 py-1 text-[9px] font-mono text-white/85 backdrop-blur-sm">
            Rising convection is deeper and faster at the equator
          </div>
        </div>
      )}

      {/* Stratosphere label */}
      <div
        className="absolute left-2 text-[10px] text-white/50 font-mono z-10"
        style={{ top: `${getPosition(tropopauseHeight + 5000)}%` }}
      >
        Stratosphere
      </div>

      {/* Tropopause boundary */}
      <div
        className="absolute left-0 right-0 border-t-2 border-dashed border-white/40 z-20"
        style={{ top: `${getPosition(tropopauseHeight)}%` }}
      >
        <div className="absolute left-1/2 -translate-x-1/2 -top-4 bg-neutral-800/90 px-2 py-0.5 rounded text-[9px] text-white/80 font-mono whitespace-nowrap">
          Tropopause: {tropopauseHeight.toLocaleString()} ft ({region === "equator" ? "Equator" : region === "midlatitude" ? "Mid-latitude" : "Polar"})
        </div>
      </div>

      {/* Troposphere label */}
      <div
        className="absolute left-2 text-[10px] text-white/60 font-mono z-10"
        style={{ top: `${getPosition(tropopauseHeight - 10000)}%` }}
      >
        Troposphere
      </div>

      {/* Convection parcels showing thermal circulation */}
      {showConvectionLayer && convectionParticles.updrafts.map((particle, index) => (
        <div
          key={`updraft-${index}`}
          className="absolute z-20 rounded-full bg-amber-300 shadow-[0_0_14px_rgba(251,191,36,0.55)]"
          style={{
            left: `${particle.x}%`,
            bottom: `${particle.bottom}%`,
            width: `${particle.size}rem`,
            height: `${particle.size}rem`,
            opacity: particle.opacity,
            animation: `convectionRise ${particle.duration}s ease-in-out infinite`,
            animationDelay: `${particle.delay}s`,
            ['--convection-rise' as string]: `${particle.rise}px`,
          } as CSSProperties}
        />
      ))}

      {showConvectionLayer && convectionParticles.downdrafts.map((particle, index) => (
        <div
          key={`downdraft-${index}`}
          className="absolute z-20 rounded-full bg-slate-200 shadow-[0_0_12px_rgba(226,232,240,0.4)]"
          style={{
            left: `${particle.x}%`,
            bottom: `${particle.bottom}%`,
            width: `${particle.size}rem`,
            height: `${particle.size}rem`,
            opacity: particle.opacity,
            animation: `convectionSink ${particle.duration}s ease-in-out infinite`,
            animationDelay: `${particle.delay}s`,
            ['--convection-sink' as string]: `${particle.rise}px`,
          } as CSSProperties}
        />
      ))}

      {/* Altitude scale */}
      <div className="absolute right-2 top-0 h-full flex flex-col justify-between py-4 text-[9px] text-white/80 font-mono z-10">
        <span>60,000 ft</span>
        <span>50,000 ft</span>
        <span>40,000 ft</span>
        <span>30,000 ft</span>
        <span>20,000 ft</span>
        <span>10,000 ft</span>
        <span>Sea Level</span>
      </div>

      {/* Horizontal grid lines */}
      {[60000, 50000, 40000, 30000, 20000, 10000, 0].map((alt) => (
        <div
          key={alt}
          className="absolute left-0 right-0 border-t border-white/10"
          style={{ top: `${getPosition(alt)}%` }}
        />
      ))}

      {/* Pressure scale on left */}
      <div className="absolute left-14 top-0 h-full flex flex-col justify-between py-4 text-[9px] text-white/50 font-mono z-10">
        {pressureAtAlt.map(({ alt, pressure }) => (
          <div key={alt} className="flex items-center gap-1">
            <span className="text-white/60">{pressure}</span>
          </div>
        ))}
      </div>

      {/* Ground/Terrain */}
      <div
        className="absolute left-0 right-0 bottom-0 bg-linear-to-t from-neutral-800 via-neutral-700 to-neutral-600"
        style={{ height: `${100 - getPosition(airportElevationFt)}%` }}
      >
        <div className="absolute inset-x-0 top-0 h-2 bg-linear-to-b from-neutral-500/50 to-transparent" />
        <div className="absolute bottom-2 left-1/2 -translate-x-1/2 text-white/80 text-[10px] font-mono flex items-center gap-2">
          <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 24 24">
            <path d="M21 16v-2l-8-5V3.5c0-.83-.67-1.5-1.5-1.5S10 2.67 10 3.5V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5l8 2.5z" />
          </svg>
          <span>Elev: {airportElevationFt.toLocaleString()} ft MSL</span>
        </div>
      </div>

      {/* Sea Level marker */}
      <div
        className="absolute left-0 right-0 border-t-2 border-white/60 z-20"
        style={{ top: `${getPosition(0)}%` }}
      >
        <span className="absolute right-16 -top-3 text-[9px] text-white font-mono bg-neutral-800/70 px-1 rounded">
          MSL
        </span>
      </div>

      {/* ISA Standard marker at sea level */}
      <div
        className="absolute left-20 right-20 z-20"
        style={{ top: `${getPosition(0)}%` }}
      >
        <div className="text-[8px] text-white/70 font-mono text-center mt-1">
          ISA: {useMetric ? "1013.25 hPa" : "29.92\""} / 15°C
        </div>
      </div>

      {/* True Altitude marker */}
      <div
        className="absolute left-16 z-30 transition-all duration-300"
        style={{ top: `${getPosition(trueAltitudeFt)}%` }}
      >
        <div className="flex items-center gap-2">
          <div className="w-24 h-0.5 bg-white" />
          <div className="bg-white text-neutral-900 text-[9px] px-2 py-1 rounded font-mono whitespace-nowrap">
            True: {trueAltitudeFt.toLocaleString()} ft
          </div>
        </div>
      </div>

      {/* AGL marker */}
      {aglFt > 0 && (
        <div
          className="absolute left-24 z-20"
          style={{
            top: `${getPosition(trueAltitudeFt)}%`,
            height: `${getPosition(airportElevationFt) - getPosition(trueAltitudeFt)}%`
          }}
        >
          <div className="h-full w-0.5 bg-white/50" />
          <div className="absolute top-1/2 left-2 -translate-y-1/2 bg-neutral-600 text-white text-[8px] px-1.5 py-0.5 rounded font-mono whitespace-nowrap">
            AGL: {aglFt.toLocaleString()} ft
          </div>
        </div>
      )}

      {/* Pressure Altitude marker */}
      <div
        className="absolute right-24 z-30 transition-all duration-300"
        style={{ top: `${getPosition(pressureAltitudeFt)}%` }}
      >
        <div className="flex items-center gap-2 flex-row-reverse">
          <div className="w-20 h-0.5 bg-neutral-400" />
          <div className="bg-neutral-400 text-neutral-900 text-[9px] px-2 py-1 rounded font-mono whitespace-nowrap">
            PA: {pressureAltitudeFt.toLocaleString()} ft
          </div>
        </div>
      </div>

      {/* Density Altitude marker */}
      <div
        className="absolute right-24 z-30 transition-all duration-300"
        style={{ top: `${getPosition(densityAltitudeFt)}%` }}
      >
        <div className="flex items-center gap-2 flex-row-reverse mt-7">
          <div className="w-16 h-0.5 bg-neutral-300" />
          <div className="bg-neutral-300 text-neutral-900 text-[9px] px-2 py-1 rounded font-mono whitespace-nowrap">
            DA: {densityAltitudeFt.toLocaleString()} ft
          </div>
        </div>
      </div>

      {/* Air molecule visualization - density varies by altitude */}
      {showMolecules && (
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          {molecules.map((mol, i) => (
            <div
              key={i}
              className="absolute rounded-full bg-white/25"
              style={{
                left: `${mol.x}%`,
                top: `${mol.y}%`,
                width: `${mol.size}rem`,
                height: `${mol.size}rem`,
                animation: `float ${3 + mol.delay}s ease-in-out infinite`,
                animationDelay: `${mol.delay}s`,
              }}
            />
          ))}
        </div>
      )}

      {/* Legend */}
      <div className="absolute bottom-4 right-4 bg-black/60 backdrop-blur-sm rounded-lg p-2.5 text-[9px] font-mono z-30">
        <div className="text-white/90 font-semibold mb-1.5">Legend</div>
        <div className="flex flex-col gap-1">
          <div className="flex items-center gap-2">
            <div className="w-3 h-0.5 bg-white" />
            <span className="text-white/80">True Alt (MSL)</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-0.5 bg-white/50" />
            <span className="text-white/80">AGL</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-0.5 bg-neutral-400" />
            <span className="text-white/80">Pressure Alt</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-0.5 bg-neutral-300" />
            <span className="text-white/80">Density Alt</span>
          </div>
          <div className="flex items-center gap-2 mt-1 pt-1 border-t border-white/20">
            <div className="w-3 border-t border-dashed border-white/40" />
            <span className="text-white/80">Tropopause</span>
          </div>
          <div className="flex items-center gap-2">
            <svg className="w-3 h-3 text-white/40" fill="currentColor" viewBox="0 0 24 24">
              <path d="M12 4l-8 8h5v8h6v-8h5z" />
            </svg>
            <span className="text-white/80">Convection</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-sm bg-linear-to-t from-amber-500/80 to-orange-300/20" />
            <span className="text-white/80">Convection Layer</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-2.5 h-2.5 rounded-full bg-amber-300 shadow-[0_0_10px_rgba(251,191,36,0.5)]" />
            <span className="text-white/80">Updraft parcels</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-2.5 h-2.5 rounded-full bg-slate-200 shadow-[0_0_10px_rgba(226,232,240,0.35)]" />
            <span className="text-white/80">Downdraft parcels</span>
          </div>
        </div>
      </div>

      <style jsx>{`
        @keyframes float {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-6px); }
        }
        @keyframes convectionRise {
          0%, 100% { transform: translateY(0) scale(0.92); }
          50% { transform: translateY(calc(-1 * var(--convection-rise))) scale(1.08); }
        }
        @keyframes convectionSink {
          0%, 100% { transform: translateY(0) scale(0.94); }
          50% { transform: translateY(var(--convection-sink)) scale(1.05); }
        }
      `}</style>
    </div>
  );
}
