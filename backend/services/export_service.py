import io
import json
import pandas as pd
from docx import Document
from docx.shared import Inches, Pt, RGBColor
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.oxml import OxmlElement, parse_xml
from docx.oxml.ns import nsdecls, qn
from reportlab.lib.pagesizes import letter
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib import colors

def set_cell_margins(cell, top=100, bottom=100, left=150, right=150):
    """Sets margins (padding) in twentieths of a point (dxa) for a DOCX cell."""
    tcPr = cell._tc.get_or_add_tcPr()
    tcMar = OxmlElement('w:tcMar')
    for m, val in [('w:top', top), ('w:bottom', bottom), ('w:left', left), ('w:right', right)]:
        node = OxmlElement(m)
        node.set(qn('w:w'), str(val))
        node.set(qn('w:type'), 'dxa')
        tcMar.append(node)
    tcPr.append(tcMar)

def generate_docx(data: dict) -> io.BytesIO:
    """Generates a premium, styled Word (.docx) document matching the extraction metadata."""
    doc = Document()
    
    # Page setup
    section = doc.sections[0]
    section.top_margin = Inches(1.0)
    section.bottom_margin = Inches(1.0)
    section.left_margin = Inches(1.0)
    section.right_margin = Inches(1.0)
    
    # Brand Colors (Taskify PDF)
    primary_color = RGBColor(99, 102, 241)     # Indigo/Purple (#6366f1)
    dark_text_color = RGBColor(15, 23, 42)     # Slate 900
    gray_text_color = RGBColor(100, 116, 139)  # Slate 500
    
    # Custom Heading 1 Style
    h1_style = doc.styles['Heading 1']
    h1_style.font.name = 'Arial'
    h1_style.font.size = Pt(20)
    h1_style.font.bold = True
    h1_style.font.color.rgb = primary_color
    
    # Custom Heading 2 Style
    h2_style = doc.styles['Heading 2']
    h2_style.font.name = 'Arial'
    h2_style.font.size = Pt(14)
    h2_style.font.bold = True
    h2_style.font.color.rgb = primary_color
    
    # Normal Style
    normal_style = doc.styles['Normal']
    normal_style.font.name = 'Arial'
    normal_style.font.size = Pt(11)
    normal_style.font.color.rgb = dark_text_color
    
    # Title
    title = doc.add_paragraph()
    title.alignment = WD_ALIGN_PARAGRAPH.LEFT
    title_run = title.add_run("Taskify PDF - Document Intelligence Report")
    title_run.font.size = Pt(24)
    title_run.font.bold = True
    title_run.font.color.rgb = primary_color
    
    doc.add_paragraph(f"Document Category: {data.get('documentType', 'Procurement & Compliance Check')}")
    doc.add_paragraph("").paragraph_format.space_before = Pt(10)
    
    # Section: Executive Summary
    h2 = doc.add_heading("Executive Summary", level=2)
    h2.paragraph_format.space_before = Pt(15)
    h2.paragraph_format.space_after = Pt(6)
    
    doc.add_paragraph(data.get("summary", "No summary available."))
    
    # Section: Metadata Properties
    h2_meta = doc.add_heading("Extraction Metadata", level=2)
    h2_meta.paragraph_format.space_before = Pt(20)
    h2_meta.paragraph_format.space_after = Pt(6)
    
    # Table for metadata
    meta_table = doc.add_table(rows=4, cols=2)
    meta_table.style = 'Light Shading Accent 1'
    
    metadata = [
        ("Tender/Document Number", data.get("tenderNumber", "Not specified")),
        ("Submission Deadline", data.get("submissionDeadline", "Not specified")),
        ("AI Readiness Score", f"{data.get('readinessScore', 0)}% Maturity"),
        ("AI Extraction Confidence", f"{data.get('confidenceScore', 'High AI Confidence')} ({data.get('confidencePercent', 0)}%)")
    ]
    
    for i, (label, val) in enumerate(metadata):
        row = meta_table.rows[i]
        row.cells[0].text = label
        row.cells[1].text = str(val)
        # Add padding
        set_cell_margins(row.cells[0], top=120, bottom=120, left=180, right=180)
        set_cell_margins(row.cells[1], top=120, bottom=120, left=180, right=180)
    
    # Section: Key Document Properties (Dynamic Metadata)
    doc_metadata = data.get("documentMetadata", {})
    if doc_metadata:
        h2_meta = doc.add_heading("Key Document Properties", level=2)
        h2_meta.paragraph_format.space_before = Pt(20)
        h2_meta.paragraph_format.space_after = Pt(6)
        
        meta_table = doc.add_table(rows=0, cols=2)
        meta_table.style = 'Light Shading Accent 1'
        
        for key, val in doc_metadata.items():
            row = meta_table.add_row()
            row.cells[0].text = str(key)
            row.cells[1].text = str(val)
            set_cell_margins(row.cells[0], top=120, bottom=120, left=180, right=180)
            set_cell_margins(row.cells[1], top=120, bottom=120, left=180, right=180)

    # Section: Detailed Document Sections (Dynamic Sections)
    sections = data.get("sections", [])
    if sections:
        h2_sections = doc.add_heading("Detailed Document Sections", level=2)
        h2_sections.paragraph_format.space_before = Pt(20)
        h2_sections.paragraph_format.space_after = Pt(6)
        
        for sec in sections:
            title = sec.get("title", "Section")
            desc = sec.get("description", "")
            items = sec.get("items", [])
            
            h3_sec = doc.add_heading(title, level=3)
            h3_sec.paragraph_format.space_before = Pt(10)
            h3_sec.paragraph_format.space_after = Pt(4)
            
            if desc:
                p_desc = doc.add_paragraph(desc)
                p_desc.paragraph_format.space_after = Pt(4)
                
            for item in items:
                p_item = doc.add_paragraph(style='List Bullet')
                p_item.add_run(item)
                p_item.paragraph_format.space_after = Pt(2)

    # Section: State-wise GST Registration Details
    gst_list = data.get("gstList", [])
    if gst_list:
        h2_gst = doc.add_heading("State-wise GST Registration Details", level=2)
        h2_gst.paragraph_format.space_before = Pt(20)
        h2_gst.paragraph_format.space_after = Pt(6)
        
        # Check if any registration item contains extended details
        has_extra = any(
            (item.get("arn") and item.get("arn") != "Not specified" and item.get("arn") != "Not found") or
            (item.get("pan") and item.get("pan") != "Not specified" and item.get("pan") != "Not found") or
            (item.get("tan") and item.get("tan") != "Not specified" and item.get("tan") != "Not found")
            for item in gst_list
        )
        
        if has_extra:
            gst_table = doc.add_table(rows=1, cols=7)
            gst_table.style = 'Light Shading Accent 1'
            
            hdr_cells = gst_table.rows[0].cells
            hdr_cells[0].text = 'S.No.'
            hdr_cells[1].text = 'State'
            hdr_cells[2].text = 'Provisional ID / GSTIN'
            hdr_cells[3].text = 'ARN'
            hdr_cells[4].text = 'PAN'
            hdr_cells[5].text = 'TAN'
            hdr_cells[6].text = 'Principal Place of Business'
            
            for cell in hdr_cells:
                set_cell_margins(cell, top=120, bottom=120, left=150, right=150)
                cell.paragraphs[0].runs[0].font.bold = True
                cell.paragraphs[0].runs[0].font.size = Pt(9)
                
            for idx, item in enumerate(gst_list, 1):
                row = gst_table.add_row()
                row_cells = row.cells
                row_cells[0].text = str(idx)
                row_cells[1].text = item.get("state", "")
                row_cells[2].text = item.get("gstin", "")
                row_cells[3].text = item.get("arn") or "—"
                row_cells[4].text = item.get("pan") or "—"
                row_cells[5].text = item.get("tan") or "—"
                row_cells[6].text = item.get("placeOfBusiness") or "—"
                
                for cell in row_cells:
                    set_cell_margins(cell, top=120, bottom=120, left=150, right=150)
                    if len(cell.paragraphs[0].runs) > 0:
                        cell.paragraphs[0].runs[0].font.size = Pt(8.5)
        else:
            gst_table = doc.add_table(rows=1, cols=3)
            gst_table.style = 'Light Shading Accent 1'
            
            hdr_cells = gst_table.rows[0].cells
            hdr_cells[0].text = 'S.No.'
            hdr_cells[1].text = 'State'
            hdr_cells[2].text = 'GST Registration Number (GSTIN)'
            
            for cell in hdr_cells:
                set_cell_margins(cell, top=120, bottom=120, left=180, right=180)
                cell.paragraphs[0].runs[0].font.bold = True
                
            for idx, item in enumerate(gst_list, 1):
                row = gst_table.add_row()
                row_cells = row.cells
                row_cells[0].text = str(idx)
                row_cells[1].text = item.get("state", "")
                row_cells[2].text = item.get("gstin", "")
                
                for cell in row_cells:
                    set_cell_margins(cell, top=120, bottom=120, left=180, right=180)
    
    # Section: Compliance Checklist
    h2_check = doc.add_heading("Compliance Verification Checklist", level=2)
    h2_check.paragraph_format.space_before = Pt(20)
    h2_check.paragraph_format.space_after = Pt(6)
    
    for item in data.get("complianceChecklist", []):
        chk = "☑" if item.get("checked", True) else "☐"
        p = doc.add_paragraph()
        p.paragraph_format.left_indent = Inches(0.25)
        p.paragraph_format.space_before = Pt(2)
        p.paragraph_format.space_after = Pt(2)
        
        run_chk = p.add_run(f"{chk}  {item.get('task', '')} ")
        run_chk.bold = True
        run_status = p.add_run(f"({item.get('status', '')})")
        run_status.font.color.rgb = gray_text_color
    
    # Section: Actionable Tasks Table
    h2_tasks = doc.add_heading("Actionable Tasks & Obligations", level=2)
    h2_tasks.paragraph_format.space_before = Pt(20)
    h2_tasks.paragraph_format.space_after = Pt(6)
    
    tasks = data.get("tasks", [])
    if tasks:
        # Create Table
        task_table = doc.add_table(rows=1, cols=4)
        task_table.style = 'Light Shading Accent 1'
        
        # Header Row
        hdr_cells = task_table.rows[0].cells
        hdr_cells[0].text = 'Task Description'
        hdr_cells[1].text = 'Priority'
        hdr_cells[2].text = 'Due Date'
        hdr_cells[3].text = 'Source Clause Quote'
        
        # Apply padding and formatting to headers
        for cell in hdr_cells:
            set_cell_margins(cell, top=120, bottom=120, left=180, right=180)
            cell.paragraphs[0].runs[0].font.bold = True
            
        for t in tasks:
            row = task_table.add_row()
            row_cells = row.cells
            row_cells[0].text = t.get("task", "")
            row_cells[1].text = t.get("priority", "Medium")
            row_cells[2].text = t.get("dueDate") or "Not specified"
            row_cells[3].text = t.get("sourceText", "")
            
            # Apply styling and padding to rows
            for cell in row_cells:
                set_cell_margins(cell, top=120, bottom=120, left=180, right=180)
    else:
        doc.add_paragraph("No actionable tasks extracted.")
        
    doc.add_paragraph("").paragraph_format.space_before = Pt(20)
    footer = doc.add_paragraph()
    footer.alignment = WD_ALIGN_PARAGRAPH.CENTER
    footer_run = footer.add_run("Generated by Taskify PDF AI Platform")
    footer_run.font.size = Pt(9)
    footer_run.font.italic = True
    footer_run.font.color.rgb = gray_text_color

    file_stream = io.BytesIO()
    doc.save(file_stream)
    file_stream.seek(0)
    return file_stream

def generate_pdf(data: dict) -> io.BytesIO:
    """Generates a beautiful ReportLab PDF document for the extraction summary."""
    buffer = io.BytesIO()
    doc = SimpleDocTemplate(
        buffer,
        pagesize=letter,
        rightMargin=54,
        leftMargin=54,
        topMargin=54,
        bottomMargin=54
    )
    
    styles = getSampleStyleSheet()
    
    # Custom Palette
    indigo = colors.HexColor("#6366f1")
    slate_900 = colors.HexColor("#0f172a")
    slate_500 = colors.HexColor("#64748b")
    slate_100 = colors.HexColor("#f1f5f9")
    
    # Custom Typography Styles
    title_style = ParagraphStyle(
        'DocTitle',
        parent=styles['Normal'],
        fontName='Helvetica-Bold',
        fontSize=22,
        textColor=indigo,
        spaceAfter=15
    )
    
    h2_style = ParagraphStyle(
        'DocH2',
        parent=styles['Normal'],
        fontName='Helvetica-Bold',
        fontSize=14,
        textColor=indigo,
        spaceBefore=15,
        spaceAfter=8
    )
    
    body_style = ParagraphStyle(
        'DocBody',
        parent=styles['Normal'],
        fontName='Helvetica',
        fontSize=10,
        textColor=slate_900,
        leading=14,
        spaceAfter=6
    )
    
    meta_label_style = ParagraphStyle(
        'MetaLabel',
        parent=styles['Normal'],
        fontName='Helvetica-Bold',
        fontSize=10,
        textColor=slate_900
    )
    
    meta_val_style = ParagraphStyle(
        'MetaVal',
        parent=styles['Normal'],
        fontName='Helvetica',
        fontSize=10,
        textColor=slate_900
    )
    
    checklist_style = ParagraphStyle(
        'ChecklistText',
        parent=styles['Normal'],
        fontName='Helvetica',
        fontSize=10,
        textColor=slate_900,
        leftIndent=15,
        spaceAfter=4
    )

    story = []
    
    # Title
    story.append(Paragraph("Taskify PDF Document Intelligence Report", title_style))
    story.append(Paragraph(f"<b>Document Category:</b> {data.get('documentType', 'Tender & Compliance Verification')}", body_style))
    story.append(Spacer(1, 15))
    
    # Section: Summary
    story.append(Paragraph("Executive Summary", h2_style))
    story.append(Paragraph(data.get("summary", "No summary available."), body_style))
    story.append(Spacer(1, 10))
    
    # Section: Metadata properties
    story.append(Paragraph("Extraction Metadata Summary", h2_style))
    
    meta_data = [
        [Paragraph("Tender/Document Number", meta_label_style), Paragraph(data.get("tenderNumber", "Not specified") or "Not specified", meta_val_style)],
        [Paragraph("Submission Deadline", meta_label_style), Paragraph(data.get("submissionDeadline", "Not specified") or "Not specified", meta_val_style)],
        [Paragraph("AI Readiness score", meta_label_style), Paragraph(f"{data.get('readinessScore', 0)}% Maturity", meta_val_style)],
        [Paragraph("AI Confidence Rating", meta_label_style), Paragraph(f"{data.get('confidenceScore', 'High AI Confidence')} ({data.get('confidencePercent', 0)}%)", meta_val_style)]
    ]
    
    meta_table = Table(meta_data, colWidths=[200, 300])
    meta_table.setStyle(TableStyle([
        ('BACKGROUND', (0,0), (-1,-1), slate_100),
        ('GRID', (0,0), (-1,-1), 0.5, colors.lightgrey),
        ('TOPPADDING', (0,0), (-1,-1), 8),
        ('BOTTOMPADDING', (0,0), (-1,-1), 8),
        ('LEFTPADDING', (0,0), (-1,-1), 12),
        ('RIGHTPADDING', (0,0), (-1,-1), 12),
    ]))
    story.append(meta_table)
    story.append(Spacer(1, 10))
    
    # Section: Key Document Properties (Dynamic Metadata)
    doc_metadata = data.get("documentMetadata", {})
    if doc_metadata:
        story.append(Paragraph("Key Document Properties", h2_style))
        pdf_meta_data = []
        for key, val in doc_metadata.items():
            pdf_meta_data.append([
                Paragraph(str(key), meta_label_style),
                Paragraph(str(val), meta_val_style)
            ])
        meta_table = Table(pdf_meta_data, colWidths=[200, 304])
        meta_table.setStyle(TableStyle([
            ('BACKGROUND', (0,0), (-1,-1), slate_100),
            ('GRID', (0,0), (-1,-1), 0.5, colors.lightgrey),
            ('TOPPADDING', (0,0), (-1,-1), 6),
            ('BOTTOMPADDING', (0,0), (-1,-1), 6),
            ('LEFTPADDING', (0,0), (-1,-1), 10),
            ('RIGHTPADDING', (0,0), (-1,-1), 10),
        ]))
        story.append(meta_table)
        story.append(Spacer(1, 10))

    # Section: Detailed Document Sections (Dynamic Sections)
    sections = data.get("sections", [])
    if sections:
        story.append(Paragraph("Detailed Document Sections", h2_style))
        for sec in sections:
            story.append(Paragraph(f"<b>{sec.get('title', 'Section')}</b>", meta_label_style))
            if sec.get("description"):
                story.append(Paragraph(sec.get("description"), body_style))
            
            for item in sec.get("items", []):
                story.append(Paragraph(f"• {item}", body_style))
            story.append(Spacer(1, 8))

    # Section: State-wise GST Details
    gst_list = data.get("gstList", [])
    if gst_list:
        story.append(Paragraph("State-wise GST Registration Details", h2_style))
        # Check if any registration item contains extended details
        has_extra = any(
            (item.get("arn") and item.get("arn") != "Not specified" and item.get("arn") != "Not found") or
            (item.get("pan") and item.get("pan") != "Not specified" and item.get("pan") != "Not found") or
            (item.get("tan") and item.get("tan") != "Not specified" and item.get("tan") != "Not found")
            for item in gst_list
        )
        
        if has_extra:
            gst_table_data = [
                [
                    Paragraph("<b>S.No.</b>", meta_label_style),
                    Paragraph("<b>State</b>", meta_label_style),
                    Paragraph("<b>Provisional ID / GSTIN</b>", meta_label_style),
                    Paragraph("<b>ARN</b>", meta_label_style),
                    Paragraph("<b>PAN</b>", meta_label_style),
                    Paragraph("<b>TAN</b>", meta_label_style),
                    Paragraph("<b>Place of Business</b>", meta_label_style)
                ]
            ]
            for idx, item in enumerate(gst_list, 1):
                gst_table_data.append([
                    Paragraph(str(idx), body_style),
                    Paragraph(item.get("state", ""), body_style),
                    Paragraph(item.get("gstin", ""), body_style),
                    Paragraph(item.get("arn") or "—", body_style),
                    Paragraph(item.get("pan") or "—", body_style),
                    Paragraph(item.get("tan") or "—", body_style),
                    Paragraph(item.get("placeOfBusiness") or "—", body_style)
                ])
            # Printable width is 504. Column widths sum to 504
            gst_table = Table(gst_table_data, colWidths=[24, 75, 95, 80, 60, 60, 110])
            gst_table.setStyle(TableStyle([
                ('GRID', (0,0), (-1,-1), 0.5, colors.lightgrey),
                ('BACKGROUND', (0,0), (-1,0), slate_100),
                ('VALIGN', (0,0), (-1,-1), 'TOP'),
                ('TOPPADDING', (0,0), (-1,-1), 5),
                ('BOTTOMPADDING', (0,0), (-1,-1), 5),
                ('LEFTPADDING', (0,0), (-1,-1), 5),
                ('RIGHTPADDING', (0,0), (-1,-1), 5),
            ]))
            story.append(gst_table)
        else:
            gst_table_data = [
                [
                    Paragraph("<b>S.No.</b>", meta_label_style),
                    Paragraph("<b>State</b>", meta_label_style),
                    Paragraph("<b>GST Registration Number (GSTIN)</b>", meta_label_style)
                ]
            ]
            for idx, item in enumerate(gst_list, 1):
                gst_table_data.append([
                    Paragraph(str(idx), body_style),
                    Paragraph(item.get("state", ""), body_style),
                    Paragraph(item.get("gstin", ""), body_style)
                ])
            gst_table = Table(gst_table_data, colWidths=[50, 150, 300])
            gst_table.setStyle(TableStyle([
                ('GRID', (0,0), (-1,-1), 0.5, colors.lightgrey),
                ('BACKGROUND', (0,0), (-1,0), slate_100),
                ('VALIGN', (0,0), (-1,-1), 'TOP'),
                ('TOPPADDING', (0,0), (-1,-1), 6),
                ('BOTTOMPADDING', (0,0), (-1,-1), 6),
                ('LEFTPADDING', (0,0), (-1,-1), 8),
                ('RIGHTPADDING', (0,0), (-1,-1), 8),
            ]))
            story.append(gst_table)
    else:
        story.append(Paragraph("No state-wise GST details found.", body_style))
        
    story.append(Spacer(1, 15))
    
    # Section: Compliance Verification Checklist
    story.append(Paragraph("Compliance Verification Checklist", h2_style))
    for item in data.get("complianceChecklist", []):
        checked_box = "[X]" if item.get("checked", True) else "[ ]"
        item_text = f"<b>{checked_box} {item.get('task', '')}</b> — <font color='grey'>{item.get('status', '')}</font>"
        story.append(Paragraph(item_text, checklist_style))
    story.append(Spacer(1, 15))
    
    # Section: Actionable tasks
    story.append(Paragraph("Actionable Tasks & Obligations", h2_style))
    
    tasks = data.get("tasks", [])
    if tasks:
        task_table_data = [
            [
                Paragraph("<b>Task Description</b>", meta_label_style),
                Paragraph("<b>Priority</b>", meta_label_style),
                Paragraph("<b>Due Date</b>", meta_label_style),
                Paragraph("<b>Source Clause Text</b>", meta_label_style)
            ]
        ]
        
        for t in tasks:
            task_table_data.append([
                Paragraph(t.get("task", ""), body_style),
                Paragraph(t.get("priority", "Medium"), body_style),
                Paragraph(t.get("dueDate") or "Not specified", body_style),
                Paragraph(t.get("sourceText", ""), body_style)
            ])
            
        task_table = Table(task_table_data, colWidths=[130, 60, 80, 230])
        task_table.setStyle(TableStyle([
            ('GRID', (0,0), (-1,-1), 0.5, colors.lightgrey),
            ('BACKGROUND', (0,0), (-1,0), slate_100),
            ('VALIGN', (0,0), (-1,-1), 'TOP'),
            ('TOPPADDING', (0,0), (-1,-1), 8),
            ('BOTTOMPADDING', (0,0), (-1,-1), 8),
            ('LEFTPADDING', (0,0), (-1,-1), 8),
            ('RIGHTPADDING', (0,0), (-1,-1), 8),
        ]))
        story.append(task_table)
    else:
        story.append(Paragraph("No actionable tasks found.", body_style))
        
    doc.build(story)
    buffer.seek(0)
    return buffer

def generate_csv(data: dict) -> io.BytesIO:
    """Generates a tabular CSV file representation containing both GST registrations and actionable tasks."""
    gst_list = data.get("gstList", [])
    tasks = data.get("tasks", [])
    csv_stream = io.BytesIO()
    
    # Write to a string stream then encode to bytes
    with io.StringIO() as string_io:
        if gst_list:
            has_extra = any(
                (item.get("arn") and item.get("arn") != "Not specified" and item.get("arn") != "Not found") or
                (item.get("pan") and item.get("pan") != "Not specified" and item.get("pan") != "Not found") or
                (item.get("tan") and item.get("tan") != "Not specified" and item.get("tan") != "Not found")
                for item in gst_list
            )
            
            string_io.write("--- STATE-WISE GST REGISTRATIONS ---\n")
            if has_extra:
                string_io.write("S.No.,State,Provisional ID / GSTIN,ARN,PAN,TAN,Principal Place of Business\n")
                for idx, item in enumerate(gst_list, 1):
                    state = item.get("state", "").replace('"', '""')
                    gstin = item.get("gstin", "").replace('"', '""')
                    arn = (item.get("arn") or "—").replace('"', '""')
                    pan = (item.get("pan") or "—").replace('"', '""')
                    tan = (item.get("tan") or "—").replace('"', '""')
                    place = (item.get("placeOfBusiness") or "—").replace('"', '""')
                    string_io.write(f'{idx},"{state}","{gstin}","{arn}","{pan}","{tan}","{place}"\n')
            else:
                string_io.write("S.No.,State,GST Registration Number (GSTIN)\n")
                for idx, item in enumerate(gst_list, 1):
                    state = item.get("state", "").replace('"', '""')
                    gstin = item.get("gstin", "").replace('"', '""')
                    string_io.write(f'{idx},"{state}","{gstin}"\n')
            string_io.write("\n")
            
        string_io.write("--- ACTIONABLE OBLIGATIONS & TASKS ---\n")
        string_io.write("Task,Priority,Due Date,Topic Category,AI Confidence %,Source Text Snippet\n")
        for t in tasks:
            task = t.get("task", "").replace('"', '""')
            priority = t.get("priority", "Medium").replace('"', '""')
            due = (t.get("dueDate") or "Not specified").replace('"', '""')
            topic = t.get("topic", "").replace('"', '""')
            conf = t.get("confidence", 0)
            source = t.get("sourceText", "").replace('"', '""')
            string_io.write(f'"{task}","{priority}","{due}","{topic}",{conf},"{source}"\n')
            
        csv_stream.write(string_io.getvalue().encode('utf-8'))
        
    csv_stream.seek(0)
    return csv_stream

def generate_md(data: dict) -> str:
    """Generates a beautifully structured Action Plan markdown document."""
    md = []
    md.append(f"# Taskify PDF - Document Intelligence Report")
    md.append(f"**Document Type:** {data.get('documentType', 'Tender')}")
    md.append(f"**Tender Number:** {data.get('tenderNumber', 'Not specified')}")
    md.append(f"**Submission Deadline:** {data.get('submissionDeadline', 'Not specified')}")
    md.append(f"**AI Readiness Score:** {data.get('readinessScore', 0)}% Maturity")
    md.append(f"**Extraction Confidence:** {data.get('confidenceScore', 'High AI Confidence')} ({data.get('confidencePercent', 0)}%)\n")
    
    # Section: Key Document Properties (Dynamic Metadata)
    doc_metadata = data.get("documentMetadata", {})
    if doc_metadata:
        md.append("## Key Document Properties")
        for key, val in doc_metadata.items():
            md.append(f"- **{key}:** {val}")
        md.append("")

    # Section: Detailed Document Sections (Dynamic Sections)
    sections = data.get("sections", [])
    if sections:
        md.append("## Detailed Document Sections")
        for sec in sections:
            md.append(f"### {sec.get('title', 'Section')}")
            if sec.get("description"):
                md.append(sec.get("description"))
            for item in sec.get("items", []):
                md.append(f"- {item}")
            md.append("")

    # Section: State-wise GST Registration Details
    gst_list = data.get("gstList", [])
    if gst_list:
        md.append("## State-wise GST Registration Details")
        has_extra = any(
            (item.get("arn") and item.get("arn") != "Not specified" and item.get("arn") != "Not found") or
            (item.get("pan") and item.get("pan") != "Not specified" and item.get("pan") != "Not found") or
            (item.get("tan") and item.get("tan") != "Not specified" and item.get("tan") != "Not found")
            for item in gst_list
        )
        if has_extra:
            md.append("| S.No. | State | Provisional ID / GSTIN | ARN | PAN | TAN | Place of Business |")
            md.append("|---|---|---|---|---|---|---|")
            for idx, item in enumerate(gst_list, 1):
                arn = item.get("arn") or "—"
                pan = item.get("pan") or "—"
                tan = item.get("tan") or "—"
                place = item.get("placeOfBusiness") or "—"
                md.append(f"| {idx} | {item.get('state', '')} | {item.get('gstin', '')} | {arn} | {pan} | {tan} | {place} |")
        else:
            md.append("| S.No. | State | GST Registration Number (GSTIN) |")
            md.append("|---|---|---|")
            for idx, item in enumerate(gst_list, 1):
                md.append(f"| {idx} | {item.get('state', '')} | {item.get('gstin', '')} |")
        md.append("")
    
    md.append(f"## Executive Summary")
    md.append(data.get("summary", "No summary available.") + "\n")
    
    md.append(f"## Compliance Verification Checklist")
    for item in data.get("complianceChecklist", []):
        chk = "[x]" if item.get("checked", True) else "[ ]"
        md.append(f"- {chk} **{item.get('task', '')}** ({item.get('status', '')})")
    md.append("")
    
    md.append(f"## Missing Inputs & Improvement Warnings")
    for warn in data.get("missingInputs", []):
        prefix = "⚠️" if warn.get("type") == "warning" else ("🛑" if warn.get("type") == "error" else "ℹ️")
        md.append(f"- {prefix} {warn.get('text', '')}")
    md.append("")
    
    md.append(f"## Actionable Tasks Table")
    md.append("| Task Description | Priority | Due Date | Topic Category | Bounding Source Quote |")
    md.append("|---|---|---|---|---|")
    for t in data.get("tasks", []):
        due = t.get("dueDate") or "Not specified"
        md.append(f"| {t.get('task', '')} | {t.get('priority', '')} | {due} | {t.get('topic', '')} | *\"{t.get('sourceText', '')}\"* |")
    md.append("")
    
    md.append(f"## Document Topics Overview")
    for top in data.get("topics", []):
        md.append(f"### {top.get('title', '')}")
        md.append(f"- *Description:* {top.get('description', '')}")
        md.append(f"- *Topic Extraction Confidence:* {top.get('confidence', 0)}%")
        md.append("")
        
    return "\n".join(md)
