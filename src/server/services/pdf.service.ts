import puppeteer from 'puppeteer';
import { prisma } from '@/server/db/prisma';
import { generateSampleSpecHtml } from '../templates/pdf/sample-spec.template';
import { generateApprovalReportHtml } from '../templates/pdf/approval-report.template';

export const PdfService = {
  /**
   * Generates a PDF buffer from HTML content using Puppeteer.
   */
  async generateFromHtml(html: string): Promise<Buffer> {
    const browser = await puppeteer.launch({
      headless: true,
      args: ['--no-sandbox', '--disable-setuid-sandbox'],
    });

    try {
      const page = await browser.newPage();
      
      // Set viewport for A4 size at 96 DPI
      await page.setViewport({ width: 794, height: 1123 });
      
      // Set content and wait for network idle to ensure Tailwind CDN and images load
      await page.setContent(html, { waitUntil: 'networkidle0' });

      const pdfBuffer = await page.pdf({
        format: 'A4',
        printBackground: true,
        margin: { top: '0', right: '0', bottom: '0', left: '0' },
      });

      return Buffer.from(pdfBuffer);
    } finally {
      await browser.close();
    }
  },

  /**
   * Export a Sample Spec Sheet as PDF
   */
  async exportSampleSpec(sampleId: string) {
    const sample = await prisma.sample.findUnique({
      where: { id: sampleId },
      include: {
        company: true,
        project: { include: { client: true } },
        vendor: true,
        user: true,
        revisions: {
          include: { user: true },
          orderBy: { createdAt: 'desc' }
        },
        approvals: {
          include: { client: true },
          orderBy: { createdAt: 'desc' }
        }
      }
    });

    if (!sample) throw new Error("Sample not found");

    const html = generateSampleSpecHtml({
      company: sample.company,
      sample: sample,
      project: sample.project,
      vendor: sample.vendor,
      revisions: sample.revisions,
      approvals: sample.approvals
    });

    return this.generateFromHtml(html);
  },

  /**
   * Export an Approval Report as PDF
   */
  async exportApprovalReport(approvalId: string) {
    const approval = await prisma.approval.findUnique({
      where: { id: approvalId },
      include: {
        company: true,
        sample: true,
        client: true,
        steps: { orderBy: { stepOrder: 'asc' } },
        comments: { orderBy: { createdAt: 'desc' } }
      }
    });

    if (!approval) throw new Error("Approval not found");

    const html = generateApprovalReportHtml({
      company: approval.company,
      approval: approval,
      sample: approval.sample,
      client: approval.client,
      steps: approval.steps,
      comments: approval.comments
    });

    return this.generateFromHtml(html);
  }
};
