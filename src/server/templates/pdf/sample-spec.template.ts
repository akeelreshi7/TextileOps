import { format } from "date-fns";

export function generateSampleSpecHtml(data: {
  company: any;
  sample: any;
  project?: any;
  vendor?: any;
  revisions: any[];
  approvals: any[];
}) {
  const { company, sample, project, vendor, revisions, approvals } = data;
  
  const brandColor = company.brandColor || "#1FA971";
  const logoUrl = company.logoUrl || "https://textileops.com/logo.png"; // Fallback

  return `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Sample Spec Sheet - ${sample.name}</title>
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
                <h1 class="text-3xl font-black tracking-tight">${sample.name}</h1>
                <p class="text-slate-500 font-medium">Sample ID: <span class="text-slate-900">${sample.id.toUpperCase()}</span></p>
            </div>
            <div class="text-right">
                <div class="inline-block px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-slate-100 mb-2">
                    ${sample.status.replace('_', ' ')}
                </div>
                <p class="text-sm text-slate-500">Revision: <span class="font-bold text-slate-900">v${revisions.length || 1}.0</span></p>
                <p class="text-sm text-slate-500">Exported: ${format(new Date(), "MMM dd, yyyy")}</p>
            </div>
        </div>

        <!-- Project & Client Info -->
        <div class="grid grid-cols-2 gap-8 mb-8 bg-slate-50 p-6 rounded-2xl border border-slate-100">
            <div>
                <h3 class="text-xs font-bold text-slate-400 uppercase tracking-widest mb-2">Project Details</h3>
                <p class="font-bold text-lg">${project?.name || "No Active Project"}</p>
                <p class="text-slate-500">${project?.client?.name || "Internal Sample"}</p>
            </div>
            <div>
                <h3 class="text-xs font-bold text-slate-400 uppercase tracking-widest mb-2">Technical Lead</h3>
                <p class="font-bold text-lg">${sample.user?.name || "Akeel Ashraf"}</p>
                <p class="text-slate-500">${company.name}</p>
            </div>
        </div>

        <!-- Technical Details Grid -->
        <div class="grid grid-cols-3 gap-6 mb-10">
            <div class="space-y-4">
                <div>
                    <h4 class="text-xs font-bold text-slate-400 uppercase tracking-widest">Composition</h4>
                    <p class="font-semibold text-slate-900">${sample.composition || "N/A"}</p>
                </div>
                <div>
                    <h4 class="text-xs font-bold text-slate-400 uppercase tracking-widest">GSM</h4>
                    <p class="font-semibold text-slate-900">${sample.gsm || "N/A"} g/m²</p>
                </div>
                <div>
                    <h4 class="text-xs font-bold text-slate-400 uppercase tracking-widest">Width</h4>
                    <p class="font-semibold text-slate-900">${sample.width || "N/A"}</p>
                </div>
            </div>
            <div class="space-y-4">
                <div>
                    <h4 class="text-xs font-bold text-slate-400 uppercase tracking-widest">Weave</h4>
                    <p class="font-semibold text-slate-900">${sample.type || "N/A"}</p>
                </div>
                <div>
                    <h4 class="text-xs font-bold text-slate-400 uppercase tracking-widest">Finish</h4>
                    <p class="font-semibold text-slate-900">${sample.finish || "Standard"}</p>
                </div>
                <div>
                    <h4 class="text-xs font-bold text-slate-400 uppercase tracking-widest">Colorway</h4>
                    <p class="font-semibold text-slate-900">${sample.color || "N/A"}</p>
                </div>
            </div>
            <div class="space-y-4">
                <div>
                    <h4 class="text-xs font-bold text-slate-400 uppercase tracking-widest">Supplier</h4>
                    <p class="font-semibold text-slate-900">${vendor?.name || "Internal"}</p>
                </div>
                <div>
                    <h4 class="text-xs font-bold text-slate-400 uppercase tracking-widest">Lead Time</h4>
                    <p class="font-semibold text-slate-900">${vendor?.leadTimeDays ? vendor.leadTimeDays + ' days' : "N/A"}</p>
                </div>
                <div>
                    <h4 class="text-xs font-bold text-slate-400 uppercase tracking-widest">Status</h4>
                    <div class="flex items-center gap-2 mt-1">
                        <div class="w-2 h-2 rounded-full bg-brand"></div>
                        <p class="font-bold text-sm uppercase tracking-tight text-brand">${sample.status}</p>
                    </div>
                </div>
            </div>
        </div>

        <!-- Visuals Section -->
        <div class="mb-10">
            <h3 class="text-lg font-bold border-l-4 border-brand pl-3 mb-4">Visual Specifications</h3>
            <div class="grid grid-cols-2 gap-4 h-64">
                <div class="bg-slate-100 rounded-2xl flex items-center justify-center text-slate-400 text-sm font-medium">
                    Main Fabric View
                </div>
                <div class="grid grid-cols-2 grid-rows-2 gap-4">
                    <div class="bg-slate-100 rounded-xl flex items-center justify-center text-slate-400 text-xs">Detail 1</div>
                    <div class="bg-slate-100 rounded-xl flex items-center justify-center text-slate-400 text-xs">Detail 2</div>
                    <div class="bg-slate-100 rounded-xl flex items-center justify-center text-slate-400 text-xs">Reference</div>
                    <div class="bg-slate-100 rounded-xl flex items-center justify-center text-slate-400 text-xs">Macro</div>
                </div>
            </div>
        </div>

        <!-- Workflow History -->
        <div>
            <h3 class="text-lg font-bold border-l-4 border-brand pl-3 mb-4">Workflow & Revision History</h3>
            <div class="overflow-hidden border border-slate-100 rounded-2xl">
                <table class="w-full text-left text-sm">
                    <thead class="bg-slate-50">
                        <tr>
                            <th class="px-4 py-3 font-bold text-slate-500 uppercase tracking-widest text-[10px]">Version</th>
                            <th class="px-4 py-3 font-bold text-slate-500 uppercase tracking-widest text-[10px]">Action</th>
                            <th class="px-4 py-3 font-bold text-slate-500 uppercase tracking-widest text-[10px]">By</th>
                            <th class="px-4 py-3 font-bold text-slate-500 uppercase tracking-widest text-[10px]">Date</th>
                        </tr>
                    </thead>
                    <tbody class="divide-y divide-slate-100">
                        ${revisions.map(rev => `
                            <tr>
                                <td class="px-4 py-3 font-bold">v${rev.version}</td>
                                <td class="px-4 py-3 text-slate-600">${rev.note}</td>
                                <td class="px-4 py-3">${rev.user?.name || "System"}</td>
                                <td class="px-4 py-3 text-slate-500">${format(new Date(rev.createdAt), "MMM dd, yyyy")}</td>
                            </tr>
                        `).join('')}
                    </tbody>
                </table>
            </div>
        </div>

        <!-- Footer -->
        <div class="absolute bottom-10 left-10 right-10 flex justify-between items-center text-[10px] text-slate-400 border-t border-slate-100 pt-4">
            <div>
                <p>© ${new Date().getFullYear()} ${company.name}. Generated via <strong>TextileOps</strong></p>
            </div>
            <div class="text-right">
                <p>CONFIDENTIAL OPERATIONAL DOCUMENT — VERSION LOCK ${sample.id.toUpperCase()}-V${revisions.length || 1}</p>
            </div>
        </div>
    </div>
</body>
</html>
  `;
}
