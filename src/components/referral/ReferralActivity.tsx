'use client';
import React from 'react';

export default function ReferralActivity({ activities }: { activities: any[] }) {
  return (
    <div className="p-8 rounded-2xl border border-white/5 bg-[#090909]">
      <h3 className="text-xs font-black uppercase text-white/40 mb-4">Activity</h3>
      <div className="space-y-4">
        {activities.map(a => <div key={a.id} className="text-sm font-bold">{a.username} - ${a.amount}</div>)}
      </div>
    </div>
  );
}
