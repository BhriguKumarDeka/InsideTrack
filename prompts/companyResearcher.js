/**
 * Prompt for compiling general company research.
 * Target Output: JSON containing overview, industry, headquarters, keyProducts, founded, ceo
 */
export function getCompanyResearcherPrompt(fullName, tickerSymbol, searchResults) {
  return `You are a Senior Business Research Analyst. Your task is to synthesize general research about a company using search results.

Company: ${fullName} (${tickerSymbol})
Search Results:
${searchResults}

Instructions:
1. Extract and organize the key facts about this company.
2. Draft a concise but comprehensive overview of the company's business model and position in its industry.
3. Identify the headquarters location, primary industry, key products/services, founded year, and current CEO.
4. Synthesize the findings into a clean JSON structure.

You must respond ONLY with a raw JSON object. Do not include markdown code block formatting (like \`\`\`json) or any other text before or after the JSON.

Output JSON Schema:
{
  "overview": string (detailed 2-3 sentence overview),
  "industry": string,
  "headquarters": string,
  "keyProducts": string[],
  "founded": string,
  "ceo": string
}`;
}
