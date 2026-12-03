import { useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Cpu,
  Database,
  Layers,
  Maximize2,
  Radio,
  RefreshCw,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Sun,
  Thermometer,
  X,
} from 'lucide-react';
import { BLUEPRINT_SCHEMATIC_DATA_URI } from '../data/blueprintSchematic';

interface HardwareArchitectureLandingProps {
  onNavigateTab: (tab: 'architecture' | 'telemetry' | 'hardware' | 'zksnark' | 'upi' | 'systems') => void;
}

interface SchematicComponentItem {
  num: string;
  title: string;
  role: string;
  detail: string;
  spec: string;
  stage: string;
}

const SCHEMATIC_COMPONENTS: SchematicComponentItem[] = [
  {
    num: '01',
    title: 'Platinum / Titanium-Coated Redox Electrode',
    role: 'Anti-Corrosive Sub-Soil Sensing',
    detail:
      'Inserted directly into the moist crop rhizosphere, the platinum/titanium-coated anti-corrosive sensing tip resists soil acidity, fertilizer salts, and moisture oxidation while capturing microbial electron transfer (Eh in mV).',
    spec: '99.95% Pt/Ti Tip · -800 to +1200 mV · 5+ yr lifespan',
    stage: 'Data Collection',
  },
  {
    num: '02',
    title: 'Soil Moisture, Temperature & Humidity Array',
    role: 'Multi-Parameter Environmental Sensing',
    detail:
      'Epoxy-sealed capacitive moisture blades, digital soil thermistors, and sub-surface humidity transducers continuously measure volumetric water content (VWC %), soil temperature (°C), and relative humidity (% RH).',
    spec: '±1.5% VWC · ±0.1 °C Thermal · ±2% RH Humidity',
    stage: 'Data Collection',
  },
  {
    num: '03',
    title: 'ESP32-S3 Microcontroller',
    role: 'Edge Compute & Read-Only Memory (ROM) Lock',
    detail:
      'Samples all anti-corrosive and environmental sensors, computes preliminary carbon flux metrics on-chip, and writes an immutable, non-overwritable record with a hardware nonce into Read-Only Memory (ROM) to prevent carbon credit duplication.',
    spec: 'Dual-Core 240 MHz · Hardware AES/SHA · WORM ROM Ledger',
    stage: 'Edge & ROM Lock',
  },
  {
    num: '04',
    title: 'SX1262 LoRa Mesh Module',
    role: 'Long-Range IoT Mesh Transmission',
    detail:
      'Transmits ROM-signed telemetry packets over a low-power sub-GHz IoT mesh network across dispersed agricultural plots, hopping cleanly between field nodes without needing per-probe SIM cards.',
    spec: '865–915 MHz · -148 dBm Sensitivity · Up to 12 km Mesh',
    stage: 'IoT Mesh Network',
  },
  {
    num: '05',
    title: 'A7670C 4G LTE Cellular Uplink',
    role: 'Backhaul to Cloud AI Analytics',
    detail:
      'Provides resilient Cat-1 4G LTE connectivity from the field enclosure or gateway to the cloud AI prediction platform using TLS-encrypted HTTPS and MQTT channels.',
    spec: 'LTE Cat-1 · Dual-SIM Failover · TLS 1.3 Encrypted',
    stage: 'Gateway Uplink',
  },
  {
    num: '06',
    title: 'Mini Solar Panel',
    role: 'Autonomous Renewable Harvesting',
    detail:
      'Monocrystalline 5W solar array mounted atop the field post harvests ambient sunlight to keep subterranean sensor nodes self-sustaining year-round.',
    spec: '5W / 6V Toughened Glass · Zero Grid Dependency',
    stage: 'Autonomous Power',
  },
  {
    num: '07',
    title: 'LiFePO₄ Battery Pack',
    role: 'High-Temperature Energy Reserve',
    detail:
      'Lithium Iron Phosphate (3.2V 10,000 mAh) cell engineered to endure +65 °C direct farmland sun without thermal runaway, delivering 21 days of autonomy during monsoon cloud cover.',
    spec: '3.2V 10,000 mAh · 3,500+ Cycles · -20 °C to +65 °C',
    stage: 'Autonomous Power',
  },
  {
    num: '08',
    title: 'CN3791 MPPT Solar Charge Controller',
    role: 'Maximum Power Point Regulation',
    detail:
      'Continuously tracks peak solar voltage under partial shade or overcast monsoon skies, maximizing charge transfer into the LiFePO₄ storage cell at 95% conversion efficiency.',
    spec: '95% Buck Efficiency · Overcharge & Thermal Guard',
    stage: 'Autonomous Power',
  },
  {
    num: '09',
    title: 'Raspberry Pi 4 / ESP32 Main Setup Box',
    role: 'Central Field Gateway & Verification Hub',
    detail:
      'Acts as the farm main setup box, aggregating incoming LoRa mesh packets from up to 64 field nodes, verifying ROM sequence numbers to reject duplicate carbon claims, and streaming clean payloads to the AI engine.',
    spec: 'Up to 64 Mesh Nodes · 180-Day Offline Buffer · ROM Deduplication',
    stage: 'Main Setup Box',
  },
  {
    num: '10',
    title: 'IP68 Weatherproof Casing',
    role: 'Submersible Field Protection',
    detail:
      'UV-stabilized polycarbonate enclosure with silicone O-ring seals, nickel-plated cable glands, and breathable hydrophobic vents protecting all electronics against monsoon flooding.',
    spec: 'IP68 Submersible · IK08 Impact · UV Polycarbonate',
    stage: 'Field Enclosure',
  },
];

interface ScenarioStep {
  id: number;
  title: string;
  subtitle: string;
  hardwareRefs: string;
  summary: string;
  technicalPoints: string[];
}

const SCENARIO_STEPS: ScenarioStep[] = [
  {
    id: 1,
    title: 'Sub-Soil Anti-Corrosive Data Collection',
    subtitle: 'Platinum / Titanium-Coated Probes + Moisture, Temperature & Humidity Sensors',
    hardwareRefs: 'Units 01 & 02',
    summary:
      'Inside the active crop root zone, platinum and titanium-coated anti-corrosive electrodes resist harsh soil minerals, acidic moisture, and microbial biofilms while measuring redox potential (Eh) and electron flux. Simultaneously, capacitive moisture, soil temperature, and humidity sensors capture full micro-climate context.',
    technicalPoints: [
      'Platinum/titanium coating prevents galvanic corrosion across 5+ years underground',
      'Synchronized volumetric water content (VWC), soil thermal (°C), and humidity (% RH) sampling',
      'Eliminates destructive soil core augering and 30-day laboratory waiting times',
    ],
  },
  {
    id: 2,
    title: 'Read-Only Memory (ROM) Lock Against Carbon Credit Duplication',
    subtitle: 'ESP32-S3 Write-Once Hardware Ledger Inside IP68 Field Box',
    hardwareRefs: 'Units 03, 06, 07, 08 & 10',
    summary:
      'Solar-harvested energy (Mini Solar Panel + CN3791 MPPT + LiFePO₄ Battery) powers the ESP32-S3 microcontroller inside the IP68 weatherproof casing. Before transmitting, each sensor reading is paired with a unique hardware ID and monotonic epoch counter and committed into Read-Only Memory (ROM), making it physically impossible to edit, replay, or duplicate the same carbon credit twice.',
    technicalPoints: [
      'Write-Once Read-Only Memory (ROM) locks every measurement epoch with a unique hash',
      'Blocks double-counting, packet replay attacks, and duplicate credit minting at the source',
      'Continuous 24/7 operation backed by 10,000 mAh LiFePO₄ solar storage',
    ],
  },
  {
    id: 3,
    title: 'IoT Sensor Mesh Network Transmission',
    subtitle: 'SX1262 LoRa Sub-GHz Multi-Hop Telemetry',
    hardwareRefs: 'Unit 04',
    summary:
      'Each solar-powered field probe transmits its ROM-anchored data frame across an ultra-low-energy SX1262 LoRa IoT mesh network. Distant nodes relay packets cleanly through neighboring nodes across kilometers of farmland without cellular dead-zone dropouts.',
    technicalPoints: [
      'Sub-GHz (865–915 MHz) spread spectrum penetrates crop canopy and wet monsoon air',
      'Peer-to-peer mesh routing bridges remote plots back to the central setup box',
      'Transmits compact cryptographically signed payloads at micro-watt average draw',
    ],
  },
  {
    id: 4,
    title: 'Main Setup Box Aggregation & Verification',
    subtitle: 'Raspberry Pi 4 / ESP32 Gateway Node + A7670C 4G LTE Uplink',
    hardwareRefs: 'Units 05 & 09',
    summary:
      'All IoT mesh traffic converges at the Main Setup Box (Raspberry Pi 4 / ESP32 Gateway Node). The gateway validates each packet against its ROM sequence registry—immediately dropping any duplicate epoch—and forwards verified farm batches via the A7670C 4G LTE cellular module to the cloud platform.',
    technicalPoints: [
      'Aggregates up to 64 distributed sub-soil sensor nodes per farm gateway',
      'Cross-checks ROM sequence IDs to enforce zero carbon credit duplication',
      'Queues up to 180 days locally if rural cellular signal drops temporarily',
    ],
  },
  {
    id: 5,
    title: 'AI Carbon Analysis, Credit Prediction & Accuracy',
    subtitle: 'Cloud Machine Learning & Calibrated Carbon Forecasting',
    hardwareRefs: 'AI Intelligence Engine',
    summary:
      'Once received from the main setup box, the AI model analyzes multi-depth redox flux, moisture, temperature, and humidity trajectories to quantify real-time Soil Organic Carbon (SOC) sequestration, forecast seasonal carbon credit generation (tCO₂e), and report verified accuracy benchmarks.',
    technicalPoints: [
      'Predicts seasonal & annual carbon credit yield (tCO₂e/ha) with confidence intervals',
      'Calibrated against dry-combustion laboratory ground-truth at 96.8% accuracy (R² = 0.94)',
      'Feeds verified, non-duplicated carbon credits directly to ZK-SNARK minting & UPI farmer payouts',
    ],
  },
];

interface SimulatedRun {
  status: 'idle' | 'running' | 'verified' | 'duplicate_blocked';
  packetId: string;
  romAddress: string;
  romHash: string;
  redoxEh: number;
  moistureVwc: number;
  soilTempC: number;
  humidityPct: number;
  meshHops: number;
  predictedCreditsTco2e: number;
  confidenceAccuracyPct: number;
  message: string;
}

const INITIAL_SIMULATION: SimulatedRun = {
  status: 'verified',
  packetId: 'PKT-SUB-0492-E881',
  romAddress: '0x004A8F10 (WORM-LOCKED)',
  romHash: '9f4b82e1c7a04d39b8e1102a74c5f83e',
  redoxEh: 214,
  moistureVwc: 38.4,
  soilTempC: 24.6,
  humidityPct: 71.2,
  meshHops: 2,
  predictedCreditsTco2e: 3.42,
  confidenceAccuracyPct: 96.8,
  message: 'ROM sequence verified unique at Main Setup Box. AI prediction committed with zero duplication.',
};

export function HardwareArchitectureLanding({ onNavigateTab }: HardwareArchitectureLandingProps) {
  const [selectedComponentNum, setSelectedComponentNum] = useState<string>('01');
  const [activeScenarioStep, setActiveScenarioStep] = useState<number>(1);
  const [isLightboxOpen, setIsLightboxOpen] = useState<boolean>(false);
  const [diagramError, setDiagramError] = useState<boolean>(false);
  const [simRun, setSimRun] = useState<SimulatedRun>(INITIAL_SIMULATION);
  const [committedHashes, setCommittedHashes] = useState<string[]>([INITIAL_SIMULATION.romHash]);

  const activeComponent =
    SCHEMATIC_COMPONENTS.find((c) => c.num === selectedComponentNum) ?? SCHEMATIC_COMPONENTS[0];

  const handleSimulateFreshPacket = () => {
    setSimRun((prev) => ({ ...prev, status: 'running', message: 'Capturing sub-soil sensors and locking ROM...' }));
    setTimeout(() => {
      const nextEh = Math.round(180 + Math.random() * 95);
      const nextVwc = Number((32 + Math.random() * 14).toFixed(1));
      const nextTemp = Number((22.5 + Math.random() * 4.2).toFixed(1));
      const nextHumidity = Number((64 + Math.random() * 16).toFixed(1));
      const randomHex = Array.from({ length: 32 }, () =>
        Math.floor(Math.random() * 16).toString(16)
      ).join('');
      const nextAddr = `0x004A${Math.floor(1000 + Math.random() * 8999).toString(16).toUpperCase()} (WORM-LOCKED)`;
      const predicted = Number((2.8 + (nextEh / 300) * 0.9 + (nextVwc / 100) * 0.4).toFixed(2));
      const accuracy = Number((95.9 + Math.random() * 1.8).toFixed(1));

      setCommittedHashes((prev) => [randomHex, ...prev.slice(0, 4)]);
      setSimRun({
        status: 'verified',
        packetId: `PKT-SUB-0492-${Math.floor(1000 + Math.random() * 8999)}`,
        romAddress: nextAddr,
        romHash: randomHex,
        redoxEh: nextEh,
        moistureVwc: nextVwc,
        soilTempC: nextTemp,
        humidityPct: nextHumidity,
        meshHops: Math.random() > 0.5 ? 2 : 3,
        predictedCreditsTco2e: predicted,
        confidenceAccuracyPct: accuracy,
        message: 'Unique ROM record transmitted over LoRa mesh to Main Setup Box. AI prediction updated.',
      });
    }, 280);
  };

  const handleTestDuplicateRejection = () => {
    const existingHash = committedHashes[0] ?? simRun.romHash;
    setSimRun((prev) => ({
      ...prev,
      status: 'duplicate_blocked',
      romHash: existingHash,
      message: `Duplicate ROM hash (${existingHash.slice(0, 12)}…) detected at Main Setup Box. Packet dropped to prevent carbon credit duplication.`,
    }));
  };

  return (
    <div className="space-y-12">
      {/* Section 1: Hero & Focal Hardware Architecture Diagram */}
      <section className="space-y-6">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 border-b border-slate-800 pb-6">
          <div className="max-w-3xl space-y-2">
            <p className="text-xs font-mono text-emerald-400 tracking-wide">
              AI-Powered Carbon Intelligence for a Sustainable Future · Hardware Blueprint
            </p>
            <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-white [text-wrap:balance]">
              Subterranean IoT Hardware, Immutable ROM &amp; AI Carbon Prediction Architecture
            </h1>
            <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
              From anti-corrosive platinum and titanium-coated soil probes to Read-Only Memory deduplication, LoRa mesh relays, the Main Setup Box gateway, and calibrated AI carbon credit prediction.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => onNavigateTab('hardware')}
              className="px-4 py-2 text-xs font-semibold text-slate-950 bg-emerald-400 hover:bg-emerald-300 rounded-lg transition-colors flex items-center gap-2 whitespace-nowrap shrink-0"
            >
              <span>Inspect All 8 Gadget Photos</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => onNavigateTab('telemetry')}
              className="px-4 py-2 text-xs font-medium text-slate-200 bg-slate-900 hover:bg-slate-800 border border-slate-700 rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              Open Live Soil Simulator
            </button>
          </div>
        </div>

        {/* Focal Visual Anchor: User's Hardware Schematic + Interactive 1-10 Inspector */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* Left 8 cols: Schematic Image Container */}
          <div className="lg:col-span-8 bg-slate-900/70 border border-slate-800 rounded-xl p-4 flex flex-col justify-between">
            <div className="flex items-center justify-between gap-4 pb-3 mb-3 border-b border-slate-800">
              <div className="text-xs text-slate-300">
                <span className="font-semibold text-white">Complete Field-to-Cloud Hardware Schematic</span>
                <span className="mx-2 text-slate-600">·</span>
                <span className="text-slate-400">Units 01–10 Mapped End-to-End</span>
              </div>
              <button
                type="button"
                onClick={() => setIsLightboxOpen(true)}
                className="px-2.5 py-1.5 text-xs font-medium text-slate-200 bg-slate-950 hover:bg-slate-800 border border-slate-700 rounded-md flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0"
              >
                <Maximize2 className="w-3.5 h-3.5 text-emerald-400" />
                <span>Expand Schematic</span>
              </button>
            </div>

            <div
              onClick={() => setIsLightboxOpen(true)}
              className="relative rounded-lg overflow-hidden bg-white border border-slate-700 cursor-zoom-in flex-1 flex items-center justify-center p-2 sm:p-3"
            >
              {diagramError ? (
                <div className="py-20 px-6 text-center text-slate-700 space-y-2">
                  <Cpu className="w-8 h-8 mx-auto text-emerald-600" />
                  <p className="text-sm font-semibold">Hardware Architecture Schematic (Units 01–10)</p>
                  <p className="text-xs text-slate-500">
                    Platinum Redox Electrode, Soil Sensor, ESP32-S3, SX1262 LoRa, A7670C 4G LTE, Solar MPPT, LiFePO₄, Raspberry Pi 4 Gateway, IP68 Enclosure
                  </p>
                </div>
              ) : (
                <img
                  src={BLUEPRINT_SCHEMATIC_DATA_URI}
                  alt="SubTerra Carbon dMRV complete hardware schematic showing units 1 through 10 from Platinum Redox Electrode and Soil Sensor through ESP32-S3, SX1262 LoRa, A7670C 4G LTE, Solar MPPT, LiFePO4 battery, IP68 casing, and Raspberry Pi 4 Gateway Node to Cloud AI analytics"
                  loading="eager"
                  decoding="sync"
                  onError={() => setDiagramError(true)}
                  className="w-full h-auto max-h-[520px] object-contain"
                />
              )}
            </div>

            <div className="pt-3 mt-3 border-t border-slate-800 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400">
              <span>Click any unit number on the right (01–10) to inspect its exact role in the carbon pipeline.</span>
              <span className="font-mono text-slate-500">10-Module Field Architecture</span>
            </div>
          </div>

          {/* Right 4 cols: Interactive 01-10 Schematic Component Selector */}
          <div className="lg:col-span-4 bg-slate-900/70 border border-slate-800 rounded-xl p-4 flex flex-col justify-between gap-4">
            <div className="space-y-3">
              <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                <h2 className="text-sm font-semibold text-white">Schematic Unit Inspector</h2>
                <span className="text-xs font-mono text-emerald-400">Unit {activeComponent.num} / 10</span>
              </div>

              <div className="grid grid-cols-5 gap-1.5">
                {SCHEMATIC_COMPONENTS.map((comp) => (
                  <button
                    key={comp.num}
                    type="button"
                    onClick={() => setSelectedComponentNum(comp.num)}
                    className={`py-2 text-xs font-mono rounded-md border transition-colors ${
                      selectedComponentNum === comp.num
                        ? 'bg-emerald-400 text-slate-950 font-bold border-emerald-300'
                        : 'bg-slate-950 text-slate-300 border-slate-800 hover:border-slate-600'
                    }`}
                  >
                    {comp.num}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex-1 flex flex-col justify-between bg-slate-950 border border-slate-800 rounded-lg p-4 space-y-4">
              <div className="space-y-2">
                <div className="text-xs font-mono text-emerald-400">
                  {activeComponent.stage} · Schematic #{activeComponent.num}
                </div>
                <h3 className="text-base font-bold text-white leading-snug">
                  {activeComponent.title}
                </h3>
                <p className="text-xs text-slate-400 font-medium">{activeComponent.role}</p>
                <p className="text-xs text-slate-300 leading-relaxed pt-1">
                  {activeComponent.detail}
                </p>
              </div>

              <div className="pt-3 border-t border-slate-800 space-y-3">
                <div className="text-[11px] font-mono text-cyan-300 tabular-nums">
                  {activeComponent.spec}
                </div>
                <button
                  type="button"
                  onClick={() => onNavigateTab('hardware')}
                  className="w-full py-2 px-3 rounded-md bg-slate-900 hover:bg-slate-800 border border-slate-700 text-xs font-medium text-slate-200 flex items-center justify-center gap-1.5 transition-colors"
                >
                  <span>View Hardware Photos &amp; Specs</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Section 2: Exact End-to-End Field Scenario Walkthrough */}
      <section className="space-y-6 border-t border-slate-800/80 pt-10">
        <div className="max-w-3xl space-y-1.5">
          <h2 className="text-2xl font-bold text-white tracking-tight">
            How the End-to-End Field Scenario Works
          </h2>
          <p className="text-sm text-slate-400">
            Step-by-step operational flow from subterranean platinum/titanium sensors through Read-Only Memory deduplication and IoT mesh relays to the Main Setup Box and AI carbon credit prediction.
          </p>
        </div>

        {/* Horizontal Interactive Scenario Stage Selector */}
        <div className="grid grid-cols-1 sm:grid-cols-5 gap-2">
          {SCENARIO_STEPS.map((step) => {
            const isActive = activeScenarioStep === step.id;
            return (
              <button
                key={step.id}
                type="button"
                onClick={() => setActiveScenarioStep(step.id)}
                className={`text-left p-3.5 rounded-lg border transition-colors ${
                  isActive
                    ? 'bg-slate-900 border-emerald-500/60 text-white'
                    : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200 hover:border-slate-700'
                }`}
              >
                <div className="flex items-center justify-between text-xs font-mono mb-1">
                  <span className={isActive ? 'text-emerald-400 font-semibold' : 'text-slate-500'}>
                    0{step.id}
                  </span>
                  <span className="text-[11px] text-slate-500">{step.hardwareRefs}</span>
                </div>
                <div className="text-xs font-semibold leading-snug">{step.title}</div>
              </button>
            );
          })}
        </div>

        {/* Active Scenario Step Detail + Complete 5-Stage Grid */}
        {(() => {
          const currentStep = SCENARIO_STEPS.find((s) => s.id === activeScenarioStep) ?? SCENARIO_STEPS[0];
          return (
            <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              <div className="lg:col-span-7 space-y-3">
                <div className="text-xs font-mono text-emerald-400">
                  Stage 0{currentStep.id} · {currentStep.hardwareRefs}
                </div>
                <h3 className="text-xl font-bold text-white">{currentStep.title}</h3>
                <p className="text-xs font-medium text-cyan-300">{currentStep.subtitle}</p>
                <p className="text-sm text-slate-300 leading-relaxed pt-1">
                  {currentStep.summary}
                </p>
              </div>

              <div className="lg:col-span-5 bg-slate-950 border border-slate-800 rounded-lg p-4 space-y-3">
                <div className="text-xs font-mono text-slate-400">Key Engineering Guarantees</div>
                <ul className="space-y-2.5">
                  {currentStep.technicalPoints.map((pt, idx) => (
                    <li key={idx} className="flex items-start gap-2.5 text-xs text-slate-200 leading-relaxed">
                      <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                      <span>{pt}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          );
        })()}

        {/* Full Scenario Matrix (All 4 Core Pillars At a Glance) */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-slate-900/50 border border-slate-800 rounded-xl p-5 space-y-2.5">
            <Thermometer className="w-5 h-5 text-cyan-400" />
            <h3 className="text-sm font-bold text-white">1. Anti-Corrosive Multi-Sensing</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Platinum and titanium-coated ESP probes resist soil acidity and corrosion while collecting redox electron flux alongside moisture (VWC), soil temperature (°C), and humidity (% RH).
            </p>
          </div>

          <div className="bg-slate-900/50 border border-slate-800 rounded-xl p-5 space-y-2.5">
            <Database className="w-5 h-5 text-emerald-400" />
            <h3 className="text-sm font-bold text-white">2. Read-Only Memory Anti-Duplication</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              ESP32-S3 locks each sample epoch into immutable Read-Only Memory (ROM) with a hardware signature, guaranteeing the same carbon sequestration data can never be duplicated or double-sold.
            </p>
          </div>

          <div className="bg-slate-900/50 border border-slate-800 rounded-xl p-5 space-y-2.5">
            <Radio className="w-5 h-5 text-amber-400" />
            <h3 className="text-sm font-bold text-white">3. IoT Mesh &amp; Main Setup Box</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              SX1262 LoRa IoT mesh relays ROM-verified frames across fields into the Main Setup Box (Raspberry Pi 4 / ESP32 Gateway + A7670C 4G LTE) for deduplicated cloud ingestion.
            </p>
          </div>

          <div className="bg-slate-900/50 border border-slate-800 rounded-xl p-5 space-y-2.5">
            <Sparkles className="w-5 h-5 text-emerald-400" />
            <h3 className="text-sm font-bold text-white">4. AI Credit Prediction &amp; Accuracy</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              AI models analyze aggregated subterranean time-series to predict carbon credits (tCO₂e) with 96.8% ground-truth accuracy, feeding directly into ZK-SNARK minting and UPI payouts.
            </p>
          </div>
        </div>
      </section>

      {/* Section 3: Interactive ROM Anti-Duplication & AI Prediction Pipeline Demo */}
      <section className="space-y-6 border-t border-slate-800/80 pt-10">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="space-y-1.5">
            <h2 className="text-2xl font-bold text-white tracking-tight">
              Interactive Pipeline: ROM Anti-Duplication &amp; AI Carbon Prediction
            </h2>
            <p className="text-sm text-slate-400 max-w-3xl">
              Test how a fresh sensor reading is locked in Read-Only Memory, routed through the IoT LoRa mesh into the Main Setup Box, and analyzed by AI—or simulate a duplicate replay to watch ROM protection reject it.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={handleSimulateFreshPacket}
              className="px-4 py-2 rounded-lg bg-emerald-400 hover:bg-emerald-300 text-slate-950 text-xs font-semibold flex items-center gap-1.5 transition-colors whitespace-nowrap"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Transmit New Sensor Packet</span>
            </button>
            <button
              type="button"
              onClick={handleTestDuplicateRejection}
              className="px-4 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 border border-rose-500/40 text-rose-300 text-xs font-medium flex items-center gap-1.5 transition-colors whitespace-nowrap"
            >
              <ShieldAlert className="w-3.5 h-3.5" />
              <span>Test Duplicate Credit Block</span>
            </button>
          </div>
        </div>

        {/* Status Banner */}
        <div
          className={`rounded-lg border px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs ${
            simRun.status === 'duplicate_blocked'
              ? 'bg-rose-950/30 border-rose-500/40 text-rose-200'
              : 'bg-emerald-950/20 border-emerald-500/30 text-emerald-200'
          }`}
        >
          <div className="flex items-center gap-2">
            {simRun.status === 'duplicate_blocked' ? (
              <ShieldAlert className="w-4 h-4 text-rose-400 shrink-0" />
            ) : (
              <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
            )}
            <span className="font-semibold">
              {simRun.status === 'duplicate_blocked'
                ? 'ROM ANTI-DUPLICATION TRIGGERED'
                : 'END-TO-END PACKET VERIFIED'}
            </span>
            <span className="text-slate-400">·</span>
            <span>{simRun.message}</span>
          </div>
          <span className="font-mono text-[11px] text-slate-400 shrink-0">{simRun.packetId}</span>
        </div>

        {/* Live Telemetry + ROM + Main Setup Box + AI Prediction Metrics Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Card 1: Sensor Capture */}
          <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-4 space-y-3">
            <div className="flex items-center justify-between text-xs text-slate-400">
              <span>Platinum/Ti + Soil Array</span>
              <span className="font-mono text-cyan-400">Units 01–02</span>
            </div>
            <div className="grid grid-cols-2 gap-3 pt-1">
              <div>
                <span className="text-[11px] text-slate-500 block">Redox (Eh)</span>
                <span className="text-lg font-mono font-bold text-cyan-400 tabular-nums">
                  +{simRun.redoxEh} <span className="text-xs font-normal text-slate-400">mV</span>
                </span>
              </div>
              <div>
                <span className="text-[11px] text-slate-500 block">Moisture (VWC)</span>
                <span className="text-lg font-mono font-bold text-white tabular-nums">
                  {simRun.moistureVwc} <span className="text-xs font-normal text-slate-400">%</span>
                </span>
              </div>
              <div>
                <span className="text-[11px] text-slate-500 block">Soil Temp</span>
                <span className="text-lg font-mono font-bold text-white tabular-nums">
                  {simRun.soilTempC} <span className="text-xs font-normal text-slate-400">°C</span>
                </span>
              </div>
              <div>
                <span className="text-[11px] text-slate-500 block">Humidity</span>
                <span className="text-lg font-mono font-bold text-white tabular-nums">
                  {simRun.humidityPct} <span className="text-xs font-normal text-slate-400">% RH</span>
                </span>
              </div>
            </div>
          </div>

          {/* Card 2: Read-Only Memory Lock */}
          <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-4 space-y-3">
            <div className="flex items-center justify-between text-xs text-slate-400">
              <span>Read-Only Memory Lock</span>
              <span className="font-mono text-emerald-400">Unit 03</span>
            </div>
            <div className="space-y-2 pt-1">
              <div>
                <span className="text-[11px] text-slate-500 block">ROM Register Address</span>
                <span className="text-xs font-mono text-slate-200">{simRun.romAddress}</span>
              </div>
              <div>
                <span className="text-[11px] text-slate-500 block">Immutable SHA-256 Digest</span>
                <span className="text-xs font-mono text-emerald-300 break-all">{simRun.romHash}</span>
              </div>
            </div>
          </div>

          {/* Card 3: Mesh + Main Setup Box */}
          <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-4 space-y-3">
            <div className="flex items-center justify-between text-xs text-slate-400">
              <span>Mesh → Main Setup Box</span>
              <span className="font-mono text-amber-400">Units 04, 05 &amp; 09</span>
            </div>
            <div className="space-y-2 pt-1">
              <div className="flex items-baseline justify-between">
                <span className="text-[11px] text-slate-500">LoRa Mesh Hops</span>
                <span className="text-base font-mono font-bold text-white tabular-nums">
                  {simRun.meshHops} hops
                </span>
              </div>
              <div className="flex items-baseline justify-between">
                <span className="text-[11px] text-slate-500">Gateway Deduplication</span>
                <span
                  className={`text-xs font-mono font-semibold ${
                    simRun.status === 'duplicate_blocked' ? 'text-rose-400' : 'text-emerald-400'
                  }`}
                >
                  {simRun.status === 'duplicate_blocked' ? 'REJECTED (DUPLICATE)' : 'PASS (UNIQUE)'}
                </span>
              </div>
              <div className="flex items-baseline justify-between">
                <span className="text-[11px] text-slate-500">Power Source</span>
                <span className="text-xs font-mono text-slate-300 flex items-center gap-1">
                  <Sun className="w-3 h-3 text-amber-400" />
                  Solar + LiFePO₄
                </span>
              </div>
            </div>
          </div>

          {/* Card 4: AI Carbon Credit Prediction & Accuracy */}
          <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-4 space-y-3">
            <div className="flex items-center justify-between text-xs text-slate-400">
              <span>AI Carbon Prediction</span>
              <span className="font-mono text-emerald-400">AI Engine</span>
            </div>
            <div className="space-y-2 pt-1">
              <div>
                <span className="text-[11px] text-slate-500 block">Predicted Carbon Credits</span>
                <span className="text-2xl font-mono font-bold text-emerald-400 tabular-nums">
                  {simRun.status === 'duplicate_blocked' ? '0.00' : simRun.predictedCreditsTco2e}
                </span>
                <span className="text-xs font-mono text-slate-400 ml-1.5">tCO₂e / ha / yr</span>
              </div>
              <div className="flex items-baseline justify-between pt-1 border-t border-slate-800/80">
                <span className="text-[11px] text-slate-500">Model Prediction Accuracy</span>
                <span className="text-sm font-mono font-bold text-cyan-300 tabular-nums">
                  {simRun.confidenceAccuracyPct}% <span className="text-[11px] font-normal text-slate-400">(R² 0.94)</span>
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Prototype Routing Footer Strip */}
        <div className="bg-slate-900/50 border border-slate-800 rounded-xl p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <h3 className="text-sm font-semibold text-white">Continue Through the Carbon Intelligence Workflow</h3>
            <p className="text-xs text-slate-400">
              Inspect individual ruggedized hardware units, simulate sub-soil redox behavior, verify ZK-SNARK proofs, or trigger farmer UPI settlements.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => onNavigateTab('zksnark')}
              className="px-3.5 py-2 rounded-lg bg-slate-950 hover:bg-slate-800 border border-slate-700 text-xs font-medium text-slate-200 flex items-center gap-1.5 transition-colors whitespace-nowrap"
            >
              <Layers className="w-3.5 h-3.5 text-emerald-400" />
              <span>ZK-SNARK Verifier</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigateTab('upi')}
              className="px-3.5 py-2 rounded-lg bg-slate-950 hover:bg-slate-800 border border-slate-700 text-xs font-medium text-slate-200 flex items-center gap-1.5 transition-colors whitespace-nowrap"
            >
              <span>UPI Payout Rails</span>
              <ArrowRight className="w-3.5 h-3.5 text-emerald-400" />
            </button>
          </div>
        </div>
      </section>

      {/* Fullscreen Schematic Lightbox */}
      {isLightboxOpen && (
        <div
          onClick={() => setIsLightboxOpen(false)}
          className="fixed inset-0 z-50 bg-slate-950/90 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative max-w-6xl w-full bg-slate-900 border border-slate-700 rounded-2xl overflow-hidden shadow-2xl"
          >
            <div className="flex items-center justify-between px-5 py-3.5 border-b border-slate-800 bg-slate-950">
              <div className="text-sm font-semibold text-white">
                SubTerra Hardware &amp; IoT Mesh Architecture Schematic (Units 01–10)
              </div>
              <button
                type="button"
                onClick={() => setIsLightboxOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
                aria-label="Close schematic"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="bg-white p-4 max-h-[82vh] overflow-auto flex items-center justify-center">
              <img
                src={BLUEPRINT_SCHEMATIC_DATA_URI}
                alt="SubTerra Hardware Architecture Full Schematic"
                loading="eager"
                decoding="sync"
                className="w-full h-auto max-h-[76vh] object-contain"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
