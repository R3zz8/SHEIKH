'use client';
import React from 'react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

export default function ReferralGrowth({ data }: { data: any[] }) {
  return (
    <div className="p-8 rounded-2xl border border-white/5 bg-[#090909] h-[400px]">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data}>
          <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
          <XAxis dataKey="date" />
          <YAxis />
          <Tooltip />
          <Area type="monotone" dataKey="commission" stroke="#ff060a" fill="#ff060a33" />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
