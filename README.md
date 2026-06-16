# Taskify PDF - Document Intelligence Platform

Taskify PDF is a production-ready, premium AI-powered PDF Scanner & OCR Extraction Platform. It allows users to upload any PDF (both native text layouts and scanned images/receipts) and extract structured compliance data, state-wise GST registration details, obligations, and task lists. The extracted data can then be downloaded in various professional reports formats.

## 🚀 Key Features

* **95%+ Extraction Accuracy**: Built with a hybrid parsing pipeline combining local layout-aware table/regex extraction (`pdfplumber`) and Google Gemini API (1.5 Flash/Pro) for maximum precision.
* **Auto-Mapped Corporate Registrations**: Dynamically tracks and maps State-wise GSTIN/Provisional IDs, ARNs, PANs, TANs, and Principal Places of Business into structured outputs.
* **Interactive Readiness Dashboard**: View AI readiness scores, check/uncheck compliance requirements, view audit-linked source verification quotes, and edit actionable tasks.
* **Multi-Format Reports Export**: One-click downloads for Word (.docx), PDF report (.pdf), Tabular Spreadsheet (.csv), raw database payload (.json), and Action Plan markdown (.md).

## 🛠️ Technology Stack

* **Frontend**: React, TypeScript, Vite, Tailwind CSS, Lucide icons.
* **Backend**: FastAPI (Python), Uvicorn, Google Gemini Generative AI SDK, ReportLab (PDF generation), Python-docx (Word generation), pdfplumber.

## 📦 Deployment Configurations

This repository is optimized for one-click deployment:
* **Frontend**: Deployable on **Netlify** (configured via `netlify.toml`).
* **Backend**: Deployable on **Render** (configured via `render.yaml`).

---

## 💻 Local Development Setup

### 1. Start the Backend Server
```bash
cd backend
python -m venv .venv
source .venv/bin/activate  # On Windows: .venv\Scripts\activate
pip install -r requirements.txt
python -m uvicorn main:app --reload --host 127.0.0.1 --port 8000
```

### 2. Start the Frontend Server
```bash
cd frontend
npm install
npm run dev
```

### 3. Launch both at once
Simply run the included launcher script:
```bash
start.bat
```
