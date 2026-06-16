import { useState } from 'react';
import { UploadStep } from './components/UploadStep';
import { ReadinessStep } from './components/ReadinessStep';
import { ExportStep } from './components/ExportStep';
import { Award, Download, Settings, Bell, LogOut, LayoutDashboard } from 'lucide-react';

export default function App() {
  const [currentStep, setCurrentStep] = useState<number>(1);
  const [documentId, setDocumentId] = useState<string | null>(null);
  const [fileName, setFileName] = useState<string>("");
  const [category, setCategory] = useState<string>("Procurement / Tender");
  const [analysisData, setAnalysisData] = useState<any>(null);

  const handleAnalysisSuccess = (docId: string, analysis: any) => {
    setDocumentId(docId);
    setAnalysisData(analysis);
    // Auto detect fileName and category if returned
    if (analysis.fileName) {
      setFileName(analysis.fileName);
    } else {
      setFileName("Uploaded PDF Document");
    }
    // Update category based on documentType or category from backend
    setCategory(analysis.documentType || "Procurement / Tender");
    // Transition to Step 2
    setCurrentStep(2);
  };

  const resetUpload = () => {
    setDocumentId(null);
    setAnalysisData(null);
    setFileName("");
    setCurrentStep(1);
  };

  // Get active step titles
  const getStepTitle = () => {
    switch (currentStep) {
      case 1:
        return "Step 1: Document Upload & AI Configuration";
      case 2:
        return "Step 2: AI Readiness & Topic-Wise Summary";
      case 3:
        return "Step 3: Document Report Export";
      default:
        return "Taskify PDF AI Platform";
    }
  };

  return (
    <div className="flex min-h-screen bg-darkBg text-slate-200 font-sans">
      {/* Sidebar Layout */}
      <aside className="w-64 bg-darkCard border-r border-darkBorder flex flex-col shrink-0">
        {/* Sidebar Logo Header */}
        <div className="p-6 border-b border-darkBorder flex items-center space-x-3">
          <div className="w-9 h-9 rounded-xl bg-indigo-600 flex items-center justify-center text-white font-extrabold text-lg shadow-lg shadow-indigo-600/30">
            T
          </div>
          <div>
            <h1 className="text-sm font-extrabold tracking-wide text-slate-100 uppercase">Taskify PDF</h1>
            <p className="text-[10px] font-bold text-indigo-400 uppercase tracking-widest mt-0.5">AI Platform</p>
          </div>
        </div>

        {/* Sidebar Nav Links */}
        <nav className="flex-1 px-4 py-6 space-y-2">
          <button
            onClick={() => setCurrentStep(1)}
            className={`w-full flex items-center space-x-3 px-4 py-3 rounded-xl text-xs font-semibold uppercase tracking-wider transition-all duration-300 ${
              currentStep === 1
                ? 'bg-indigo-600/10 text-indigo-400 border border-indigo-500/25 active-glow'
                : 'text-slate-500 hover:text-slate-300 border border-transparent'
            }`}
          >
            <LayoutDashboard className="w-4 h-4" />
            <span>PDF Upload</span>
          </button>

          <button
            onClick={() => analysisData && setCurrentStep(2)}
            disabled={!analysisData}
            className={`w-full flex items-center space-x-3 px-4 py-3 rounded-xl text-xs font-semibold uppercase tracking-wider transition-all duration-300 ${
              !analysisData ? 'opacity-35 cursor-not-allowed text-slate-600' : ''
            } ${
              currentStep === 2
                ? 'bg-indigo-600/10 text-indigo-400 border border-indigo-500/25 active-glow'
                : 'text-slate-500 hover:text-slate-300 border border-transparent'
            }`}
          >
            <Award className="w-4 h-4" />
            <span>AI Readiness & Topics</span>
          </button>

          <button
            onClick={() => analysisData && setCurrentStep(3)}
            disabled={!analysisData}
            className={`w-full flex items-center space-x-3 px-4 py-3 rounded-xl text-xs font-semibold uppercase tracking-wider transition-all duration-300 ${
              !analysisData ? 'opacity-35 cursor-not-allowed text-slate-600' : ''
            } ${
              currentStep === 3
                ? 'bg-indigo-600/10 text-indigo-400 border border-indigo-500/25 active-glow'
                : 'text-slate-500 hover:text-slate-300 border border-transparent'
            }`}
          >
            <Download className="w-4 h-4" />
            <span>Export & Report</span>
          </button>
        </nav>

        {/* Sidebar Bottom Profile Card */}
        <div className="p-4 border-t border-darkBorder flex items-center justify-between">
          <div className="flex items-center space-x-3 min-w-0">
            <div className="w-9 h-9 rounded-full bg-indigo-500/10 border border-indigo-500/30 flex items-center justify-center text-xs font-extrabold text-indigo-400 shrink-0">
              AK
            </div>
            <div className="flex flex-col min-w-0">
              <span className="text-xs font-bold text-slate-200 truncate">Aryan Kumar</span>
              <span className="text-[10px] text-slate-500 font-medium">Admin</span>
            </div>
          </div>
          <button
            onClick={resetUpload}
            title="Reset and Upload New Document"
            className="w-8 h-8 rounded-lg border border-darkBorder flex items-center justify-center text-slate-500 hover:text-red-400 hover:bg-red-500/5 transition-all"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col min-w-0 overflow-y-auto">
        
        {/* Top Header Bar */}
        <header className="px-8 py-5 border-b border-darkBorder flex items-center justify-between shrink-0">
          <div>
            <h2 className="text-base font-extrabold text-slate-100">{getStepTitle()}</h2>
            <p className="text-[10px] text-slate-500 font-medium mt-0.5">Taskify PDF Intelligence Platform</p>
          </div>

          <div className="flex items-center space-x-4">
            <button className="w-8 h-8 rounded-lg border border-darkBorder flex items-center justify-center text-slate-400 hover:text-slate-200 transition-colors">
              <Settings className="w-4 h-4" />
            </button>
            <button className="w-8 h-8 rounded-lg border border-darkBorder flex items-center justify-center text-slate-400 hover:text-slate-200 transition-colors relative">
              <Bell className="w-4 h-4" />
              <span className="absolute -top-1 -right-1 w-4 h-4 bg-indigo-600 rounded-full flex items-center justify-center text-[9px] font-extrabold text-white">4</span>
            </button>
            <span className="px-3.5 py-1 rounded-full text-[10px] font-bold tracking-widest text-indigo-400 bg-indigo-500/10 border border-indigo-500/25">
              PROCUREMENT
            </span>
          </div>
        </header>

        {/* Stepper Circle Progress Strip */}
        <div className="px-8 py-6 border-b border-darkBorder/40 flex items-center justify-center shrink-0">
          <div className="flex items-center w-full max-w-xl">
            {/* Step 1 Circle */}
            <div className="flex flex-col items-center space-y-1.5 relative">
              <div
                onClick={() => setCurrentStep(1)}
                className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold border transition-all duration-300 cursor-pointer ${
                  currentStep >= 1
                    ? 'bg-indigo-600 border-indigo-500 text-white shadow-lg shadow-indigo-600/20'
                    : 'bg-darkCard border-darkBorder text-slate-500'
                }`}
              >
                1
              </div>
              <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">Document Upload</span>
            </div>

            {/* Line 1 */}
            <div className="flex-1 h-0.5 mx-2 bg-slate-800 relative">
              <div
                className="absolute inset-y-0 left-0 bg-indigo-500 transition-all duration-500"
                style={{ width: currentStep >= 2 ? '100%' : '0%' }}
              />
            </div>

            {/* Step 2 Circle */}
            <div className="flex flex-col items-center space-y-1.5 relative">
              <div
                onClick={() => analysisData && setCurrentStep(2)}
                className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold border transition-all duration-300 ${
                  analysisData ? 'cursor-pointer' : 'cursor-not-allowed'
                } ${
                  currentStep >= 2
                    ? 'bg-indigo-600 border-indigo-500 text-white shadow-lg shadow-indigo-600/20'
                    : 'bg-darkCard border-darkBorder text-slate-500'
                }`}
              >
                2
              </div>
              <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">AI Readiness & Topics</span>
            </div>

            {/* Line 2 */}
            <div className="flex-1 h-0.5 mx-2 bg-slate-800 relative">
              <div
                className="absolute inset-y-0 left-0 bg-indigo-500 transition-all duration-500"
                style={{ width: currentStep >= 3 ? '100%' : '0%' }}
              />
            </div>

            {/* Step 3 Circle */}
            <div className="flex flex-col items-center space-y-1.5 relative">
              <div
                onClick={() => analysisData && setCurrentStep(3)}
                className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold border transition-all duration-300 ${
                  analysisData ? 'cursor-pointer' : 'cursor-not-allowed'
                } ${
                  currentStep >= 3
                    ? 'bg-indigo-600 border-indigo-500 text-white shadow-lg shadow-indigo-600/20'
                    : 'bg-darkCard border-darkBorder text-slate-500'
                }`}
              >
                3
              </div>
              <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">Export & Share</span>
            </div>
          </div>
        </div>

        {/* Step Body Container */}
        <div className="flex-grow p-8">
          {currentStep === 1 && (
            <UploadStep onAnalysisSuccess={handleAnalysisSuccess} />
          )}

          {currentStep === 2 && analysisData && (
            <ReadinessStep
              fileName={fileName}
              category={category}
              analysis={analysisData}
            />
          )}

          {currentStep === 3 && documentId && (
            <ExportStep
              documentId={documentId}
              fileName={fileName}
            />
          )}

          {/* Prev/Next Flow Buttons under content (For Step 2 & 3) */}
          {analysisData && (
            <div className="mt-8 pt-5 border-t border-darkBorder/30 flex items-center justify-between font-sans">
              <button
                onClick={() => setCurrentStep((prev) => Math.max(1, prev - 1))}
                disabled={currentStep === 1}
                className={`px-5 py-2.5 rounded-xl border text-xs font-bold uppercase tracking-wider transition-all duration-200 ${
                  currentStep === 1
                    ? 'border-darkBorder text-slate-600 cursor-not-allowed'
                    : 'border-darkBorder hover:border-slate-700 text-slate-400 hover:text-slate-200'
                }`}
              >
                Back
              </button>

              <div className="flex items-center space-x-3">
                {currentStep === 2 && (
                  <button
                    onClick={() => setCurrentStep(3)}
                    className="px-6 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 border border-indigo-500/30 text-xs font-bold uppercase tracking-wider text-white transition-all active-glow"
                  >
                    Proceed to Export
                  </button>
                )}
                {currentStep === 3 && (
                  <button
                    onClick={resetUpload}
                    className="px-6 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 border border-indigo-500/30 text-xs font-bold uppercase tracking-wider text-white transition-all active-glow"
                  >
                    Upload New Document
                  </button>
                )}
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
