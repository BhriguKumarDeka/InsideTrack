# InsideTrack — AI Investment Research Agent

InsideTrack is an AI-powered investment research agent. You type a stock ticker or company name, and the agent validates the listing, fetches financial metrics and recent news coverage, runs risk and sentiment evaluations, and outputs a conviction-backed INVEST/PASS recommendation inside a progressive disclosure dark fintech dashboard.

---

## Technologies Used

- **Framework**: Next.js 16 (App Router)
- **Styling**: Tailwind CSS v4 (using CSS-first theme configuration)
- **Animations**: motion/react (Framer Motion)
- **Agent Pipeline**: LangGraph JS + LangChain Core
- **LLM Model**: Gemini 2.5 Flash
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
GEMINI_API_KEY=your_gemini_api_key_here
ALPHA_VANTAGE_API_KEY=your_alpha_vantage_api_key_here
TAVILY_API_KEY=your_tavily_api_key_here
```
*Note: If Alpha Vantage or Tavily keys are omitted, the API wrappers will automatically trigger realistic fallback data simulations so the app remains fully functional.*

### 3. Install Dependencies
Run npm install using the legacy peer deps flag:
```bash
npm install --legacy-peer-deps
```

### 4. Run Development Server
Start the local server:
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) in your browser.

### 5. Build for Production
Verify typescript compile check and build outputs:
```bash
npm run build
```

---

## How It Works

InsideTrack uses LangGraph JS to run a structured, multi-node research and analysis pipeline. State changes are streamed to the frontend in real time using Server-Sent Events (SSE).

### The Graph Pipeline Workflow

```
[Search Input]
      ↓
1. validateCompany (Gating step. If invalid but owns parent, suggest alternative redirect)
      ↓
2. Parallel Research Nodes:
   ├─ researchCompany (Tavily search for company background profile)
   ├─ fetchFinancials (Alpha Vantage stock quote metrics)
   └─ fetchNews (Tavily search for recent news articles)
      ↓
3. Analytical Nodes:
   ├─ analyzeFinancials (Gemini evaluates valuations, P/E ratios, net margins, and debt)
   └─ analyzeNewsSentiment (Gemini evaluates positive/neutral/negative article ratios)
      ↓
4. Synthesis Nodes:
   ├─ identifyRisks (Compiles vulnerability lists and growth catalysts)
   └─ generateRecommendation (Formulates final verdict + confidence rating)
      ↓
5. generateReport (Generates markdown executive research dossier)
```

- **SSE Streaming**: Every node update streams its step completion details back to the client immediately. The SearchBar submits the request, blurs input focus to stop outline glow animations, and triggers a vertical "slot machine" barrel roll text stepper displaying the active pipeline node status.

---

## Key Decisions & Trade-Offs

- **Progressive Disclosure UX (Apple Settings Card style)**: Instead of dumping a massive financial report all at once, we show the verdict above the fold (decision, confidence score, health metrics, 1-sentence narrative thesis, and key strengths/risks counters). Detailed statistics, news feeds, dossiers, and citations are placed inside collapsible accordions. This reduces cognitive load.
- **Parallel Fetching**: We configured LangGraph to run the overview research, financial quote fetch, and news article fetch concurrently. This cut aggregate API latency by roughly 50%.
- **Robust Mock Fallbacks**: Alpha Vantage free tiers are highly rate-limited. We built simulated data fallback wrappers inside the API directories. If calls fail or keys are missing, the system generates realistic quotes and news cycles based on the target company name to prevent application crashes.
- **Tailwind CSS v4 CSS-First Configuration**: Dropped legacy CSS modules entirely. Replaced them with Tailwind v4 utilities. Customized fonts (Google Sans & Arimo) and custom rotating perimeter gradient animations are configured directly inside `app/globals.css` using theme variables.
- **validation Gating**: If a stock search fails validation, the pipeline halts immediately, handles the error cleanly in a red callout banner, and hides empty dashboard templates.

---

## Example Runs

### 1. Apple Inc. (AAPL)
- **Verdict**: INVEST (85% Confidence)
![](./snapshots/apple.png)

### 2. Nestle (NSRGy)
- **Verdict**: PASS (60% Confidence)
![](./snapshots/nestle.png)

### 3. Redmi (Subsidiary brand search)
- **Verdict**: Failed Validation
![](./snapshots/redmi.png)


---

## What to Improve with More Time

- **Interactive Stock Charts**: Replace static quote listings with live charting libraries (like lightweight-charts or Recharts) showing historical 1-year and 30-day performance.
- **Caching Database**: Add a SQLite/PostgreSQL caching layer to store previous analyses, preventing repeated API queries for the same ticker within a 24-hour window.
- **Compare Mode**: Allow users to select two tickers and display comparative progress disclosure verdict heroes side-by-side.
- **Export Formats**: Add button toggles to compile the final executive briefing dossier into a downloadable PDF or text report.
