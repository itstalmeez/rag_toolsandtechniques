from reportlab.lib import colors
from reportlab.lib.enums import TA_CENTER, TA_LEFT
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.units import inch
from reportlab.pdfbase.pdfmetrics import stringWidth
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle, PageBreak
from reportlab.pdfgen import canvas


OUTPUT = "/run/media/talmeez/f3e0b4c7-dfb9-4fb8-8a24-d4680c99d547/tools&techniques_project/RAGScope_Project_Report.pdf"
PAGE_W, PAGE_H = A4


def header_footer(pdf_canvas: canvas.Canvas, doc):
    pdf_canvas.saveState()
    pdf_canvas.setFillColor(colors.HexColor("#183528"))
    pdf_canvas.rect(0, 0, PAGE_W, 0.34 * inch, fill=1, stroke=0)
    pdf_canvas.setFillColor(colors.HexColor("#6F7D73"))
    pdf_canvas.setFont("Helvetica", 8)
    pdf_canvas.drawString(0.65 * inch, 0.55 * inch, "RAGScope  |  Project Overview")
    pdf_canvas.drawRightString(PAGE_W - 0.65 * inch, 0.55 * inch, str(doc.page))
    pdf_canvas.restoreState()


doc = SimpleDocTemplate(
    OUTPUT,
    pagesize=A4,
    rightMargin=0.65 * inch,
    leftMargin=0.65 * inch,
    topMargin=0.58 * inch,
    bottomMargin=0.58 * inch,
    title="RAGScope - Project Overview",
    author="RAGScope Development",
)

styles = getSampleStyleSheet()
styles.add(ParagraphStyle(name="CoverKicker", fontName="Helvetica-Bold", fontSize=10, leading=14, textColor=colors.HexColor("#AFC29F"), alignment=TA_CENTER, tracking=1.2))
styles.add(ParagraphStyle(name="CoverTitle", fontName="Helvetica-Bold", fontSize=32, leading=36, textColor=colors.HexColor("#183528"), alignment=TA_CENTER))
styles.add(ParagraphStyle(name="CoverSub", fontName="Helvetica", fontSize=13, leading=19, textColor=colors.HexColor("#607168"), alignment=TA_CENTER))
styles.add(ParagraphStyle(name="Section", fontName="Helvetica-Bold", fontSize=19, leading=23, textColor=colors.HexColor("#183528"), spaceBefore=4, spaceAfter=10))
styles.add(ParagraphStyle(name="Subsection", fontName="Helvetica-Bold", fontSize=12, leading=16, textColor=colors.HexColor("#355B45"), spaceBefore=7, spaceAfter=5))
styles.add(ParagraphStyle(name="BodyCustom", fontName="Helvetica", fontSize=9.5, leading=14, textColor=colors.HexColor("#405148"), spaceAfter=7))
styles.add(ParagraphStyle(name="BulletCustom", fontName="Helvetica", fontSize=9.5, leading=14, leftIndent=14, firstLineIndent=-8, textColor=colors.HexColor("#405148"), spaceAfter=4))
styles.add(ParagraphStyle(name="Small", fontName="Helvetica", fontSize=8.5, leading=12, textColor=colors.HexColor("#6F7D73")))

story = []

story.append(Spacer(1, 0.55 * inch))
story.append(Paragraph("INTERACTIVE EDUCATION PLATFORM", styles["CoverKicker"]))
story.append(Spacer(1, 0.18 * inch))
story.append(Paragraph("RAGScope", styles["CoverTitle"]))
story.append(Spacer(1, 0.1 * inch))
story.append(Paragraph("What I Built and the Problem It Solves", styles["CoverSub"]))
story.append(Spacer(1, 0.42 * inch))

cover_table = Table([
    [Paragraph("<b>Problem</b><br/>RAG concepts are often learned theoretically, while the stages of a real pipeline remain opaque.", styles["BodyCustom"]),
     Paragraph("<b>Response</b><br/>A transparent, interactive workspace that lets users observe document processing and retrieval.", styles["BodyCustom"])],
], colWidths=[3.08 * inch, 3.08 * inch])
cover_table.setStyle(TableStyle([
    ("BACKGROUND", (0, 0), (-1, -1), colors.HexColor("#EEF3EA")),
    ("BOX", (0, 0), (-1, -1), 0.7, colors.HexColor("#D8E1D3")),
    ("INNERGRID", (0, 0), (-1, -1), 0.7, colors.HexColor("#D8E1D3")),
    ("VALIGN", (0, 0), (-1, -1), "TOP"),
    ("LEFTPADDING", (0, 0), (-1, -1), 15),
    ("RIGHTPADDING", (0, 0), (-1, -1), 15),
    ("TOPPADDING", (0, 0), (-1, -1), 14),
    ("BOTTOMPADDING", (0, 0), (-1, -1), 14),
]))
story.append(cover_table)
story.append(Spacer(1, 0.38 * inch))
story.append(Paragraph("Project purpose", styles["Subsection"]))
story.append(Paragraph(
    "RAGScope is a web-based educational and experimentation platform for Retrieval-Augmented Generation "
    "(RAG). It connects theoretical ideas—chunking, embeddings, retrieval, context selection, and answer "
    "generation—with visible, interactive workflows.",
    styles["BodyCustom"],
))
story.append(Spacer(1, 0.12 * inch))
story.append(Paragraph("Prepared: 13 December 2026", styles["Small"]))

story.append(PageBreak())

story.append(Paragraph("1. Problem We Are Solving", styles["Section"]))
story.append(Paragraph(
    "Students and developers often understand individual RAG terms but cannot see how the components operate "
    "together. An embedding may be known as a numerical representation, yet it is unclear how that representation "
    "helps find useful passages. Likewise, chunk size, overlap, keyword matching, source traceability, and "
    "hallucination risk can remain abstract.",
    styles["BodyCustom"],
))

story.append(Paragraph("Learning gaps", styles["Subsection"]))
for text in [
    "Document text is difficult to relate to the retrieval process.",
    "Chunk size and overlap can appear to be arbitrary configuration values.",
    "Vector, BM25, and hybrid retrieval are usually explained separately, not compared.",
    "Learners cannot easily trace a generated answer back to supporting evidence.",
    "Retrieval misses and incomplete knowledge bases are underrepresented in basic demos.",
]:
    story.append(Paragraph("• " + text, styles["BulletCustom"]))

story.append(Paragraph("Project objective", styles["Subsection"]))
story.append(Paragraph(
    "Make RAG visible, testable, and accessible through a browser-based workspace. RAGScope should help a "
    "learner experiment with settings, inspect intermediate representations, and understand both successful "
    "retrieval and failure behavior.",
    styles["BodyCustom"],
))

story.append(Paragraph("Intended users", styles["Subsection"]))
story.append(Paragraph(
    "University students, AI and data-science learners, developers, researchers, and educators who need to "
    "move between RAG theory and practical system behavior.",
    styles["BodyCustom"],
))

story.append(PageBreak())

story.append(Paragraph("2. What RAGScope Was Changed Into", styles["Section"]))
story.append(Paragraph(
    "The previous RAG Explorer prototype was removed and replaced with a new RAGScope application. The redesign "
    "uses a dark-green workspace sidebar, cream and mint surfaces, an accessible dashboard, and a lab-oriented "
    "navigation model.",
    styles["BodyCustom"],
))

features = [
    ("Dashboard", "Document summary, model status, experiment metrics, and quick-start paths."),
    ("Chunking Lab", "Adjust chunk size and overlap and inspect generated passages."),
    ("Embedding Explorer", "Visualize text as vectors and compare nearest concepts."),
    ("Retrieval Lab", "Compare Vector, BM25, and Hybrid ranking modes."),
    ("RAG Workbench", "Upload a source document, ask a question, and view source-grounded output."),
    ("Pipeline Visualizer", "Animate the end-to-end stages from upload through answer."),
    ("Failure Detective", "Inspect common failures and practical corrective actions."),
    ("Experiments", "Review and organize saved experiment configurations."),
]

table_data = [[Paragraph("<b>Area</b>", styles["Small"]), Paragraph("<b>Purpose</b>", styles["Small"])]]
for name, purpose in features:
    table_data.append([Paragraph(name, styles["BodyCustom"]), Paragraph(purpose, styles["BodyCustom"])])

feature_table = Table(table_data, colWidths=[1.55 * inch, 4.61 * inch], repeatRows=1)
feature_table.setStyle(TableStyle([
    ("BACKGROUND", (0, 0), (-1, 0), colors.HexColor("#E5EDE1")),
    ("ROWBACKGROUNDS", (0, 1), (-1, -1), [colors.white, colors.HexColor("#F7F9F5")]),
    ("GRID", (0, 0), (-1, -1), 0.45, colors.HexColor("#DEE5DA")),
    ("VALIGN", (0, 0), (-1, -1), "TOP"),
    ("LEFTPADDING", (0, 0), (-1, -1), 8),
    ("RIGHTPADDING", (0, 0), (-1, -1), 8),
    ("TOPPADDING", (0, 0), (-1, -1), 7),
    ("BOTTOMPADDING", (0, 0), (-1, -1), 7),
]))
story.append(feature_table)

story.append(Spacer(1, 0.12 * inch))
story.append(Paragraph("Technology implemented", styles["Subsection"]))
story.append(Paragraph(
    "Frontend: React, TypeScript, Vite, Lucide icons, and responsive CSS. "
    "Backend foundation: Python and FastAPI. Planned retrieval components include Sentence Transformers "
    "(all-MiniLM-L6-v2), ChromaDB, BM25, hybrid retrieval, and an optional OpenAI-compatible model.",
    styles["BodyCustom"],
))

story.append(PageBreak())

story.append(Paragraph("3. RAGScope Workflow", styles["Section"]))

stages = [
    ("01", "Document Upload", "PDF, TXT, or Markdown enters the system."),
    ("02", "Text Extraction", "Readable text is collected from the uploaded document."),
    ("03", "Chunking", "Text is divided into smaller passages with configurable overlap."),
    ("04", "Embedding", "Chunks are represented numerically using all-MiniLM-L6-v2."),
    ("05", "Storage", "Vectors are indexed and text is prepared for BM25."),
    ("06", "Query", "The learner asks a natural-language question."),
    ("07", "Retrieval", "Vector, BM25, or hybrid search ranks relevant passages."),
    ("08", "Context Assembly", "The strongest passages are prepared as source context."),
    ("09", "Answer and Trace", "The model answers or the extractive fallback provides source text."),
]

stage_rows = [[Paragraph("<b>Step</b>", styles["Small"]), Paragraph("<b>Stage</b>", styles["Small"]), Paragraph("<b>What happens</b>", styles["Small"])]]
for num, name, detail in stages:
    stage_rows.append([Paragraph(num, styles["BodyCustom"]), Paragraph(name, styles["BodyCustom"]), Paragraph(detail, styles["BodyCustom"])])
stage_table = Table(stage_rows, colWidths=[0.45 * inch, 1.55 * inch, 4.16 * inch], repeatRows=1)
stage_table.setStyle(TableStyle([
    ("BACKGROUND", (0, 0), (-1, 0), colors.HexColor("#183528")),
    ("TEXTCOLOR", (0, 0), (-1, 0), colors.white),
    ("ROWBACKGROUNDS", (0, 1), (-1, -1), [colors.white, colors.HexColor("#F5F8F2")]),
    ("GRID", (0, 0), (-1, -1), 0.4, colors.HexColor("#DEE5DA")),
    ("VALIGN", (0, 0), (-1, -1), "MIDDLE"),
    ("LEFTPADDING", (0, 0), (-1, -1), 7),
    ("RIGHTPADDING", (0, 0), (-1, -1), 7),
    ("TOPPADDING", (0, 0), (-1, -1), 5),
    ("BOTTOMPADDING", (0, 0), (-1, -1), 5),
]))
story.append(stage_table)

story.append(Spacer(1, 0.14 * inch))
story.append(Paragraph("Retrieval modes", styles["Subsection"]))
story.append(Paragraph(
    "<b>Vector:</b> compares semantic meaning. <b>BM25:</b> compares keyword relevance. "
    "<b>Hybrid:</b> combines both approaches to benefit from semantic and lexical matching.",
    styles["BodyCustom"],
))

story.append(PageBreak())

story.append(Paragraph("4. API and Answer Behavior", styles["Section"]))
story.append(Paragraph(
    "A FastAPI API foundation was created for health checks, document upload, retrieval, and question answering.",
    styles["BodyCustom"],
))

api_table = [
    [Paragraph("<b>Endpoint</b>", styles["Small"]), Paragraph("<b>Role</b>", styles["Small"])],
    [Paragraph("GET /api/health", styles["BodyCustom"]), Paragraph("Reports API availability.", styles["BodyCustom"])],
    [Paragraph("POST /api/upload", styles["BodyCustom"]), Paragraph("Accepts PDF, TXT, or Markdown and extracts text.", styles["BodyCustom"])],
    [Paragraph("POST /api/retrieve", styles["BodyCustom"]), Paragraph("Returns ranked passages for a query.", styles["BodyCustom"])],
    [Paragraph("POST /api/ask", styles["BodyCustom"]), Paragraph("Generates a response or returns relevant source text.", styles["BodyCustom"])],
]
api_t = Table(api_table, colWidths=[2.0 * inch, 4.16 * inch], repeatRows=1)
api_t.setStyle(TableStyle([
    ("BACKGROUND", (0, 0), (-1, 0), colors.HexColor("#E5EDE1")),
    ("GRID", (0, 0), (-1, -1), 0.45, colors.HexColor("#DEE5DA")),
    ("VALIGN", (0, 0), (-1, -1), "TOP"),
    ("LEFTPADDING", (0, 0), (-1, -1), 8),
    ("RIGHTPADDING", (0, 0), (-1, -1), 8),
    ("TOPPADDING", (0, 0), (-1, -1), 7),
    ("BOTTOMPADDING", (0, 0), (-1, -1), 7),
]))
story.append(api_t)

story.append(Spacer(1, 0.16 * inch))
story.append(Paragraph("Answer fallback", styles["Subsection"]))
story.append(Paragraph(
    "The platform is usable without an external model. If no OpenAI-compatible API key is configured, RAGScope "
    "returns the most relevant extracted passages as an extractive response. When OPENAI_API_KEY is configured, "
    "OPENAI_BASE_URL and OPENAI_MODEL can be used to connect an OpenAI-compatible service.",
    styles["BodyCustom"],
))

story.append(Paragraph("Verification completed", styles["Subsection"]))
for text in [
    "npm run build completed successfully.",
    "The production dependency audit found zero vulnerabilities.",
    "Browser checks confirmed dashboard, lab navigation, retrieval, workbench, and answer interaction.",
    "A 390-pixel mobile viewport was checked for horizontal overflow.",
    "Desktop and mobile navigation behavior was tested.",
]:
    story.append(Paragraph("• " + text, styles["BulletCustom"]))

story.append(Paragraph("Current limitation", styles["Subsection"]))
story.append(Paragraph(
    "The browser demo currently presents carefully structured, illustrative results. Full production document "
    "indexing and model-backed retrieval require installing and running the Python dependencies; the interface "
    "also needs a persistent or serverless vector-store strategy for deployment.",
    styles["BodyCustom"],
))

story.append(PageBreak())

story.append(Paragraph("5. Deployment and Next Steps", styles["Section"]))
story.append(Paragraph("Vercel readiness", styles["Subsection"]))
story.append(Paragraph(
    "The project includes a Vite build configuration, vercel.json routing, and a serverless-compatible FastAPI "
    "entry point. The frontend builds to dist. Deployment requires pushing the repository to GitHub, importing "
    "it in Vercel, and selecting the generated configuration.",
    styles["BodyCustom"],
))

story.append(Paragraph("Recommended next implementation steps", styles["Subsection"]))
for text in [
    "Install Sentence Transformers, ChromaDB, and rank-bm25 in the deployment environment.",
    "Replace illustrative scores with real embedding and BM25 ranking.",
    "Add persistent document and vector storage appropriate for Vercel or an external database.",
    "Expose real Precision@K, Recall@K, MRR, and retrieval latency metrics.",
    "Add reranking and side-by-side retrieval comparisons.",
    "Add automated tests for upload, extraction, chunking, retrieval, and answer fallback.",
    "Add experiment persistence and exportable reports.",
]:
    story.append(Paragraph("• " + text, styles["BulletCustom"]))

story.append(Spacer(1, 0.18 * inch))
story.append(Paragraph("Outcome", styles["Subsection"]))
story.append(Paragraph(
    "RAGScope turns RAG from a collection of terms into a visible learning workflow. It provides a foundation "
    "for understanding, experimentation, source inspection, failure diagnosis, and future evaluation features.",
    styles["BodyCustom"],
))

doc.build(story, onFirstPage=header_footer, onLaterPages=header_footer)
print(OUTPUT)
