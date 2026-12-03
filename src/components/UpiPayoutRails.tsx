import { useState } from 'react';
import { DEMO_FARMERS } from '../data/hardwareGadgets';
import { FarmerProfile, PayoutTransaction } from '../types';
import { ArrowRight, CheckCircle2, ShieldCheck, Banknote, Building2, User, RefreshCw, QrCode, Sparkles } from 'lucide-react';

export function UpiPayoutRails() {
  const [farmers, setFarmers] = useState<FarmerProfile[]>(DEMO_FARMERS);
  const [selectedFarmerId, setSelectedFarmerId] = useState<string>(DEMO_FARMERS[0].id);
  const [carbonRateInrPerKg, setCarbonRateInrPerKg] = useState<number>(4.60); // approx $55/tonne
  const [isProcessingUpi, setIsProcessingUpi] = useState<boolean>(false);
  const [latestSuccessTx, setLatestSuccessTx] = useState<PayoutTransaction | null>(null);

  // Settlement history ledger
  const [payoutLedger, setPayoutLedger] = useState<PayoutTransaction[]>([
    {
      id: 'TXN-UPI-991204',
      farmerId: 'FMR-IND-4091',
      farmerName: 'Rameshwar Patel',
      upiId: 'rameshwar.patel@okhdfcbank',
      carbonKg: 2800,
      ratePerKgInr: 4.60,
      amountInr: 12880,
      utrNumber: 'UTR-20260928-883192048',
      timestamp: '2026-09-28 14:22:10',
      status: 'SUCCESS',
      proofRef: 'ZK-MRV-2026-8819A'
    },
    {
      id: 'TXN-UPI-990812',
      farmerId: 'FMR-IND-2819',
      farmerName: 'Lakshmi Devi',
      upiId: 'lakshmi.tanjore@sbi',
      carbonKg: 1950,
      ratePerKgInr: 4.60,
      amountInr: 8970,
      utrNumber: 'UTR-20260925-410294819',
      timestamp: '2026-09-25 10:15:33',
      status: 'SUCCESS',
      proofRef: 'ZK-MRV-2026-8204C'
    },
    {
      id: 'TXN-UPI-989441',
      farmerId: 'FMR-IND-8102',
      farmerName: 'Gurpreet Singh',
      upiId: 'gurpreet.ludhiana@pnb',
      carbonKg: 4200,
      ratePerKgInr: 4.60,
      amountInr: 19320,
      utrNumber: 'UTR-20260922-192840192',
      timestamp: '2026-09-22 17:40:02',
      status: 'SUCCESS',
      proofRef: 'ZK-MRV-2026-7911D'
    }
  ]);

  const selectedFarmer = farmers.find((f) => f.id === selectedFarmerId) || farmers[0];

  // Calculate pending un-settled carbon for selected farmer (simulated 1,420 kg pending)
  const pendingCarbonKg = 1420;
  const settlementAmountInr = Math.round(pendingCarbonKg * carbonRateInrPerKg);

  const handleExecuteUpiPayout = () => {
    setIsProcessingUpi(true);

    setTimeout(() => {
      const utr = `UTR-${new Date().toISOString().slice(0, 10).replace(/-/g, '')}-${Math.floor(100000000 + Math.random() * 900000000)}`;
      const newTx: PayoutTransaction = {
        id: `TXN-UPI-${Math.floor(100000 + Math.random() * 900000)}`,
        farmerId: selectedFarmer.id,
        farmerName: selectedFarmer.name,
        upiId: selectedFarmer.upiId,
        carbonKg: pendingCarbonKg,
        ratePerKgInr: carbonRateInrPerKg,
        amountInr: settlementAmountInr,
        utrNumber: utr,
        timestamp: new Date().toLocaleString(),
        status: 'SUCCESS',
        proofRef: `ZK-MRV-2026-${Math.floor(1000 + Math.random() * 9000)}B`
      };

      setPayoutLedger((prev) => [newTx, ...prev]);
      setLatestSuccessTx(newTx);

      // Update farmer total earned
      setFarmers((prev) =>
        prev.map((f) =>
          f.id === selectedFarmer.id
            ? {
                ...f,
                totalEarnedInr: f.totalEarnedInr + settlementAmountInr,
                verifiedCarbonTonnes: Number((f.verifiedCarbonTonnes + pendingCarbonKg / 1000).toFixed(2)),
                lastPayoutDate: new Date().toISOString().slice(0, 10)
              }
            : f
        )
      );

      setIsProcessingUpi(false);
    }, 1500);
  };

  return (
    <div className="space-y-8">
      {/* Title & Introduction */}
      <div className="border-b border-slate-800 pb-5">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">
              Direct Smallholder Monetization & NPCI UPI Rails
            </h1>
            <p className="mt-1 text-sm text-slate-400 max-w-3xl">
              Zero intermediary friction: Soil Organic Carbon verified by sub-soil edge nodes and ZK-SNARK proofs is instantly settled directly into smallholder bank accounts via National Payments Corporation of India (NPCI) UPI rails.
            </p>
          </div>

          <div className="flex items-center gap-2 text-xs font-mono text-emerald-400 bg-emerald-950/30 px-3 py-1.5 rounded-lg border border-emerald-800/40">
            <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
            <span>NPCI Unified Payments Interface Switch: ACTIVE</span>
          </div>
        </div>
      </div>

      {/* Main Settlement Engine: Farmer Selector + UPI Terminal */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: Smallholder Farmer Selector & Profile */}
        <div className="lg:col-span-5 space-y-4">
          <div className="bg-slate-900/60 rounded-xl border border-slate-800 p-5 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <span className="text-xs uppercase font-mono tracking-wider text-slate-400">
                Registered Smallholder Profile
              </span>
              <span className="text-xs text-emerald-400 font-mono">
                {selectedFarmer.edgeNodesActive} Edge Nodes Linked
              </span>
            </div>

            {/* Farmer Selection Pills */}
            <div className="space-y-2">
              {farmers.map((farmer) => (
                <button
                  key={farmer.id}
                  onClick={() => {
                    setSelectedFarmerId(farmer.id);
                    setLatestSuccessTx(null);
                  }}
                  className={`w-full p-3 rounded-lg text-left transition-all border ${
                    selectedFarmerId === farmer.id
                      ? 'bg-slate-800/90 border-emerald-500/50 shadow-sm'
                      : 'bg-slate-950/70 border-slate-800 hover:border-slate-700'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-semibold text-white">
                      {farmer.name}
                    </span>
                    <span className="text-xs font-mono text-emerald-400 tabular-nums">
                      ₹{farmer.totalEarnedInr.toLocaleString('en-IN')}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 text-xs text-slate-400 mt-1">
                    <span>{farmer.district}, {farmer.state}</span>
                    <span>·</span>
                    <span>{farmer.acreage} acres</span>
                    <span>·</span>
                    <span className="capitalize text-slate-300">{farmer.farmingType}</span>
                  </div>
                </button>
              ))}
            </div>

            {/* Active Farmer KYC & Banking Details */}
            <div className="pt-3 border-t border-slate-800 space-y-2 text-xs">
              <div className="flex justify-between py-1 text-slate-400">
                <span className="flex items-center gap-1.5">
                  <User className="w-3.5 h-3.5 text-slate-500" />
                  Beneficiary VPA (UPI ID):
                </span>
                <span className="font-mono text-slate-200 font-medium">
                  {selectedFarmer.upiId}
                </span>
              </div>
              <div className="flex justify-between py-1 text-slate-400">
                <span className="flex items-center gap-1.5">
                  <Building2 className="w-3.5 h-3.5 text-slate-500" />
                  Direct Bank Branch:
                </span>
                <span className="text-slate-200">
                  {selectedFarmer.bankName}
                </span>
              </div>
              <div className="flex justify-between py-1 text-slate-400">
                <span className="flex items-center gap-1.5">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                  dMRV Aadhaar Auth:
                </span>
                <span className="font-mono text-slate-300">
                  {selectedFarmer.aadhaarMasked} (e-KYC Verified)
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Instant UPI Payment Terminal */}
        <div className="lg:col-span-7 bg-slate-900/60 rounded-xl border border-slate-800 p-6 space-y-6">
          <div className="flex items-center justify-between pb-4 border-b border-slate-800">
            <div>
              <span className="text-xs font-mono uppercase tracking-wider text-slate-400">
                Instant Settlement Terminal
              </span>
              <h3 className="text-lg font-bold text-white mt-0.5">
                NPCI Real-Time Carbon Credit Settlement
              </h3>
            </div>
            <div className="text-right">
              <span className="text-xs text-slate-500 block">Carbon Spot Rate</span>
              <div className="flex items-baseline gap-1">
                <span className="text-sm font-mono text-emerald-400 font-bold">
                  ₹{carbonRateInrPerKg.toFixed(2)}
                </span>
                <span className="text-xs text-slate-400">/ kg CO₂e</span>
              </div>
            </div>
          </div>

          {/* Pricing & Rate Adjustment Slider */}
          <div className="p-4 rounded-lg bg-slate-950 border border-slate-800 space-y-3">
            <div className="flex justify-between text-xs text-slate-400">
              <span>Industrial Buyer Carbon Offtake Benchmark</span>
              <span className="font-mono text-slate-200">
                ${(carbonRateInrPerKg * 1000 / 83.5).toFixed(1)} / tCO₂e (₹{(carbonRateInrPerKg * 1000).toLocaleString('en-IN')}/t)
              </span>
            </div>
            <input
              type="range"
              min="2.50"
              max="8.00"
              step="0.10"
              value={carbonRateInrPerKg}
              onChange={(e) => setCarbonRateInrPerKg(Number(e.target.value))}
              className="w-full accent-emerald-400 bg-slate-800 cursor-pointer h-1.5 rounded"
            />
          </div>

          {/* Settlement Breakdown Box */}
          <div className="p-5 rounded-xl bg-slate-950 border border-slate-800 space-y-3">
            <div className="flex justify-between text-xs text-slate-400 pb-2 border-b border-slate-900">
              <span>Subterranean Verified Sequestration Batch:</span>
              <span className="font-mono text-slate-200 font-semibold tabular-nums">
                +{pendingCarbonKg} kg CO₂e (1.42 tCO₂e)
              </span>
            </div>
            <div className="flex justify-between text-xs text-slate-400 pb-2 border-b border-slate-900">
              <span>Settlement Rate per Verified Unit:</span>
              <span className="font-mono text-slate-200 font-semibold">
                ₹{carbonRateInrPerKg.toFixed(2)} per kg
              </span>
            </div>
            <div className="flex justify-between text-xs text-slate-400 pb-2 border-b border-slate-900">
              <span>Platform / Intermediary Fee:</span>
              <span className="font-mono text-emerald-400 font-semibold">
                ₹0.00 (Zero Intermediary Deductions)
              </span>
            </div>

            <div className="pt-2 flex items-baseline justify-between">
              <span className="text-sm font-semibold text-white">
                Total Direct Benefit Transfer:
              </span>
              <div className="text-right">
                <span className="text-3xl font-extrabold font-mono text-emerald-400 tabular-nums">
                  ₹{settlementAmountInr.toLocaleString('en-IN')}
                </span>
                <span className="text-xs text-slate-500 block font-mono">
                  Direct to {selectedFarmer.upiId}
                </span>
              </div>
            </div>
          </div>

          {/* Trigger UPI Settlement Action Button */}
          <button
            onClick={handleExecuteUpiPayout}
            disabled={isProcessingUpi}
            className="w-full py-3.5 px-4 bg-emerald-400 hover:bg-emerald-300 text-slate-950 font-bold text-sm rounded-xl transition-all shadow-lg shadow-emerald-500/20 disabled:opacity-50 flex items-center justify-center gap-2"
          >
            {isProcessingUpi ? (
              <>
                <RefreshCw className="w-4 h-4 animate-spin" />
                <span>Authenticating with NPCI Switch & Depositing via IMPS/UPI...</span>
              </>
            ) : (
              <>
                <Banknote className="w-4 h-4" />
                <span>Execute Instant UPI Settlement (₹{settlementAmountInr.toLocaleString('en-IN')})</span>
              </>
            )}
          </button>

          {/* Success Banner if settled */}
          {latestSuccessTx && (
            <div className="p-4 rounded-xl bg-emerald-950/40 border border-emerald-500/50 space-y-2 animate-in fade-in slide-in-from-top-2 duration-300">
              <div className="flex items-center justify-between">
                <span className="text-xs font-mono text-emerald-400 font-bold flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                  PAYMENT SETTLED INSTANTANEOUSLY VIA NPCI UPI
                </span>
                <span className="text-xs font-mono text-slate-400">
                  {latestSuccessTx.timestamp}
                </span>
              </div>
              <p className="text-xs text-slate-200">
                Successfully credited <strong className="text-emerald-300 font-mono">₹{latestSuccessTx.amountInr.toLocaleString('en-IN')}</strong> to{' '}
                <strong className="text-white">{latestSuccessTx.farmerName}</strong> ({latestSuccessTx.upiId}).
              </p>
              <div className="pt-1 text-[11px] font-mono text-slate-400 flex flex-wrap gap-x-4">
                <span>Bank UTR: <strong className="text-slate-200">{latestSuccessTx.utrNumber}</strong></span>
                <span>ZK Proof Ref: <strong className="text-slate-200">{latestSuccessTx.proofRef}</strong></span>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Smallholder Payout Passbook & Audit Trail */}
      <div className="bg-slate-900/60 rounded-xl border border-slate-800 p-6 space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-base font-bold text-white">
              Farmer Carbon Passbook & Public Settlement Ledger
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Transparent, non-custodial audit trail of all direct subterranean dMRV carbon monetization transfers.
            </p>
          </div>
          <span className="text-xs font-mono text-slate-500">
            {payoutLedger.length} Verified Transactions
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead>
              <tr className="border-b border-slate-800 font-mono uppercase text-slate-500">
                <th className="py-2.5 px-3">Transaction ID</th>
                <th className="py-2.5 px-3">Beneficiary Farmer</th>
                <th className="py-2.5 px-3">UPI Virtual Address</th>
                <th className="py-2.5 px-3">Carbon Sequestered</th>
                <th className="py-2.5 px-3">Settlement (INR)</th>
                <th className="py-2.5 px-3">Banking UTR Number</th>
                <th className="py-2.5 px-3 text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/80 font-mono text-slate-300">
              {payoutLedger.map((tx) => (
                <tr key={tx.id} className="hover:bg-slate-800/50 transition-colors">
                  <td className="py-3 px-3 font-semibold text-white">
                    {tx.id}
                  </td>
                  <td className="py-3 px-3 text-slate-200 font-sans font-medium">
                    {tx.farmerName}
                  </td>
                  <td className="py-3 px-3 text-slate-400">
                    {tx.upiId}
                  </td>
                  <td className="py-3 px-3 text-cyan-400 tabular-nums">
                    +{tx.carbonKg} kg CO₂e
                  </td>
                  <td className="py-3 px-3 text-emerald-400 font-bold tabular-nums">
                    ₹{tx.amountInr.toLocaleString('en-IN')}
                  </td>
                  <td className="py-3 px-3 text-slate-400 text-[11px]">
                    {tx.utrNumber}
                  </td>
                  <td className="py-3 px-3 text-right">
                    <span className="inline-flex items-center gap-1 text-emerald-400 bg-emerald-950/40 px-2 py-0.5 rounded text-[11px]">
                      <CheckCircle2 className="w-3 h-3" />
                      {tx.status}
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
