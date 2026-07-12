import { Annotation } from "@langchain/langgraph";

export const GraphState = Annotation.Root({
  // Input
  companyName: Annotation({
    reducer: (state, val) => val,
    default: () => ""
  }),

  // Validation
  isValidCompany: Annotation({
    reducer: (state, val) => val,
    default: () => false
  }),
  tickerSymbol: Annotation({
    reducer: (state, val) => val,
    default: () => ""
  }),
  companyFullName: Annotation({
    reducer: (state, val) => val,
    default: () => ""
  }),
  exchange: Annotation({
    reducer: (state, val) => val,
    default: () => ""
  }),
  suggestedAlternative: Annotation({
    reducer: (state, val) => val,
    default: () => null
  }),

  // Research
  companyOverview: Annotation({
    reducer: (state, val) => val,
    default: () => ""
  }),

  // Financial Data (raw)
  financialData: Annotation({
    reducer: (state, val) => val,
    default: () => ({})
  }),

  // News Data (raw)
  newsArticles: Annotation({
    reducer: (state, val) => val,
    default: () => []
  }),

  // Analysis Results
  financialAnalysis: Annotation({
    reducer: (state, val) => val,
    default: () => ({})
  }),
  newsSentiment: Annotation({
    reducer: (state, val) => val,
    default: () => ({})
  }),
  risks: Annotation({
    reducer: (state, val) => val,
    default: () => ({})
  }),

  // Recommendation
  recommendation: Annotation({
    reducer: (state, val) => val,
    default: () => ({})
  }),

  // Final Report
  executiveReport: Annotation({
    reducer: (state, val) => val,
    default: () => ""
  }),

  // Metadata
  sources: Annotation({
    reducer: (state, val) => {
      // Deduplicate sources by URL
      const combined = [...state, ...val];
      const seen = new Set();
      return combined.filter(item => {
        if (!item || !item.url) return false;
        const duplicate = seen.has(item.url);
        seen.add(item.url);
        return !duplicate;
      });
    },
    default: () => []
  }),
  currentStep: Annotation({
    reducer: (state, val) => val,
    default: () => ""
  }),
  errors: Annotation({
    reducer: (state, val) => [...state, ...val],
    default: () => []
  }),
});
