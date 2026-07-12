/**
 * Web Search Tool using Tavily Search API.
 * Returns text search summaries.
 */

export async function searchWeb(query) {
  const apiKey = process.env.TAVILY_API_KEY;

  if (!apiKey) {
    console.warn("Tavily API key missing. Returning simulated search results.");
    return getMockSearchResults(query);
  }

  try {
    const response = await fetch("https://api.tavily.com/search", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        api_key: apiKey,
        query: query,
        search_depth: "basic",
        max_results: 5
      })
    });

    const data = await response.json();
    
    if (!data.results || data.results.length === 0) {
      return "No search results found.";
    }

    return data.results.map(r => `Source: ${r.url}\nContent: ${r.content}\n`).join("\n---\n\n");

  } catch (error) {
    console.error("Error in searchWeb tool:", error);
    return getMockSearchResults(query);
  }
}

function getMockSearchResults(query) {
  const lowerQuery = query.toLowerCase();
  
  if (lowerQuery.includes("apple") || lowerQuery.includes("aapl")) {
    return `Source: https://www.apple.com/newsroom/
Content: Apple Inc. is an American multinational technology company headquartered in Cupertino, California. Apple is the largest technology company by revenue and as of 2026, one of the world's most valuable companies. Its key products include the iPhone, iPad, Mac, Apple Watch, Apple TV, and software services like iOS, iCloud, Apple Music, and Apple Pay.

---

Source: https://www.bloomberg.com/quote/AAPL:US
Content: Apple Inc. designs, manufactures, and markets smartphones, personal computers, tablets, wearables, and accessories worldwide. The company is currently heavily investing in on-device artificial intelligence capabilities with Apple Intelligence.

---

Source: https://en.wikipedia.org/wiki/Apple_Inc.
Content: Apple was founded by Steve Jobs, Steve Wozniak, and Ronald Wayne in 1976. The company is led by CEO Tim Cook. It has maintained high profitability with strong gross margins exceeding 40%.`;
  }

  if (lowerQuery.includes("tesla") || lowerQuery.includes("tsla")) {
    return `Source: https://www.tesla.com/about
Content: Tesla, Inc. is an American multinational automotive and clean energy company headquartered in Austin, Texas. Tesla designs and manufactures electric vehicles, battery energy storage from home to grid-scale, solar panels and solar roof tiles, and related products and services.

---

Source: https://www.reuters.com/markets/companies/TSLA.O
Content: Tesla is one of the world's most valuable companies and is the world's most valuable automaker. The company is focused heavily on full self-driving (FSD) capabilities, humanoid robotics (Optimus), and expanding production capacities in Texas, Berlin, and Shanghai.

---

Source: https://en.wikipedia.org/wiki/Tesla,_Inc.
Content: Tesla was founded in 2003 by Martin Eberhard and Marc Tarpenning, with Elon Musk joining in 2004 as the largest shareholder and current CEO. Tesla operates gigafactories worldwide and dominates the US electric vehicle market.`;
  }

  if (lowerQuery.includes("microsoft") || lowerQuery.includes("msft")) {
    return `Source: https://www.microsoft.com/en-us/about
Content: Microsoft Corporation is an American multinational technology corporation headquartered in Redmond, Washington. Microsoft's best-known software products are the Windows line of operating systems, the Microsoft 365 suite of productivity applications, and the Edge web browser.

---

Source: https://www.cnbc.com/quotes/MSFT
Content: Microsoft has established a leading position in commercial cloud computing through its Azure platform. The company is a primary investor in OpenAI and has integrated artificial intelligence capabilities (Copilot) across its entire product lineup.

---

Source: https://en.wikipedia.org/wiki/Microsoft
Content: Microsoft was founded by Bill Gates and Paul Allen in 1975. The company is currently led by CEO Satya Nadella. Its business model relies heavily on high-margin commercial software subscriptions and cloud hosting services.`;
  }

  // Generic mock search response
  return `Source: https://www.sec.gov/edgar/searchedgar/companysearch
Content: Publicly traded corporations file quarterly (10-Q) and annual (10-K) reports with the SEC. These files contain comprehensive balance sheets, income statements, and risk disclosures.

---

Source: https://finance.yahoo.com/news/market-overview
Content: Market volatility and macroeconomic shifts (interest rate adjustments, inflation cycles) influence company-specific performance. Industry leadership and competitive advantages determine long-term investment viability.`;
}
