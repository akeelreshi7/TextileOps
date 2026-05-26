import { NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { ReportService } from '@/server/services/report.service';

export async function POST(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { id } = await params;

  try {
    const data = await req.json();
    if (!data.eventType) {
      return NextResponse.json({ error: 'eventType is required' }, { status: 400 });
    }

    const audit = await ReportService.logAudit(id, session.user.id, data.eventType, data.details || '');
    return NextResponse.json(audit);
  } catch (error) {
    console.error('POST Report Audit Error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
