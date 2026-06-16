import pdfplumber
import os

pdf_paths = [
    r"C:\Users\Lumbini_user\Downloads\LumbiniEliteGroup_CompanyIntroduction_20260518.pdf",
    r"C:\Users\Lumbini_user\Downloads\Scope of Work.pdf",
    r"C:\Users\Lumbini_user\Downloads\SOW Final.pdf"
]

for p in pdf_paths:
    print(f"\n==========================================")
    print(f"File: {os.path.basename(p)}")
    print(f"==========================================")
    try:
        with pdfplumber.open(p) as pdf:
            print(f"Total pages: {len(pdf.pages)}")
            text = ""
            for idx, page in enumerate(pdf.pages):
                page_text = page.extract_text()
                if page_text:
                    text += page_text + "\n"
                else:
                    print(f"Page {idx+1}: NO TEXT EXTRACTED (Possible image/scan)")
            
            print(f"Extracted text length: {len(text)} characters")
            if text:
                print("First 500 characters of extracted text:")
                print(text[:500])
            else:
                print("No text layer found in this PDF.")
    except Exception as e:
        print(f"Error opening or reading PDF: {e}")
