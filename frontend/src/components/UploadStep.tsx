import React, { useState, useRef } from 'react';
import { Upload, FileText, CheckCircle2, ShieldAlert, Cpu, Eye, EyeOff, Loader2 } from 'lucide-react';

interface UploadStepProps {
  onAnalysisSuccess: (docId: string, data: any) => void;
}

export const UploadStep: React.FC<UploadStepProps> = ({ onAnalysisSuccess }) => {
  const [file, setFile] = useState<File | null>(null);
  const [providerMode, setProviderMode] = useState<string>("Local Mock Mode (No Key Required)");
  const [modelName, setModelName] = useState<string>("Gemini 1.5 Flash (Fastest / Free)");
  const [category, setCategory] = useState<string>("Procurement / Tender");
  const [apiKey, setApiKey] = useState<string>("");
  const [showApiKey, setShowApiKey] = useState<boolean>(false);
  const [isAnalyzing, setIsAnalyzing] = useState<boolean>(false);
  const [analyzeStep, setAnalyzeStep] = useState<string>("");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      const droppedFile = e.dataTransfer.files[0];
      validateFile(droppedFile);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      validateFile(e.target.files[0]);
    }
  };

  const validateFile = (selectedFile: File) => {
    setErrorMsg(null);
    const validExtensions = ['.pdf', '.docx'];
    const extension = selectedFile.name.substring(selectedFile.name.lastIndexOf('.')).toLowerCase();

    if (!validExtensions.includes(extension)) {
      setErrorMsg("Invalid file type. Only PDF and DOCX files are supported.");
      return;
    }

    if (selectedFile.size > 20 * 1024 * 1024) {
      setErrorMsg("File size exceeds 20MB limit.");
      return;
    }

    setFile(selectedFile);
  };

  const triggerFileSelect = () => {
    fileInputRef.current?.click();
  };

  const handleAnalyze = async () => {
    if (!file) return;
    setIsAnalyzing(true);
    setErrorMsg(null);

    // Simulate stage updates for visual polish
    const stages = [
      "Uploading document and preparing parsing environment...",
      "Extracting raw layout structure & text blocks...",
      "Running semantic OCR analysis for scanned zones...",
      "Running LLM JSON schema contract enforcement...",
      "Evaluating compliance requirements and structuring checklists..."
    ];

    let currentStage = 0;
    setAnalyzeStep(stages[0]);

    const interval = setInterval(() => {
      if (currentStage < stages.length - 1) {
        currentStage++;
        setAnalyzeStep(stages[currentStage]);
      }
    }, 1200);

    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("providerMode", providerMode);
      formData.append("modelName", modelName);
      formData.append("category", category);
      if (apiKey) {
        formData.append("apiKey", apiKey);
      }

      // Check if API key is input in the frontend state, else fall back to local mock
      if (providerMode === "Google Gemini API (Free Tier)" && !apiKey) {
        throw new Error("Please enter your Google Gemini API Key.");
      }
      const API_URL = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1'
        ? "http://localhost:8000"
        : "https://pdf-scanner-1-wuzk.onrender.com";
      const response = await fetch(`${API_URL}/api/analyze`, {
        method: "POST",
        body: formData,
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.detail || "Server failed to analyze the document.");
      }

      const result = await response.json();
      clearInterval(interval);
      onAnalysisSuccess(result.documentId, result.analysis);
    } catch (err: any) {
      clearInterval(interval);
      setErrorMsg(err.message || "An error occurred during analysis.");
      setIsAnalyzing(false);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 animate-fade-in">
      {/* Left Settings Panel */}
      <div className="lg:col-span-2 glass-panel rounded-2xl p-6 border border-darkBorder flex flex-col space-y-6">
        <div>
          <h2 className="text-xl font-semibold text-slate-100 font-sans">Document Upload & Settings</h2>
          <p className="text-xs text-slate-400 mt-1">Select your contract, tender, or project PDF/Word document to extract tasks</p>
        </div>

        {/* Dropzone */}
        <div
          onDragOver={handleDragOver}
          onDrop={handleDrop}
          onClick={triggerFileSelect}
          className={`border-2 border-dashed rounded-xl p-8 flex flex-col items-center justify-center cursor-pointer transition-all duration-300 ${file
              ? 'border-indigo-500/60 bg-indigo-500/5'
              : 'border-darkBorder hover:border-indigo-500/40 hover:bg-white/[0.01]'
            }`}
        >
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileChange}
            accept=".pdf,.docx"
            className="hidden"
          />
          {file ? (
            <div className="flex flex-col items-center space-y-3">
              <div className="w-12 h-12 rounded-xl bg-indigo-500/20 flex items-center justify-center text-indigo-400">
                <FileText className="w-6 h-6" />
              </div>
              <div className="text-center">
                <p className="text-sm font-medium text-slate-200 line-clamp-1">{file.name}</p>
                <p className="text-xs text-slate-400 mt-0.5">{(file.size / (1024 * 1024)).toFixed(2)} MB</p>
              </div>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setFile(null);
                }}
                className="text-xs text-red-400 hover:text-red-300 font-medium transition-colors"
              >
                Remove File
              </button>
            </div>
          ) : (
            <div className="flex flex-col items-center space-y-3">
              <div className="w-12 h-12 rounded-xl bg-slate-800 flex items-center justify-center text-slate-400 border border-slate-700">
                <Upload className="w-5 h-5" />
              </div>
              <div className="text-center">
                <p className="text-sm font-medium text-slate-300">
                  Drag and drop your PDF or Word document (.docx) here, or <span className="text-indigo-400 font-semibold">click to browse</span>
                </p>
                <p className="text-xs text-slate-500 mt-1">Maximum file size: 20MB</p>
              </div>
            </div>
          )}
        </div>

        {errorMsg && (
          <div className="bg-red-500/10 border border-red-500/30 rounded-xl p-3 flex items-start space-x-2 text-xs text-red-300">
            <ShieldAlert className="w-4 h-4 mt-0.5 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        {/* Config Radios */}
        <div className="flex flex-col space-y-4">
          <div>
            <label className="text-xs font-semibold uppercase tracking-wider text-slate-400">LLM Provider Mode</label>
            <div className="flex flex-wrap gap-4 mt-2">
              <label className="flex items-center space-x-2.5 cursor-pointer text-sm text-slate-300">
                <input
                  type="radio"
                  name="providerMode"
                  checked={providerMode === "Local Mock Mode (No Key Required)"}
                  onChange={() => setProviderMode("Local Mock Mode (No Key Required)")}
                  className="w-4 h-4 text-indigo-600 focus:ring-indigo-500 bg-darkCard border-darkBorder"
                  disabled={isAnalyzing}
                />
                <span>Local Mock Mode (No Key Required)</span>
              </label>
              <label className="flex items-center space-x-2.5 cursor-pointer text-sm text-slate-300">
                <input
                  type="radio"
                  name="providerMode"
                  checked={providerMode === "Google Gemini API (Free Tier)"}
                  onChange={() => setProviderMode("Google Gemini API (Free Tier)")}
                  className="w-4 h-4 text-indigo-600 focus:ring-indigo-500 bg-darkCard border-darkBorder"
                  disabled={isAnalyzing}
                />
                <span>Google Gemini API (Free Tier)</span>
              </label>
            </div>
          </div>

          {/* API Key Input */}
          {providerMode === "Google Gemini API (Free Tier)" && (
            <div className="space-y-1.5 animate-fade-in">
              <label className="text-xs font-semibold uppercase tracking-wider text-slate-400 flex justify-between">
                <span>Google Gemini API Key</span>
                <a
                  href="https://aistudio.google.com/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[10px] text-indigo-400 hover:underline"
                >
                  Get API Key
                </a>
              </label>
              <div className="relative">
                <input
                  type={showApiKey ? "text" : "password"}
                  value={apiKey}
                  onChange={(e) => setApiKey(e.target.value)}
                  placeholder="AIzaSy..."
                  className="w-full bg-darkCard border border-darkBorder rounded-xl py-2 px-3 text-sm text-slate-200 placeholder-slate-600 focus:outline-none focus:border-indigo-500/50"
                  disabled={isAnalyzing}
                />
                <button
                  type="button"
                  onClick={() => setShowApiKey(!showApiKey)}
                  className="absolute right-3 top-2.5 text-slate-500 hover:text-slate-400"
                >
                  {showApiKey ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>
          )}

          {/* Model & Category Selectors */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="flex flex-col space-y-1.5">
              <label className="text-xs font-semibold uppercase tracking-wider text-slate-400">LLM Model</label>
              <select
                value={modelName}
                onChange={(e) => setModelName(e.target.value)}
                className="bg-darkCard border border-darkBorder rounded-xl py-2 px-3 text-sm text-slate-200 focus:outline-none focus:border-indigo-500/50 cursor-pointer"
                disabled={isAnalyzing}
              >
                <option value="Gemini 1.5 Flash (Fastest / Free)">Gemini 1.5 Flash (Fastest / Free)</option>
                <option value="Gemini 1.5 Pro">Gemini 1.5 Pro (Highest Accuracy)</option>
              </select>
            </div>
            <div className="flex flex-col space-y-1.5">
              <label className="text-xs font-semibold uppercase tracking-wider text-slate-400">Document Category</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="bg-darkCard border border-darkBorder rounded-xl py-2 px-3 text-sm text-slate-200 focus:outline-none focus:border-indigo-500/50 cursor-pointer"
                disabled={isAnalyzing}
              >
                <option value="Procurement / Tender">Procurement / Tender</option>
                <option value="Legal Contract">Legal Contract</option>
                <option value="Financial Report">Financial Report</option>
                <option value="General Text">General Text</option>
              </select>
            </div>
          </div>
        </div>

        {/* Submit Button */}
        <button
          onClick={handleAnalyze}
          disabled={!file || isAnalyzing}
          className={`w-full py-3 rounded-xl flex items-center justify-center space-x-2 font-medium text-sm transition-all duration-300 active-glow ${!file || isAnalyzing
              ? 'bg-indigo-600/30 text-indigo-400/50 cursor-not-allowed border border-indigo-500/10'
              : 'bg-indigo-600 hover:bg-indigo-500 text-white border border-indigo-500/30'
            }`}
        >
          {isAnalyzing ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>Analyzing Document...</span>
            </>
          ) : (
            <>
              <Cpu className="w-4 h-4" />
              <span>Analyze & Extract Tasks</span>
            </>
          )}
        </button>

        {isAnalyzing && (
          <div className="border border-indigo-500/20 bg-indigo-500/5 rounded-xl p-3 flex items-center space-x-3">
            <Loader2 className="w-5 h-5 text-indigo-400 animate-spin shrink-0" />
            <div className="flex flex-col min-w-0">
              <span className="text-xs font-semibold text-slate-200 uppercase tracking-wide">Analysis Stage</span>
              <span className="text-xs text-slate-400 truncate mt-0.5">{analyzeStep}</span>
            </div>
          </div>
        )}
      </div>

      {/* Right Feature Panel */}
      <div className="glass-panel rounded-2xl p-6 border border-darkBorder flex flex-col space-y-6">
        <div>
          <h2 className="text-xl font-semibold text-slate-100 font-sans">Intake & Readiness Analytics</h2>
          <p className="text-xs text-slate-400 mt-1">AI-powered parsing pipeline overview</p>
        </div>

        <div className="flex flex-col space-y-5">
          <div className="flex items-start space-x-3.5">
            <div className="w-8 h-8 rounded-lg bg-indigo-500/15 border border-indigo-500/30 flex items-center justify-center text-indigo-400 shrink-0">
              <CheckCircle2 className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-semibold text-slate-200">Structured Data Enforcement</h3>
              <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                Leverages Gemini's Native JSON schema validation to guarantee clean outputs. Every task is generated with a strict contract containing assignee, priority, and source quotes.
              </p>
            </div>
          </div>

          <div className="flex items-start space-x-3.5">
            <div className="w-8 h-8 rounded-lg bg-indigo-500/15 border border-indigo-500/30 flex items-center justify-center text-indigo-400 shrink-0">
              <FileText className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-semibold text-slate-200">Source Verification Quotes</h3>
              <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                Prevents LLM hallucinations. For every requirement converted to a task, the platform extracts and links the exact sentence from the original PDF layout.
              </p>
            </div>
          </div>

          <div className="flex items-start space-x-3.5">
            <div className="w-8 h-8 rounded-lg bg-indigo-500/15 border border-indigo-500/30 flex items-center justify-center text-indigo-400 shrink-0">
              <Cpu className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-semibold text-slate-200">Dynamic Task Board</h3>
              <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                Instantly populate interactive checklists and Kanban boards. Track, edit, delete, or manually create tasks from the same workspace.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
