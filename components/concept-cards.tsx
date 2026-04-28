"use client";

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

export function ConceptCards() {
  return (
    <div className="bg-card border border-border rounded-lg p-4">
      <h3 className="text-sm font-semibold text-foreground mb-3 flex items-center gap-2">
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
        </svg>
        Concepts
      </h3>

      <Accordion type="single" collapsible className="w-full">
        <AccordionItem value="altitude-types">
          <AccordionTrigger className="text-xs">Types of Altitude</AccordionTrigger>
          <AccordionContent className="text-xs text-muted-foreground space-y-2">
            <div className="bg-muted/50 p-2 rounded border border-border">
              <p className="font-semibold text-foreground">MSL (Mean Sea Level)</p>
              <p>Altitude measured from average sea level. Used for terrain clearance and airspace.</p>
            </div>
            <div className="bg-muted/50 p-2 rounded border border-border">
              <p className="font-semibold text-foreground">AGL (Above Ground Level)</p>
              <p>Altitude measured from the ground directly below. AGL = MSL - Ground Elevation.</p>
            </div>
            <div className="bg-muted/50 p-2 rounded border border-border">
              <p className="font-semibold text-foreground">Pressure Altitude (PA)</p>
              <p>Altitude indicated when altimeter is set to standard pressure (29.92&quot; / 1013.25 hPa). Corrects for non-standard pressure.</p>
            </div>
            <div className="bg-muted/50 p-2 rounded border border-border">
              <p className="font-semibold text-foreground">Density Altitude (DA)</p>
              <p>PA corrected for non-standard temperature. Represents the altitude at which the aircraft &quot;feels&quot; it is flying based on air density.</p>
            </div>
          </AccordionContent>
        </AccordionItem>

        <AccordionItem value="ideal-gas-law">
          <AccordionTrigger className="text-xs">Ideal Gas Law & Air Density</AccordionTrigger>
          <AccordionContent className="text-xs text-muted-foreground space-y-3">
            <p>The Ideal Gas Law explains how pressure, volume, and temperature relate:</p>
            <div className="bg-muted/50 p-3 rounded font-mono text-center border border-border">
              <span className="text-base font-semibold text-foreground">PV = nRT</span>
            </div>
            <p>Rearranging for density (ρ = m/V), we get:</p>
            <div className="bg-muted/50 p-3 rounded border border-border">
              <div className="flex items-center justify-center gap-2 text-foreground">
                <span className="text-base font-mono">ρ</span>
                <span className="text-lg">∝</span>
                <div className="flex flex-col items-center">
                  <span className="text-base font-mono font-semibold border-b border-foreground px-2">P</span>
                  <span className="text-base font-mono font-semibold px-2">T</span>
                </div>
              </div>
              <p className="text-[10px] text-muted-foreground text-center mt-2">
                Density is directly proportional to Pressure, inversely proportional to Temperature
              </p>
            </div>
            <ul className="list-disc list-inside space-y-1 pl-2">
              <li>Higher pressure compresses air molecules closer together</li>
              <li>Higher temperature causes molecules to move faster and spread apart</li>
            </ul>
          </AccordionContent>
        </AccordionItem>

        <AccordionItem value="pressure-effects">
          <AccordionTrigger className="text-xs">Static Pressure Effects</AccordionTrigger>
          <AccordionContent className="text-xs text-muted-foreground space-y-2">
            <p>Static atmospheric pressure is the weight of the air column above you.</p>
            <ul className="list-disc list-inside space-y-1 pl-2">
              <li><strong>Higher altitude:</strong> Less air mass above → lower pressure → lower density</li>
              <li><strong>High pressure system:</strong> More air mass → higher density</li>
              <li><strong>Low pressure system:</strong> Less air mass → lower density</li>
            </ul>
            <div className="font-mono bg-muted/50 p-2 rounded mt-2 border border-border">
              Pressure ↑ → Density ↑
            </div>
          </AccordionContent>
        </AccordionItem>

        <AccordionItem value="temperature-effects">
          <AccordionTrigger className="text-xs">Temperature Effects</AccordionTrigger>
          <AccordionContent className="text-xs text-muted-foreground space-y-2">
            <p>Temperature affects molecular kinetic energy:</p>
            <ul className="list-disc list-inside space-y-1 pl-2">
              <li><strong>Hot air:</strong> Molecules have more kinetic energy, move faster, spread apart → lower density</li>
              <li><strong>Cold air:</strong> Molecules move slower, pack closer together → higher density</li>
              <li><strong>Lapse rate:</strong> Temperature decreases ~2°C per 1000ft in the troposphere</li>
            </ul>
            <div className="font-mono bg-muted/50 p-2 rounded mt-2 border border-border">
              Temperature ↑ → Density ↓
            </div>
          </AccordionContent>
        </AccordionItem>

        <AccordionItem value="humidity-effects">
          <AccordionTrigger className="text-xs">Water Vapour Effects</AccordionTrigger>
          <AccordionContent className="text-xs text-muted-foreground space-y-2">
            <p>Water vapour affects air density because:</p>
            <ul className="list-disc list-inside space-y-1 pl-2">
              <li>H₂O (molecular mass 18) is lighter than N₂ (28) and O₂ (32)</li>
              <li>Water vapour displaces heavier nitrogen and oxygen molecules</li>
              <li>Result: humid air is less dense than dry air at the same P and T</li>
            </ul>
            <div className="font-mono bg-muted/50 p-2 rounded mt-2 border border-border">
              Humidity ↑ → Density ↓
            </div>
          </AccordionContent>
        </AccordionItem>

        <AccordionItem value="altimeter-settings">
          <AccordionTrigger className="text-xs">Altimeter Settings (QNH, QFE, QNE)</AccordionTrigger>
          <AccordionContent className="text-xs text-muted-foreground space-y-2">
            <div className="bg-muted/50 p-2 rounded border border-border">
              <p className="font-semibold text-foreground">QNH</p>
              <p>Pressure setting showing altitude above mean sea level (MSL). Used below transition altitude.</p>
            </div>
            <div className="bg-muted/50 p-2 rounded border border-border">
              <p className="font-semibold text-foreground">QFE</p>
              <p>Pressure setting showing height above aerodrome level. Reads 0 on the ground at the airport.</p>
            </div>
            <div className="bg-muted/50 p-2 rounded border border-border">
              <p className="font-semibold text-foreground">QNE (Standard)</p>
              <p>1013.25 hPa / 29.92&quot; Hg. Shows pressure altitude. Used above transition altitude (flight levels).</p>
            </div>
          </AccordionContent>
        </AccordionItem>

        <AccordionItem value="tropopause">
          <AccordionTrigger className="text-xs">Tropopause Height Variation</AccordionTrigger>
          <AccordionContent className="text-xs text-muted-foreground space-y-2">
            <p>The tropopause (boundary between troposphere and stratosphere) varies in height:</p>
            <ul className="list-disc list-inside space-y-1 pl-2">
              <li><strong>Equator:</strong> ~55,000 ft - Intense solar heating causes convection to rise higher</li>
              <li><strong>Mid-latitudes:</strong> ~36,000 ft - Moderate temperatures</li>
              <li><strong>Poles:</strong> ~25,000 ft - Less solar energy, weaker convection</li>
            </ul>
            <p className="mt-2">The troposphere contains most of the atmospheric mass due to gravitational compression - air molecules are pulled down, creating highest density at the surface.</p>
          </AccordionContent>
        </AccordionItem>
      </Accordion>
    </div>
  );
}
