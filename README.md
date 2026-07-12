# InsideTrack — AI Investment Research Agent

InsideTrack is an AI-powered investment research agent. You type a stock ticker or company name, and the agent validates the listing, fetches financial metrics and recent news coverage, runs risk and sentiment evaluations, and outputs a conviction-backed INVEST/PASS recommendation inside a progressive disclosure dark fintech dashboard.

### Preview

![Apple Inc. — INVEST verdict](public/snapshots/apple.png)

---

## Technologies Used

- **Framework**: Next.js 16 (App Router)
- **Styling**: Tailwind CSS v4 (CSS-first theme configuration)
- **Animations**: motion/react (Framer Motion)
- **Background Effects**: WebGL SideRays shader via ogl
- **Agent Pipeline**: LangGraph JS + LangChain Core
- **LLM Providers**: Groq (Llama 3.3 70B) with OpenRouter fallback
- **API Data Sources**: Alpha Vantage (Financials) and Tavily (Web Search & News)

---

## How to Run It

### 1. Prerequisites
Make sure you have Node.js (v18+) installed.

### 2. Configure Environment Variables
Copy the local environment template file:
```bash
cp .env.example .env.local
```
Open `.env.local` and add your API keys:
```env
GROQ_API_KEY=your_groq_api_key_here
OPENROUTER_API_KEY=your_openrouter_api_key_here
ALPHA_VANTAGE_API_KEY=your_alpha_vantage_api_key_here
TAVILY_API_KEY=your_tavily_api_key_here
```
Either `GROQ_API_KEY` or `OPENROUTER_API_KEY` is required — if Groq hits rate limits, the system auto-falls back to OpenRouter. If Alpha Vantage or Tavily keys are omitted, the API wrappers trigger realistic fallback data so the app stays functional.

### 3. Install Dependencies
```bash
npm install --legacy-peer-deps
```

### 4. Run Development Server
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) in your browser.

### 5. Build for Production
```bash
npm run build
```

---

## How It Works

InsideTrack uses LangGraph JS to run a structured, multi-node research and analysis pipeline. State changes are streamed to the frontend in real time using Server-Sent Events (SSE).

### The Graph Pipeline Workflow

```
[Search Input]
      |
1. validateCompany
      |  Gating step. If invalid but has a parent listing, suggest alternative redirect.
      |
2. Parallel Research Nodes:
      |-- researchCompany    (Tavily web search for company background)
      |-- fetchFinancials    (Alpha Vantage stock quote metrics)
      |-- fetchNews          (Tavily search for recent news articles)
      |
3. Analytical Nodes:
      |-- analyzeFinancials      (LLM evaluates valuations, P/E, margins, debt)
      |-- analyzeNewsSentiment   (LLM scores positive/neutral/negative article ratios)
      |
4. Synthesis Nodes:
      |-- identifyRisks              (Compiles risk/catalyst lists with severity tags)
      |-- generateRecommendation     (Final INVEST/PASS verdict + confidence score)
      |
5. generateReport
         Generates a markdown executive research dossier.
```

Every node update streams back to the client immediately via SSE. The UI shows a slot-machine barrel roll text stepper with the active pipeline stage during loading.

---

## Key Decisions & Trade-Offs

- **Progressive Disclosure**: Instead of dumping a massive report, the verdict sits above the fold (decision, confidence score, health, risk profile). Detailed financials, news, risks, and the full dossier are behind collapsible accordions. Reduces cognitive load.
- **Calibrated Scoring Prompts**: LLMs have a positivity bias — left unconstrained they score everything 80+. All analyst prompts include strict scoring bands, penalty conditions, and anti-hype guardrails. Most companies land in the 45-75 range. Scores above 80 are rare.
- **Explicit PASS Criteria**: The investment advisor prompt has hard rules for when to recommend PASS (health < 50, sentiment < 35, overvalued, high risk). Ambiguous signals default to PASS — capital protection over upside capture.
- **Parallel Fetching**: LangGraph runs the research, financial fetch, and news fetch concurrently, cutting aggregate API latency by roughly 50%.
- **Dual LLM Providers**: Groq is primary, OpenRouter is the automatic fallback. If Groq 429s, the request silently re-routes to OpenRouter with no user-facing interruption.
- **Mock Fallbacks**: Alpha Vantage free tiers are heavily rate-limited. If API calls fail or keys are missing, the system generates realistic simulated data to prevent crashes.
- **Error Recovery (Don Norman Principles)**: If validation fails for a subsidiary (e.g. "Redmi"), the UI suggests the parent listing ("Xiaomi Corporation") with a one-click redirect. Always provides a "Try another company" escape hatch.

---

## Example Runs

### Apple Inc. (AAPL) — INVEST

The agent identified strong financial health, positive news sentiment, and fair valuation. Flagged supply chain and regulatory risks as vulnerabilities.

![Apple Inc. — INVEST verdict with 85% conviction](public/snapshots/apple.png)

---

### Nestle S.A. (NSRGY) — PASS

The agent flagged overvaluation, modest growth outlook, and regulatory risks in the infant formula segment. Recommended PASS with 60% conviction.

![Nestle S.A. — PASS verdict with 60% conviction](public/snapshots/nestle.png)

---

### Redmi (Subsidiary) — Error Recovery

Searching for a subsidiary brand triggers validation failure. The agent identifies the parent corporation (Xiaomi) and offers a one-click redirect.

![Redmi — validation error with suggested alternative redirect to Xiaomi](public/snapshots/redmi.png)

---

## What I Would Improve with More Time

- **Interactive Stock Charts**: Replace static quote numbers with live charting (lightweight-charts or Recharts) showing 1Y and 30D price performance.
- **Caching Layer**: SQLite or PostgreSQL cache to store previous analyses, preventing repeated API queries for the same ticker within 24 hours.
- **Compare Mode**: Select two tickers and display side-by-side verdict comparisons.
- **Export to PDF**: Compile the executive briefing into a downloadable PDF report.
- **Streaming Token Output**: Stream the LLM reasoning text token-by-token into the UI instead of waiting for full JSON completion.
