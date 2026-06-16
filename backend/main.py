import os
import io
import json
import uuid
import logging
from fastapi import FastAPI, UploadFile, File, Form, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import StreamingResponse, JSONResponse
from fastapi.staticfiles import StaticFiles

from services.llm_service import run_local_mock_extraction, run_gemini_api_extraction
from services.export_service import generate_docx, generate_pdf, generate_csv, generate_md

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger("main")

app = FastAPI(title="Taskify PDF AI Platform API")

# Enable CORS for frontend communication
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Accept requests from Vite dev server or Netlify
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/")
async def root():
    return {"status": "ok", "message": "Taskify PDF AI Platform API is running"}

# In-memory storage for analysis results
analysis_store = {}

# Ensure temp directory exists
TEMP_DIR = "temp_uploads"
os.makedirs(TEMP_DIR, exist_ok=True)

@app.post("/api/analyze")
async def analyze_document(
    file: UploadFile = File(...),
    providerMode: str = Form(...),
    modelName: str = Form(...),
    category: str = Form(...),
    apiKey: str = Form(None)
):
    try:
        doc_id = str(uuid.uuid4())
        file_ext = os.path.splitext(file.filename)[1]
        temp_file_path = os.path.join(TEMP_DIR, f"{doc_id}{file_ext}")
        
        # Save file to disk
        logger.info(f"Saving uploaded file to {temp_file_path}")
        with open(temp_file_path, "wb") as buffer:
            content = await file.read()
            buffer.write(content)
            
        # Run extraction based on provider mode
        logger.info(f"Running analysis in mode: {providerMode}")
        if providerMode == "Google Gemini API (Free Tier)":
            if not apiKey:
                raise HTTPException(status_code=400, detail="Gemini API Key is required when Gemini Provider mode is selected.")
            result_data = run_gemini_api_extraction(temp_file_path, modelName, category, apiKey)
        else:
            # Local Mock Mode
            result_data = run_local_mock_extraction(temp_file_path, category)
            
        # Clean up temp file
        if os.path.exists(temp_file_path):
            os.remove(temp_file_path)
            
        # Store results
        analysis_store[doc_id] = {
            "fileName": file.filename,
            "category": category,
            "data": result_data
        }
        
        logger.info(f"Analysis completed successfully for {file.filename}, doc_id: {doc_id}")
        return JSONResponse(content={
            "documentId": doc_id,
            "fileName": file.filename,
            "category": category,
            "analysis": result_data
        })
        
    except HTTPException as he:
        raise he
    except Exception as e:
        logger.error(f"Error during document analysis: {e}", exc_info=True)
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/api/results/{doc_id}")
async def get_results(doc_id: str):
    if doc_id not in analysis_store:
        raise HTTPException(status_code=404, detail="Document analysis results not found.")
    return JSONResponse(content=analysis_store[doc_id])

@app.get("/api/export/docx/{doc_id}")
async def export_document_docx(doc_id: str):
    if doc_id not in analysis_store:
        raise HTTPException(status_code=404, detail="Document analysis results not found.")
    
    doc_data = analysis_store[doc_id]["data"]
    file_name = analysis_store[doc_id]["fileName"]
    base_name = os.path.splitext(file_name)[0]
    
    docx_stream = generate_docx(doc_data)
    
    headers = {
        'Content-Disposition': f'attachment; filename="{base_name}_report.docx"'
    }
    return StreamingResponse(
        docx_stream,
        media_type="application/vnd.openxmlformats-officedocument.wordprocessingml.document",
        headers=headers
    )

@app.get("/api/export/pdf/{doc_id}")
async def export_document_pdf(doc_id: str):
    if doc_id not in analysis_store:
        raise HTTPException(status_code=404, detail="Document analysis results not found.")
    
    doc_data = analysis_store[doc_id]["data"]
    file_name = analysis_store[doc_id]["fileName"]
    base_name = os.path.splitext(file_name)[0]
    
    pdf_stream = generate_pdf(doc_data)
    
    headers = {
        'Content-Disposition': f'attachment; filename="{base_name}_report.pdf"'
    }
    return StreamingResponse(
        pdf_stream,
        media_type="application/pdf",
        headers=headers
    )

@app.get("/api/export/csv/{doc_id}")
async def export_document_csv(doc_id: str):
    if doc_id not in analysis_store:
        raise HTTPException(status_code=404, detail="Document analysis results not found.")
    
    doc_data = analysis_store[doc_id]["data"]
    file_name = analysis_store[doc_id]["fileName"]
    base_name = os.path.splitext(file_name)[0]
    
    csv_stream = generate_csv(doc_data)
    
    headers = {
        'Content-Disposition': f'attachment; filename="{base_name}_tasks.csv"'
    }
    return StreamingResponse(
        csv_stream,
        media_type="text/csv",
        headers=headers
    )

@app.get("/api/export/md/{doc_id}")
async def export_document_md(doc_id: str):
    if doc_id not in analysis_store:
        raise HTTPException(status_code=404, detail="Document analysis results not found.")
    
    doc_data = analysis_store[doc_id]["data"]
    file_name = analysis_store[doc_id]["fileName"]
    base_name = os.path.splitext(file_name)[0]
    
    md_content = generate_md(doc_data)
    
    headers = {
        'Content-Disposition': f'attachment; filename="{base_name}_action_plan.md"'
    }
    return StreamingResponse(
        io.BytesIO(md_content.encode('utf-8')),
        media_type="text/markdown",
        headers=headers
    )

@app.get("/api/export/json/{doc_id}")
async def export_document_json(doc_id: str):
    if doc_id not in analysis_store:
        raise HTTPException(status_code=404, detail="Document analysis results not found.")
    
    doc_data = analysis_store[doc_id]["data"]
    file_name = analysis_store[doc_id]["fileName"]
    base_name = os.path.splitext(file_name)[0]
    
    json_bytes = json.dumps(doc_data, indent=2).encode('utf-8')
    
    headers = {
        'Content-Disposition': f'attachment; filename="{base_name}_raw_data.json"'
    }
    return StreamingResponse(
        io.BytesIO(json_bytes),
        media_type="application/json",
        headers=headers
    )

@app.get("/api/export/procurement/{doc_id}")
async def export_document_procurement(doc_id: str):
    if doc_id not in analysis_store:
        raise HTTPException(status_code=404, detail="Document analysis results not found.")
    
    doc_data = analysis_store[doc_id]["data"]
    file_name = analysis_store[doc_id]["fileName"]
    base_name = os.path.splitext(file_name)[0]
    
    # Generate structured procurement schema
    procurement_data = {
        "tenderDetails": {
            "tenderNumber": doc_data.get("tenderNumber"),
            "submissionDeadline": doc_data.get("submissionDeadline"),
            "documentType": doc_data.get("documentType"),
            "summary": doc_data.get("summary")
        },
        "compliance": doc_data.get("complianceChecklist", []),
        "obligations": [
            {
                "requirement": t.get("task"),
                "priority": t.get("priority"),
                "due": t.get("dueDate"),
                "quote": t.get("sourceText")
            } for t in doc_data.get("tasks", [])
        ]
    }
    
    json_bytes = json.dumps(procurement_data, indent=2).encode('utf-8')
    
    headers = {
        'Content-Disposition': f'attachment; filename="{base_name}_procurement_schema.json"'
    }
    return StreamingResponse(
        io.BytesIO(json_bytes),
        media_type="application/json",
        headers=headers
    )

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="127.0.0.1", port=8000, reload=True)
