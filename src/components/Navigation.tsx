type AppTab = 'architecture' | 'telemetry' | 'hardware' | 'zksnark' | 'upi' | 'systems';

interface NavigationProps {
  activeTab: AppTab;
  setActiveTab: (tab: AppTab) => void;
  onDeployNode: () => void;
  activeNodesCount: number;
}

export function Navigation({
  activeTab,
  setActiveTab,
  onDeployNode,
  activeNodesCount,
}: NavigationProps) {
  const navItems: { id: AppTab; label: string; mobileLabel: string }[] = [
    { id: 'architecture', label: 'Hardware Blueprint', mobileLabel: 'Blueprint' },
    { id: 'telemetry', label: 'Soil Telemetry', mobileLabel: 'Telemetry' },
    { id: 'hardware', label: 'Gadgets (8)', mobileLabel: 'Gadgets' },
    { id: 'zksnark', label: 'ZK-SNARK', mobileLabel: 'ZK-SNARK' },
    { id: 'upi', label: 'UPI Payouts', mobileLabel: 'UPI' },
    { id: 'systems', label: 'Farming Systems', mobileLabel: 'Systems' },
  ];

  return (
    <header className="sticky top-0 z-40 w-full border-b border-slate-800 bg-slate-950/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-8 px-4 sm:px-6 lg:px-8">
        {/* Zone 1: Single text element wordmark */}
        <a
          href="#architecture"
          onClick={(e) => {
            e.preventDefault();
            setActiveTab('architecture');
          }}
          className="text-lg font-bold tracking-tight text-white hover:text-emerald-400 transition-colors whitespace-nowrap shrink-0"
        >
          SubTerra Carbon dMRV
        </a>

        {/* Zone 2: Clean single-line text navigation links */}
        <nav className="hidden lg:flex items-center gap-1.5">
          {navItems.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveTab(item.id)}
              className={`px-3 py-1.5 text-xs xl:text-sm font-medium transition-colors border-b-2 whitespace-nowrap shrink-0 ${
                activeTab === item.id
                  ? 'border-emerald-400 text-white'
                  : 'border-transparent text-slate-400 hover:text-slate-200'
              }`}
            >
              {item.label}
            </button>
          ))}
        </nav>

        {/* Zone 3: Primary action */}
        <div className="flex items-center gap-3 shrink-0">
          <span className="hidden xl:inline text-xs font-mono text-slate-400 tabular-nums whitespace-nowrap">
            {activeNodesCount} Active Nodes
          </span>
          <button
            type="button"
            onClick={onDeployNode}
            className="flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-slate-950 bg-emerald-400 hover:bg-emerald-300 rounded-lg transition-colors whitespace-nowrap shrink-0"
          >
            <span>+ Deploy Field Node</span>
          </button>
        </div>
      </div>

      {/* Tablet / Mobile compact navigation row */}
      <div className="flex lg:hidden overflow-x-auto border-t border-slate-900 px-3 py-1.5 gap-1 text-xs">
        {navItems.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setActiveTab(item.id)}
            className={`px-2.5 py-1 whitespace-nowrap shrink-0 rounded font-medium ${
              activeTab === item.id ? 'bg-emerald-500/20 text-emerald-300' : 'text-slate-400'
            }`}
          >
            {item.mobileLabel}
          </button>
        ))}
      </div>
    </header>
  );
}
