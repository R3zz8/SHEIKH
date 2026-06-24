import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { withPermission } from '@/lib/auth/withRole';
import os from 'os';

export const GET = withPermission('system:health')(async () => {
  try {
    const startTime = Date.now();
    await prisma.$queryRaw`SELECT 1`;
    const dbLatency = Date.now() - startTime;

    const health = {
      status: 'OPERATIONAL',
      uptime: process.uptime(),
      timestamp: new Date().toISOString(),
      system: {
          platform: process.platform,
          arch: process.arch,
          cpus: os.cpus().length,
          memory: {
              total: os.totalmem(),
              free: os.freemem(),
              usage: process.memoryUsage()
          },
          loadAvg: os.loadavg()
      },
      database: {
          status: 'CONNECTED',
          latency: `${dbLatency}ms`,
      },
      environment: process.env.NODE_ENV
    };

    return NextResponse.json({ success: true, health });
  } catch (error) {
    return NextResponse.json({
        success: false,
        status: 'DEGRADED',
        error: 'Database connection failure'
    }, { status: 500 });
  }
});
