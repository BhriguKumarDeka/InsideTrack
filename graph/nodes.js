import { callGeminiJSON } from "../lib/gemini";
import { fetchFinancialData } from "../lib/financialApi";
import { fetchNewsArticles } from "../lib/newsApi";
import { searchWeb } from "../tools/searchTool";

import { getCompanyValidatorPrompt } from "../prompts/companyValidator";
import { getCompanyResearcherPrompt } from "../prompts/companyResearcher";
import { getFinancialAnalystPrompt } from "../prompts/financialAnalyst";
import { getNewsAnalystPrompt } from "../prompts/newsAnalyst";
import { getRiskAnalystPrompt } from "../prompts/riskAnalyst";
import { getInvestmentAdvisorPrompt } from "../prompts/investmentAdvisor";
import { getReportWriterPrompt } from "../prompts/reportWriter";

// 1. Validate Company Node
export async function validateCompanyNode(state) {
  const { companyName } = state;
  const prompt = getCompanyValidatorPrompt(companyName);
  
  try {
    const result = await callGeminiJSON(prompt);
    if (result.isValid) {
      return {
        isValidCompany: true,
        tickerSymbol: result.tickerSymbol,
        companyFullName: result.fullName,
        exchange: result.exchange,
        suggestedAlternative: null,
        currentStep: "validateCompany:success"
      };
    } else {
      return {
        isValidCompany: false,
        suggestedAlternative: result.suggestedAlternative || null,
        currentStep: "validateCompany:failed",
        errors: [result.reason || "Invalid or obscure company search query."]
      };
    }
  } catch (error) {
    return {
      isValidCompany: false,
      currentStep: "validateCompany:error",
      errors: [`Company validation error: ${error.message}`]
    };
  }
}

// 2. Research Company Node
export async function researchCompanyNode(state) {
  const { companyFullName, tickerSymbol } = state;
  const query = `${companyFullName} (${tickerSymbol}) business model products summary`;
  
  try {
    const searchResults = await searchWeb(query);
    const prompt = getCompanyResearcherPrompt(companyFullName, tickerSymbol, searchResults);
    const research = await callGeminiJSON(prompt);

    return {
      companyOverview: research.overview,
      // Store basic overview data
      financialData: {
        industry: research.industry,
        headquarters: research.headquarters,
        keyProducts: research.keyProducts,
        founded: research.founded,
        ceo: research.ceo
      },
      currentStep: "researchCompany:success"
    };
  } catch (error) {
    return {
      currentStep: "researchCompany:error",
      errors: [`Research gathering error: ${error.message}`]
    };
  }
}

// 3. Fetch Financial Data Node
export async function fetchFinancialsNode(state) {
  const { tickerSymbol } = state;
  
  try {
    const financials = await fetchFinancialData(tickerSymbol);
    const mergedFinancials = {
      ...state.financialData, // preserve fields from researchCompany
      ...financials
    };

    const newSources = financials.source ? [{ name: financials.source, url: `https://finance.yahoo.com/quote/${tickerSymbol}` }] : [];

    return {
      financialData: mergedFinancials,
      sources: newSources,
      currentStep: "fetchFinancials:success"
    };
  } catch (error) {
    return {
      currentStep: "fetchFinancials:error",
      errors: [`Financial fetch error: ${error.message}`]
    };
  }
}

// 4. Fetch Recent News Node
export async function fetchNewsNode(state) {
  const { companyFullName, tickerSymbol } = state;
  
  try {
    const articles = await fetchNewsArticles(companyFullName, tickerSymbol);
    const newSources = articles.map(a => ({ name: a.source, url: a.url }));

    return {
      newsArticles: articles,
      sources: newSources,
      currentStep: "fetchNews:success"
    };
  } catch (error) {
    return {
      currentStep: "fetchNews:error",
      errors: [`News fetch error: ${error.message}`]
    };
  }
}

// 5. Analyze Financial Health Node
export async function analyzeFinancialsNode(state) {
  const { companyFullName, tickerSymbol, financialData, companyOverview } = state;
  
  try {
    const prompt = getFinancialAnalystPrompt(companyFullName, tickerSymbol, financialData, companyOverview);
    const analysis = await callGeminiJSON(prompt);

    return {
      financialAnalysis: analysis,
      currentStep: "analyzeFinancials:success"
    };
  } catch (error) {
    return {
      currentStep: "analyzeFinancials:error",
      errors: [`Financial analysis error: ${error.message}`]
    };
  }
}

// 6. Analyze News Sentiment Node
export async function analyzeNewsSentimentNode(state) {
  const { companyFullName, tickerSymbol, newsArticles } = state;
  
  try {
    const prompt = getNewsAnalystPrompt(companyFullName, tickerSymbol, newsArticles);
    const sentiment = await callGeminiJSON(prompt);

    return {
      newsSentiment: sentiment,
      currentStep: "analyzeNewsSentiment:success"
    };
  } catch (error) {
    return {
      currentStep: "analyzeNewsSentiment:error",
      errors: [`News sentiment analysis error: ${error.message}`]
    };
  }
}

// 7. Identify Risks Node
export async function identifyRisksNode(state) {
  const { companyFullName, tickerSymbol, financialAnalysis, newsSentiment, companyOverview } = state;
  
  try {
    const prompt = getRiskAnalystPrompt(companyFullName, tickerSymbol, financialAnalysis, newsSentiment, companyOverview);
    const risks = await callGeminiJSON(prompt);

    return {
      risks: risks,
      currentStep: "identifyRisks:success"
    };
  } catch (error) {
    return {
      currentStep: "identifyRisks:error",
      errors: [`Risk identification error: ${error.message}`]
    };
  }
}

// 8. Generate Recommendation Node
export async function generateRecommendationNode(state) {
  const { companyFullName, tickerSymbol, financialAnalysis, newsSentiment, risks } = state;
  
  try {
    const prompt = getInvestmentAdvisorPrompt(companyFullName, tickerSymbol, financialAnalysis, newsSentiment, risks);
    const recommendation = await callGeminiJSON(prompt);

    return {
      recommendation: recommendation,
      currentStep: "generateRecommendation:success"
    };
  } catch (error) {
    return {
      currentStep: "generateRecommendation:error",
      errors: [`Recommendation generation error: ${error.message}`]
    };
  }
}

// 9. Generate Executive Report Node
export async function generateReportNode(state) {
  const { companyFullName, tickerSymbol, companyOverview, financialAnalysis, newsSentiment, risks, recommendation } = state;
  
  try {
    const prompt = getReportWriterPrompt(companyFullName, tickerSymbol, companyOverview, financialAnalysis, newsSentiment, risks, recommendation);
    const reportResult = await callGeminiJSON(prompt);

    return {
      executiveReport: reportResult.reportText,
      currentStep: "generateReport:success"
    };
  } catch (error) {
    return {
      currentStep: "generateReport:error",
      errors: [`Report generation error: ${error.message}`]
    };
  }
}
