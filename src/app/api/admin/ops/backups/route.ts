import { NextRequest, NextResponse } from 'next/server';
import { withPermission } from '@/lib/auth/withRole';

export const GET = withPermission('ops:read')(async () => {
  return NextResponse.json({
    success: true,
    backups: [
        { id: 'b-001', date: new Date().toISOString(), size: '1.2 GB', status: 'SUCCESS', type: 'AUTOMATED' },
        { id: 'b-002', date: new Date(Date.now() - 86400000).toISOString(), size: '1.1 GB', status: 'SUCCESS', type: 'AUTOMATED' },
        { id: 'b-003', date: new Date(Date.now() - 172800000).toISOString(), size: '1.1 GB', status: 'SUCCESS', type: 'MANUAL' }
    ]
  });
});

export const POST = withPermission('api:manage')(async () => {
    return NextResponse.json({ success: true, message: 'Backup protocol initiated' });
});
