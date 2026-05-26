import { format } from "date-fns";

export function generateApprovalReportHtml(data: {
  company: any;
  approval: any;
  sample: any;
  client: any;
  steps: any[];
  comments: any[];
}) {
  const { company, approval, sample, client, steps, comments } = data;
  
  const brandColor = company.brandColor || "#1FA971";
  const logoUrl = company.logoUrl || "https://textileops.com/logo.png";

  return `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Approval Report - ${sample.name}</title>
    <script src="https://cdn.tailwindcss.com"></script>
    <style>
        @page {
            size: A4;
            margin: 0;
        }
        body {
            font-family: 'Inter', sans-serif;
            color: #0F172A;
            background: white;
        }
        .page {
            padding: 40px;
            height: 297mm;
            position: relative;
        }
        .border-brand {
            border-color: ${brandColor};
        }
        .bg-brand {
            background-color: ${brandColor};
        }
        .text-brand {
            color: ${brandColor};
        }
    </style>
</head>
<body>
    <div class="page">
        <!-- Header -->
        <div class="flex justify-between items-start border-b-2 border-slate-100 pb-6 mb-8">
            <div>
                <img src="${logoUrl}" alt="${company.name}" class="h-12 object-contain mb-4">
                <h1 class="text-3xl font-black tracking-tight">Approval Report</h1>
                <p class="text-slate-500 font-medium">Ref: <span class="text-slate-900">${approval.id.toUpperCase()}</span></p>
            </div>
            <div class="text-right">
                <div class="inline-block px-4 py-2 rounded-xl text-sm font-black uppercase tracking-wider bg-slate-900 text-white mb-2">
                    ${approval.status.replace('_', ' ')}
                </div>
                <p class="text-sm text-slate-500">Date: ${format(new Date(), "MMM dd, yyyy")}</p>
            </div>
        </div>

        <!-- Summary Grid -->
        <div class="grid grid-cols-2 gap-8 mb-10">
            <div class="bg-slate-50 p-6 rounded-2xl border border-slate-100">
                <h3 class="text-xs font-bold text-slate-400 uppercase tracking-widest mb-4">Sample Information</h3>
                <p class="text-xl font-bold mb-1">${sample.name}</p>
                <p class="text-slate-600 mb-4">${sample.type} • ${sample.composition}</p>
                <div class="grid grid-cols-2 gap-4">
                    <div>
                        <p class="text-[10px] font-bold text-slate-400 uppercase">GSM</p>
                        <p class="font-bold text-sm">${sample.gsm}</p>
                    </div>
                    <div>
                        <p class="text-[10px] font-bold text-slate-400 uppercase">Color</p>
                        <p class="font-bold text-sm">${sample.color}</p>
                    </div>
                </div>
            </div>
            <div class="bg-slate-50 p-6 rounded-2xl border border-slate-100">
                <h3 class="text-xs font-bold text-slate-400 uppercase tracking-widest mb-4">Stakeholders</h3>
                <div class="space-y-4">
                    <div>
                        <p class="text-[10px] font-bold text-slate-400 uppercase">Manufacturing Entity</p>
                        <p class="font-bold text-sm text-brand">${company.name}</p>
                    </div>
                    <div>
                        <p class="text-[10px] font-bold text-slate-400 uppercase">Client Representative</p>
                        <p class="font-bold text-sm">${client.name}</p>
                        <p class="text-xs text-slate-500">${client.email || ""}</p>
                    </div>
                </div>
            </div>
        </div>

        <!-- Approval Steps -->
        <div class="mb-10">
            <h3 class="text-lg font-bold border-l-4 border-brand pl-3 mb-6">Workflow Progress</h3>
            <div class="space-y-4">
                ${steps.map((step, i) => `
                    <div class="flex items-center gap-6 p-4 rounded-xl border border-slate-100 ${step.status === 'completed' ? 'bg-slate-50' : ''}">
                        <div class="w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm ${
                            step.status === 'completed' ? 'bg-green-500 text-white' : 
                            step.status === 'active' ? 'bg-brand text-white' : 'bg-slate-200 text-slate-500'
                        }">
                            ${step.status === 'completed' ? '✓' : i + 1}
                        </div>
                        <div class="flex-1">
                            <p class="font-bold text-sm">${step.name}</p>
                            <p class="text-xs text-slate-500">${step.notes || "Standard review process"}</p>
                        </div>
                        <div class="text-right">
                            <p class="text-[10px] font-black uppercase tracking-tighter ${
                                step.status === 'completed' ? 'text-green-600' : 
                                step.status === 'active' ? 'text-brand' : 'text-slate-400'
                            }">${step.status}</p>
                            ${step.completedAt ? `<p class="text-[10px] text-slate-400">${format(new Date(step.completedAt), "MMM dd")}</p>` : ''}
                        </div>
                    </div>
                `).join('')}
            </div>
        </div>

        <!-- Comments & Feedback -->
        <div>
            <h3 class="text-lg font-bold border-l-4 border-brand pl-3 mb-6">Client Feedback & Internal Notes</h3>
            <div class="space-y-4">
                ${comments.length > 0 ? comments.map(comment => `
                    <div class="p-6 rounded-2xl border border-slate-100 ${comment.isInternal ? 'bg-amber-50/30' : 'bg-slate-50'}">
                        <div class="flex justify-between items-start mb-2">
                            <span class="text-[10px] font-black uppercase tracking-widest ${comment.isInternal ? 'text-amber-600' : 'text-brand'}">
                                ${comment.isInternal ? 'Internal Note' : 'Client Feedback'}
                            </span>
                            <span class="text-[10px] text-slate-400">${format(new Date(comment.createdAt), "MMM dd, yyyy HH:mm")}</span>
                        </div>
                        <p class="text-sm text-slate-700 leading-relaxed">${comment.content}</p>
                    </div>
                `).join('') : '<p class="text-slate-400 text-sm italic p-6 border border-dashed border-slate-200 rounded-2xl text-center">No comments recorded for this approval workflow.</p>'}
            </div>
        </div>

        <!-- Footer -->
        <div class="absolute bottom-10 left-10 right-10 flex justify-between items-center text-[10px] text-slate-400 border-t border-slate-100 pt-4">
            <div>
                <p>© ${new Date().getFullYear()} ${company.name}. Document Security Hash: ${approval.id.slice(0, 12).toUpperCase()}</p>
            </div>
            <div class="text-right">
                <p>Generated by <strong>TextileOps Enterprise</strong> • Official Approval Record</p>
            </div>
        </div>
    </div>
</body>
</html>
  `;
}
