import { NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { AnalyticsService } from '@/server/services/analytics.service';

export async function GET(req: Request) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const { searchParams } = new URL(req.url);
    const timeRange = searchParams.get('timeRange') || 'month';
    const clientId = searchParams.get('clientId') || undefined;
    const vendorId = searchParams.get('vendorId') || undefined;
    const projectId = searchParams.get('projectId') || undefined;

    const metrics = await AnalyticsService.getOperationalMetrics(session.user.companyId, {
      timeRange,
      clientId,
      vendorId,
      projectId
    });

    return NextResponse.json(metrics);
  } catch (error) {
    console.error('GET Analytics Error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
