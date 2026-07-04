'use client';

import React, { useState, useEffect } from 'react';
import ReferralHero from '@/components/referral/ReferralHero';
import ReferralStats from '@/components/referral/ReferralStats';
import ReferralGrowth from '@/components/referral/ReferralGrowth';
import ReferralTier from '@/components/referral/ReferralTier';
import ReferralShare from '@/components/referral/ReferralShare';
import ReferralActivity from '@/components/referral/ReferralActivity';

export default function ReferralDashboardPage() {
  const [data, setData] = useState<any>(null);

  useEffect(() => {
    fetch('/api/referral-program/me').then(res => res.json()).then(setData);
  }, []);

  if (!data) return <div className="min-h-screen bg-black" />;

  const growthData = [{ date: 'Jan', referrals: 5, commission: 150 }];
  const activities = [{ id: '1', username: 'Investor1', amount: 50 }];

  return (
    <div className="min-h-screen bg-black text-white">
      <ReferralHero />
      <div className="container mx-auto px-4 pb-20 space-y-8 -mt-20 relative z-20">
        <ReferralStats data={{ totalReferrals: 10, activeReferrals: 5, totalCommission: 150, pendingCommission: 25 }} />
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
           <div className="lg:col-span-2 space-y-8">
              <ReferralGrowth data={growthData} />
              <ReferralActivity activities={activities} />
           </div>
           <div className="space-y-8">
              <ReferralTier currentTier="BRONZE" totalReferrals={10} />
              <ReferralShare referralCode="XYZ" />
           </div>
        </div>
      </div>
    </div>
  );
}
