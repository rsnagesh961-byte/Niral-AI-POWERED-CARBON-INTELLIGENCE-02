export interface HardwareGadget {
  id: string;
  number: number;
  name: string;
  category: 'sensor' | 'compute' | 'telecom' | 'power' | 'enclosure';
  categoryLabel: string;
  imagePath: string;
  coreFunction: string;
  existingBaseline: string;
  upgradeStrategy: string;
  systemicBenefit: string;
  technicalSpecs: {
    label: string;
    value: string;
  }[];
  promptDescription: string;
}

export interface RootZoneTelemetry {
  timestamp: string;
  redoxEh: number; // in mV (e.g. -200 to +600 mV)
  electronFlux: number; // in uA/cm2 (e.g. 0.8 to 18.5)
  moistureVwc: number; // Volumetric Water Content % (10 to 65%)
  soilTemp: number; // Celsius (15 to 38 C)
  depthCm: number; // 15, 30, 45 cm
  inferredSoc: number; // Soil Organic Carbon % (0.4% to 3.8%)
  carbonSequestrationRate: number; // kg CO2e / ha / day
  microbialRespirationIndex: number; // 0 to 100
  methaneRisk: 'None' | 'Low' | 'Moderate' | 'High';
  awdState: 'Aerobic Oxic' | 'Sub-Oxic Transition' | 'Reduced Anoxic';
}

export type FarmingSystemType = 'natural' | 'organic' | 'chemical' | 'cattle';

export interface FarmingSystemProfile {
  id: FarmingSystemType;
  title: string;
  subtitle: string;
  typicalEhRange: string;
  microbialFluxLevel: string;
  avgSocRateYear: string;
  methaneMitigation: string;
  description: string;
  keyPractices: string[];
}

export interface ZkProofRecord {
  proofId: string;
  nodeId: string;
  timestamp: string;
  redoxMeanEh: number;
  vwcMean: number;
  tempMean: number;
  verifiedDeltaSoc: number; // in tCO2e
  hashCommitment: string;
  zkSnarkProof: {
    pi_a: string[];
    pi_b: string[][];
    pi_c: string[];
    protocol: 'Groth16 / BN254';
  };
  publicSignals: string[];
  verificationStatus: 'verified' | 'pending' | 'rejected';
  creditTokensMinted: number;
}

export interface FarmerProfile {
  id: string;
  name: string;
  state: string;
  district: string;
  acreage: number;
  farmingType: FarmingSystemType;
  crop: string;
  upiId: string;
  bankName: string;
  aadhaarMasked: string;
  edgeNodesActive: number;
  verifiedCarbonTonnes: number;
  lastPayoutDate: string;
  totalEarnedInr: number;
}

export interface PayoutTransaction {
  id: string;
  farmerId: string;
  farmerName: string;
  upiId: string;
  carbonKg: number;
  ratePerKgInr: number;
  amountInr: number;
  utrNumber: string;
  timestamp: string;
  status: 'SUCCESS' | 'SETTLING' | 'QUEUED';
  proofRef: string;
}
