export interface MiningPlan {
  id: string;
  name: string;
  monthlyRoi: number; // Decimal: 0.05 for 5%
  minAmount: number;
  maxAmount: number | null; // null for no upper limit
  durationDays: number;
}

export const MINING_PLANS: MiningPlan[] = [
  {
    id: 'plan-1',
    name: 'Plan 1',
    monthlyRoi: 0.05,
    minAmount: 10,
    maxAmount: 100,
    durationDays: 30,
  },
  {
    id: 'plan-2',
    name: 'Plan 2',
    monthlyRoi: 0.08,
    minAmount: 101,
    maxAmount: 500,
    durationDays: 60,
  },
  {
    id: 'plan-3',
    name: 'Plan 3',
    monthlyRoi: 0.12,
    minAmount: 501,
    maxAmount: 1000,
    durationDays: 90,
  },
  {
    id: 'plan-4',
    name: 'Plan 4',
    monthlyRoi: 0.16,
    minAmount: 1001,
    maxAmount: 2500,
    durationDays: 120,
  },
  {
    id: 'plan-5',
    name: 'Plan 5',
    monthlyRoi: 0.20,
    minAmount: 2501,
    maxAmount: 5000,
    durationDays: 180,
  },
  {
    id: 'plan-6',
    name: 'Plan 6',
    monthlyRoi: 0.25,
    minAmount: 5001,
    maxAmount: 10000,
    durationDays: 360,
  },
  {
    id: 'plan-7',
    name: 'Plan 7',
    monthlyRoi: 0.30,
    minAmount: 10001,
    maxAmount: 25000,
    durationDays: 360,
  },
  {
    id: 'plan-8',
    name: 'Plan 8',
    monthlyRoi: 0.40,
    minAmount: 25001,
    maxAmount: null,
    durationDays: 360,
  },
];
