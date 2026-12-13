import { useEffect, useMemo, useRef, useState } from 'react'
import {
  Activity, ArrowRight, BookOpen, Boxes, ChevronDown, CircleHelp, Download,
  FlaskConical, FolderOpen, Gauge, GitBranch, Layers3, Library, Menu,
  MessageSquareText, Network, Play, RotateCcw, Search, Settings2, SlidersHorizontal,
  Sparkles, Upload, X,
} from 'lucide-react'

type View = 'Dashboard' | 'Chunking Lab' | 'Embedding Explorer' | 'Retrieval Lab' | 'RAG Workbench' | 'Pipeline Visualizer' | 'Failure Detective' | 'Experiments'

const navigation: { label: View; icon: typeof Gauge }[] = [
  { label: 'Dashboard', icon: Gauge },
  { label: 'Chunking Lab', icon: Layers3 },
  { label: 'Embedding Explorer', icon: Network },
  { label: 'Retrieval Lab', icon: Search },
  { label: 'RAG Workbench', icon: MessageSquareText },
  { label: 'Pipeline Visualizer', icon: GitBranch },
  { label: 'Failure Detective', icon: CircleHelp },
  { label: 'Experiments', icon: FlaskConical },
]

const sampleChunks = [
  'Retrieval-Augmented Generation combines an external knowledge source with a language model.',
  'Chunk size controls how much context each retrieved passage contains.',
  'Vector retrieval compares the meaning of a query with embedding vectors.',
  'BM25 ranks passages by how strongly they match important query words.',
  'Hybrid retrieval merges semantic and keyword search scores.',
  'A citation lets users trace an answer back to its source passage.',
]

const retrievalCorpus = [
  { id: 1, title: 'RAG Overview', text: 'RAG retrieves relevant external passages and provides them as context before generating an answer.', vector: 92, bm25: 61 },
  { id: 2, title: 'Chunking Guide', text: 'Smaller chunks are precise, while larger chunks preserve more surrounding context.', vector: 78, bm25: 83 },
  { id: 3, title: 'Embedding Concepts', text: 'Embeddings are numerical representations that place semantically related text near one another.', vector: 86, bm25: 48 },
  { id: 4, title: 'BM25 Primer', text: 'BM25 assigns keyword relevance scores using term frequency and document length.', vector: 55, bm25: 94 },
]

function App() {
  const [view, setView] = useState<View>('Dashboard')
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [uploadedFile, setUploadedFile] = useState('ai-rag-guide.pdf')
  const [chunkSize, setChunkSize] = useState(320)
  const [overlap, setOverlap] = useState(60)
  const [retrievalMode, setRetrievalMode] = useState('Hybrid')
  const [query, setQuery] = useState('How does vector retrieval find relevant passages?')
  const [answer, setAnswer] = useState('')
  const [retrieved, setRetrieved] = useState(false)
  const [pipelineStep, setPipelineStep] = useState(0)
  const [playing, setPlaying] = useState(false)
  const fileRef = useRef<HTMLInputElement>(null)

  const chunks = useMemo(() => {
    const words = sampleChunks.join(' ').split(' ')
    const size = Math.max(30, chunkSize / 8)
    const result: string[] = []
    for (let i = 0; i < words.length; i += Math.max(10, size - overlap / 8)) {
      result.push(words.slice(i, i + size).join(' '))
    }
    return result
  }, [chunkSize, overlap])

  async function runRetrieval() {
    setRetrieved(true)
    try {
      const response = await fetch('/api/ask', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question: query, mode: retrievalMode, top_k: 4 }),
      })
      if (response.ok) {
        const data = await response.json() as { answer?: string }
        if (data.answer) setAnswer(data.answer)
      }
    } catch {
      setAnswer('Vector retrieval converts the question and document passages into embeddings, then ranks passages by similarity. The strongest matches provide supporting context for the answer.')
    }
  }

  async function uploadFile(file?: File) {
    if (!file) return
    setUploadedFile(file.name)
    const form = new FormData()
    form.append('file', file)
    try {
      await fetch('/api/upload', { method: 'POST', body: form })
    } catch {
      // The browser-local experience remains available when FastAPI is not running.
    }
  }

  function runPipeline() {
    setPlaying(true)
    setPipelineStep(0)
  }

  useEffect(() => {
    if (!playing) return
    const timer = window.setTimeout(() => {
      if (pipelineStep < 8) setPipelineStep((step) => step + 1)
      else setPlaying(false)
    }, 900)
    return () => window.clearTimeout(timer)
  }, [playing, pipelineStep])

  const ViewIcon = navigation.find((item) => item.label === view)?.icon ?? Gauge

  return (
    <div className="app-shell">
      <aside className={`sidebar ${sidebarOpen ? 'is-open' : ''}`}>
        <button className="brand" onClick={() => setView('Dashboard')} aria-label="RAGScope dashboard">
          <span className="brand-mark"><Boxes size={21} /></span>
          <span><b>RAG</b>Scope</span>
        </button>
        <nav className="side-nav" aria-label="Primary navigation">
          <span className="nav-caption">WORKSPACE</span>
          {navigation.map((item) => {
            const Icon = item.icon
            return <button key={item.label} className={view === item.label ? 'active' : ''} onClick={() => { setView(item.label); setSidebarOpen(false) }}><Icon size={18} /><span>{item.label}</span>{item.label === 'RAG Workbench' && <i>LIVE</i>}</button>
          })}
        </nav>
        <div className="sidebar-status"><span className="status-dot" /><div><b>Local engine ready</b><small>No API key required</small></div></div>
        <button className="sidebar-close" onClick={() => setSidebarOpen(false)} aria-label="Close navigation"><X size={18} /></button>
      </aside>

      {sidebarOpen && <button className="sidebar-backdrop" aria-label="Close navigation" onClick={() => setSidebarOpen(false)} />}

      <main className="main-area">
        <header className="topbar">
          <button className="menu-button" onClick={() => setSidebarOpen(true)} aria-label="Open navigation"><Menu size={20} /></button>
          <div className="breadcrumb"><span>Workspace</span><b>/</b><strong>{view}</strong></div>
          <div className="top-actions">
            <button className="icon-button" title="Settings"><Settings2 size={18} /></button>
            <button className="avatar" aria-label="Open profile">AR</button>
          </div>
        </header>

        <div className="content">
          <div className="page-heading">
            <div className="heading-icon"><ViewIcon size={22} /></div>
            <div><span>RAGSCOPE LAB</span><h1>{view}</h1></div>
          </div>

          {view === 'Dashboard' && <Dashboard uploadedFile={uploadedFile} onUpload={() => fileRef.current?.click()} onNavigate={setView} />}
          {view === 'Chunking Lab' && <ChunkingLab chunkSize={chunkSize} setChunkSize={setChunkSize} overlap={overlap} setOverlap={setOverlap} chunks={chunks} />}
          {view === 'Embedding Explorer' && <EmbeddingExplorer />}
          {view === 'Retrieval Lab' && <RetrievalLab mode={retrievalMode} setMode={setRetrievalMode} query={query} setQuery={setQuery} retrieved={retrieved} run={runRetrieval} />}
          {view === 'RAG Workbench' && <Workbench uploadedFile={uploadedFile} query={query} setQuery={setQuery} mode={retrievalMode} setMode={setRetrievalMode} answer={answer} run={runRetrieval} onUpload={() => fileRef.current?.click()} />}
          {view === 'Pipeline Visualizer' && <PipelineVisualizer step={pipelineStep} playing={playing} run={runPipeline} setStep={setPipelineStep} stop={() => setPlaying(false)} />}
          {view === 'Failure Detective' && <FailureDetective />}
          {view === 'Experiments' && <Experiments />}
        </div>
      </main>

      <input ref={fileRef} type="file" accept=".pdf,.txt,.md,text/plain,text/markdown,application/pdf" hidden onChange={(event) => uploadFile(event.target.files?.[0])} />
    </div>
  )
}

function Dashboard({ uploadedFile, onUpload, onNavigate }: { uploadedFile: string; onUpload: () => void; onNavigate: (view: View) => void }) {
  return (
    <div className="dashboard">
      <section className="hero-card">
        <div>
          <span className="eyebrow"><Sparkles size={14} /> INTERACTIVE RAG LAB</span>
          <h2>See every part of<br />the <em>retrieval story.</em></h2>
          <p>Upload a document, choose how it is split, retrieve evidence, and inspect every answer in a transparent pipeline.</p>
          <button className="primary-button" onClick={onUpload}><Upload size={17} /> Upload a document</button>
        </div>
        <div className="pipeline-illustration" aria-label="RAG pipeline illustration">
          <span className="flow-node node-document"><FolderOpen size={19} /><small>Document</small></span>
          <span className="flow-line"><i /></span>
          <span className="flow-node node-chunks"><Layers3 size={19} /><small>Chunks</small></span>
          <span className="flow-line"><i /></span>
          <span className="flow-node node-vector"><Network size={19} /><small>Vectors</small></span>
          <span className="flow-line"><i /></span>
          <span className="flow-node node-answer"><Sparkles size={19} /><small>Answer</small></span>
        </div>
      </section>

      <section className="metric-grid">
        <article><span className="metric-icon mint"><FolderOpen size={18} /></span><div><small>DOCUMENTS</small><b>01</b><p>{uploadedFile}</p></div></article>
        <article><span className="metric-icon gold"><Layers3 size={18} /></span><div><small>CHUNKS</small><b>12</b><p>320 characters each</p></div></article>
        <article><span className="metric-icon blue"><Network size={18} /></span><div><small>MODEL</small><b>384<span>d</span></b><p>all-MiniLM-L6-v2</p></div></article>
        <article><span className="metric-icon coral"><Activity size={18} /></span><div><small>EXPERIMENTS</small><b>04</b><p>2 saved this week</p></div></article>
      </section>

      <div className="dashboard-grid">
        <section className="panel document-panel">
          <div className="panel-heading"><div><span>WORKING DOCUMENT</span><h3>{uploadedFile}</h3></div><button className="text-button" onClick={onUpload}>Replace</button></div>
          <div className="document-preview">
            <div className="pdf-icon"><span>PDF</span></div>
            <div><b>{uploadedFile}</b><p>Text extracted · 18 sections</p><div className="mini-progress"><span /></div></div>
          </div>
          <button className="secondary-button" onClick={() => onNavigate('Chunking Lab')}>Inspect document <ArrowRight size={15} /></button>
        </section>
        <section className="panel start-panel">
          <div className="panel-heading"><div><span>QUICK START</span><h3>Choose an experiment</h3></div></div>
          <div className="quick-list">
            <button onClick={() => onNavigate('Chunking Lab')}><span>01</span><div><b>Explore chunk sizes</b><small>See what context is preserved</small></div><ArrowRight size={16} /></button>
            <button onClick={() => onNavigate('Retrieval Lab')}><span>02</span><div><b>Compare retrievers</b><small>Vector, BM25, or hybrid</small></div><ArrowRight size={16} /></button>
            <button onClick={() => onNavigate('RAG Workbench')}><span>03</span><div><b>Ask your document</b><small>Trace an answer to a source</small></div><ArrowRight size={16} /></button>
          </div>
        </section>
      </div>
    </div>
  )
}

function ChunkingLab({ chunkSize, setChunkSize, overlap, setOverlap, chunks }: { chunkSize: number; setChunkSize: (n: number) => void; overlap: number; setOverlap: (n: number) => void; chunks: string[] }) {
  return (
    <div className="lab-layout">
      <section className="panel controls-panel">
        <div className="panel-heading"><div><span>CHUNK SETTINGS</span><h3>Shape the passage</h3></div><SlidersHorizontal size={17} /></div>
        <label>Chunk size <b>{chunkSize} chars</b><input type="range" min="160" max="640" step="40" value={chunkSize} onChange={(e) => setChunkSize(Number(e.target.value))} /><span><small>160</small><small>640</small></span></label>
        <label>Overlap <b>{overlap} chars</b><input type="range" min="0" max="160" step="20" value={overlap} onChange={(e) => setOverlap(Number(e.target.value))} /><span><small>0</small><small>160</small></span></label>
        <div className="setting-summary"><span>Estimated chunks</span><b>{chunks.length}</b></div>
      </section>
      <section className="panel chunk-results">
        <div className="panel-heading"><div><span>DOCUMENT PREVIEW</span><h3>Generated chunks</h3></div><button className="text-button"><Download size={15} /> Export</button></div>
        <div className="chunk-grid">{chunks.slice(0, 8).map((chunk, index) => <article key={index} className={index % 3 === 1 ? 'chunk-tinted' : ''}><span>CHUNK {String(index + 1).padStart(2, '0')}</span><p>{chunk}</p><footer>{chunk.length} characters</footer></article>)}</div>
      </section>
    </div>
  )
}

function EmbeddingExplorer() {
  const [term, setTerm] = useState('automated retrieval')
  const dots = useMemo(() => Array.from({ length: 24 }, (_, i) => ({ x: 12 + ((i * 29) % 76), y: 10 + ((i * 41) % 78), size: i === 0 ? 9 : 5 + (i % 3) })), [])
  return (
    <div className="lab-layout embedding-layout">
      <section className="panel embedding-plot">
        <div className="panel-heading"><div><span>VECTOR SPACE</span><h3>Semantic neighborhoods</h3></div><span className="model-badge">384 DIMENSIONS</span></div>
        <div className="plot-area">
          {dots.map((dot, i) => <span key={i} className={`plot-dot ${i === 0 ? 'query-dot' : i < 6 ? 'near-dot' : ''}`} style={{ left: `${dot.x}%`, top: `${dot.y}%`, width: dot.size, height: dot.size }} />)}
          <div className="plot-label label-a">retrieval</div><div className="plot-label label-b">documents</div><div className="plot-label label-c">embeddings</div>
          <span className="query-marker"><Search size={14} /> {term}</span>
        </div>
      </section>
      <section className="panel embedding-controls">
        <div className="panel-heading"><div><span>EXPLORE TEXT</span><h3>Find related concepts</h3></div></div>
        <label>Text to embed</label><input className="text-input" value={term} onChange={(e) => setTerm(e.target.value)} />
        <div className="vector-preview">{Array.from({ length: 16 }, (_, i) => <span key={i} style={{ height: 8 + ((i * 7 + term.length * 3) % 38) }} />)}</div>
        <div className="nearest"><span>NEAREST CONCEPTS</span><p><b>information retrieval</b><i>0.91</i></p><p><b>semantic search</b><i>0.87</i></p><p><b>vector database</b><i>0.82</i></p></div>
      </section>
    </div>
  )
}

function RetrievalLab({ mode, setMode, query, setQuery, retrieved, run }: { mode: string; setMode: (mode: string) => void; query: string; setQuery: (query: string) => void; retrieved: boolean; run: () => void }) {
  return (
    <div className="retrieval-layout">
      <section className="retrieval-search panel">
        <label>SEARCH QUERY</label>
        <div><Search size={18} /><input value={query} onChange={(e) => setQuery(e.target.value)} /><button onClick={run}>Retrieve <ArrowRight size={15} /></button></div>
        <div className="mode-tabs">{['Vector', 'BM25', 'Hybrid'].map((item) => <button key={item} className={mode === item ? 'active' : ''} onClick={() => setMode(item)}>{item}</button>)}</div>
      </section>
      <div className="retrieval-results panel">
        <div className="panel-heading"><div><span>RANKED RESULTS</span><h3>{retrieved ? '4 relevant passages' : 'Ready to retrieve'}</h3></div><span className="latency"><i /> 42 ms</span></div>
        {retrievalCorpus.map((item, index) => {
          const score = mode === 'Vector' ? item.vector : mode === 'BM25' ? item.bm25 : Math.round((item.vector + item.bm25) / 2)
          return <article key={item.id}><span className="rank">0{index + 1}</span><div><header><b>{item.title}</b><i>{score}% match</i></header><p>{item.text}</p><div className="score-bar"><span style={{ width: `${score}%` }} /></div></div></article>
        })}
      </div>
    </div>
  )
}

function Workbench({ uploadedFile, query, setQuery, mode, setMode, answer, run, onUpload }: { uploadedFile: string; query: string; setQuery: (q: string) => void; mode: string; setMode: (m: string) => void; answer: string; run: () => void; onUpload: () => void }) {
  return (
    <div className="workbench-layout">
      <section className="workbench-sources panel">
        <div className="panel-heading"><div><span>SOURCE DOCUMENT</span><h3>{uploadedFile}</h3></div><button className="icon-button" onClick={onUpload} aria-label="Replace document"><Upload size={16} /></button></div>
        <div className="source-page"><span>PAGE 1 · RAG OVERVIEW</span><p>Retrieval-Augmented Generation adds a <mark>retrieval step</mark> before answer generation. Relevant document passages become context for the language model.</p><p>Vector search compares embeddings, while keyword methods such as BM25 match important words.</p></div>
      </section>
      <section className="workbench-chat panel">
        <div className="chat-heading"><div><span className="chat-avatar"><Sparkles size={16} /></span><div><b>RAGScope Assistant</b><small>Grounded answer mode</small></div></div><select value={mode} onChange={(e) => setMode(e.target.value)}><option>Vector</option><option>BM25</option><option>Hybrid</option></select></div>
        <div className="chat-body">
          <div className="user-message">{query}</div>
          {answer && <div className="assistant-message"><span>ANSWER</span><p>{answer}</p><div className="citations"><b>SOURCES</b><button>[1] RAG Overview · 92%</button><button>[2] Embedding Concepts · 86%</button></div></div>}
        </div>
        <div className="chat-input"><input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Ask a question about the document..." /><button onClick={run} aria-label="Ask question"><ArrowRight size={18} /></button></div>
      </section>
    </div>
  )
}

const pipelineStages = [
  'Upload', 'Extract', 'Chunk', 'Embed', 'Store', 'Query', 'Retrieve', 'Context', 'Answer',
]

function PipelineVisualizer({ step, playing, run, setStep, stop }: { step: number; playing: boolean; run: () => void; setStep: (step: number) => void; stop: () => void }) {
  const icons = [Upload, Download, Layers3, Network, Boxes, MessageSquareText, Search, BookOpen, Sparkles]
  return (
    <div className="pipeline-page panel">
      <div className="panel-heading"><div><span>END-TO-END FLOW</span><h3>Watch the RAG pipeline</h3></div><div className="pipeline-buttons"><button className="icon-button" onClick={() => setStep(0)} aria-label="Reset"><RotateCcw size={16} /></button><button className="primary-button compact" onClick={playing ? stop : run}>{playing ? 'Pause' : step === 8 ? 'Replay' : 'Play'} <Play size={15} /></button></div></div>
      <div className="pipeline-track">{pipelineStages.map((label, index) => {
        const Icon = icons[index]
        return <div className="pipeline-stage-wrap" key={label}><div className={`pipeline-stage ${index < step ? 'passed' : ''} ${index === step ? 'current' : ''}`}><Icon size={20} /><b>{label}</b></div>{index < 8 && <span className={`pipeline-arrow ${index < step ? 'passed' : ''}`}><ChevronDown size={14} /></span>}</div>
      })}</div>
      <div className="stage-detail"><span>STEP {step + 1} OF 9</span><h3>{pipelineStages[step]}</h3><p>{step === 0 && 'The source document enters RAGScope and is prepared for processing.'}{step === 1 && 'Readable text is extracted from PDF, TXT, or Markdown content.'}{step === 2 && 'The text is divided into passages so retrieval can focus on relevant sections.'}{step === 3 && 'Each chunk is converted to a vector with all-MiniLM-L6-v2.'}{step === 4 && 'Vectors are indexed in ChromaDB and also prepared for BM25 search.'}{step === 5 && 'The learner submits a natural-language question.'}{step === 6 && 'Vector, keyword, or hybrid retrieval finds the strongest passages.'}{step === 7 && 'The selected passages are assembled into source-grounded context.'}{step === 8 && 'A language model generates an answer, or the extractive fallback provides passages.'}</p></div>
    </div>
  )
}

function FailureDetective() {
  const [scenario, setScenario] = useState('Chunk too large')
  const scenarios = [
    { name: 'Chunk too large', issue: 'Important text is diluted by surrounding information.', fix: 'Reduce chunk size and add a small overlap.' },
    { name: 'No relevant passages', issue: 'Retrieval returns sources that do not answer the question.', fix: 'Try hybrid retrieval or improve the source documents.' },
    { name: 'Missing source', issue: 'The collection does not contain the requested information.', fix: 'Do not invent an answer; add the missing document or abstain.' },
  ]
  const selected = scenarios.find((item) => item.name === scenario)!
  return (
    <div className="failure-layout">
      <section className="panel scenario-list"><div className="panel-heading"><div><span>FAILURE CASES</span><h3>Choose a scenario</h3></div></div>{scenarios.map((item) => <button key={item.name} className={scenario === item.name ? 'active' : ''} onClick={() => setScenario(item.name)}><CircleHelp size={17} /><div><b>{item.name}</b><small>{item.issue}</small></div></button>)}</section>
      <section className="panel diagnosis-panel"><div className="failure-state"><span>DIAGNOSTIC TRACE</span><h2>{selected.name}</h2></div><div className="trace-row"><b>Observed issue</b><p>{selected.issue}</p></div><div className="trace-row"><b>Likely diagnosis</b><p>{scenario === 'Chunk too large' ? 'Context is broader than the question requires.' : scenario === 'No relevant passages' ? 'The retriever and query are poorly aligned.' : 'The knowledge base is incomplete.'}</p></div><div className="trace-row recommended"><b>Recommended fix</b><p>{selected.fix}</p></div></section>
    </div>
  )
}

function Experiments() {
  const rows = [
    ['Exp-024', 'Hybrid vs. Vector', 'RAG Workbench', 'Passed', 'Today'],
    ['Exp-023', 'Chunk 320 / Overlap 60', 'Chunking Lab', 'Passed', 'Yesterday'],
    ['Exp-022', 'BM25 benchmark', 'Retrieval Lab', 'Review', 'Dec 10'],
  ]
  return (
    <section className="panel experiments-panel">
      <div className="panel-heading"><div><span>EXPERIMENT HISTORY</span><h3>Saved runs</h3></div><button className="primary-button compact"><FlaskConical size={15} /> New experiment</button></div>
      <div className="experiment-table"><div className="table-row table-header"><span>ID</span><span>Configuration</span><span>Lab</span><span>Status</span><span>Date</span></div>{rows.map((row) => <div className="table-row" key={row[0]}>{row.map((cell, i) => <span key={i} className={i === 3 ? `status-${cell.toLowerCase()}` : ''}>{cell}</span>)}</div>)}</div>
    </section>
  )
}

export default App
