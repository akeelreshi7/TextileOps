import { NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { ReportService } from '@/server/services/report.service';

export async function GET(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { id } = await params;

  try {
    const report = await ReportService.getReportById(id);
    if (!report || report.companyId !== session.user.companyId) {
      return NextResponse.json({ error: 'Report not found' }, { status: 404 });
    }

    // Automatically audit log the viewing event
    await ReportService.logAudit(report.id, session.user.id, 'VIEWED', 'Opened report workspace');

    return NextResponse.json(report);
  } catch (error) {
    console.error('GET Report Detail Error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

export async function DELETE(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { id } = await params;

  try {
    const report = await ReportService.getReportById(id);
    if (!report || report.companyId !== session.user.companyId) {
      return NextResponse.json({ error: 'Report not found' }, { status: 404 });
    }

    await ReportService.archiveReport(id);
    await ReportService.logAudit(id, session.user.id, 'ARCHIVED', 'Archived Report');

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('DELETE Report Error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
