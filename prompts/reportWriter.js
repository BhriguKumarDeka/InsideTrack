/**
 * Prompt for compiling the executive summary report.
 * Target Output: Markdown text or JSON containing the report text. Let's do a JSON containing reportText so we can parse it.
 */
export function getReportWriterPrompt(fullName, tickerSymbol, companyOverview, financialAnalysis, newsSentiment, risksInfo, recommendation) {
  return `You are an Executive Report Writer. Your task is to compile a highly polished, professional investment research executive report for the following company.

Company: ${fullName} (${tickerSymbol})
Overview: ${JSON.stringify(companyOverview)}
Financials: ${JSON.stringify(financialAnalysis)}
News: ${JSON.stringify(newsSentiment)}
Risks/Opps: ${JSON.stringify(risksInfo)}
Recommendation: ${JSON.stringify(recommendation)}

Instructions:
1. Write a professional, comprehensive, and cohesive Executive Summary report in Markdown format.
2. The report should look like a Bloomberg or Goldman Sachs analyst briefing.
3. Structure the report with the following sections (do not include the top h1, start with h2):
   - ## Business Overview (brief synthesis)
   - ## Key Investment Thesis (why this company is a buy or avoid)
   - ## Financial Standing & Valuation Assessment
   - ## Market Sentiment & News Highlights
   - ## Critical Risks & Mitigating Factors
4. Keep the tone objective, analytical, and professional.
5. You must respond ONLY with a raw JSON object containing the field "reportText" which holds the markdown string. Do not include markdown code block formatting (like \`\`\`json) or any other text before or after the JSON.

Output JSON Schema:
{
  "reportText": string (markdown formatted report)
}`;
}
