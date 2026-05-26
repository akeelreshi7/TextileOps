import { NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { ReportService } from '@/server/services/report.service';

export async function GET(req: Request) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const { searchParams } = new URL(req.url);
    const type = searchParams.get('type') || undefined;
    const clientId = searchParams.get('clientId') || undefined;
    const projectId = searchParams.get('projectId') || undefined;
    const vendorId = searchParams.get('vendorId') || undefined;

    const reports = await ReportService.getReportsList(session.user.companyId, {
      type,
      clientId,
      projectId,
      vendorId
    });

    return NextResponse.json(reports);
  } catch (error) {
    console.error('GET Reports Error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const data = await req.json();
    if (!data.name || !data.type) {
      return NextResponse.json({ error: 'Name and Type are required' }, { status: 400 });
    }

    const report = await ReportService.generateReport(session.user.companyId, session.user.id, {
      name: data.name,
      type: data.type,
      visibility: data.visibility || 'INTERNAL',
      projectId: data.projectId || undefined,
      clientId: data.clientId || undefined,
      vendorId: data.vendorId || undefined,
      timeRange: data.timeRange || 'month'
    });

    // Automatically audit log the generation event
    await ReportService.logAudit(report.id, session.user.id, 'EXPORTED', 'Generated Report via Console');

    return NextResponse.json(report);
  } catch (error) {
    console.error('POST Report Error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
