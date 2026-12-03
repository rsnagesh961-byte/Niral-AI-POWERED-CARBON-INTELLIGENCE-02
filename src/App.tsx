/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useState } from 'react';
import { Navigation } from './components/Navigation';
import { HardwareArchitectureLanding } from './components/HardwareArchitectureLanding';
import { SubterraneanVisualizer } from './components/SubterraneanVisualizer';
import { HardwareEcosystem } from './components/HardwareEcosystem';
import { ZkSnarkVerifier } from './components/ZkSnarkVerifier';
import { UpiPayoutRails } from './components/UpiPayoutRails';
import { FarmingSystemsEngine } from './components/FarmingSystemsEngine';
import { DeployNodeModal } from './components/DeployNodeModal';
import { RootZoneTelemetry, FarmingSystemType } from './types';
import { preloadHardwareImages } from './data/hardwareGadgets';

export default function App() {
  const [activeTab, setActiveTab] = useState<
    'architecture' | 'telemetry' | 'hardware' | 'zksnark' | 'upi' | 'systems'
  >('architecture');
  const [activeSystem, setActiveSystem] = useState<FarmingSystemType>('natural');
  const [activeNodesCount, setActiveNodesCount] = useState<number>(15);
  const [isDeployModalOpen, setIsDeployModalOpen] = useState<boolean>(false);
  const [lastTelemetry, setLastTelemetry] = useState<RootZoneTelemetry | undefined>(undefined);

  useEffect(() => {
    preloadHardwareImages();
  }, []);

  const handleMintProofRequest = (telemetry: RootZoneTelemetry) => {
    setLastTelemetry(telemetry);
    setActiveTab('zksnark');
  };

  const handleDeployNode = (_nodeData: any) => {
    setActiveNodesCount((prev) => prev + 1);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col justify-between selection:bg-emerald-500/20 selection:text-emerald-300">
      {/* Strict 3-Zone Navigation Top Bar */}
      <Navigation
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        onDeployNode={() => setIsDeployModalOpen(true)}
        activeNodesCount={activeNodesCount}
      />

      {/* Main Content Viewport */}
      <main className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8 py-8 flex-1">
        {activeTab === 'architecture' && (
          <HardwareArchitectureLanding onNavigateTab={setActiveTab} />
        )}

        {activeTab === 'telemetry' && (
          <SubterraneanVisualizer
            onMintProofRequest={handleMintProofRequest}
            activeSystem={activeSystem}
            setActiveSystem={setActiveSystem}
          />
        )}

        <div className={activeTab === 'hardware' ? 'block' : 'hidden'}>
          <HardwareEcosystem />
        </div>

        {activeTab === 'zksnark' && (
          <ZkSnarkVerifier initialTelemetry={lastTelemetry} />
        )}

        {activeTab === 'upi' && (
          <UpiPayoutRails />
        )}

        {activeTab === 'systems' && (
          <FarmingSystemsEngine
            activeSystem={activeSystem}
            setActiveSystem={setActiveSystem}
          />
        )}
      </main>

      {/* Deploy Node Modal */}
      <DeployNodeModal
        isOpen={isDeployModalOpen}
        onClose={() => setIsDeployModalOpen(false)}
        onDeploy={handleDeployNode}
      />

      {/* Quiet Footer */}
      <footer className="border-t border-slate-900 bg-slate-950/80 py-6 text-xs text-slate-500">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="font-semibold text-slate-300">SubTerra Carbon dMRV</span>
            <span>·</span>
            <span>AI-Powered Subterranean Carbon Intelligence for a Sustainable Future</span>
          </div>

          <div className="flex items-center gap-4 text-slate-400">
            <span>Platinum/Titanium Redox Sensing</span>
            <span>·</span>
            <span>ROM Anti-Duplication &amp; ZK-SNARK</span>
            <span>·</span>
            <span>NPCI UPI Settlement Rails</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
