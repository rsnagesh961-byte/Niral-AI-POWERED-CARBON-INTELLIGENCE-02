import { useState } from 'react';
import { X, CheckCircle2, ShieldCheck, Radio, Layers } from 'lucide-react';

interface DeployNodeModalProps {
  isOpen: boolean;
  onClose: () => void;
  onDeploy: (nodeData: any) => void;
}

export function DeployNodeModal({ isOpen, onClose, onDeploy }: DeployNodeModalProps) {
  const [nodeSerial, setNodeSerial] = useState<string>(`ESP32-S3-${Math.floor(1000 + Math.random() * 9000)}`);
  const [farmLocation, setFarmLocation] = useState<string>('Thanjavur Basin, Tamil Nadu (Plot #12)');
  const [cropType, setCropType] = useState<string>('Paddy (Kavuni Heirloom)');
  const [insertionDepth, setInsertionDepth] = useState<number>(30);
  const [loraFrequency, setLoraFrequency] = useState<string>('865 MHz (IN865 License-Free)');
  const [isDeploying, setIsDeploying] = useState<boolean>(false);
  const [deployedSuccess, setDeployedSuccess] = useState<boolean>(false);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsDeploying(true);

    setTimeout(() => {
      setIsDeploying(false);
      setDeployedSuccess(true);
      setTimeout(() => {
        onDeploy({
          nodeSerial,
          farmLocation,
          cropType,
          insertionDepth,
          loraFrequency
        });
        setDeployedSuccess(false);
        onClose();
      }, 1000);
    }, 1200);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md">
      <div className="relative w-full max-w-lg bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-2xl">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800 bg-slate-950">
          <div>
            <h3 className="text-base font-bold text-white">Deploy Sub-Soil Edge Node</h3>
            <p className="text-xs text-slate-400">Initialize a new autonomous ESP32-S3 subterranean sensor</p>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {deployedSuccess ? (
          <div className="p-8 text-center space-y-3">
            <CheckCircle2 className="w-12 h-12 text-emerald-400 mx-auto animate-bounce" />
            <h4 className="text-base font-bold text-white">Subterranean Node Deployed</h4>
            <p className="text-xs text-slate-400">
              Sensor calibration complete. LoRa telemetry synced with central field gateway.
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="p-6 space-y-4">
            <div>
              <label className="text-xs font-mono text-slate-400 block mb-1">Node Hardware ID / Serial</label>
              <input
                type="text"
                value={nodeSerial}
                onChange={(e) => setNodeSerial(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded px-3 py-2 text-xs font-mono text-emerald-400"
                required
              />
            </div>

            <div>
              <label className="text-xs font-mono text-slate-400 block mb-1">Field Plot & Region</label>
              <input
                type="text"
                value={farmLocation}
                onChange={(e) => setFarmLocation(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded px-3 py-2 text-xs text-slate-200"
                required
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-mono text-slate-400 block mb-1">Crop Horizon</label>
                <select
                  value={cropType}
                  onChange={(e) => setCropType(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded px-3 py-2 text-xs text-slate-200"
                >
                  <option>Paddy (Kavuni Heirloom)</option>
                  <option>Cotton & Pigeon Pea</option>
                  <option>Organic Sugarcane</option>
                  <option>Finger Millet</option>
                  <option>Silvopasture Grazing</option>
                </select>
              </div>

              <div>
                <label className="text-xs font-mono text-slate-400 block mb-1">Insertion Depth</label>
                <select
                  value={insertionDepth}
                  onChange={(e) => setInsertionDepth(Number(e.target.value))}
                  className="w-full bg-slate-950 border border-slate-800 rounded px-3 py-2 text-xs text-slate-200"
                >
                  <option value={15}>15 cm (Top Rhizosphere)</option>
                  <option value={30}>30 cm (Core Root Zone)</option>
                  <option value={45}>45 cm (Deep Subsoil)</option>
                  <option value={60}>60 cm (Hardpan Horizon)</option>
                </select>
              </div>
            </div>

            <div>
              <label className="text-xs font-mono text-slate-400 block mb-1">LoRa Telemetry Frequency</label>
              <input
                type="text"
                value={loraFrequency}
                onChange={(e) => setLoraFrequency(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded px-3 py-2 text-xs font-mono text-slate-400"
                readOnly
              />
            </div>

            <div className="pt-4 flex items-center justify-end gap-3 border-t border-slate-800">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 text-xs font-medium text-slate-400 hover:text-white transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isDeploying}
                className="px-4 py-2 bg-emerald-400 hover:bg-emerald-300 text-slate-950 font-bold text-xs rounded-lg transition-colors shadow-sm disabled:opacity-50"
              >
                {isDeploying ? 'Syncing Node...' : 'Deploy & Calibrate Node'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
