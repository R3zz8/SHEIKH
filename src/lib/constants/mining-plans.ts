export interface MiningPlan {
  id: string;
  name: string;
  monthlyRoi: number; // Decimal: 0.05 for 5%
  minInvestment: number;
  maxInvestment: number | null; // null for no upper limit
  durationDays: number;
}

export const MINING_PLANS: MiningPlan[] = [
  {
    id: 'plan-1',
    name: 'Plan 1',
    monthlyRoi: 0.05,
    minInvestment: 10,
    maxInvestment: 100,
    durationDays: 30,
  },
  {
    id: 'plan-2',
    name: 'Plan 2',
    monthlyRoi: 0.08,
    minInvestment: 101,
    maxInvestment: 500,
    durationDays: 60,
  },
  {
    id: 'plan-3',
    name: 'Plan 3',
    monthlyRoi: 0.12,
    minInvestment: 501,
    maxInvestment: 1000,
    durationDays: 90,
  },
  {
    id: 'plan-4',
    name: 'Plan 4',
    monthlyRoi: 0.16,
    minInvestment: 1001,
    maxInvestment: 2500,
    durationDays: 120,
  },
  {
    id: 'plan-5',
    name: 'Plan 5',
    monthlyRoi: 0.20,
    minInvestment: 2501,
    maxInvestment: 5000,
    durationDays: 180,
  },
  {
    id: 'plan-6',
    name: 'Plan 6',
    monthlyRoi: 0.25,
    minInvestment: 5001,
    maxInvestment: 10000,
    durationDays: 360,
  },
  {
    id: 'plan-7',
    name: 'Plan 7',
    monthlyRoi: 0.30,
    minInvestment: 10001,
    maxInvestment: 25000,
    durationDays: 360,
  },
  {
    id: 'plan-8',
    name: 'Plan 8',
    monthlyRoi: 0.40,
    minInvestment: 25001,
    maxInvestment: null,
    durationDays: 360,
  },
];
