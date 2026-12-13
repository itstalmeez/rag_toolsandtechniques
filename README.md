# RAGScope

RAGScope is an interactive educational platform for exploring Retrieval-Augmented Generation.

## Run locally

```bash
npm install
npm run dev
```

The React app runs at `http://localhost:5173`.

For the FastAPI service:

```bash
python -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
uvicorn api.index:app --reload --port 8000
```

## Vercel deployment

The repository includes `vercel.json` for a Vite frontend and FastAPI serverless API.

1. Push the repository to GitHub.
2. Import it in Vercel.
3. Deploy with the defaults detected from `vercel.json`.

No environment variables are required for the extractive fallback. Optional OpenAI-compatible generation can use:

- `OPENAI_API_KEY`
- `OPENAI_BASE_URL` (defaults to `https://api.openai.com/v1`)
- `OPENAI_MODEL` (defaults to `gpt-4o-mini`)

## API

- `GET /api/health`
- `POST /api/upload`
- `POST /api/retrieve`
- `POST /api/ask`
