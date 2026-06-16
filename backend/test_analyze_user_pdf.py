import sys
import os

sys.path.append(os.path.abspath(os.path.dirname(__file__)))

from services.llm_service import run_local_mock_extraction

pdf_paths = [
    r"C:\Users\Lumbini_user\Downloads\LumbiniEliteGroup_CompanyIntroduction_20260518.pdf",
    r"C:\Users\Lumbini_user\Downloads\Scope of Work.pdf",
    r"C:\Users\Lumbini_user\Downloads\SOW Final.pdf"
]

for p in pdf_paths:
    print(f"\n==========================================")
    print(f"Analyzing: {os.path.basename(p)}")
    print(f"==========================================")
    try:
        result = run_local_mock_extraction(p, "General Text")
        print("Document Type:", result.get("documentType"))
        print("Tender Number:", result.get("tenderNumber"))
        print("Readiness Score:", result.get("readinessScore"))
        print("GST List Count:", len(result.get("gstList", [])))
        print("Compliance Checklist Count:", len(result.get("complianceChecklist", [])))
        print("Tasks Count:", len(result.get("tasks", [])))
        print("Topics Count:", len(result.get("topics", [])))
        print("Summary (First 200 chars):", result.get("summary", "")[:200])
    except Exception as e:
        print(f"FAIL: {e}")
