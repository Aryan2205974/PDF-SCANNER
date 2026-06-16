import { useState } from 'react';
import { ShieldCheck, Calendar, BadgeAlert, ListTodo, FileText, ChevronDown, ChevronUp, Copy, Check } from 'lucide-react';

interface GstinItem {
  state: string;
  gstin: string;
  provisionalId?: string | null;
  arn?: string | null;
  pan?: string | null;
  tan?: string | null;
  placeOfBusiness?: string | null;
}

interface ReadinessStepProps {
  fileName: string;
  category: string;
  analysis: {
    documentType: string;
    tenderNumber: string | null;
    submissionDeadline: string | null;
    summary: string;
    readinessScore: number;
    confidenceScore: string;
    confidencePercent: number;
    gstList?: GstinItem[];
    complianceChecklist: Array<{ task: string; status: string; checked: boolean }>;
    missingInputs: Array<{ type: string; text: string }>;
    tasks: Array<{ task: string; priority: string; dueDate: string | null; topic: string; confidence: number; sourceText: string }>;
    topics: Array<{ title: string; description: string; confidence: number }>;
    documentMetadata?: Record<string, string> | null;
    sections?: Array<{ title: string; description: string; items: string[] }>;
  };
}

const GstinRow: React.FC<{ item: GstinItem; showExtra: boolean }> = ({ item, showExtra }) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(item.gstin);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <tr className="border-b border-darkBorder/40 hover:bg-white/[0.01] transition-all">
      <td className="py-2.5 px-4 text-xs font-semibold text-slate-300">{item.state}</td>
      <td className="py-2.5 px-4 text-xs font-mono font-bold text-indigo-400 tracking-wider">{item.gstin}</td>
      {showExtra && (
        <>
          <td className="py-2.5 px-4 text-xs font-mono text-slate-400">{item.arn || "—"}</td>
          <td className="py-2.5 px-4 text-xs font-mono text-slate-400">{item.pan || "—"}</td>
          <td className="py-2.5 px-4 text-xs font-mono text-slate-400">{item.tan || "—"}</td>
          <td className="py-2.5 px-4 text-xs text-slate-400 max-w-xs truncate" title={item.placeOfBusiness || ""}>
            {item.placeOfBusiness || "—"}
          </td>
        </>
      )}
      <td className="py-2.5 px-4 text-right">
        <button
          onClick={handleCopy}
          className="inline-flex items-center space-x-1.5 text-[10px] font-bold text-slate-500 hover:text-indigo-400 transition-colors"
        >
          {copied ? (
            <>
              <Check className="w-3.5 h-3.5 text-teal-400" />
              <span className="text-teal-400">Copied!</span>
            </>
          ) : (
            <>
              <Copy className="w-3.5 h-3.5" />
              <span>Copy</span>
            </>
          )}
        </button>
      </td>
    </tr>
  );
};

const SectionAccordion: React.FC<{
  section: { title: string; description: string; items: string[] };
  isOpen: boolean;
  onToggle: () => void;
}> = ({ section, isOpen, onToggle }) => {
  return (
    <div className="glass-panel rounded-xl border border-darkBorder overflow-hidden transition-all duration-300">
      <button
        onClick={onToggle}
        className="w-full flex items-center justify-between p-4 bg-white/[0.01] hover:bg-white/[0.02] transition-colors text-left"
      >
        <div className="flex flex-col min-w-0 pr-4">
          <span className="text-xs font-bold text-slate-200 truncate">{section.title}</span>
          {section.description && (
            <span className="text-[10px] text-slate-500 mt-0.5 line-clamp-1">{section.description}</span>
          )}
        </div>
        <div className="text-slate-400 shrink-0">
          {isOpen ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
        </div>
      </button>

      {isOpen && (
        <div className="p-4 border-t border-darkBorder/40 bg-white/[0.005] flex flex-col space-y-2.5">
          {section.description && (
            <p className="text-xs text-slate-400 leading-relaxed font-sans">{section.description}</p>
          )}
          <div className="flex flex-col space-y-2">
            {section.items.map((item, idx) => (
              <div key={idx} className="flex items-start space-x-2 text-xs leading-relaxed text-slate-300">
                <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 mt-1.5 shrink-0" />
                <span>{item}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export const ReadinessStep: React.FC<ReadinessStepProps> = ({ fileName, category, analysis }) => {
  const [activeTab, setActiveTab] = useState<"bi" | "tasks">("bi");
  const [complianceItems, setComplianceItems] = useState(analysis.complianceChecklist || []);
  const [expandedTask, setExpandedTask] = useState<number | null>(null);
  const [openSectionIdx, setOpenSectionIdx] = useState<number | null>(0);

  const toggleComplianceItem = (index: number) => {
    const updated = [...complianceItems];
    updated[index].checked = !updated[index].checked;
    setComplianceItems(updated);
  };

  const getPriorityStyle = (priority: string) => {
    switch (priority.toLowerCase()) {
      case 'high':
        return 'text-red-400 bg-red-500/10 border-red-500/30';
      case 'medium':
        return 'text-amber-400 bg-amber-500/10 border-amber-500/30';
      default:
        return 'text-sky-400 bg-sky-500/10 border-sky-500/30';
    }
  };

  // SVG Circular progress details
  const radius = 60;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (analysis.readinessScore / 100) * circumference;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 animate-fade-in font-sans">
      {/* Left Column (Metadata, Summary, Checklist/Tasks Tabs) */}
      <div className="lg:col-span-2 flex flex-col space-y-6">
        
        {/* Top Header details strip */}
        <div className="glass-panel rounded-2xl p-5 border border-darkBorder grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="flex flex-col space-y-1">
            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Tender / Doc Number</span>
            <span className="text-base font-semibold text-slate-200 truncate">{analysis.tenderNumber || "Not specified"}</span>
          </div>
          <div className="flex flex-col space-y-1">
            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Submission Deadline</span>
            <span className="text-base font-semibold text-slate-200">{analysis.submissionDeadline || "Not specified"}</span>
          </div>
        </div>

        {/* Document Summary Card */}
        <div className="glass-panel rounded-2xl p-6 border border-darkBorder flex flex-col space-y-3.5">
          <div>
            <h3 className="text-base font-semibold text-slate-200">Document Summary</h3>
            <p className="text-xs text-slate-500 mt-0.5">AI-generated overview of {fileName} ({category})</p>
          </div>
          <div className="bg-white/[0.02] border border-darkBorder rounded-xl p-4 text-xs text-slate-300 leading-relaxed font-sans">
            {analysis.summary}
          </div>
        </div>

        {/* Key Document Properties Grid */}
        {analysis.documentMetadata && Object.keys(analysis.documentMetadata).length > 0 && (
          <div className="glass-panel rounded-2xl p-6 border border-darkBorder flex flex-col space-y-4">
            <div>
              <h3 className="text-base font-semibold text-slate-200">Key Document Properties</h3>
              <p className="text-xs text-slate-500 mt-0.5">Extracted core properties and parameters from the text layer</p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {Object.entries(analysis.documentMetadata).map(([key, val]) => (
                <div key={key} className="bg-white/[0.01] border border-darkBorder/40 rounded-xl p-3.5 flex flex-col space-y-1 hover:border-indigo-500/20 transition-colors">
                  <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">{key}</span>
                  <span className="text-xs font-semibold text-slate-200 leading-relaxed break-words">{val}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Tabs switcher */}
        <div className="flex flex-col space-y-4">
          <div className="border-b border-darkBorder flex space-x-6">
            <button
              onClick={() => setActiveTab("bi")}
              className={`pb-2.5 text-sm font-semibold transition-all relative ${
                activeTab === "bi" ? 'text-indigo-400' : 'text-slate-500 hover:text-slate-300'
              }`}
            >
              {analysis.gstList && analysis.gstList.length > 0 ? "GST Intelligence" : "Document Intelligence"}
              {activeTab === "bi" && (
                <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-indigo-500" />
              )}
            </button>
            <button
              onClick={() => setActiveTab("tasks")}
              className={`pb-2.5 text-sm font-semibold transition-all relative ${
                activeTab === "tasks" ? 'text-indigo-400' : 'text-slate-500 hover:text-slate-300'
              }`}
            >
              All Actionable Tasks & Topics ({analysis.tasks?.length || 0})
              {activeTab === "tasks" && (
                <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-indigo-500" />
              )}
            </button>
          </div>

          {/* Tab 1 Content: Compliance Checklist & Statewise GST Details */}
          {activeTab === "bi" && (
            <div className="flex flex-col space-y-6 animate-fade-in">
              {/* Compliance Card */}
              <div className="glass-panel rounded-2xl p-6 border border-darkBorder flex flex-col space-y-4">
                <div>
                  <h4 className="text-sm font-semibold text-slate-200 flex items-center space-x-2">
                    <ShieldCheck className="w-4 h-4 text-indigo-400" />
                    <span>Compliance Verification Checklist</span>
                  </h4>
                </div>
                <div className="flex flex-col space-y-2.5">
                  {complianceItems.map((item, idx) => (
                    <div
                      key={idx}
                      onClick={() => toggleComplianceItem(idx)}
                      className="flex items-center justify-between p-3.5 rounded-xl border border-darkBorder hover:border-indigo-500/20 bg-white/[0.01] hover:bg-white/[0.02] cursor-pointer transition-all duration-300"
                    >
                      <div className="flex items-center space-x-3">
                        <div className={`w-4 h-4 rounded border flex items-center justify-center shrink-0 transition-colors ${
                          item.checked
                            ? 'bg-indigo-600 border-indigo-500 text-white'
                            : 'border-slate-700 bg-darkCard'
                        }`}>
                          {item.checked && (
                            <svg className="w-3 h-3 fill-none stroke-current" viewBox="0 0 24 24" strokeWidth="3">
                              <polyline points="20 6 9 17 4 12" />
                            </svg>
                          )}
                        </div>
                        <div className="flex flex-col">
                          <span className={`text-xs font-semibold ${item.checked ? 'text-slate-300 line-through opacity-70' : 'text-slate-200'}`}>
                            {item.task}
                          </span>
                          <span className="text-[10px] text-slate-500 mt-0.5">{item.status}</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* State-wise GST details table */}
              {analysis.gstList && analysis.gstList.length > 0 && (() => {
                const hasExtra = analysis.gstList.some(item => 
                  (item.arn && item.arn !== "Not specified" && item.arn !== "Not found") ||
                  (item.pan && item.pan !== "Not specified" && item.pan !== "Not found") ||
                  (item.tan && item.tan !== "Not specified" && item.tan !== "Not found")
                );

                return (
                  <div className="glass-panel rounded-2xl p-6 border border-darkBorder flex flex-col space-y-4">
                    <div>
                      <h4 className="text-sm font-semibold text-slate-200 flex items-center space-x-2">
                        <FileText className="w-4 h-4 text-indigo-400" />
                        <span>State-wise GST Registration Details</span>
                      </h4>
                      <p className="text-[10px] text-slate-500 mt-0.5">Parsed locations and registration numbers (GSTIN) from document</p>
                    </div>
                    <div className="overflow-x-auto border border-darkBorder rounded-xl bg-darkCard/50">
                      <table className="w-full text-left border-collapse min-w-[700px]">
                        <thead>
                          <tr className="bg-white/[0.02] border-b border-darkBorder">
                            <th className="py-2.5 px-4 text-[10px] font-bold uppercase tracking-wider text-slate-400">State</th>
                            <th className="py-2.5 px-4 text-[10px] font-bold uppercase tracking-wider text-slate-400">GST Registration No. (GSTIN)</th>
                            {hasExtra && (
                              <>
                                <th className="py-2.5 px-4 text-[10px] font-bold uppercase tracking-wider text-slate-400">ARN</th>
                                <th className="py-2.5 px-4 text-[10px] font-bold uppercase tracking-wider text-slate-400">PAN</th>
                                <th className="py-2.5 px-4 text-[10px] font-bold uppercase tracking-wider text-slate-400">TAN</th>
                                <th className="py-2.5 px-4 text-[10px] font-bold uppercase tracking-wider text-slate-400">Place of Business</th>
                              </>
                            )}
                            <th className="py-2.5 px-4 text-right text-[10px] font-bold uppercase tracking-wider text-slate-400">Action</th>
                          </tr>
                        </thead>
                        <tbody>
                          {analysis.gstList.map((item, idx) => (
                            <GstinRow key={idx} item={item} showExtra={hasExtra} />
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                );
              })()}

              {/* Dynamic Document Sections Accordion */}
              {analysis.sections && analysis.sections.length > 0 && (
                <div className="glass-panel rounded-2xl p-6 border border-darkBorder flex flex-col space-y-4">
                  <div>
                    <h4 className="text-sm font-semibold text-slate-200 flex items-center space-x-2">
                      <FileText className="w-4 h-4 text-indigo-400" />
                      <span>Document Key Sections & Specifications</span>
                    </h4>
                    <p className="text-[10px] text-slate-500 mt-0.5">Detailed content modules parsed from document sections</p>
                  </div>
                  <div className="flex flex-col space-y-3">
                    {analysis.sections.map((sec, idx) => (
                      <SectionAccordion
                        key={idx}
                        section={sec}
                        isOpen={openSectionIdx === idx}
                        onToggle={() => setOpenSectionIdx(openSectionIdx === idx ? null : idx)}
                      />
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Tab 2 Content: Tasks & Obligations */}
          {activeTab === "tasks" && (
            <div className="flex flex-col space-y-3">
              {analysis.tasks.map((task, idx) => (
                <div
                  key={idx}
                  className="glass-panel rounded-xl border border-darkBorder p-4 flex flex-col space-y-3 transition-all hover:border-darkBorder"
                >
                  <div className="flex items-start justify-between space-x-3">
                    <div className="flex items-start space-x-3">
                      <div className="w-5 h-5 rounded-md bg-indigo-500/10 border border-indigo-500/30 flex items-center justify-center text-indigo-400 mt-0.5 shrink-0">
                        <ListTodo className="w-3 h-3" />
                      </div>
                      <div className="flex flex-col">
                        <span className="text-xs font-semibold text-slate-200 leading-relaxed">{task.task}</span>
                        <div className="flex flex-wrap items-center gap-2 mt-2">
                          <span className="text-[9px] font-medium text-slate-500 uppercase">{task.topic}</span>
                          <span className="text-[9px] font-medium text-slate-500">•</span>
                          <span className="text-[9px] font-medium text-indigo-400">{task.confidence}% Extraction Confidence</span>
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-col items-end shrink-0 space-y-2">
                      <span className={`text-[10px] font-bold border rounded px-2 py-0.5 ${getPriorityStyle(task.priority)}`}>
                        {task.priority}
                      </span>
                      {task.dueDate && task.dueDate !== "Not specified" && (
                        <span className="text-[9px] text-slate-500 flex items-center space-x-1">
                          <Calendar className="w-3 h-3" />
                          <span>{task.dueDate}</span>
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Toggle Source Quote */}
                  <div className="border-t border-darkBorder/40 pt-2.5">
                    <button
                      onClick={() => setExpandedTask(expandedTask === idx ? null : idx)}
                      className="text-[10px] font-bold text-slate-500 hover:text-slate-400 flex items-center space-x-1"
                    >
                      <FileText className="w-3.5 h-3.5" />
                      <span>Source Verification Quote</span>
                      {expandedTask === idx ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
                    </button>
                    {expandedTask === idx && (
                      <div className="mt-2 text-[10px] text-slate-400 bg-white/[0.01] border border-darkBorder rounded-lg p-3 italic leading-relaxed">
                        "{task.sourceText}"
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Right Column (Readiness Gauge, Warnings/Improvements) */}
      <div className="flex flex-col space-y-6">
        
        {/* Circular score widget */}
        <div className="glass-panel rounded-2xl p-6 border border-darkBorder flex flex-col items-center justify-center text-center space-y-5">
          <div className="w-full text-left">
            <h3 className="text-sm font-semibold text-slate-200">AI Readiness</h3>
            <p className="text-[10px] text-slate-500 mt-0.5">Document maturity & structure index</p>
          </div>

          <div className="relative flex items-center justify-center">
            {/* SVG Circle chart */}
            <svg className="w-36 h-36 transform -rotate-90">
              {/* Background Circle */}
              <circle
                cx="72"
                cy="72"
                r={radius}
                className="stroke-slate-800 fill-none"
                strokeWidth="8"
              />
              {/* Highlight Circle */}
              <circle
                cx="72"
                cy="72"
                r={radius}
                className="stroke-indigo-500 fill-none transition-all duration-1000 ease-out"
                strokeWidth="8"
                strokeDasharray={circumference}
                strokeDashoffset={strokeDashoffset}
                strokeLinecap="round"
              />
            </svg>
            <div className="absolute flex flex-col items-center justify-center">
              <span className="text-3xl font-extrabold text-slate-100">{analysis.readinessScore}%</span>
              <span className="text-[9px] font-semibold text-slate-400 uppercase tracking-widest mt-0.5">Maturity</span>
            </div>
          </div>

          <div className="flex flex-col items-center space-y-2">
            <span className="inline-flex items-center px-3 py-1 rounded-full text-[10px] font-bold tracking-wide text-teal-400 bg-teal-500/10 border border-teal-500/30">
              {analysis.confidenceScore || "High AI Confidence"}
            </span>
            <p className="text-[10px] text-slate-400 leading-relaxed px-4">
              Document type detected: <b>{analysis.documentType}</b>. Key fields extracted via patterns & semantic model layer.
            </p>
          </div>
        </div>

        {/* Missing Inputs Panel */}
        <div className="glass-panel rounded-2xl p-6 border border-darkBorder flex flex-col space-y-4">
          <div className="flex items-center space-x-2">
            <BadgeAlert className="w-4.5 h-4.5 text-amber-500" />
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">Missing Inputs & Improvements Checklist</h4>
          </div>

          <div className="flex flex-col space-y-3">
            {analysis.missingInputs?.map((warn, index) => {
              // Custom bullets matching the screenshots
              let bulletColor = 'bg-amber-500';
              if (warn.type === 'error' || warn.type === 'warning' && warn.text.toLowerCase().includes('warning')) {
                bulletColor = 'bg-red-500';
              } else if (warn.type === 'info' || warn.text.toLowerCase().includes('suggested')) {
                bulletColor = 'bg-teal-500';
              }

              return (
                <div key={index} className="flex items-start space-x-2.5 text-[11px] leading-relaxed">
                  <span className={`w-1.5 h-1.5 rounded-full mt-1.5 shrink-0 ${bulletColor}`} />
                  <span className="text-slate-300 font-sans">{warn.text}</span>
                </div>
              );
            })}
          </div>
        </div>

      </div>
    </div>
  );
};
