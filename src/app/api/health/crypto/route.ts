import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { AuditLogger } from '@/lib/audit';
const TronWeb = require('tronweb');

export async function GET(req: NextRequest) {
  const healthStatus: any = {
    status: 'UP',
    timestamp: new Date().toISOString(),
    checks: {
      database: 'DOWN',
      tronGrid: 'DOWN',
    },
  };

  // 1. Check Database
  try {
    await prisma.$queryRaw`SELECT 1`;
    healthStatus.checks.database = 'UP';
  } catch (error: any) {
    healthStatus.status = 'DEGRADED';
    healthStatus.checks.database = 'DOWN';
    healthStatus.checks.database_error = error.message;
  }

  // 2. Check TronGrid
  try {
    const tronWeb = new TronWeb({
      fullHost: 'https://api.trongrid.io',
      headers: { 'TRON-PRO-API-KEY': process.env.TRONGRID_API_KEY },
    });
    const block = await tronWeb.trx.getCurrentBlock();
    if (block && block.block_header) {
      healthStatus.checks.tronGrid = 'UP';
    } else {
       healthStatus.status = 'DEGRADED';
       healthStatus.checks.tronGrid = 'UNEXPECTED_RESPONSE';
    }
  } catch (error: any) {
    healthStatus.status = 'DEGRADED';
    healthStatus.checks.tronGrid = 'DOWN';
    healthStatus.checks.tronGrid_error = error.message;
  }

  // Log health check if degraded or failed, with throttling (max once per 10 minutes)
  if (healthStatus.status !== 'UP') {
    const tenMinutesAgo = new Date(Date.now() - 10 * 60 * 1000);
    const recentLog = await prisma.auditLog.findFirst({
      where: {
        action: 'SYSTEM_HEALTH_CHECK',
        createdAt: { gte: tenMinutesAgo }
      }
    });

    if (!recentLog) {
      await AuditLogger.log({
        action: 'SYSTEM_HEALTH_CHECK',
        metadata: healthStatus,
      });
    }
  }

  const statusCode = healthStatus.status === 'UP' ? 200 : 503;
  return NextResponse.json(healthStatus, { status: statusCode });
}
