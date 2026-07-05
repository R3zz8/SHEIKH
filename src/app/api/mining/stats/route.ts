import { NextResponse } from 'next/server';
import { getServerUser } from '@/lib/auth/server-auth';
import { MiningService } from '@/lib/services/mining-service';

export async function GET() {
  try {
    const user = await getServerUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const stats = await MiningService.getUserStats(user.id);
    return NextResponse.json(stats);
  } catch (error) {
    console.error('Failed to fetch mining stats:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
