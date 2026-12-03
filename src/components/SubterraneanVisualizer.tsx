import { useState, useEffect, useRef } from 'react';
import { RootZoneTelemetry, FarmingSystemType } from '../types';
import { Zap, Droplets, Thermometer, Layers, AlertCircle, RefreshCw, Sparkles, CheckCircle2, XCircle } from 'lucide-react';

interface SubterraneanVisualizerProps {
  onMintProofRequest: (telemetry: RootZoneTelemetry) => void;
  activeSystem: FarmingSystemType;
  setActiveSystem: (sys: FarmingSystemType) => void;
}

export function SubterraneanVisualizer({
  onMintProofRequest,
  activeSystem,
  setActiveSystem,
}: SubterraneanVisualizerProps) {
  // Simulator Controls
  const [moistureVwc, setMoistureVwc] = useState<number>(36);
  const [soilTemp, setSoilTemp] = useState<number>(27.5);
  const [depthCm, setDepthCm] = useState<number>(30);
  const [inoculantBoost, setInoculantBoost] = useState<number>(0);
  const [isFloodedAwd, setIsFloodedAwd] = useState<boolean>(false);
  const [isSimulating, setIsSimulating] = useState<boolean>(true);

  // Computed Telemetry
  const [telemetry, setTelemetry] = useState<RootZoneTelemetry>({
    timestamp: new Date().toLocaleTimeString(),
    redoxEh: 215,
    electronFlux: 13.8,
    moistureVwc: 36,
    soilTemp: 27.5,
    depthCm: 30,
    inferredSoc: 2.65,
    carbonSequestrationRate: 11.8,
    microbialRespirationIndex: 82,
    methaneRisk: 'None',
    awdState: 'Aerobic Oxic'
  });

  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  // Dynamic calculation of redox potential Eh and electron flux based on soil bio-physics
  useEffect(() => {
    // Base Eh according to farming system
    let baseEh = 240;
    let baseFlux = 12.0;
    let baseSoc = 2.4;

    if (activeSystem === 'natural') {
      baseEh = 210;
      baseFlux = 15.5;
      baseSoc = 3.1;
    } else if (activeSystem === 'organic') {
      baseEh = 180;
      baseFlux = 12.8;
      baseSoc = 2.7;
    } else if (activeSystem === 'chemical') {
      baseEh = 410;
      baseFlux = 3.2;
      baseSoc = 1.1;
    } else if (activeSystem === 'cattle') {
      baseEh = 220;
      baseFlux = 17.2;
      baseSoc = 3.4;
    }

    // Effect of waterlogging / moisture
    // High moisture (>50%) pushes Eh into negative/reduced state
    let moistureImpact = 0;
    if (isFloodedAwd) {
      moistureImpact = -280; // Waterlogged paddy field condition
    } else {
      moistureImpact = (35 - moistureVwc) * 3.5;
    }

    // Effect of inoculant boost
    const inoculantEhEffect = inoculantBoost * 30;
    const inoculantFluxEffect = inoculantBoost * 4.5;

    // Effect of depth: deeper soil is slightly more reduced
    const depthImpact = (depthCm - 15) * -1.8;

    const computedEh = Math.round(baseEh + moistureImpact + depthImpact + inoculantEhEffect);
    const computedFlux = Number(Math.max(0.5, baseFlux + (inoculantFluxEffect) - (isFloodedAwd ? 4.5 : 0) - (activeSystem === 'chemical' ? 2.0 : 0)).toFixed(2));
    
    // Inferred SOC from flux & Eh stability
    const computedSoc = Number(Math.max(0.3, baseSoc + (computedFlux * 0.04) + (inoculantBoost * 0.15) - (activeSystem === 'chemical' ? 0.3 : 0)).toFixed(2));
    
    // Daily CO2e sequestration rate (kg/ha/day)
    const seqRate = Number(Math.max(0.2, (computedFlux * 0.72) * (computedEh > 0 ? 1.1 : 0.4)).toFixed(1));
    
    // Methane Risk: When Eh drops below -150mV, methanogens activate
    let ch4Risk: 'None' | 'Low' | 'Moderate' | 'High' = 'None';
    let awd: 'Aerobic Oxic' | 'Sub-Oxic Transition' | 'Reduced Anoxic' = 'Aerobic Oxic';

    if (computedEh < -150) {
      ch4Risk = 'High';
      awd = 'Reduced Anoxic';
    } else if (computedEh < 0) {
      ch4Risk = 'Moderate';
      awd = 'Sub-Oxic Transition';
    } else if (computedEh < 100) {
      ch4Risk = 'Low';
      awd = 'Sub-Oxic Transition';
    } else {
      ch4Risk = 'None';
      awd = 'Aerobic Oxic';
    }

    const respirationIndex = Math.min(100, Math.round(computedFlux * 5.2));

    setTelemetry({
      timestamp: new Date().toLocaleTimeString(),
      redoxEh: computedEh,
      electronFlux: computedFlux,
      moistureVwc: isFloodedAwd ? 62 : moistureVwc,
      soilTemp,
      depthCm,
      inferredSoc: computedSoc,
      carbonSequestrationRate: seqRate,
      microbialRespirationIndex: respirationIndex,
      methaneRisk: ch4Risk,
      awdState: awd
    });
  }, [moistureVwc, soilTemp, depthCm, inoculantBoost, isFloodedAwd, activeSystem]);

  // Decay inoculant boost over time
  useEffect(() => {
    if (inoculantBoost > 0) {
      const timer = setTimeout(() => {
        setInoculantBoost((prev) => Math.max(0, prev - 0.05));
      }, 800);
      return () => clearTimeout(timer);
    }
  }, [inoculantBoost]);

  // Real-time Subterranean Canvas Animation
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId: number;
    let t = 0;

    // Electron flux particles
    const particles: { x: number; y: number; speed: number; size: number; alpha: number; targetX: number; targetY: number }[] = [];
    for (let i = 0; i < 45; i++) {
      particles.push({
        x: Math.random() * 400 + 40,
        y: Math.random() * 200 + 130,
        speed: 0.5 + Math.random() * 1.8,
        size: 1.5 + Math.random() * 2.5,
        alpha: 0.2 + Math.random() * 0.8,
        targetX: 250, // Platinum probe tip
        targetY: 260
      });
    }

    const render = () => {
      t += 0.03;
      const width = canvas.width;
      const height = canvas.height;

      ctx.clearRect(0, 0, width, height);

      // 1. Soil Layers Gradient
      // Topsoil (0 - 80px)
      const topsoilGrad = ctx.createLinearGradient(0, 0, 0, 90);
      topsoilGrad.addColorStop(0, '#1c1917');
      topsoilGrad.addColorStop(1, '#292524');
      ctx.fillStyle = topsoilGrad;
      ctx.fillRect(0, 0, width, 90);

      // Rhizosphere Layer (90 - 240px)
      const rhizoGrad = ctx.createLinearGradient(0, 90, 0, 240);
      rhizoGrad.addColorStop(0, '#292524');
      rhizoGrad.addColorStop(1, '#1e1b18');
      ctx.fillStyle = rhizoGrad;
      ctx.fillRect(0, 90, width, 150);

      // Deep Subsoil (240 - 360px)
      const subsoilGrad = ctx.createLinearGradient(0, 240, 0, height);
      subsoilGrad.addColorStop(0, '#1e1b18');
      subsoilGrad.addColorStop(1, '#0f0e0c');
      ctx.fillStyle = subsoilGrad;
      ctx.fillRect(0, 240, width, height - 240);

      // Soil texture dots (mineral granules & organic matter)
      ctx.fillStyle = '#44403c';
      for (let i = 0; i < 60; i++) {
        const gx = ((i * 37) % width);
        const gy = 40 + ((i * 53) % (height - 60));
        ctx.beginPath();
        ctx.arc(gx, gy, (i % 3) + 1, 0, Math.PI * 2);
        ctx.fill();
      }

      // 2. Crop Plant Canopy & Stems at Top
      ctx.strokeStyle = '#22c55e';
      ctx.lineWidth = 3;
      // Stems
      for (let s = -2; s <= 2; s++) {
        const sx = 250 + s * 45;
        ctx.beginPath();
        ctx.moveTo(sx, 40);
        ctx.quadraticCurveTo(sx + Math.sin(t + s) * 4, 15, sx + s * 8, 5);
        ctx.stroke();

        // Leaves
        ctx.fillStyle = '#16a34a';
        ctx.beginPath();
        ctx.ellipse(sx + s * 8, 8, 14, 5, (s * 0.2), 0, Math.PI * 2);
        ctx.fill();
      }

      // Soil Surface Line (depth = 0 cm)
      ctx.strokeStyle = '#78716c';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(0, 40);
      ctx.lineTo(width, 40);
      ctx.stroke();

      ctx.fillStyle = '#a8a29e';
      ctx.font = '10px JetBrains Mono';
      ctx.fillText('GROUND SURFACE (0 cm)', 12, 34);
      ctx.fillText('RHIZOSPHERE ZONE (15 - 30 cm)', 12, 160);
      ctx.fillText('SUB-SOIL HORIZON (30 - 60 cm)', 12, 290);

      // 3. Root Architecture (Organic roots branching out)
      ctx.strokeStyle = '#fef08a';
      ctx.lineWidth = 2.2;
      const rootOrigins = [230, 250, 270];

      rootOrigins.forEach((rx, idx) => {
        ctx.beginPath();
        ctx.moveTo(rx, 40);
        // Primary taproot
        ctx.quadraticCurveTo(rx + Math.sin(t * 0.5 + idx) * 8, 120, rx - 10 + idx * 15, 220);
        ctx.stroke();

        // Lateral roots
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(rx - 5, 110);
        ctx.quadraticCurveTo(rx - 40, 140, rx - 75, 180);
        ctx.moveTo(rx + 5, 130);
        ctx.quadraticCurveTo(rx + 35, 165, rx + 65, 205);
        ctx.stroke();
      });

      // 4. SubTerra Platinum Redox Sensor Probe Insertion
      // Sensor Body (matte black ruggedized composite)
      const probeX = 280;
      const probeY = 40;
      const probeLength = 220; // Reaches 30cm depth
      
      // Upper cable gland & shaft
      ctx.fillStyle = '#0f172a';
      ctx.strokeStyle = '#334155';
      ctx.lineWidth = 1.5;
      ctx.fillRect(probeX - 8, probeY, 16, probeLength - 25);
      ctx.strokeRect(probeX - 8, probeY, 16, probeLength - 25);

      // Ceramic Reference Junction ring
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(probeX - 8, probeY + probeLength - 35, 16, 10);

      // Solid-State Platinum Tip
      const platGrad = ctx.createLinearGradient(probeX - 6, 0, probeX + 6, 0);
      platGrad.addColorStop(0, '#e2e8f0');
      platGrad.addColorStop(0.5, '#ffffff');
      platGrad.addColorStop(1, '#94a3b8');
      ctx.fillStyle = platGrad;
      ctx.beginPath();
      ctx.moveTo(probeX - 7, probeY + probeLength - 25);
      ctx.lineTo(probeX + 7, probeY + probeLength - 25);
      ctx.lineTo(probeX, probeY + probeLength);
      ctx.closePath();
      ctx.fill();

      // Capacitive Moisture Flat Blade Probe (placed nearby at X = 170)
      const capX = 170;
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(capX - 6, probeY, 12, probeLength - 10);
      // Gold capacitive traces
      ctx.fillStyle = '#eab308';
      ctx.fillRect(capX - 3, probeY + 60, 6, probeLength - 80);

      // Dielectric fringe fields (cyan curved waves)
      ctx.strokeStyle = 'rgba(6, 182, 212, 0.4)';
      ctx.lineWidth = 1;
      for (let w = 1; w <= 3; w++) {
        ctx.beginPath();
        ctx.arc(capX, probeY + 140, w * 18 + Math.sin(t * 3) * 3, -Math.PI / 2, Math.PI / 2);
        ctx.stroke();
      }

      // 5. Microbial Electron Flux Streamlines & Microbe Colonies
      // Microbial clusters in rhizosphere
      const microbes = [
        { x: 130, y: 150, color: '#38bdf8' },
        { x: 210, y: 180, color: '#4ade80' },
        { x: 330, y: 160, color: '#2dd4bf' },
        { x: 360, y: 220, color: '#a78bfa' },
        { x: 230, y: 240, color: '#34d399' }
      ];

      microbes.forEach((m, i) => {
        const pulse = 1 + Math.sin(t * 4 + i) * 0.3;
        ctx.fillStyle = m.color;
        ctx.beginPath();
        ctx.arc(m.x, m.y, 4 * pulse, 0, Math.PI * 2);
        ctx.fill();

        // Label small cluster
        ctx.fillStyle = 'rgba(255,255,255,0.4)';
        ctx.font = '8px JetBrains Mono';
        ctx.fillText(`e⁻ active`, m.x - 14, m.y + 12);
      });

      // Electron Flux Particles flowing towards the Platinum electrode
      particles.forEach((p) => {
        // Move towards platinum tip
        const dx = (probeX) - p.x;
        const dy = (probeY + probeLength - 10) - p.y;
        const dist = Math.sqrt(dx * dx + dy * dy);

        if (dist > 8) {
          p.x += (dx / dist) * p.speed * (telemetry.electronFlux / 7);
          p.y += (dy / dist) * p.speed * (telemetry.electronFlux / 7);
        } else {
          // Reset particle to random microbe zone
          p.x = 80 + Math.random() * 320;
          p.y = 80 + Math.random() * 180;
        }

        // Draw electron
        ctx.fillStyle = `rgba(56, 189, 248, ${p.alpha})`;
        ctx.shadowColor = '#38bdf8';
        ctx.shadowBlur = 6;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowBlur = 0;
      });

      // Platinum Tip Glow (represents electron capture)
      const tipY = probeY + probeLength;
      const glowGrad = ctx.createRadialGradient(probeX, tipY, 2, probeX, tipY, 28);
      glowGrad.addColorStop(0, 'rgba(56, 189, 248, 0.7)');
      glowGrad.addColorStop(0.5, 'rgba(14, 165, 233, 0.3)');
      glowGrad.addColorStop(1, 'rgba(14, 165, 233, 0)');
      ctx.fillStyle = glowGrad;
      ctx.beginPath();
      ctx.arc(probeX, tipY, 28, 0, Math.PI * 2);
      ctx.fill();

      // Inoculant boost effect ripples
      if (inoculantBoost > 0) {
        ctx.strokeStyle = `rgba(74, 222, 128, ${inoculantBoost})`;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(probeX, tipY, 40 + (1 - inoculantBoost) * 60, 0, Math.PI * 2);
        ctx.stroke();
      }

      // HUD probe callout lines
      ctx.strokeStyle = '#64748b';
      ctx.lineWidth = 1;
      ctx.setLineDash([3, 3]);

      // Callout for Platinum tip
      ctx.beginPath();
      ctx.moveTo(probeX + 8, tipY);
      ctx.lineTo(probeX + 70, tipY);
      ctx.stroke();

      ctx.setLineDash([]);
      ctx.fillStyle = '#38bdf8';
      ctx.font = '10px JetBrains Mono';
      ctx.fillText(`Pt Solid-State: ${telemetry.redoxEh} mV`, probeX + 74, tipY + 3);

      if (isSimulating) {
        animationFrameId = requestAnimationFrame(render);
      }
    };

    render();

    return () => {
      cancelAnimationFrame(animationFrameId);
    };
  }, [telemetry, inoculantBoost, isSimulating]);

  return (
    <div className="space-y-8">
      {/* Editorial Title & Scope */}
      <div className="border-b border-slate-800 pb-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">
              Root-Zone Microbial Electron Flux Telemetry
            </h1>
            <p className="mt-1 text-sm text-slate-400">
              Autonomous subterranean dMRV measuring sub-soil oxidation-reduction potential ($E_h$), dielectric moisture, and metabolic $e^-$ movement.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setIsSimulating(!isSimulating)}
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-mono rounded bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isSimulating ? 'animate-spin' : ''}`} />
              <span>{isSimulating ? 'Pause Stream' : 'Resume Stream'}</span>
            </button>
            <button
              onClick={() => onMintProofRequest(telemetry)}
              className="flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-medium text-slate-950 bg-emerald-400 hover:bg-emerald-300 rounded transition-colors shadow-sm"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Generate ZK Proof from Telemetry</span>
            </button>
          </div>
        </div>
      </div>

      {/* Primary Console: Canvas Stage + Parameter Scrubber Rail */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: Interactive Subterranean Canvas Stage */}
        <div className="lg:col-span-8 bg-slate-900/60 rounded-xl border border-slate-800 p-4 overflow-hidden relative shadow-lg">
          <div className="flex items-center justify-between pb-3 mb-2 border-b border-slate-800/80 text-xs font-mono text-slate-400">
            <div className="flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-emerald-400 animate-ping" />
              <span className="text-slate-200 font-semibold">LIVE SUB-SOIL RHIZOSPHERE SENSOR CROSS-SECTION</span>
            </div>
            <span>Node ID: SUB-ESP32-S3-0492</span>
          </div>

          {/* Canvas */}
          <div className="relative w-full rounded-lg overflow-hidden border border-slate-800 bg-slate-950 flex justify-center">
            <canvas
              ref={canvasRef}
              width={540}
              height={360}
              className="w-full max-w-[540px] h-[360px] cursor-crosshair object-contain"
            />

            {/* In-canvas quick actions overlay */}
            <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between bg-slate-900/90 backdrop-blur-sm border border-slate-700/60 rounded px-3 py-2 text-xs">
              <div className="flex items-center gap-3">
                <span className="text-slate-400">Flux Activity:</span>
                <span className="font-mono text-emerald-400 font-bold tabular-nums">
                  {telemetry.electronFlux} µA/cm²
                </span>
                <span className="text-slate-500">|</span>
                <span className="text-slate-400">Redox ($E_h$):</span>
                <span className={`font-mono font-bold tabular-nums ${telemetry.redoxEh < -100 ? 'text-rose-400' : 'text-cyan-400'}`}>
                  {telemetry.redoxEh} mV
                </span>
              </div>

              <button
                onClick={() => setInoculantBoost(1.0)}
                className="px-2.5 py-1 rounded bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 font-medium text-xs transition-colors flex items-center gap-1"
              >
                <Sparkles className="w-3 h-3" />
                <span>Inject Jeevamrit Inoculant</span>
              </button>
            </div>
          </div>

          {/* Subterranean Legend / Annotation bar */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-4 text-xs text-slate-400 pt-2 border-t border-slate-800/80">
            <div>
              <span className="text-slate-500 block">Sensing Tip</span>
              <span className="text-slate-200 font-medium">99.95% Solid Platinum</span>
            </div>
            <div>
              <span className="text-slate-500 block">Capacitive Blade</span>
              <span className="text-slate-200 font-medium">70 MHz Dielectric High-Freq</span>
            </div>
            <div>
              <span className="text-slate-500 block">Reference Junction</span>
              <span className="text-slate-200 font-medium">Anti-Clog Porous Ceramic</span>
            </div>
            <div>
              <span className="text-slate-500 block">Edge Compute</span>
              <span className="text-slate-200 font-medium">ESP32-S3 Vector AI Engine</span>
            </div>
          </div>
        </div>

        {/* Right Column: Parameter Scrubber Rails & System Presets */}
        <div className="lg:col-span-4 space-y-5">
          {/* Real-time Metric Readouts Container */}
          <div className="bg-slate-900/60 rounded-xl border border-slate-800 p-4 space-y-4">
            <h2 className="text-xs uppercase font-mono tracking-wider text-slate-400">
              Subterranean Telemetry Gauges
            </h2>

            <div className="grid grid-cols-2 gap-3">
              <div className="p-3 rounded-lg bg-slate-950 border border-slate-800">
                <span className="text-xs text-slate-400 block flex items-center gap-1">
                  <Zap className="w-3.5 h-3.5 text-cyan-400" />
                  Redox ($E_h$)
                </span>
                <div className="mt-1 flex items-baseline">
                  <span className={`text-2xl font-bold font-mono tabular-nums ${telemetry.redoxEh < 0 ? 'text-amber-400' : 'text-cyan-400'}`}>
                    {telemetry.redoxEh > 0 ? `+${telemetry.redoxEh}` : telemetry.redoxEh}
                  </span>
                  <span className="ml-1 text-xs font-mono text-slate-500">mV</span>
                </div>
                <span className="text-[11px] text-slate-500 block mt-1">
                  {telemetry.redoxEh > 300 ? 'Oxic Aerobic' : telemetry.redoxEh > 100 ? 'Optimal Bio-Active' : 'Methanogenic Risk'}
                </span>
              </div>

              <div className="p-3 rounded-lg bg-slate-950 border border-slate-800">
                <span className="text-xs text-slate-400 block flex items-center gap-1">
                  <Droplets className="w-3.5 h-3.5 text-blue-400" />
                  Volumetric Water (VWC)
                </span>
                <div className="mt-1 flex items-baseline">
                  <span className="text-2xl font-bold font-mono text-blue-400 tabular-nums">
                    {telemetry.moistureVwc}
                  </span>
                  <span className="ml-1 text-xs font-mono text-slate-500">%</span>
                </div>
                <span className="text-[11px] text-slate-500 block mt-1">
                  {telemetry.moistureVwc > 55 ? 'Waterlogged Soil' : 'Field Capacity'}
                </span>
              </div>

              <div className="p-3 rounded-lg bg-slate-950 border border-slate-800">
                <span className="text-xs text-slate-400 block flex items-center gap-1">
                  <Layers className="w-3.5 h-3.5 text-emerald-400" />
                  Inferred SOC
                </span>
                <div className="mt-1 flex items-baseline">
                  <span className="text-2xl font-bold font-mono text-emerald-400 tabular-nums">
                    {telemetry.inferredSoc}
                  </span>
                  <span className="ml-1 text-xs font-mono text-slate-500">% C</span>
                </div>
                <span className="text-[11px] text-slate-500 block mt-1">
                  Soil Organic Carbon
                </span>
              </div>

              <div className="p-3 rounded-lg bg-slate-950 border border-slate-800">
                <span className="text-xs text-slate-400 block flex items-center gap-1">
                  <Thermometer className="w-3.5 h-3.5 text-orange-400" />
                  Subsoil Temp
                </span>
                <div className="mt-1 flex items-baseline">
                  <span className="text-2xl font-bold font-mono text-orange-400 tabular-nums">
                    {telemetry.soilTemp}
                  </span>
                  <span className="ml-1 text-xs font-mono text-slate-500">°C</span>
                </div>
                <span className="text-[11px] text-slate-500 block mt-1">
                  Root-zone thermal
                </span>
              </div>
            </div>

            {/* Carbon Sequestration Rate Ribbon */}
            <div className="p-3 rounded-lg bg-emerald-950/30 border border-emerald-800/50 flex items-center justify-between">
              <div>
                <span className="text-xs text-emerald-300 font-medium block">
                  Net Soil Carbon Sequestration
                </span>
                <span className="text-lg font-bold font-mono text-emerald-400 tabular-nums">
                  +{telemetry.carbonSequestrationRate} kg CO₂e / ha / day
                </span>
              </div>
              <div className="text-right">
                <span className="text-[11px] text-slate-400 block">Annualized Rate</span>
                <span className="text-xs font-mono text-slate-200 font-semibold">
                  +{(telemetry.carbonSequestrationRate * 0.365).toFixed(2)} tCO₂e / ha / yr
                </span>
              </div>
            </div>
          </div>

          {/* Environmental Parameter Controls */}
          <div className="bg-slate-900/60 rounded-xl border border-slate-800 p-4 space-y-4">
            <h2 className="text-xs uppercase font-mono tracking-wider text-slate-400">
              Interactive Soil Simulation Controls
            </h2>

            {/* Farming System Selector */}
            <div>
              <label className="text-xs text-slate-400 block mb-1.5">Farming Ecosystem Type</label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={() => setActiveSystem('natural')}
                  className={`px-2.5 py-1.5 text-xs font-medium rounded transition-colors text-left ${
                    activeSystem === 'natural'
                      ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                      : 'bg-slate-950 text-slate-400 hover:text-slate-200 border border-slate-800'
                  }`}
                >
                  Natural (ZBNF)
                </button>
                <button
                  onClick={() => setActiveSystem('organic')}
                  className={`px-2.5 py-1.5 text-xs font-medium rounded transition-colors text-left ${
                    activeSystem === 'organic'
                      ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                      : 'bg-slate-950 text-slate-400 hover:text-slate-200 border border-slate-800'
                  }`}
                >
                  Certified Organic
                </button>
                <button
                  onClick={() => setActiveSystem('chemical')}
                  className={`px-2.5 py-1.5 text-xs font-medium rounded transition-colors text-left ${
                    activeSystem === 'chemical'
                      ? 'bg-rose-500/20 text-rose-300 border border-rose-500/40'
                      : 'bg-slate-950 text-slate-400 hover:text-slate-200 border border-slate-800'
                  }`}
                >
                  Conventional Chemical
                </button>
                <button
                  onClick={() => setActiveSystem('cattle')}
                  className={`px-2.5 py-1.5 text-xs font-medium rounded transition-colors text-left ${
                    activeSystem === 'cattle'
                      ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40'
                      : 'bg-slate-950 text-slate-400 hover:text-slate-200 border border-slate-800'
                  }`}
                >
                  Cattle / Silvopasture
                </button>
              </div>
            </div>

            {/* Moisture Slider */}
            <div>
              <div className="flex justify-between text-xs text-slate-400 mb-1">
                <span>Soil Moisture (VWC)</span>
                <span className="font-mono text-slate-200 tabular-nums">{moistureVwc}%</span>
              </div>
              <input
                type="range"
                min="10"
                max="65"
                value={moistureVwc}
                onChange={(e) => setMoistureVwc(Number(e.target.value))}
                className="w-full accent-blue-400 bg-slate-800 cursor-pointer h-1.5 rounded"
              />
            </div>

            {/* Depth Selector */}
            <div>
              <div className="flex justify-between text-xs text-slate-400 mb-1">
                <span>Probe Depth</span>
                <span className="font-mono text-slate-200">{depthCm} cm</span>
              </div>
              <div className="grid grid-cols-3 gap-2">
                {[15, 30, 45].map((d) => (
                  <button
                    key={d}
                    onClick={() => setDepthCm(d)}
                    className={`py-1 text-xs font-mono rounded border ${
                      depthCm === d
                        ? 'bg-slate-800 text-white border-slate-600'
                        : 'bg-slate-950 text-slate-400 border-slate-800 hover:text-slate-300'
                    }`}
                  >
                    {d} cm
                  </button>
                ))}
              </div>
            </div>

            {/* AWD Paddy Flooding Toggle */}
            <div className="pt-2 border-t border-slate-800/80 flex items-center justify-between">
              <div>
                <span className="text-xs font-medium text-slate-300 block">Paddy Water Regime (AWD)</span>
                <span className="text-[11px] text-slate-500">Alternate Wetting & Drying Cycle</span>
              </div>
              <button
                onClick={() => setIsFloodedAwd(!isFloodedAwd)}
                className={`px-3 py-1.5 rounded text-xs font-medium transition-colors ${
                  isFloodedAwd
                    ? 'bg-blue-600 text-white'
                    : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                }`}
              >
                {isFloodedAwd ? 'Flooded State (-Eh)' : 'Aerated Dry State'}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Deep Comparative Analysis: SubTerra dMRV vs Traditional Lab Testing vs Satellites */}
      <div className="bg-slate-900/60 rounded-xl border border-slate-800 p-6 space-y-5">
        <div>
          <h2 className="text-lg font-bold text-white">
            The Methodological Breakthrough: Subterranean dMRV vs. Legacy Alternatives
          </h2>
          <p className="mt-1 text-sm text-slate-400">
            Why direct subterranean electron flux sensing eliminates the fatal flaws of physical laboratory sampling and satellite remote sensing.
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-slate-800 text-slate-400 font-mono uppercase tracking-wider">
                <th className="py-3 px-4">Evaluation Dimension</th>
                <th className="py-3 px-4 text-emerald-400 bg-emerald-950/20 border-x border-emerald-900/30">
                  SubTerra Sub-Soil dMRV (This Platform)
                </th>
                <th className="py-3 px-4">Physical Laboratory Soil Testing</th>
                <th className="py-3 px-4">Satellite Remote Sensing (NDVI / SAR)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/80 text-slate-300">
              <tr>
                <td className="py-3 px-4 font-semibold text-white">Turnaround Time</td>
                <td className="py-3 px-4 bg-emerald-950/10 border-x border-emerald-900/30 font-medium text-emerald-300">
                  Real-time streaming (sub-second edge inference)
                </td>
                <td className="py-3 px-4 text-slate-400">
                  20 to 35 days delay (core collection, shipping, drying, lab titration)
                </td>
                <td className="py-3 px-4 text-slate-400">
                  5 to 16 days satellite revisit pass (weather dependent)
                </td>
              </tr>
              <tr>
                <td className="py-3 px-4 font-semibold text-white">Physical Crop Impact</td>
                <td className="py-3 px-4 bg-emerald-950/10 border-x border-emerald-900/30 font-medium text-emerald-300">
                  Non-destructive (slender 8mm permanent probe in root zone)
                </td>
                <td className="py-3 px-4 text-rose-400 flex items-center gap-1">
                  <AlertCircle className="w-3.5 h-3.5 inline" /> Destroys paddy crops and root crowns during soil core augering
                </td>
                <td className="py-3 px-4 text-slate-400">
                  Non-destructive (remote orbital imagery)
                </td>
              </tr>
              <tr>
                <td className="py-3 px-4 font-semibold text-white">Subterranean Ground-Truth</td>
                <td className="py-3 px-4 bg-emerald-950/10 border-x border-emerald-900/30 font-medium text-emerald-300">
                  100% Direct: Measures active microbial electron flux ($e^-$ transport)
                </td>
                <td className="py-3 px-4 text-slate-400">
                  Point-in-time sample: Destructive oxidation of isolated 50g beaker sample
                </td>
                <td className="py-3 px-4 text-rose-400">
                  Zero sub-soil view: Measures canopy chlorophyll and surface leaf reflection only
                </td>
              </tr>
              <tr>
                <td className="py-3 px-4 font-semibold text-white">Weather / Cloud Vulnerability</td>
                <td className="py-3 px-4 bg-emerald-950/10 border-x border-emerald-900/30 font-medium text-emerald-300">
                  Immune: Operates completely underground in all monsoons and floods
                </td>
                <td className="py-3 px-4 text-slate-400">
                  High logistics friction during monsoons and waterlogged field seasons
                </td>
                <td className="py-3 px-4 text-rose-400">
                  High failure rate: Monsoon clouds and standing water create severe optical distortion
                </td>
              </tr>
              <tr>
                <td className="py-3 px-4 font-semibold text-white">Farmer Monetization Path</td>
                <td className="py-3 px-4 bg-emerald-950/10 border-x border-emerald-900/30 font-medium text-emerald-300">
                  Direct NPCI UPI rail settlement to smallholder bank account in seconds
                </td>
                <td className="py-3 px-4 text-slate-400">
                  Intermediary-heavy: 40-60% of carbon credit revenue lost to testing consultants
                </td>
                <td className="py-3 px-4 text-slate-400">
                  Corporate registry broker-dependent with 12-18 month auditing cycles
                </td>
              </tr>
              <tr>
                <td className="py-3 px-4 font-semibold text-white">Audit Security Standard</td>
                <td className="py-3 px-4 bg-emerald-950/10 border-x border-emerald-900/30 font-medium text-emerald-300">
                  ZK-SNARK cryptographic proof (zero-knowledge mathematical attestation)
                </td>
                <td className="py-3 px-4 text-slate-400">
                  Paper/PDF laboratory assay sheets prone to clerical fraud
                </td>
                <td className="py-3 px-4 text-slate-400">
                  Proprietary black-box satellite vegetation index algorithms
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
