export type VehicleFamily = 'challenger' | 'charger' | 'viper' | 'durango' | 'heritage';

export type AppView = 'showroom' | 'configurator' | 'financing' | 'garage';

export interface PaintOption {
  id: string;
  name: string;
  hex: string;
  price: number;
  image: string;
  finish: 'Metallic' | 'Pearl' | 'Solid' | 'Tri-Coat';
}

export interface TrimOption {
  id: string;
  name: string;
  engine: string;
  horsepower: number;
  torque: number;
  zeroToSixty: number; // seconds
  quarterMile: string;
  topSpeed: string;
  curbWeight: number; // lbs
  baseMsrp: number;
  drivetrain: string;
  transmission: string;
  heroImage: string;
}

export interface WheelOption {
  id: string;
  name: string;
  size: string;
  price: number;
  weightDelta: number; // lbs
  note: string;
}

export interface InteriorOption {
  id: string;
  name: string;
  material: string;
  swatchHex: string;
  accentHex: string;
  price: number;
}

export interface PackageOption {
  id: string;
  name: string;
  category: 'Performance' | 'Exterior' | 'Interior';
  description: string;
  price: number;
  hpDelta?: number;
  weightDelta?: number;
  zeroToSixtyDelta?: number;
}

export interface VehicleFamilySpec {
  id: VehicleFamily;
  name: string;
  shortName: string;
  year: string;
  tagline: string;
  description: string;
  configurable: boolean;
  heroImage: string;
  trims: TrimOption[];
  paints: PaintOption[];
  wheels: WheelOption[];
  interiors: InteriorOption[];
  packages: PackageOption[];
}

export interface LineupShowcaseItem {
  id: string;
  family: VehicleFamily;
  name: string;
  year: string;
  categoryLabel: string;
  engine: string;
  horsepower: number;
  torque: number;
  zeroToSixty: string;
  topSpeed: string;
  quarterMile: string;
  drivetrain: string;
  transmission: string;
  msrp: number;
  image: string;
  description: string;
  configurable: boolean;
  presetTrimId?: string;
  presetPaintId?: string;
  availabilityNote?: string;
}

export interface SavedBuild {
  id: string;
  createdAt: string;
  nickname: string;
  familyId: VehicleFamily;
  familyName: string;
  trimId: string;
  trimName: string;
  paintId: string;
  paintName: string;
  paintHex: string;
  wheelId: string;
  wheelName: string;
  interiorId: string;
  interiorName: string;
  packageIds: string[];
  packageNames: string[];
  image: string;
  engine: string;
  horsepower: number;
  torque: number;
  zeroToSixty: number;
  quarterMile: string;
  curbWeight: number;
  totalMsrp: number;
  estMonthly: number;
}

export interface FinanceParams {
  vehiclePrice: number;
  downPayment: number;
  tradeInValue: number;
  tradeInPayoff: number;
  salesTaxRate: number; // percentage e.g. 7.5
  destinationFee: number;
  docTitleFee: number;
  termMonths: 36 | 48 | 60 | 72 | 84;
  apr: number; // percentage e.g. 5.9
  creditTierId: string;
  // Lease specific
  leaseTermMonths: 24 | 36 | 48;
  annualMiles: 10000 | 12000 | 15000;
  moneyFactor: number; // e.g. 0.00245
  residualPct: number; // e.g. 56
  leaseDueAtSigningCash: number;
}

export interface DealerQuoteRequest {
  id: string;
  createdAt: string;
  fullName: string;
  email: string;
  phone: string;
  zipCode: string;
  preference: 'Finance' | 'Lease' | 'Cash';
  buildSummary: string;
  vehiclePrice: number;
  estimatedMonthly: number;
}
