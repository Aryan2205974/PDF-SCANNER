import React, { useState } from 'react';
import { FileText, Table, FileSpreadsheet, FileJson, Settings2, ShieldCheck, Download, Loader2 } from 'lucide-react';

interface ExportStepProps {
  documentId: string;
  fileName: string;
}

export const ExportStep: React.FC<ExportStepProps> = ({ documentId, fileName }) => {
  const [downloadingCard, setDownloadingCard] = useState<string | null>(null);

  const handleDownload = async (type: string, endpoint: string) => {
    setDownloadingCard(type);
    try {

      const API_URL = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1'
        ? "http://localhost:8000"
        : "https://pdf-scanner-1-wuzk.onrender.com";
      const response = await fetch(`${API_URL}/api/export/${endpoint}/${documentId}`);
      if (!response.ok) {
        throw new Error("Download failed");
      }

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;

      // Determine file extension
      let ext = 'json';
      if (type === 'MD') ext = 'md';
      else if (type === 'CSV') ext = 'csv';
      else if (type === 'DOCX') ext = 'docx';
      else if (type === 'PDF') ext = 'pdf';

      const baseName = fileName.substring(0, fileName.lastIndexOf('.')) || fileName;
      a.download = `${baseName}_export.${ext}`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error(error);
      alert("Error occurred generating download file. Please check backend connection.");
    } finally {
      setDownloadingCard(null);
    }
  };

  const exportOptions = [
    {
      type: "MD",
      title: "Export Action Plan (.MD)",
      description: "Download a formatted Markdown document report matching a premium project charter, including topic-wise requirements and source snippets mapping.",
      icon: FileText,
      color: "text-slate-400",
      bg: "bg-slate-500/10",
      border: "border-slate-500/30",
      endpoint: "md"
    },
    {
      type: "CSV",
      title: "Export Spreadsheet (.CSV)",
      description: "Download a standard tabular comma-separated values spreadsheet. Perfect for import into Microsoft Excel, Google Sheets, or Jira backlog systems.",
      icon: FileSpreadsheet,
      color: "text-emerald-400",
      bg: "bg-emerald-500/10",
      border: "border-emerald-500/30",
      endpoint: "csv"
    },
    {
      type: "DOCX",
      title: "Export Word (.DOCX)",
      description: "Download a styled Microsoft Word Document action plan. Complete with customized priority styles and topic-wise requirement details.",
      icon: Table,
      color: "text-indigo-400",
      bg: "bg-indigo-500/10",
      border: "border-indigo-500/30",
      endpoint: "docx"
    },
    {
      type: "JSON",
      title: "Export Raw JSON Data (.JSON)",
      description: "Download a structured JSON payload representing the entire analysis schema. Ideal for integrating into databases or proprietary workflows.",
      icon: FileJson,
      color: "text-cyan-400",
      bg: "bg-cyan-500/10",
      border: "border-cyan-500/30",
      endpoint: "json"
    },
    {
      type: "PROCUREMENT",
      title: "Structured Procurement Export (.JSON)",
      description: "Download a targeted JSON structure containing deadlines, deliverables, technical specs, risks, and eligibility. Ideal for import into procurement software.",
      icon: Settings2,
      color: "text-violet-400",
      bg: "bg-violet-500/10",
      border: "border-violet-500/30",
      endpoint: "procurement"
    },
    {
      type: "PDF",
      title: "Export PDF Compliance Report (.PDF)",
      description: "Download a stylized executive PDF report. Perfect for compliance audits, stakeholders presentations, and offline printing.",
      icon: ShieldCheck,
      color: "text-rose-400",
      bg: "bg-rose-500/10",
      border: "border-rose-500/30",
      endpoint: "pdf"
    }
  ];

  return (
    <div className="glass-panel rounded-2xl p-6 border border-darkBorder flex flex-col space-y-6 animate-fade-in font-sans">
      <div>
        <h2 className="text-xl font-semibold text-slate-100 font-sans">Export Topic-Wise Requirements Summary</h2>
        <p className="text-xs text-slate-400 mt-1">Export your parsed requirements into local spreadsheets, project plans, or document reports</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {exportOptions.map((opt) => {
          const Icon = opt.icon;
          const isLoading = downloadingCard === opt.type;

          return (
            <div
              key={opt.type}
              onClick={() => !isLoading && handleDownload(opt.type, opt.endpoint)}
              className={`flex flex-col space-y-4 p-5 rounded-2xl border bg-white/[0.01] hover:bg-white/[0.02] cursor-pointer transition-all duration-300 transform hover:-translate-y-0.5 select-none ${isLoading ? 'border-indigo-500/30 opacity-70' : 'border-darkBorder hover:border-indigo-500/30'
                }`}
            >
              <div className="flex items-center justify-between">
                <div className={`w-10 h-10 rounded-xl ${opt.bg} border ${opt.border} flex items-center justify-center ${opt.color}`}>
                  <Icon className="w-5 h-5" />
                </div>
                {isLoading ? (
                  <Loader2 className="w-4 h-4 text-indigo-400 animate-spin" />
                ) : (
                  <Download className="w-4 h-4 text-slate-500 hover:text-slate-300" />
                )}
              </div>

              <div className="flex flex-col space-y-1.5 flex-grow">
                <h3 className="text-sm font-semibold text-slate-200">{opt.title}</h3>
                <p className="text-xs text-slate-400 leading-relaxed">{opt.description}</p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
