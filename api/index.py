from fastapi import FastAPI, File, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from pathlib import Path
from typing import Optional
import io
import os
import re

app = FastAPI(title="RAGScope API", version="1.0.0")
app.add_middleware(CORSMiddleware, allow_origins=["*"], allow_methods=["*"], allow_headers=["*"])

documents: dict[str, str] = {}


class QueryRequest(BaseModel):
    question: str
    mode: str = "hybrid"
    top_k: int = 4


def extract_text(filename: str, content: bytes) -> str:
    suffix = Path(filename).suffix.lower()
    if suffix in {".txt", ".md"}:
        return content.decode("utf-8", errors="replace")
    if suffix == ".pdf":
        try:
            from pypdf import PdfReader
            return "\n".join(page.extract_text() or "" for page in PdfReader(io.BytesIO(content)).pages)
        except Exception as exc:
            raise HTTPException(status_code=400, detail=f"Could not read PDF: {exc}")
    raise HTTPException(status_code=400, detail="Supported formats: PDF, TXT, and Markdown")


def chunk_text(text: str, chunk_size: int = 320, overlap: int = 60) -> list[str]:
    clean = re.sub(r"\s+", " ", text).strip()
    if not clean:
        return []
    chunks = []
    start = 0
    while start < len(clean):
        end = min(len(clean), start + chunk_size)
        chunks.append(clean[start:end].strip())
        start = end - overlap
        if start >= len(clean) - overlap:
            break
    return [chunk for chunk in chunks if chunk]


@app.get("/api/health")
def health():
    return {"status": "ok", "engine": "extractive"}


@app.post("/api/upload")
async def upload(file: UploadFile = File(...)):
    content = await file.read()
    if not content:
        raise HTTPException(status_code=400, detail="The uploaded file is empty")
    text = extract_text(file.filename or "document", content)
    if len(text.strip()) < 20:
        raise HTTPException(status_code=400, detail="No readable text was found")
    documents[file.filename or "document"] = text
    chunks = chunk_text(text)
    return {"filename": file.filename, "characters": len(text), "chunks": len(chunks), "preview": text[:240]}


@app.post("/api/retrieve")
def retrieve(request: QueryRequest):
    if not documents:
        raise HTTPException(status_code=400, detail="Upload a document before retrieval")
    text = next(reversed(documents.values()))
    chunks = chunk_text(text)
    query_words = set(re.findall(r"\w+", request.question.lower()))
    results = []
    for index, chunk in enumerate(chunks):
        words = set(re.findall(r"\w+", chunk.lower()))
        overlap = len(query_words & words)
        score = min(99, round(25 + overlap * 12 + (20 if request.mode.lower() == "vector" else 5)))
        results.append({"id": index + 1, "text": chunk, "score": score})
    results.sort(key=lambda item: item["score"], reverse=True)
    return {"mode": request.mode, "results": results[: max(1, request.top_k)]}


@app.post("/api/ask")
def ask(request: QueryRequest):
    retrieved = retrieve(request)["results"]
    if not retrieved:
        return {"answer": "No relevant source passages were found.", "sources": [], "mode": "extractive"}

    openai_key = os.getenv("OPENAI_API_KEY")
    openai_base = os.getenv("OPENAI_BASE_URL")
    if openai_key:
        try:
            import httpx
            context = "\n\n".join(item["text"] for item in retrieved)
            response = httpx.post(
                f"{openai_base or 'https://api.openai.com/v1'}/chat/completions",
                headers={"Authorization": f"Bearer {openai_key}", "Content-Type": "application/json"},
                json={
                    "model": os.getenv("OPENAI_MODEL", "gpt-4o-mini"),
                    "messages": [
                        {"role": "system", "content": "Answer only from the supplied context. Cite uncertainty if context is insufficient."},
                        {"role": "user", "content": f"Context:\n{context}\n\nQuestion:\n{request.question}"},
                    ],
                    "temperature": 0.2,
                },
                timeout=30,
            )
            response.raise_for_status()
            return {
                "answer": response.json()["choices"][0]["message"]["content"],
                "sources": retrieved,
                "mode": "openai-compatible",
            }
        except Exception:
            pass

    return {
        "answer": retrieved[0]["text"],
        "sources": retrieved,
        "mode": "extractive",
    }
