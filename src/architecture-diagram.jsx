import { useState, useEffect, useRef } from "react";

const COLORS = {
  bg: "#0a0e1a",
  surface: "#111827",
  surfaceLight: "#1a2236",
  border: "#2a3654",
  borderActive: "#3b82f6",
  text: "#e2e8f0",
  textMuted: "#8892a8",
  textDim: "#5a6480",
  accent: "#3b82f6",
  accentGlow: "rgba(59,130,246,0.15)",
  green: "#10b981",
  greenGlow: "rgba(16,185,129,0.15)",
  purple: "#8b5cf6",
  purpleGlow: "rgba(139,92,246,0.15)",
  orange: "#f59e0b",
  orangeGlow: "rgba(245,158,11,0.15)",
  pink: "#ec4899",
  pinkGlow: "rgba(236,72,153,0.15)",
  cyan: "#06b6d4",
  cyanGlow: "rgba(6,182,212,0.15)",
  red: "#ef4444",
  redGlow: "rgba(239,68,68,0.15)",
};

const LAYERS = [
  { id: "full", label: "Full System", icon: "◈" },
  { id: "frontend", label: "Frontend", icon: "◧" },
  { id: "backend", label: "Backend", icon: "⚙" },
  { id: "ai", label: "AI Layer", icon: "◉" },
  { id: "data", label: "Data Layer", icon: "▤" },
  { id: "pipeline", label: "Pipeline Flow", icon: "→" },
];

const FadeIn = ({ children, delay = 0, style = {} }) => {
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const t = setTimeout(() => setVisible(true), delay);
    return () => clearTimeout(t);
  }, [delay]);
  return (
    <div
      style={{
        opacity: visible ? 1 : 0,
        transform: visible ? "translateY(0)" : "translateY(12px)",
        transition: "opacity 0.5s ease, transform 0.5s ease",
        ...style,
      }}
    >
      {children}
    </div>
  );
};

const Box = ({ title, items, color, glow, icon, x, y, w, h, subtitle, onClick, small }) => (
  <g
    style={{ cursor: onClick ? "pointer" : "default" }}
    onClick={onClick}
  >
    <rect
      x={x} y={y} width={w} height={h} rx={8}
      fill={COLORS.surface}
      stroke={color}
      strokeWidth={1.5}
      filter={`drop-shadow(0 0 8px ${glow})`}
    />
    <rect
      x={x} y={y} width={w} height={28} rx={8}
      fill={color}
      opacity={0.15}
    />
    <rect
      x={x} y={y + 24} width={w} height={4}
      fill="none"
    />
    {icon && (
      <text x={x + 10} y={y + 18} fill={color} fontSize={12} fontFamily="monospace">
        {icon}
      </text>
    )}
    <text
      x={x + (icon ? 26 : 10)} y={y + 18}
      fill={color} fontSize={small ? 11 : 12}
      fontWeight="600" fontFamily="'JetBrains Mono', monospace"
    >
      {title}
    </text>
    {subtitle && (
      <text x={x + 10} y={y + 40} fill={COLORS.textMuted} fontSize={9} fontFamily="monospace">
        {subtitle}
      </text>
    )}
    {items && items.map((item, i) => (
      <text
        key={i}
        x={x + 14}
        y={y + (subtitle ? 54 : 42) + i * 16}
        fill={COLORS.textMuted}
        fontSize={10}
        fontFamily="'JetBrains Mono', monospace"
      >
        <tspan fill={COLORS.textDim}>▸ </tspan>{item}
      </text>
    ))}
  </g>
);

const Arrow = ({ x1, y1, x2, y2, color = COLORS.textDim, dashed, label, labelOffset }) => {
  const midX = (x1 + x2) / 2;
  const midY = (y1 + y2) / 2;
  return (
    <g>
      <defs>
        <marker
          id={`arrow-${color.replace("#", "")}`}
          markerWidth="8" markerHeight="6" refX="8" refY="3" orient="auto"
        >
          <polygon points="0 0, 8 3, 0 6" fill={color} opacity={0.7} />
        </marker>
      </defs>
      <line
        x1={x1} y1={y1} x2={x2} y2={y2}
        stroke={color} strokeWidth={1.2}
        strokeDasharray={dashed ? "4,4" : "none"}
        markerEnd={`url(#arrow-${color.replace("#", "")})`}
        opacity={0.6}
      />
      {label && (
        <text
          x={midX + (labelOffset?.x || 0)}
          y={midY + (labelOffset?.y || -6)}
          fill={COLORS.textDim} fontSize={8}
          fontFamily="monospace" textAnchor="middle"
        >
          {label}
        </text>
      )}
    </g>
  );
};

const CurvedArrow = ({ x1, y1, x2, y2, color = COLORS.textDim, label, cx, cy }) => {
  const controlX = cx || (x1 + x2) / 2;
  const controlY = cy || Math.min(y1, y2) - 30;
  return (
    <g>
      <defs>
        <marker
          id={`carrow-${color.replace("#", "")}`}
          markerWidth="8" markerHeight="6" refX="8" refY="3" orient="auto"
        >
          <polygon points="0 0, 8 3, 0 6" fill={color} opacity={0.7} />
        </marker>
      </defs>
      <path
        d={`M${x1},${y1} Q${controlX},${controlY} ${x2},${y2}`}
        fill="none" stroke={color} strokeWidth={1.2}
        markerEnd={`url(#carrow-${color.replace("#", "")})`}
        opacity={0.5}
      />
      {label && (
        <text
          x={controlX} y={controlY - 4}
          fill={COLORS.textDim} fontSize={8}
          fontFamily="monospace" textAnchor="middle"
        >
          {label}
        </text>
      )}
    </g>
  );
};

const SectionLabel = ({ x, y, text, color }) => (
  <g>
    <rect x={x - 2} y={y - 12} width={text.length * 7.5 + 16} height={18} rx={3} fill={color} opacity={0.1} />
    <text x={x + 6} y={y} fill={color} fontSize={11} fontWeight="700" fontFamily="'JetBrains Mono', monospace" letterSpacing="0.5">
      {text}
    </text>
  </g>
);

// ============= DIAGRAM VIEWS =============

const FullSystemDiagram = () => (
  <svg viewBox="0 0 900 720" width="100%" style={{ maxHeight: "680px" }}>
    <rect width="900" height="720" fill={COLORS.bg} rx={12} />

    {/* Title */}
    <text x={450} y={30} fill={COLORS.text} fontSize={16} fontWeight="700" textAnchor="middle" fontFamily="'JetBrains Mono', monospace">
      AI Video Pipeline — Full System Architecture
    </text>

    {/* Frontend Layer */}
    <rect x={30} y={48} width={840} height={100} rx={8} fill="none" stroke={COLORS.accent} strokeWidth={1} strokeDasharray="6,3" opacity={0.3} />
    <SectionLabel x={40} y={68} text="FRONTEND" color={COLORS.accent} />
    <Box title="React Dashboard" icon="◧" color={COLORS.accent} glow={COLORS.accentGlow} x={60} y={78} w={200} h={58}
      items={["TypeScript + Tailwind"]} />
    <Box title="Pipeline Config" icon="⚡" color={COLORS.accent} glow={COLORS.accentGlow} x={290} y={78} w={170} h={58}
      items={["CRUD + Scheduling"]} />
    <Box title="Logs & Analytics" icon="📊" color={COLORS.accent} glow={COLORS.accentGlow} x={490} y={78} w={170} h={58}
      items={["Charts + Filters"]} />
    <Box title="WebSocket" icon="↕" color={COLORS.accent} glow={COLORS.accentGlow} x={690} y={78} w={150} h={58}
      items={["Live Updates"]} />

    {/* Arrow: Frontend → Backend */}
    <Arrow x1={450} y1={148} x2={450} y2={178} color={COLORS.accent} label="REST API / JSON" labelOffset={{ y: -4, x: 0 }} />

    {/* Backend Layer */}
    <rect x={30} y={178} width={840} height={130} rx={8} fill="none" stroke={COLORS.green} strokeWidth={1} strokeDasharray="6,3" opacity={0.3} />
    <SectionLabel x={40} y={198} text="BACKEND (FastAPI)" color={COLORS.green} />
    <Box title="API Router" icon="⚙" color={COLORS.green} glow={COLORS.greenGlow} x={60} y={208} w={160} h={88}
      items={["Pipelines CRUD", "Logs Query", "Analytics Agg", "Health Check"]} />
    <Box title="Scheduler" icon="⏱" color={COLORS.green} glow={COLORS.greenGlow} x={245} y={208} w={145} h={68}
      items={["Celery Beat", "Cron Dispatch"]} />
    <Box title="Orchestrator" icon="▶" color={COLORS.green} glow={COLORS.greenGlow} x={415} y={208} w={155} h={68}
      items={["Stage Sequencer", "Retry Handler"]} />
    <Box title="Platform Svc" icon="↗" color={COLORS.green} glow={COLORS.greenGlow} x={595} y={208} w={145} h={68}
      items={["Instagram API", "YouTube API"]} />
    <Box title="Storage Svc" icon="☁" color={COLORS.green} glow={COLORS.greenGlow} x={765} y={208} w={100} h={68}
      items={["S3 / MinIO"]} />

    {/* Arrow: Backend → Redis */}
    <Arrow x1={320} y1={296} x2={320} y2={330} color={COLORS.orange} label="Task Dispatch" labelOffset={{ x: 50 }} />

    {/* Redis */}
    <Box title="Redis" icon="◆" color={COLORS.orange} glow={COLORS.orangeGlow} x={260} y={330} w={120} h={50}
      items={["Broker + Cache"]} />

    {/* Arrow: Redis → AI Layer */}
    <Arrow x1={320} y1={380} x2={320} y2={410} color={COLORS.orange} />

    {/* AI Layer */}
    <rect x={30} y={410} width={840} height={170} rx={8} fill="none" stroke={COLORS.purple} strokeWidth={1} strokeDasharray="6,3" opacity={0.3} />
    <SectionLabel x={40} y={430} text="AI LAYER (Celery Workers)" color={COLORS.purple} />

    <Box title="Scraping" icon="🔍" color={COLORS.purple} glow={COLORS.purpleGlow} x={50} y={442} w={95} h={44} items={["httpx/PW"]} small />
    <Box title="Extract" icon="✂" color={COLORS.purple} glow={COLORS.purpleGlow} x={155} y={442} w={90} h={44} items={["trafilatura"]} small />
    <Box title="Embed" icon="◎" color={COLORS.purple} glow={COLORS.purpleGlow} x={255} y={442} w={95} h={44} items={["OpenAI emb"]} small />
    <Box title="Script (RAG)" icon="✦" color={COLORS.pink} glow={COLORS.pinkGlow} x={360} y={442} w={110} h={44} items={["LangChain"]} small />
    <Box title="Video Gen" icon="▷" color={COLORS.purple} glow={COLORS.purpleGlow} x={480} y={442} w={100} h={44} items={["FFmpeg/API"]} small />
    <Box title="Audio Gen" icon="♫" color={COLORS.purple} glow={COLORS.purpleGlow} x={590} y={442} w={100} h={44} items={["TTS APIs"]} small />
    <Box title="Sync" icon="⇄" color={COLORS.purple} glow={COLORS.purpleGlow} x={700} y={442} w={80} h={44} items={["SRT Gen"]} small />
    <Box title="Validate" icon="✓" color={COLORS.cyan} glow={COLORS.cyanGlow} x={790} y={442} w={80} h={44} items={["LLM QA"]} small />

    {/* Agent flow arrows */}
    <Arrow x1={145} y1={464} x2={155} y2={464} color={COLORS.purple} />
    <Arrow x1={245} y1={464} x2={255} y2={464} color={COLORS.purple} />
    <Arrow x1={350} y1={464} x2={360} y2={464} color={COLORS.purple} />
    <Arrow x1={470} y1={464} x2={480} y2={464} color={COLORS.purple} />
    <Arrow x1={580} y1={464} x2={590} y2={464} color={COLORS.purple} />
    <Arrow x1={690} y1={464} x2={700} y2={464} color={COLORS.purple} />
    <Arrow x1={780} y1={464} x2={790} y2={464} color={COLORS.purple} />

    {/* Render + Publish row */}
    <Box title="Render (FFmpeg)" icon="🎬" color={COLORS.purple} glow={COLORS.purpleGlow} x={300} y={510} w={150} h={44} items={["Composite MP4"]} small />
    <Box title="Publish" icon="📤" color={COLORS.green} glow={COLORS.greenGlow} x={500} y={510} w={140} h={44} items={["IG Reels / YT"]} small />
    <Arrow x1={450} y1={532} x2={500} y2={532} color={COLORS.green} />

    {/* Retry arrow from Validate */}
    <CurvedArrow x1={830} y1={486} x2={530} y2={510} color={COLORS.red} cx={730} cy={504} label="retry on fail" />
    {/* Success arrow to Render */}
    <Arrow x1={600} y1={486} x2={375} y2={510} color={COLORS.cyan} dashed label="pass" labelOffset={{ x: -30, y: -2 }} />

    {/* Data Layer */}
    <rect x={30} y={600} width={840} height={100} rx={8} fill="none" stroke={COLORS.cyan} strokeWidth={1} strokeDasharray="6,3" opacity={0.3} />
    <SectionLabel x={40} y={620} text="DATA LAYER" color={COLORS.cyan} />
    <Box title="PostgreSQL" icon="▤" color={COLORS.cyan} glow={COLORS.cyanGlow} x={60} y={632} w={160} h={50}
      items={["Config, Runs, Logs"]} />
    <Box title="ChromaDB" icon="◎" color={COLORS.pink} glow={COLORS.pinkGlow} x={250} y={632} w={150} h={50}
      items={["Vector Embeddings"]} />
    <Box title="S3 / MinIO" icon="☁" color={COLORS.orange} glow={COLORS.orangeGlow} x={430} y={632} w={140} h={50}
      items={["Video Assets"]} />
    <Box title="Redis" icon="◆" color={COLORS.orange} glow={COLORS.orangeGlow} x={600} y={632} w={120} h={50}
      items={["Cache + Broker"]} />

    {/* Connection arrows from AI layer to data */}
    <Arrow x1={140} y1={580} x2={140} y2={632} color={COLORS.cyan} dashed />
    <Arrow x1={325} y1={486} x2={325} y2={632} color={COLORS.pink} dashed />
    <Arrow x1={500} y1={554} x2={500} y2={632} color={COLORS.orange} dashed />
  </svg>
);

const FrontendDiagram = () => (
  <svg viewBox="0 0 900 520" width="100%" style={{ maxHeight: "520px" }}>
    <rect width="900" height="520" fill={COLORS.bg} rx={12} />
    <text x={450} y={32} fill={COLORS.text} fontSize={16} fontWeight="700" textAnchor="middle" fontFamily="'JetBrains Mono', monospace">
      Frontend Layer — React Dashboard
    </text>

    {/* App Shell */}
    <rect x={40} y={50} width={820} height={450} rx={10} fill="none" stroke={COLORS.accent} strokeWidth={1.5} opacity={0.4} />
    <SectionLabel x={50} y={72} text="REACT APP (Vite + TypeScript + Tailwind)" color={COLORS.accent} />

    {/* Router */}
    <Box title="React Router v6" icon="⇆" color={COLORS.accent} glow={COLORS.accentGlow} x={320} y={84} w={260} h={40} items={["/pipelines  /logs  /analytics"]} />

    {/* Module 1: Pipeline Config */}
    <rect x={60} y={140} width={240} height={280} rx={8} fill={COLORS.surfaceLight} stroke={COLORS.accent} strokeWidth={1} opacity={0.6} />
    <text x={80} y={164} fill={COLORS.accent} fontSize={13} fontWeight="700" fontFamily="'JetBrains Mono', monospace">Module 1: Pipelines</text>
    <Box title="PipelineList" color={COLORS.accent} glow={COLORS.accentGlow} x={72} y={178} w={210} h={54}
      items={["Active count card", "Table: name, status, freq"]} small />
    <Box title="PipelineForm" color={COLORS.accent} glow={COLORS.accentGlow} x={72} y={242} w={210} h={90}
      items={["Name, URL, Frequency", "Platforms (multi-select)", "Account IDs (key-value)", "Video/Audio tool select", "Language selector"]} small />
    <Box title="PipelineCard" color={COLORS.accent} glow={COLORS.accentGlow} x={72} y={342} w={210} h={54}
      items={["Toggle active/pause", "Edit / Delete actions"]} small />

    {/* Module 2: Logs */}
    <rect x={330} y={140} width={240} height={280} rx={8} fill={COLORS.surfaceLight} stroke={COLORS.green} strokeWidth={1} opacity={0.6} />
    <text x={350} y={164} fill={COLORS.green} fontSize={13} fontWeight="700" fontFamily="'JetBrains Mono', monospace">Module 2: Logs</text>
    <Box title="LogFilters" color={COLORS.green} glow={COLORS.greenGlow} x={342} y={178} w={210} h={70}
      items={["Pipeline dropdown", "Date/time range", "Calendar picker", "Status filter"]} small />
    <Box title="LogTable" color={COLORS.green} glow={COLORS.greenGlow} x={342} y={258} w={210} h={70}
      items={["Timestamp, Stage", "Status badge", "Duration (ms)", "Expandable detail"]} small />
    <Box title="Pagination" color={COLORS.green} glow={COLORS.greenGlow} x={342} y={338} w={210} h={54}
      items={["Server-side (50/page)", "Page nav controls"]} small />

    {/* Module 3: Analytics */}
    <rect x={600} y={140} width={240} height={280} rx={8} fill={COLORS.surfaceLight} stroke={COLORS.purple} strokeWidth={1} opacity={0.6} />
    <text x={620} y={164} fill={COLORS.purple} fontSize={13} fontWeight="700" fontFamily="'JetBrains Mono', monospace">Module 3: Analytics</text>
    <Box title="StatCards" color={COLORS.purple} glow={COLORS.purpleGlow} x={612} y={178} w={210} h={54}
      items={["Total videos, Success %", "Avg runtime, Total posts"]} small />
    <Box title="Charts (Recharts)" color={COLORS.purple} glow={COLORS.purpleGlow} x={612} y={242} w={210} h={70}
      items={["Line: videos/day", "Bar: success vs fail", "Bar: posts/platform", "Bar: top sources"]} small />
    <Box title="DateRangeSelector" color={COLORS.purple} glow={COLORS.purpleGlow} x={612} y={322} w={210} h={54}
      items={["7d / 30d / 90d / custom"]} small />

    {/* Shared layer */}
    <Box title="API Client (Axios)" icon="↕" color={COLORS.orange} glow={COLORS.orangeGlow} x={120} y={440} w={200} h={40}
      items={["Typed endpoints"]} small />
    <Box title="TanStack Query" icon="◎" color={COLORS.orange} glow={COLORS.orangeGlow} x={350} y={440} w={200} h={40}
      items={["Server state cache"]} small />
    <Box title="WebSocket Hook" icon="⇄" color={COLORS.orange} glow={COLORS.orangeGlow} x={580} y={440} w={200} h={40}
      items={["Real-time log stream"]} small />

    {/* Arrows from modules to shared */}
    <Arrow x1={180} y1={420} x2={220} y2={440} color={COLORS.accent} dashed />
    <Arrow x1={450} y1={420} x2={450} y2={440} color={COLORS.green} dashed />
    <Arrow x1={720} y1={420} x2={680} y2={440} color={COLORS.purple} dashed />
  </svg>
);

const BackendDiagram = () => (
  <svg viewBox="0 0 900 560" width="100%" style={{ maxHeight: "560px" }}>
    <rect width="900" height="560" fill={COLORS.bg} rx={12} />
    <text x={450} y={32} fill={COLORS.text} fontSize={16} fontWeight="700" textAnchor="middle" fontFamily="'JetBrains Mono', monospace">
      Backend Layer — FastAPI + Celery
    </text>

    {/* FastAPI */}
    <rect x={40} y={50} width={400} height={350} rx={10} fill="none" stroke={COLORS.green} strokeWidth={1.5} opacity={0.4} />
    <SectionLabel x={50} y={72} text="FASTAPI APPLICATION" color={COLORS.green} />

    <Box title="Routers" icon="⚙" color={COLORS.green} glow={COLORS.greenGlow} x={60} y={86} w={170} h={100}
      items={["GET/POST /pipelines", "GET /logs", "GET /analytics", "GET /health", "POST /pipelines/{id}/run"]} small />

    <Box title="Schemas (Pydantic)" icon="📋" color={COLORS.green} glow={COLORS.greenGlow} x={250} y={86} w={170} h={80}
      items={["PipelineCreate/Update", "LogQuery / LogResponse", "AnalyticsSummary"]} small />

    <Box title="Services" icon="▶" color={COLORS.green} glow={COLORS.greenGlow} x={60} y={200} w={170} h={90}
      items={["PipelineService", "SchedulerService", "PlatformService", "StorageService"]} small />

    <Box title="ORM Models" icon="▤" color={COLORS.cyan} glow={COLORS.cyanGlow} x={250} y={200} w={170} h={80}
      items={["Pipeline", "PipelineRun", "PipelineLog"]} small />

    <Box title="Alembic Migrations" icon="↕" color={COLORS.cyan} glow={COLORS.cyanGlow} x={150} y={310} w={190} h={44}
      items={["Version-controlled schema"]} small />

    {/* Task Queue */}
    <rect x={470} y={50} width={400} height={350} rx={10} fill="none" stroke={COLORS.orange} strokeWidth={1.5} opacity={0.4} />
    <SectionLabel x={480} y={72} text="CELERY TASK SYSTEM" color={COLORS.orange} />

    <Box title="Celery Beat" icon="⏱" color={COLORS.orange} glow={COLORS.orangeGlow} x={490} y={86} w={170} h={68}
      items={["Periodic schedule", "1 replica only", "Freq: 1h/6h/12h/24h"]} small />

    <Box title="celery_app.py" icon="◆" color={COLORS.orange} glow={COLORS.orangeGlow} x={680} y={86} w={170} h={50}
      items={["Redis broker config"]} small />

    <Box title="pipeline_task.py" icon="▶" color={COLORS.orange} glow={COLORS.orangeGlow} x={490} y={170} w={350} h={70}
      items={["run_pipeline(pipeline_id)", "Sequential stage execution", "Context passing between agents"]} small />

    <Box title="subtasks.py" icon="↻" color={COLORS.red} glow={COLORS.redGlow} x={490} y={260} w={350} h={80}
      items={["execute_stage_with_retry()", "Exponential backoff: 5s, 15s, 45s", "Max retries = 3", "Validation-triggered re-runs"]} small />

    {/* Platform Integration */}
    <rect x={40} y={420} width={820} height={120} rx={10} fill="none" stroke={COLORS.pink} strokeWidth={1} opacity={0.3} />
    <SectionLabel x={50} y={440} text="PLATFORM INTEGRATIONS" color={COLORS.pink} />
    <Box title="PlatformPublisher" icon="↗" color={COLORS.pink} glow={COLORS.pinkGlow} x={60} y={454} w={190} h={64}
      items={["Abstract interface", "publish(video, title, desc)"]} small />
    <Box title="Instagram Reels" icon="📸" color={COLORS.pink} glow={COLORS.pinkGlow} x={280} y={454} w={180} h={64}
      items={["Graph API", "Container → Publish flow"]} small />
    <Box title="YouTube Shorts" icon="▷" color={COLORS.pink} glow={COLORS.pinkGlow} x={490} y={454} w={180} h={64}
      items={["Data API v3", "OAuth2 + #Shorts tag"]} small />
    <Box title="TikTok (future)" icon="♫" color={COLORS.textDim} glow="transparent" x={700} y={454} w={150} h={64}
      items={["Planned", "Same interface"]} small />

    {/* Connecting arrows */}
    <Arrow x1={230} y1={240} x2={490} y2={200} color={COLORS.green} label="dispatch tasks" labelOffset={{ y: -6 }} />
    <Arrow x1={665} y1={340} x2={665} y2={454} color={COLORS.pink} dashed label="publish step" labelOffset={{ x: 44 }} />
    <Arrow x1={250} y1={354} x2={250} y2={420} color={COLORS.cyan} dashed label="PostgreSQL" labelOffset={{ x: 44 }} />
  </svg>
);

const AILayerDiagram = () => (
  <svg viewBox="0 0 900 620" width="100%" style={{ maxHeight: "620px" }}>
    <rect width="900" height="620" fill={COLORS.bg} rx={12} />
    <text x={450} y={32} fill={COLORS.text} fontSize={16} fontWeight="700" textAnchor="middle" fontFamily="'JetBrains Mono', monospace">
      AI Layer — Agents & RAG Pipeline
    </text>

    {/* Agent Chain */}
    <rect x={40} y={50} width={820} height={210} rx={10} fill="none" stroke={COLORS.purple} strokeWidth={1.5} opacity={0.4} />
    <SectionLabel x={50} y={70} text="AGENT CHAIN (Sequential Execution)" color={COLORS.purple} />

    {[
      { t: "ScrapingAgent", s: "httpx / Playwright", c: COLORS.purple, x: 55 },
      { t: "ExtractionAgent", s: "trafilatura", c: COLORS.purple, x: 175 },
      { t: "EmbeddingAgent", s: "OpenAI emb-3-small", c: COLORS.purple, x: 305 },
      { t: "ScriptAgent", s: "RAG + LangChain", c: COLORS.pink, x: 450 },
      { t: "VideoAgent", s: "FFmpeg / Runway", c: COLORS.purple, x: 590 },
      { t: "AudioAgent", s: "ElevenLabs / TTS", c: COLORS.purple, x: 730 },
    ].map((a, i) => (
      <g key={i}>
        <Box title={a.t} color={a.c} glow={a.c === COLORS.pink ? COLORS.pinkGlow : COLORS.purpleGlow}
          x={a.x} y={84} w={110} h={56} items={[a.s]} small />
        {i < 5 && <Arrow x1={a.x + 110} y1={112} x2={a.x + 120} y2={112} color={COLORS.purple} />}
      </g>
    ))}

    {/* Second row of agents */}
    <Box title="SyncAgent" icon="⇄" color={COLORS.purple} glow={COLORS.purpleGlow} x={200} y={166} w={150} h={56}
      items={["SRT generation", "Timestamp alignment"]} small />
    <Box title="RenderAgent" icon="🎬" color={COLORS.purple} glow={COLORS.purpleGlow} x={380} y={166} w={160} h={56}
      items={["FFmpeg composite", "1080x1920 vertical MP4"]} small />
    <Box title="ValidationAgent" icon="✓" color={COLORS.cyan} glow={COLORS.cyanGlow} x={570} y={166} w={160} h={56}
      items={["LLM QA checks", "5-point checklist"]} small />

    <Arrow x1={350} y1={194} x2={380} y2={194} color={COLORS.purple} />
    <Arrow x1={540} y1={194} x2={570} y2={194} color={COLORS.purple} />
    <CurvedArrow x1={730} y1={194} x2={420} y2={166} color={COLORS.red} cx={580} cy={150} label="retry on fail" />

    {/* RAG Pipeline Detail */}
    <rect x={40} y={280} width={500} height={310} rx={10} fill="none" stroke={COLORS.pink} strokeWidth={1.5} opacity={0.4} />
    <SectionLabel x={50} y={300} text="RAG PIPELINE (Script Generation)" color={COLORS.pink} />

    <Box title="1. Query Formulation" color={COLORS.pink} glow={COLORS.pinkGlow} x={60} y={314} w={220} h={50}
      items={["Topic from scraped content", "Language + duration config"]} small />
    <Arrow x1={170} y1={364} x2={170} y2={378} color={COLORS.pink} />

    <Box title="2. Embedding + Similarity Search" color={COLORS.pink} glow={COLORS.pinkGlow} x={60} y={378} w={220} h={50}
      items={["ChromaDB top-k=5", "Filtered by pipeline_id"]} small />
    <Arrow x1={170} y1={428} x2={170} y2={442} color={COLORS.pink} />

    <Box title="3. Context Assembly" color={COLORS.pink} glow={COLORS.pinkGlow} x={60} y={442} w={220} h={50}
      items={["Chunk concat + metadata", "Source attribution"]} small />
    <Arrow x1={170} y1={492} x2={170} y2={506} color={COLORS.pink} />

    <Box title="4. LLM Generation" color={COLORS.pink} glow={COLORS.pinkGlow} x={60} y={506} w={220} h={50}
      items={["GPT-4o (configurable)", "Structured JSON output"]} small />

    {/* Script output */}
    <Box title="Script JSON Output" icon="{ }" color={COLORS.orange} glow={COLORS.orangeGlow} x={310} y={380} w={210} h={100}
      items={["title: string", "scenes[]: narration, visual,", "  subtitle, duration", "total_duration_seconds", "language"]} small />
    <Arrow x1={280} y1={430} x2={310} y2={430} color={COLORS.orange} />

    {/* Tools & Providers */}
    <rect x={560} y={280} width={300} height={310} rx={10} fill="none" stroke={COLORS.orange} strokeWidth={1.5} opacity={0.4} />
    <SectionLabel x={570} y={300} text="CONFIGURABLE TOOLS" color={COLORS.orange} />

    <Box title="Video Tools" color={COLORS.orange} glow={COLORS.orangeGlow} x={580} y={314} w={260} h={74}
      items={["FFmpeg + Stock Footage (default)", "Runway ML API", "Pika Labs API", "D-ID API"]} small />
    <Box title="Audio Tools (TTS)" color={COLORS.orange} glow={COLORS.orangeGlow} x={580} y={400} w={260} h={64}
      items={["ElevenLabs (default)", "OpenAI TTS", "Google Cloud TTS"]} small />
    <Box title="LLM Providers" color={COLORS.orange} glow={COLORS.orangeGlow} x={580} y={476} w={260} h={50}
      items={["OpenAI GPT-4o (default)", "Anthropic Claude"]} small />

    {/* BaseAgent interface */}
    <text x={720} y={554} fill={COLORS.textDim} fontSize={9} fontFamily="monospace" textAnchor="middle">
      All agents extend BaseAgent
    </text>
    <text x={720} y={568} fill={COLORS.textDim} fontSize={9} fontFamily="monospace" textAnchor="middle">
      async run(input) → output dict
    </text>
  </svg>
);

const DataLayerDiagram = () => (
  <svg viewBox="0 0 900 480" width="100%" style={{ maxHeight: "480px" }}>
    <rect width="900" height="480" fill={COLORS.bg} rx={12} />
    <text x={450} y={32} fill={COLORS.text} fontSize={16} fontWeight="700" textAnchor="middle" fontFamily="'JetBrains Mono', monospace">
      Data Layer — Storage & State
    </text>

    {/* PostgreSQL */}
    <rect x={40} y={50} width={380} height={400} rx={10} fill="none" stroke={COLORS.cyan} strokeWidth={1.5} opacity={0.4} />
    <SectionLabel x={50} y={70} text="POSTGRESQL" color={COLORS.cyan} />

    <Box title="pipelines" icon="▤" color={COLORS.cyan} glow={COLORS.cyanGlow} x={60} y={86} w={340} h={110}
      items={["id: UUID (PK)", "name: VARCHAR(100) UNIQUE", "scraping_url: TEXT, frequency: VARCHAR", "platforms: JSONB, account_ids: JSONB", "video_tool, audio_tool, language", "is_active: BOOLEAN", "created_at, updated_at: TIMESTAMP"]} small />

    <Box title="pipeline_runs" icon="▶" color={COLORS.cyan} glow={COLORS.cyanGlow} x={60} y={210} w={340} h={90}
      items={["id: UUID (PK)", "pipeline_id: UUID (FK → pipelines)", "status: pending|running|success|failed", "video_url, post_urls: JSONB", "started_at, completed_at: TIMESTAMP"]} small />

    <Box title="pipeline_logs" icon="📋" color={COLORS.cyan} glow={COLORS.cyanGlow} x={60} y={314} w={340} h={100}
      items={["id: UUID (PK)", "run_id: UUID (FK → runs)", "stage: scrape|extract|embed|script|...", "status: success|failed|retrying", "message: TEXT, retry_count: INT", "duration_ms: INT, created_at: TIMESTAMP"]} small />

    <Arrow x1={230} y1={196} x2={230} y2={210} color={COLORS.cyan} />
    <Arrow x1={230} y1={300} x2={230} y2={314} color={COLORS.cyan} />

    {/* ChromaDB */}
    <rect x={450} y={50} width={210} height={200} rx={10} fill="none" stroke={COLORS.pink} strokeWidth={1.5} opacity={0.4} />
    <SectionLabel x={460} y={70} text="CHROMADB" color={COLORS.pink} />

    <Box title="Vector Store" icon="◎" color={COLORS.pink} glow={COLORS.pinkGlow} x={466} y={86} w={178} h={70}
      items={["Collection per pipeline", "1536-dim embeddings", "Similarity search k=5"]} small />

    <Box title="Metadata" color={COLORS.pink} glow={COLORS.pinkGlow} x={466} y={170} w={178} h={64}
      items={["source_url", "scraped_at, chunk_index", "title, pipeline_id"]} small />

    {/* Redis */}
    <rect x={690} y={50} width={180} height={200} rx={10} fill="none" stroke={COLORS.orange} strokeWidth={1.5} opacity={0.4} />
    <SectionLabel x={700} y={70} text="REDIS" color={COLORS.orange} />

    <Box title="Celery Broker" icon="◆" color={COLORS.orange} glow={COLORS.orangeGlow} x={704} y={86} w={150} h={50}
      items={["Task queue (db=0)", "Result backend (db=1)"]} small />
    <Box title="Cache" icon="⚡" color={COLORS.orange} glow={COLORS.orangeGlow} x={704} y={150} w={150} h={50}
      items={["Rate-limit counters", "Dedup state"]} small />

    {/* S3/MinIO */}
    <rect x={450} y={280} width={420} height={170} rx={10} fill="none" stroke={COLORS.green} strokeWidth={1.5} opacity={0.4} />
    <SectionLabel x={460} y={300} text="S3 / MINIO (Object Storage)" color={COLORS.green} />

    <Box title="Videos Bucket" icon="☁" color={COLORS.green} glow={COLORS.greenGlow} x={466} y={314} w={190} h={80}
      items={["Scene clips (MP4)", "Audio tracks (MP3/WAV)", "SRT subtitle files", "Final rendered videos"]} small />
    <Box title="Access Pattern" color={COLORS.green} glow={COLORS.greenGlow} x={670} y={314} w={180} h={64}
      items={["Write: AI workers", "Read: Platform publish", "CDN: CloudFront (prod)"]} small />

    {/* Cross-layer arrows */}
    <text x={558} y={268} fill={COLORS.textDim} fontSize={9} fontFamily="monospace" textAnchor="middle">
      Dedup check before embedding
    </text>
    <Arrow x1={555} y1={234} x2={555} y2={280} color={COLORS.pink} dashed />
  </svg>
);

const PipelineFlowDiagram = () => {
  const stages = [
    { n: 1, t: "SCRAPE", d: "Fetch HTML from URL", c: COLORS.purple, tool: "httpx / Playwright" },
    { n: 2, t: "EXTRACT", d: "Strip boilerplate → clean text", c: COLORS.purple, tool: "trafilatura" },
    { n: 3, t: "EMBED", d: "Chunk → embed → store vectors", c: COLORS.pink, tool: "OpenAI + ChromaDB" },
    { n: 4, t: "SCRIPT", d: "RAG → structured script JSON", c: COLORS.pink, tool: "LangChain + GPT-4o" },
    { n: 5, t: "VIDEO", d: "Generate scene clips (1080×1920)", c: COLORS.orange, tool: "FFmpeg / Runway" },
    { n: 6, t: "AUDIO", d: "TTS narration per scene", c: COLORS.orange, tool: "ElevenLabs / OpenAI" },
    { n: 7, t: "SYNC", d: "Generate timed SRT subtitles", c: COLORS.cyan, tool: "Timestamp alignment" },
    { n: 8, t: "RENDER", d: "Composite video + audio + subs", c: COLORS.cyan, tool: "FFmpeg" },
    { n: 9, t: "VALIDATE", d: "LLM QA: 5-point checklist", c: COLORS.red, tool: "Validation prompt" },
    { n: 10, t: "PUBLISH", d: "Post to IG Reels / YT Shorts", c: COLORS.green, tool: "Platform APIs" },
    { n: 11, t: "LOG", d: "Persist full execution record", c: COLORS.green, tool: "PostgreSQL" },
  ];

  return (
    <svg viewBox="0 0 900 650" width="100%" style={{ maxHeight: "650px" }}>
      <rect width="900" height="650" fill={COLORS.bg} rx={12} />
      <text x={450} y={32} fill={COLORS.text} fontSize={16} fontWeight="700" textAnchor="middle" fontFamily="'JetBrains Mono', monospace">
        Pipeline Flow — 11 Stage Execution
      </text>

      {stages.map((s, i) => {
        const col = i % 3;
        const row = Math.floor(i / 3);
        const x = 60 + col * 280;
        const y = 55 + row * 145;
        return (
          <g key={i}>
            <rect x={x} y={y} width={250} height={120} rx={8}
              fill={COLORS.surface} stroke={s.c} strokeWidth={1.5}
              filter={`drop-shadow(0 0 6px ${s.c}22)`} />
            {/* Stage number badge */}
            <circle cx={x + 20} cy={y + 20} r={14} fill={s.c} opacity={0.2} />
            <text x={x + 20} y={y + 24} fill={s.c} fontSize={12} fontWeight="700" textAnchor="middle" fontFamily="monospace">
              {s.n}
            </text>
            <text x={x + 42} y={y + 24} fill={s.c} fontSize={13} fontWeight="700" fontFamily="'JetBrains Mono', monospace">
              {s.t}
            </text>
            <text x={x + 16} y={y + 48} fill={COLORS.textMuted} fontSize={10} fontFamily="monospace">
              {s.d}
            </text>
            <line x1={x + 16} y1={y + 60} x2={x + 234} y2={y + 60} stroke={COLORS.border} strokeWidth={0.5} />
            <text x={x + 16} y={y + 78} fill={COLORS.textDim} fontSize={9} fontFamily="monospace">
              Tool: {s.tool}
            </text>
            {/* Input/Output */}
            <text x={x + 16} y={y + 96} fill={COLORS.textDim} fontSize={9} fontFamily="monospace">
              {i === 0 ? "In: URL → Out: HTML" :
               i === 1 ? "In: HTML → Out: Clean text" :
               i === 2 ? "In: Text → Out: Vector IDs" :
               i === 3 ? "In: Context → Out: Script JSON" :
               i === 4 ? "In: Visuals → Out: MP4 clips" :
               i === 5 ? "In: Narration → Out: Audio files" :
               i === 6 ? "In: Script+Audio → Out: SRT" :
               i === 7 ? "In: All assets → Out: Final MP4" :
               i === 8 ? "In: Video+Script → Out: Pass/Fail" :
               i === 9 ? "In: Video URL → Out: Post IDs" :
               "In: All metadata → Out: DB record"}
            </text>
            {/* Flow arrows */}
            {i < stages.length - 1 && (() => {
              const nextCol = (i + 1) % 3;
              const nextRow = Math.floor((i + 1) / 3);
              const nx = 60 + nextCol * 280;
              const ny = 55 + nextRow * 145;
              if (nextRow === row) {
                return <Arrow x1={x + 250} y1={y + 60} x2={nx} y2={ny + 60} color={s.c} />;
              } else {
                return <CurvedArrow x1={x + 125} y1={y + 120} x2={nx + 125} y2={ny}
                  color={s.c} cx={x + 125 + (nx + 125 - x - 125) / 2} cy={y + 138} />;
              }
            })()}
          </g>
        );
      })}

      {/* Retry annotation */}
      <rect x={600} y={580} width={270} height={50} rx={6} fill={COLORS.surface} stroke={COLORS.red} strokeWidth={1} />
      <text x={616} y={600} fill={COLORS.red} fontSize={11} fontWeight="700" fontFamily="monospace">↻ RETRY STRATEGY</text>
      <text x={616} y={618} fill={COLORS.textMuted} fontSize={9} fontFamily="monospace">Max 3 retries · Backoff: 5s → 15s → 45s</text>

      <rect x={60} y={580} width={270} height={50} rx={6} fill={COLORS.surface} stroke={COLORS.cyan} strokeWidth={1} />
      <text x={76} y={600} fill={COLORS.cyan} fontSize={11} fontWeight="700" fontFamily="monospace">✓ VALIDATION LOOP</text>
      <text x={76} y={618} fill={COLORS.textMuted} fontSize={9} fontFamily="monospace">On fail → retry suggested stage + downstream</text>
    </svg>
  );
};

// ============= MAIN APP =============

export default function ArchitectureDiagrams() {
  const [activeLayer, setActiveLayer] = useState("full");
  const [hoveredLayer, setHoveredLayer] = useState(null);

  const diagrams = {
    full: <FullSystemDiagram />,
    frontend: <FrontendDiagram />,
    backend: <BackendDiagram />,
    ai: <AILayerDiagram />,
    data: <DataLayerDiagram />,
    pipeline: <PipelineFlowDiagram />,
  };

  return (
    <div style={{
      minHeight: "100vh",
      background: `linear-gradient(180deg, ${COLORS.bg} 0%, #070b14 100%)`,
      fontFamily: "'JetBrains Mono', 'Fira Code', 'SF Mono', monospace",
      color: COLORS.text,
      padding: "20px",
    }}>
      {/* Header */}
      <div style={{ textAlign: "center", marginBottom: 24 }}>
        <h1 style={{
          fontSize: 22,
          fontWeight: 800,
          letterSpacing: "1.5px",
          margin: 0,
          background: `linear-gradient(135deg, ${COLORS.accent}, ${COLORS.purple}, ${COLORS.pink})`,
          WebkitBackgroundClip: "text",
          WebkitTextFillColor: "transparent",
        }}>
          AI VIDEO PIPELINE
        </h1>
        <p style={{ color: COLORS.textMuted, fontSize: 12, margin: "6px 0 0", letterSpacing: "0.5px" }}>
          SYSTEM ARCHITECTURE · INTERACTIVE DIAGRAMS
        </p>
      </div>

      {/* Navigation Tabs */}
      <div style={{
        display: "flex",
        justifyContent: "center",
        gap: 6,
        marginBottom: 20,
        flexWrap: "wrap",
      }}>
        {LAYERS.map((layer) => {
          const isActive = activeLayer === layer.id;
          const isHovered = hoveredLayer === layer.id;
          return (
            <button
              key={layer.id}
              onClick={() => setActiveLayer(layer.id)}
              onMouseEnter={() => setHoveredLayer(layer.id)}
              onMouseLeave={() => setHoveredLayer(null)}
              style={{
                background: isActive
                  ? `linear-gradient(135deg, ${COLORS.accent}22, ${COLORS.purple}22)`
                  : isHovered ? COLORS.surfaceLight : COLORS.surface,
                border: `1px solid ${isActive ? COLORS.accent : isHovered ? COLORS.border : "transparent"}`,
                borderRadius: 8,
                padding: "8px 16px",
                color: isActive ? COLORS.accent : COLORS.textMuted,
                fontSize: 11,
                fontWeight: isActive ? 700 : 500,
                fontFamily: "inherit",
                cursor: "pointer",
                transition: "all 0.2s ease",
                display: "flex",
                alignItems: "center",
                gap: 6,
                boxShadow: isActive ? `0 0 12px ${COLORS.accentGlow}` : "none",
              }}
            >
              <span style={{ fontSize: 14 }}>{layer.icon}</span>
              {layer.label}
            </button>
          );
        })}
      </div>

      {/* Diagram Container */}
      <FadeIn key={activeLayer} delay={50}>
        <div style={{
          background: COLORS.surface,
          border: `1px solid ${COLORS.border}`,
          borderRadius: 12,
          overflow: "hidden",
          boxShadow: `0 4px 24px rgba(0,0,0,0.4), 0 0 40px ${COLORS.accentGlow}`,
          maxWidth: 960,
          margin: "0 auto",
        }}>
          {/* Diagram header bar */}
          <div style={{
            display: "flex",
            alignItems: "center",
            gap: 6,
            padding: "10px 16px",
            borderBottom: `1px solid ${COLORS.border}`,
            background: COLORS.surfaceLight,
          }}>
            <span style={{ width: 10, height: 10, borderRadius: "50%", background: "#ef4444" }} />
            <span style={{ width: 10, height: 10, borderRadius: "50%", background: "#f59e0b" }} />
            <span style={{ width: 10, height: 10, borderRadius: "50%", background: "#10b981" }} />
            <span style={{
              marginLeft: 12,
              color: COLORS.textDim,
              fontSize: 11,
              fontFamily: "inherit",
            }}>
              {LAYERS.find(l => l.id === activeLayer)?.label} Architecture
            </span>
          </div>
          <div style={{ padding: 16 }}>
            {diagrams[activeLayer]}
          </div>
        </div>
      </FadeIn>

      {/* Legend */}
      <FadeIn delay={200}>
        <div style={{
          maxWidth: 960,
          margin: "20px auto 0",
          display: "flex",
          justifyContent: "center",
          flexWrap: "wrap",
          gap: 16,
        }}>
          {[
            { color: COLORS.accent, label: "Frontend" },
            { color: COLORS.green, label: "Backend / Publish" },
            { color: COLORS.purple, label: "AI Agents" },
            { color: COLORS.pink, label: "RAG / Vectors" },
            { color: COLORS.orange, label: "Queue / Storage" },
            { color: COLORS.cyan, label: "Database / Validation" },
            { color: COLORS.red, label: "Retry / Error" },
          ].map((item) => (
            <div key={item.label} style={{ display: "flex", alignItems: "center", gap: 6 }}>
              <span style={{
                width: 10, height: 10, borderRadius: 3,
                background: item.color,
                boxShadow: `0 0 6px ${item.color}44`,
              }} />
              <span style={{ color: COLORS.textMuted, fontSize: 10, fontFamily: "inherit" }}>
                {item.label}
              </span>
            </div>
          ))}
        </div>
      </FadeIn>
    </div>
  );
}
