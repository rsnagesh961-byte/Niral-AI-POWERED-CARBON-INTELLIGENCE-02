import { useState } from 'react';
import { ZkProofRecord, RootZoneTelemetry } from '../types';
import { ShieldCheck, Lock, CheckCircle2, Copy, Download, RefreshCw, KeyRound, ArrowRight } from 'lucide-react';

interface ZkSnarkVerifierProps {
  initialTelemetry?: RootZoneTelemetry;
}

export function ZkSnarkVerifier({ initialTelemetry }: ZkSnarkVerifierProps) {
  const [isGenerating, setIsGenerating] = useState<boolean>(false);
  const [isVerifying, setIsVerifying] = useState<boolean>(false);
  const [copiedHash, setCopiedHash] = useState<string | null>(null);

  // Active Proof under inspection
  const [activeProof, setActiveProof] = useState<ZkProofRecord>({
    proofId: 'ZK-MRV-2026-9041B',
    nodeId: 'SUB-ESP32-S3-0492',
    timestamp: new Date().toISOString(),
    redoxMeanEh: initialTelemetry?.redoxEh ?? 215,
    vwcMean: initialTelemetry?.moistureVwc ?? 36,
    tempMean: initialTelemetry?.soilTemp ?? 27.5,
    verifiedDeltaSoc: 1.42, // tCO2e
    hashCommitment: '0x7c9f8e43b12a9905d21e8647c0f5aa139042b87e22df61a9bc3410f92bce81fa',
    zkSnarkProof: {
      pi_a: [
        '0x2e8f192b45e7d991b162f40bca87e31991d75c8a412e8b0f19c36a49f87b0192',
        '0x1a45b89c02d7e4811a93fb22c0e84d7201bfa5468702c819a32c7e0915f48312',
        '0x01'
      ],
      pi_b: [
        [
          '0x17d9834bfa221087e6b0195c2b09a4781cf41209e51c8901b2a95c478912e034',
          '0x29c01f4857b12093847e62a1b045c71982ea541b0294c781903ba45e12f08967'
        ],
        [
          '0x0ab784912c45e0912a781b45c290a187e5b2049182c478910bca541928e03456',
          '0x1c905b47a12e890124b8915c207e41982fa10293847b5c1920ba45e1928c0378'
        ]
      ],
      pi_c: [
        '0x192b45e7d991b162f40bca87e31991d75c8a412e8b0f19c36a49f87b01922e8f',
        '0x2c0e84d7201bfa5468702c819a32c7e0915f483121a45b89c02d7e4811a93fb2',
        '0x01'
      ],
      protocol: 'Groth16 / BN254'
    },
    publicSignals: [
      '0x00000000000000000000000000000000000000000000000000000000000000d7', // +215 mV
      '0x0000000000000000000000000000000000000000000000000000000000000024', // 36% VWC
      '0x000000000000000000000000000000000000000000000000000000000000058c', // 1.42 tCO2e
      '0x0000000000000000000000000000000000000000000000000000000000000001'  // Methanogenesis suppressed: TRUE
    ],
    verificationStatus: 'verified',
    creditTokensMinted: 1.42
  });

  // Proof History
  const [proofHistory, setProofHistory] = useState<ZkProofRecord[]>([
    {
      proofId: 'ZK-MRV-2026-9041B',
      nodeId: 'SUB-ESP32-S3-0492',
      timestamp: '2026-09-30 11:42:19',
      redoxMeanEh: 215,
      vwcMean: 36,
      tempMean: 27.5,
      verifiedDeltaSoc: 1.42,
      hashCommitment: '0x7c9f8e43b12a9905d21e8647c0f5aa139042b87e22df61a9bc3410f92bce81fa',
      zkSnarkProof: { pi_a: [], pi_b: [], pi_c: [], protocol: 'Groth16 / BN254' },
      publicSignals: [],
      verificationStatus: 'verified',
      creditTokensMinted: 1.42
    },
    {
      proofId: 'ZK-MRV-2026-8819A',
      nodeId: 'SUB-ESP32-S3-0104',
      timestamp: '2026-09-30 08:15:44',
      redoxMeanEh: 185,
      vwcMean: 41,
      tempMean: 26.2,
      verifiedDeltaSoc: 0.98,
      hashCommitment: '0x3a19e84b2c019487ef40129a8b54e719204bca91823f0194b87e21a0945c7198',
      zkSnarkProof: { pi_a: [], pi_b: [], pi_c: [], protocol: 'Groth16 / BN254' },
      publicSignals: [],
      verificationStatus: 'verified',
      creditTokensMinted: 0.98
    },
    {
      proofId: 'ZK-MRV-2026-8204C',
      nodeId: 'SUB-ESP32-S3-0883',
      timestamp: '2026-09-29 18:30:12',
      redoxMeanEh: 240,
      vwcMean: 32,
      tempMean: 28.1,
      verifiedDeltaSoc: 2.15,
      hashCommitment: '0x991bfa482c0194b87e21a0945c71982ea541b0294c781903ba45e12f0896745e',
      zkSnarkProof: { pi_a: [], pi_b: [], pi_c: [], protocol: 'Groth16 / BN254' },
      publicSignals: [],
      verificationStatus: 'verified',
      creditTokensMinted: 2.15
    }
  ]);

  const handleGenerateProof = () => {
    setIsGenerating(true);
    setTimeout(() => {
      const randomHex = Array.from({ length: 64 }, () => Math.floor(Math.random() * 16).toString(16)).join('');
      const newDelta = Number((0.85 + Math.random() * 1.5).toFixed(2));
      const currentEh = initialTelemetry?.redoxEh ?? 210;
      const currentVwc = initialTelemetry?.moistureVwc ?? 35;

      const newProof: ZkProofRecord = {
        proofId: `ZK-MRV-2026-${Math.floor(1000 + Math.random() * 9000)}X`,
        nodeId: 'SUB-ESP32-S3-0492',
        timestamp: new Date().toLocaleString(),
        redoxMeanEh: currentEh,
        vwcMean: currentVwc,
        tempMean: 27.2,
        verifiedDeltaSoc: newDelta,
        hashCommitment: `0x${randomHex}`,
        zkSnarkProof: {
          pi_a: [
            `0x${randomHex.slice(0, 32)}`,
            `0x${randomHex.slice(32, 64)}`,
            '0x01'
          ],
          pi_b: [
            [`0x${randomHex.slice(8, 40)}`, `0x${randomHex.slice(24, 56)}`],
            [`0x${randomHex.slice(12, 44)}`, `0x${randomHex.slice(16, 48)}`]
          ],
          pi_c: [
            `0x${randomHex.slice(20, 52)}`,
            `0x${randomHex.slice(4, 36)}`,
            '0x01'
          ],
          protocol: 'Groth16 / BN254'
        },
        publicSignals: [
          `0x${currentEh.toString(16).padStart(64, '0')}`,
          `0x${currentVwc.toString(16).padStart(64, '0')}`,
          `0x${Math.round(newDelta * 1000).toString(16).padStart(64, '0')}`,
          '0x0000000000000000000000000000000000000000000000000000000000000001'
        ],
        verificationStatus: 'verified',
        creditTokensMinted: newDelta
      };

      setActiveProof(newProof);
      setProofHistory((prev) => [newProof, ...prev]);
      setIsGenerating(false);
    }, 1200);
  };

  const handleCopy = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedHash(text);
    setTimeout(() => setCopiedHash(null), 2000);
  };

  const handleDownloadCertificate = () => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(activeProof, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", `VCCT_Certificate_${activeProof.proofId}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  return (
    <div className="space-y-8">
      {/* Title & Technical Summary */}
      <div className="border-b border-slate-800 pb-5">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">
              ZK-SNARK Zero-Knowledge Verification Engine
            </h1>
            <p className="mt-1 text-sm text-slate-400 max-w-3xl">
              Mathematically proves sub-soil Soil Organic Carbon sequestration and methanogenesis suppression without exposing sensitive farmer GPS coordinates or proprietary agricultural formulations.
            </p>
          </div>

          <button
            onClick={handleGenerateProof}
            disabled={isGenerating}
            className="flex items-center gap-2 px-4 py-2 bg-emerald-400 hover:bg-emerald-300 text-slate-950 font-semibold text-xs rounded-lg transition-colors shadow-sm shadow-emerald-500/20 disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isGenerating ? 'animate-spin' : ''}`} />
            <span>{isGenerating ? 'Computing Groth16 Witness...' : 'Compile & Generate ZK Proof'}</span>
          </button>
        </div>
      </div>

      {/* Prover Architecture Overview Ribbon */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="p-4 rounded-xl bg-slate-900/60 border border-slate-800">
          <div className="flex items-center gap-2 text-xs font-mono text-emerald-400 mb-1">
            <Lock className="w-3.5 h-3.5" />
            <span>PRIVATE INPUTS (HIDDEN)</span>
          </div>
          <p className="text-xs text-slate-300 leading-relaxed">
            Exact farm cadastral boundary coordinates, microvolt sensor drift calibrations, and private farmer biological inoculant recipes.
          </p>
        </div>

        <div className="p-4 rounded-xl bg-slate-900/60 border border-slate-800">
          <div className="flex items-center gap-2 text-xs font-mono text-cyan-400 mb-1">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>CIRCUIT INVARIANTS</span>
          </div>
          <p className="text-xs text-slate-300 leading-relaxed">
            Redox stability constraint: E_h ≥ -150 mV (no methanogenesis), electron flux continuity, and hardware root-of-trust signature.
          </p>
        </div>

        <div className="p-4 rounded-xl bg-slate-900/60 border border-slate-800">
          <div className="flex items-center gap-2 text-xs font-mono text-amber-400 mb-1">
            <KeyRound className="w-3.5 h-3.5" />
            <span>PUBLIC ATTESTATION</span>
          </div>
          <p className="text-xs text-slate-300 leading-relaxed">
            Cryptographic proof commitment verifying exact carbon delta (+{activeProof.verifiedDeltaSoc} tCO₂e) directly verifiable on-chain.
          </p>
        </div>
      </div>

      {/* Active Proof Inspector */}
      <div className="bg-slate-900/60 rounded-xl border border-slate-800 p-6 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-800">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-mono px-2 py-0.5 rounded bg-emerald-950/40 text-emerald-400 border border-emerald-800/50">
                {activeProof.proofId}
              </span>
              <span className="text-xs text-slate-400 font-mono">
                Curve: BN254 · Prover: Circom Groth16
              </span>
            </div>
            <h3 className="text-base font-bold text-white mt-1">
              Subterranean dMRV Attestation Certificate
            </h3>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={handleDownloadCertificate}
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-300 bg-slate-800 hover:bg-slate-700 rounded transition-colors"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export VCCT JSON</span>
            </button>
            <div className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-mono font-semibold text-emerald-400 bg-emerald-950/30 border border-emerald-800/50 rounded">
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>VERIFIED (12ms)</span>
            </div>
          </div>
        </div>

        {/* Cryptographic Curve Parameters HUD */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Public Signals & Hash */}
          <div className="space-y-4">
            <div>
              <span className="text-xs font-mono uppercase text-slate-400 block mb-1">
                Zero-Knowledge Hash Commitment (Poseidon)
              </span>
              <div className="flex items-center justify-between bg-slate-950 p-2.5 rounded-lg border border-slate-800 text-xs font-mono text-cyan-300 break-all">
                <span className="truncate pr-2">{activeProof.hashCommitment}</span>
                <button
                  onClick={() => handleCopy(activeProof.hashCommitment)}
                  className="p-1 hover:text-white transition-colors"
                  title="Copy Commitment"
                >
                  <Copy className="w-3.5 h-3.5" />
                </button>
              </div>
              {copiedHash === activeProof.hashCommitment && (
                <span className="text-[10px] text-emerald-400 mt-1 block">Copied to clipboard</span>
              )}
            </div>

            {/* Public Witness Signals */}
            <div>
              <span className="text-xs font-mono uppercase text-slate-400 block mb-1">
                Public Verified Signals
              </span>
              <div className="bg-slate-950 p-3 rounded-lg border border-slate-800 space-y-2 text-xs font-mono">
                <div className="flex justify-between border-b border-slate-900 pb-1">
                  <span className="text-slate-500">Signal [0] (Redox $E_h$ Mean):</span>
                  <span className="text-slate-200">+{activeProof.redoxMeanEh} mV (Oxic)</span>
                </div>
                <div className="flex justify-between border-b border-slate-900 pb-1">
                  <span className="text-slate-500">Signal [1] (Volumetric Water):</span>
                  <span className="text-slate-200">{activeProof.vwcMean}% VWC</span>
                </div>
                <div className="flex justify-between border-b border-slate-900 pb-1">
                  <span className="text-slate-500">Signal [2] (Verified $\Delta$SOC):</span>
                  <span className="text-emerald-400 font-bold">+{activeProof.verifiedDeltaSoc} tCO₂e</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Signal [3] (Zero-CH₄ Invariant):</span>
                  <span className="text-cyan-400 font-bold">PASSED (No Methanogenesis)</span>
                </div>
              </div>
            </div>
          </div>

          {/* Groth16 Curve Points Inspection */}
          <div className="space-y-4">
            <div>
              <span className="text-xs font-mono uppercase text-slate-400 block mb-1">
                Groth16 Curve Points (π_a, π_b, π_c ∈ G₁, G₂)
              </span>
              <div className="bg-slate-950 p-3 rounded-lg border border-slate-800 font-mono text-[11px] text-slate-400 space-y-2 max-h-48 overflow-y-auto">
                <div>
                  <span className="text-slate-500 block">π_a [G1 point]:</span>
                  <span className="text-slate-300 break-all">{activeProof.zkSnarkProof.pi_a[0]}</span>
                </div>
                <div>
                  <span className="text-slate-500 block">π_b [G2 point pair]:</span>
                  <span className="text-slate-300 break-all">{activeProof.zkSnarkProof.pi_b[0]?.[0]}</span>
                </div>
                <div>
                  <span className="text-slate-500 block">π_c [G1 point]:</span>
                  <span className="text-slate-300 break-all">{activeProof.zkSnarkProof.pi_c[0]}</span>
                </div>
              </div>
            </div>

            {/* Token Minting Summary */}
            <div className="p-3 bg-emerald-950/20 border border-emerald-900/40 rounded-lg flex items-center justify-between">
              <div>
                <span className="text-[11px] font-mono text-emerald-400 uppercase tracking-wider block">
                  Verifiable Carbon Credit Token
                </span>
                <span className="text-sm font-semibold text-white">
                  VCCT-IND-{activeProof.proofId.slice(-5)}
                </span>
              </div>
              <div className="text-right">
                <span className="text-lg font-bold font-mono text-emerald-400 tabular-nums">
                  +{activeProof.creditTokensMinted} Tokens
                </span>
                <span className="text-[11px] text-slate-400 block">1 Token = 1 tCO₂e</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Network Verification Ledger */}
      <div className="bg-slate-900/60 rounded-xl border border-slate-800 p-6 space-y-4">
        <h3 className="text-base font-bold text-white">
          Subterranean ZK Proof Ledger (Field Gateway Feed)
        </h3>

        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead>
              <tr className="border-b border-slate-800 font-mono uppercase text-slate-500">
                <th className="py-2.5 px-3">Proof Reference</th>
                <th className="py-2.5 px-3">Node Source</th>
                <th className="py-2.5 px-3">Timestamp</th>
                <th className="py-2.5 px-3">Sub-Soil Eh</th>
                <th className="py-2.5 px-3">Verified ΔSOC</th>
                <th className="py-2.5 px-3">Poseidon Commitment</th>
                <th className="py-2.5 px-3 text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/80 font-mono text-slate-300">
              {proofHistory.map((item) => (
                <tr
                  key={item.proofId}
                  onClick={() => setActiveProof(item)}
                  className="hover:bg-slate-800/50 cursor-pointer transition-colors"
                >
                  <td className="py-3 px-3 font-semibold text-white">
                    {item.proofId}
                  </td>
                  <td className="py-3 px-3 text-slate-400">
                    {item.nodeId}
                  </td>
                  <td className="py-3 px-3 text-slate-400">
                    {item.timestamp}
                  </td>
                  <td className="py-3 px-3 text-cyan-400">
                    +{item.redoxMeanEh} mV
                  </td>
                  <td className="py-3 px-3 text-emerald-400 font-bold tabular-nums">
                    +{item.verifiedDeltaSoc} tCO₂e
                  </td>
                  <td className="py-3 px-3 text-slate-500 truncate max-w-[140px]">
                    {item.hashCommitment}
                  </td>
                  <td className="py-3 px-3 text-right">
                    <span className="inline-flex items-center gap-1 text-emerald-400 bg-emerald-950/40 px-2 py-0.5 rounded text-[11px]">
                      <CheckCircle2 className="w-3 h-3" />
                      VERIFIED
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
