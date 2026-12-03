import { useState } from 'react';
import { HARDWARE_GADGETS } from '../data/hardwareGadgets';
import { HardwareGadget } from '../types';
import { Cpu, Radio, Shield, BatteryCharging, Search, ExternalLink, X, ArrowUpRight, CheckCircle2 } from 'lucide-react';

export function HardwareEcosystem() {
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [activeModalGadget, setActiveModalGadget] = useState<HardwareGadget | null>(null);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});
  const [imageRetries, setImageRetries] = useState<Record<string, number>>({});

  const getGadgetImageSrc = (gadget: HardwareGadget) => {
    const retries = imageRetries[gadget.id] || 0;
    if (retries === 0) return gadget.imagePath;
    const separator = gadget.imagePath.includes('?') ? '&' : '?';
    return `${gadget.imagePath}${separator}retry=${retries}`;
  };

  const handleImageError = (gadgetId: string) => {
    const currentRetries = imageRetries[gadgetId] || 0;
    if (currentRetries < 3) {
      setTimeout(() => {
        setImageRetries((prev) => ({ ...prev, [gadgetId]: (prev[gadgetId] || 0) + 1 }));
      }, 400 * (currentRetries + 1));
    } else {
      setFailedImages((prev) => ({ ...prev, [gadgetId]: true }));
    }
  };

  const categories = [
    { id: 'all', label: 'All Gadgets (8)' },
    { id: 'sensor', label: 'Subterranean Sensors' },
    { id: 'compute', label: 'Compute & Edge AI' },
    { id: 'telecom', label: 'LoRa & 4G Telecom' },
    { id: 'power', label: 'Solar & MPPT Power' },
    { id: 'enclosure', label: 'IP68 Enclosure' },
  ];

  const filteredGadgets = HARDWARE_GADGETS.filter((gadget) => {
    const matchesCategory = selectedCategory === 'all' || gadget.category === selectedCategory;
    const matchesSearch =
      gadget.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      gadget.coreFunction.toLowerCase().includes(searchQuery.toLowerCase()) ||
      gadget.upgradeStrategy.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  return (
    <div className="space-y-8">
      {/* Editorial Title & Overview */}
      <div className="border-b border-slate-800 pb-5">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">
              Hardware Architecture & Gadget Ecosystem
            </h1>
            <p className="mt-1 text-sm text-slate-400 max-w-3xl">
              Complete engineering breakdown of the 8 ruggedized sub-soil edge gadgets, solid-state sensors, edge processors, long-range LoRa radios, and solar power units powering the subterranean dMRV platform.
            </p>
          </div>

          <div className="text-xs text-slate-500 font-mono">
            8 Certified Field Gadgets · Sub-Soil Direct Insertion
          </div>
        </div>

        {/* Category Filter Tabs & Search */}
        <div className="mt-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
            {categories.map((cat) => (
              <button
                key={cat.id}
                onClick={() => setSelectedCategory(cat.id)}
                className={`px-3 py-1.5 text-xs font-medium rounded-lg whitespace-nowrap transition-colors ${
                  selectedCategory === cat.id
                    ? 'bg-emerald-400 text-slate-950 font-semibold shadow-sm'
                    : 'bg-slate-900 text-slate-400 hover:text-slate-200 border border-slate-800'
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>

          <div className="relative">
            <Search className="w-3.5 h-3.5 absolute left-3 top-2.5 text-slate-500" />
            <input
              type="text"
              placeholder="Search specifications, sensors..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="bg-slate-900 border border-slate-800 rounded-lg pl-8 pr-3 py-1.5 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-emerald-500/50 w-full sm:w-64"
            />
          </div>
        </div>
      </div>

      {/* Gadget Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {filteredGadgets.map((gadget) => (
          <div
            key={gadget.id}
            className="group bg-slate-900/60 rounded-xl border border-slate-800 overflow-hidden hover:border-slate-700 transition-all flex flex-col justify-between"
          >
            <div>
              {/* Product Visual Container with Zero-Broken-Image Fallback */}
              <div
                onClick={() => setActiveModalGadget(gadget)}
                className="relative aspect-[4/3] bg-slate-950 overflow-hidden border-b border-slate-800 cursor-pointer"
              >
                {failedImages[gadget.id] ? (
                  <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center bg-slate-900 text-slate-400">
                    <span className="text-xs font-mono uppercase text-emerald-400 mb-2">
                      {gadget.categoryLabel}
                    </span>
                    <span className="text-sm font-semibold text-white">
                      {gadget.name}
                    </span>
                  </div>
                ) : (
                  <img
                    src={getGadgetImageSrc(gadget)}
                    alt={gadget.name}
                    loading="eager"
                    decoding="sync"
                    fetchPriority="high"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    onError={() => handleImageError(gadget.id)}
                  />
                )}

                {/* Subdued Category & Index Tag (Unboxed text with bullet separator) */}
                <div className="absolute top-3 left-3 bg-slate-950/80 backdrop-blur-md px-2.5 py-1 rounded text-[11px] font-mono text-emerald-400 border border-slate-800/80 flex items-center gap-1.5">
                  <span>0{gadget.number}</span>
                  <span className="text-slate-600">/</span>
                  <span>{gadget.categoryLabel}</span>
                </div>

                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setActiveModalGadget(gadget);
                  }}
                  className="absolute bottom-3 right-3 bg-slate-950/80 hover:bg-slate-900 backdrop-blur-md text-white px-2.5 py-1.5 rounded text-xs font-medium border border-slate-700 flex items-center gap-1 transition-colors"
                >
                  <span>Specs & Details</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </button>
              </div>

              {/* Gadget Content */}
              <div className="p-5 space-y-4">
                <div>
                  <h3 className="text-base font-bold text-white group-hover:text-emerald-300 transition-colors">
                    {gadget.name}
                  </h3>
                  <p className="mt-1 text-xs text-slate-400 leading-relaxed">
                    {gadget.coreFunction}
                  </p>
                </div>

                {/* Upgrade Comparison Matrix */}
                <div className="space-y-2 pt-2 border-t border-slate-800/80 text-xs">
                  <div className="p-2.5 rounded bg-slate-950/60 border border-slate-800/60">
                    <span className="text-[10px] uppercase font-mono tracking-wider text-rose-400/90 block mb-0.5">
                      Existing Baseline / Market Device Flaw
                    </span>
                    <span className="text-slate-300 text-[11px] leading-relaxed">
                      {gadget.existingBaseline}
                    </span>
                  </div>

                  <div className="p-2.5 rounded bg-emerald-950/20 border border-emerald-900/40">
                    <span className="text-[10px] uppercase font-mono tracking-wider text-emerald-400 block mb-0.5">
                      SubTerra Upgrade Strategy
                    </span>
                    <span className="text-emerald-200 text-[11px] leading-relaxed">
                      {gadget.upgradeStrategy}
                    </span>
                  </div>
                </div>

                {/* Systemic Benefit */}
                <div className="text-xs text-slate-400 bg-slate-900/90 p-2.5 rounded border border-slate-800">
                  <span className="font-semibold text-slate-200 block mb-1">Direct Systemic Benefit:</span>
                  <span className="text-[11px] text-slate-300 leading-relaxed">
                    {gadget.systemicBenefit}
                  </span>
                </div>
              </div>
            </div>

            {/* Technical Highlights Quick Ribbon */}
            <div className="px-5 py-3 bg-slate-950/80 border-t border-slate-800 text-[11px] font-mono text-slate-400 flex items-center justify-between">
              <span className="truncate max-w-[200px]">
                {gadget.technicalSpecs[0]?.label}: {gadget.technicalSpecs[0]?.value}
              </span>
              <button
                onClick={() => setActiveModalGadget(gadget)}
                className="text-emerald-400 hover:text-emerald-300 whitespace-nowrap ml-2"
              >
                Expand Specs →
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Detailed Gadget Inspection Modal */}
      {activeModalGadget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md overflow-y-auto">
          <div className="relative w-full max-w-3xl bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-2xl my-8">
            {/* Header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800 bg-slate-950/80">
              <div className="flex items-center gap-3">
                <span className="text-xs font-mono text-emerald-400 bg-emerald-950/40 px-2 py-0.5 rounded border border-emerald-800/50">
                  GADGET 0{activeModalGadget.number}
                </span>
                <span className="text-sm font-semibold text-white">
                  {activeModalGadget.name}
                </span>
              </div>
              <button
                onClick={() => setActiveModalGadget(null)}
                className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-6 space-y-6 max-h-[75vh] overflow-y-auto">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
                <div className="rounded-xl overflow-hidden border border-slate-800 bg-slate-950 aspect-[4/3]">
                  <img
                    src={getGadgetImageSrc(activeModalGadget)}
                    alt={activeModalGadget.name}
                    loading="eager"
                    decoding="sync"
                    onError={() => handleImageError(activeModalGadget.id)}
                    className="w-full h-full object-cover"
                  />
                </div>

                <div className="space-y-4">
                  <div>
                    <h4 className="text-xs uppercase font-mono tracking-wider text-slate-400 mb-1">
                      Subsystem Role
                    </h4>
                    <p className="text-sm text-slate-200 leading-relaxed">
                      {activeModalGadget.coreFunction}
                    </p>
                  </div>

                  <div>
                    <h4 className="text-xs uppercase font-mono tracking-wider text-emerald-400 mb-1">
                      Systemic Advantage
                    </h4>
                    <p className="text-xs text-slate-300 leading-relaxed">
                      {activeModalGadget.systemicBenefit}
                    </p>
                  </div>

                  <div className="p-3 rounded-lg bg-slate-950 border border-slate-800 text-xs text-slate-400 space-y-1">
                    <span className="text-[11px] font-mono text-slate-500 block">Baseline vs Upgraded:</span>
                    <p className="text-[11px] text-slate-300">
                      <strong className="text-rose-400">Baseline:</strong> {activeModalGadget.existingBaseline}
                    </p>
                    <p className="text-[11px] text-emerald-300 pt-1">
                      <strong className="text-emerald-400">Upgraded:</strong> {activeModalGadget.upgradeStrategy}
                    </p>
                  </div>
                </div>
              </div>

              {/* Complete Technical Specifications Table */}
              <div>
                <h4 className="text-xs uppercase font-mono tracking-wider text-slate-400 mb-3">
                  Hardware Specifications & Parameters
                </h4>
                <div className="border border-slate-800 rounded-lg overflow-hidden bg-slate-950">
                  <table className="w-full text-xs text-left">
                    <tbody className="divide-y divide-slate-800">
                      {activeModalGadget.technicalSpecs.map((spec, idx) => (
                        <tr key={idx} className="hover:bg-slate-900/50">
                          <td className="py-2.5 px-4 font-mono text-slate-400 w-1/3">
                            {spec.label}
                          </td>
                          <td className="py-2.5 px-4 text-slate-200 font-medium font-mono">
                            {spec.value}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Engineering Prompt Documentation */}
              <div className="p-4 rounded-lg bg-slate-950 border border-slate-800/80">
                <span className="text-[10px] uppercase font-mono tracking-wider text-slate-500 block mb-1">
                  Photorealistic Render Schematic Prompt
                </span>
                <p className="text-xs text-slate-400 italic font-mono leading-relaxed">
                  "{activeModalGadget.promptDescription}"
                </p>
              </div>
            </div>

            {/* Footer */}
            <div className="px-6 py-3 border-t border-slate-800 bg-slate-950 flex justify-end">
              <button
                onClick={() => setActiveModalGadget(null)}
                className="px-4 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium transition-colors"
              >
                Close Inspector
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
