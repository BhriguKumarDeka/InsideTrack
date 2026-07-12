/**
 * Financial API Wrapper for Alpha Vantage.
 * Includes a robust fallback mechanism generating realistic financial metrics
 * if the API key is missing or rate limits are exceeded.
 */

export async function fetchFinancialData(tickerSymbol) {
  const apiKey = process.env.ALPHA_VANTAGE_API_KEY;

  if (!apiKey) {
    console.warn("Alpha Vantage API key missing. Using simulated financial data.");
    return getMockFinancialData(tickerSymbol);
  }

  try {
    // 1. Fetch Global Quote for current price and volume
    const quoteUrl = `https://www.alphavantage.co/query?function=GLOBAL_QUOTE&symbol=${tickerSymbol}&apikey=${apiKey}`;
    const quoteRes = await fetch(quoteUrl);
    const quoteData = await quoteRes.json();

    if (quoteData["Information"] || quoteData["Note"]) {
      console.warn("Alpha Vantage rate limit reached. Using simulated financial data.");
      return getMockFinancialData(tickerSymbol);
    }

    const quote = quoteData["Global Quote"] || {};

    // 2. Fetch Company Overview for margins, PE, EPS, market cap
    const overviewUrl = `https://www.alphavantage.co/query?function=OVERVIEW&symbol=${tickerSymbol}&apikey=${apiKey}`;
    const overviewRes = await fetch(overviewUrl);
    const overviewData = await overviewRes.json();

    if (!overviewData || Object.keys(overviewData).length === 0 || overviewData["Information"]) {
      // Graceful fallback to mock if overview fails
      return {
        price: quote["05. price"] ? parseFloat(quote["05. price"]) : 150.00,
        change: quote["09. change"] ? parseFloat(quote["09. change"]) : 0.00,
        changePercent: quote["10. change percent"] ? quote["10. change percent"] : "0.00%",
        volume: quote["06. volume"] ? parseInt(quote["06. volume"]) : 50000000,
        ...getMockFinancialOverview(tickerSymbol),
        source: "Alpha Vantage (Partial) + Simulation"
      };
    }

    return {
      price: parseFloat(quote["05. price"] || overviewData["AnalystTargetPrice"] || "150.00"),
      change: parseFloat(quote["09. change"] || "0.00"),
      changePercent: quote["10. change percent"] || "0.00%",
      volume: parseInt(quote["06. volume"] || "0"),
      marketCap: formatNumber(overviewData["MarketCapitalization"]),
      peRatio: parseFloat(overviewData["PERatio"] || "0"),
      eps: parseFloat(overviewData["EPS"] || "0"),
      dividendYield: parseFloat(overviewData["DividendYield"] || "0") * 100, // as percentage
      profitMargin: parseFloat(overviewData["ProfitMargin"] || "0") * 100, // as percentage
      operatingMargin: parseFloat(overviewData["OperatingMarginProfit"] || "0") * 100,
      revenueTTM: formatNumber(overviewData["RevenueTTM"]),
      grossProfitTTM: formatNumber(overviewData["GrossProfitTTM"]),
      ebitda: formatNumber(overviewData["EBITDA"]),
      pegratio: parseFloat(overviewData["PEGRatio"] || "0"),
      fiftyTwoWeekHigh: parseFloat(overviewData["52WeekHigh"] || "0"),
      fiftyTwoWeekLow: parseFloat(overviewData["52WeekLow"] || "0"),
      source: "Alpha Vantage Real-time"
    };

  } catch (error) {
    console.error("Failed to fetch financial data from Alpha Vantage:", error);
    return getMockFinancialData(tickerSymbol);
  }
}

function formatNumber(numStr) {
  if (!numStr || numStr === "None") return "N/A";
  const num = parseFloat(numStr);
  if (isNaN(num)) return "N/A";
  if (num >= 1e12) return `$${(num / 1e12).toFixed(2)}T`;
  if (num >= 1e9) return `$${(num / 1e9).toFixed(2)}B`;
  if (num >= 1e6) return `$${(num / 1e6).toFixed(2)}M`;
  return `$${num.toLocaleString()}`;
}

// Generates complete mock data including current prices
function getMockFinancialData(tickerSymbol) {
  const baseData = getMockFinancialOverview(tickerSymbol);
  const price = baseData.estimatedPrice;
  delete baseData.estimatedPrice;

  return {
    price: price,
    change: parseFloat((Math.random() * 6 - 3).toFixed(2)),
    changePercent: `${(Math.random() * 3).toFixed(2)}%`,
    volume: Math.floor(Math.random() * 80000000) + 10000000,
    ...baseData,
    source: "InsideTrack Market Simulation"
  };
}

// Generates company-specific mock details
function getMockFinancialOverview(tickerSymbol) {
  const cleanTicker = tickerSymbol.toUpperCase();
  
  const presets = {
    AAPL: {
      estimatedPrice: 185.50,
      marketCap: "$3.02T",
      peRatio: 30.5,
      eps: 6.13,
      dividendYield: 0.52,
      profitMargin: 26.2,
      operatingMargin: 30.7,
      revenueTTM: "$385.70B",
      grossProfitTTM: "$170.20B",
      ebitda: "$125.80B",
      pegratio: 2.1,
      fiftyTwoWeekHigh: 199.62,
      fiftyTwoWeekLow: 164.08
    },
    TSLA: {
      estimatedPrice: 220.10,
      marketCap: "$698.50B",
      peRatio: 72.8,
      eps: 3.10,
      dividendYield: 0,
      profitMargin: 11.2,
      operatingMargin: 9.8,
      revenueTTM: "$96.77B",
      grossProfitTTM: "$17.66B",
      ebitda: "$14.10B",
      pegratio: 3.4,
      fiftyTwoWeekHigh: 299.29,
      fiftyTwoWeekLow: 138.80
    },
    MSFT: {
      estimatedPrice: 420.30,
      marketCap: "$3.12T",
      peRatio: 36.2,
      eps: 11.60,
      dividendYield: 0.71,
      profitMargin: 35.8,
      operatingMargin: 44.6,
      revenueTTM: "$227.58B",
      grossProfitTTM: "$158.40B",
      ebitda: "$114.60B",
      pegratio: 2.5,
      fiftyTwoWeekHigh: 430.82,
      fiftyTwoWeekLow: 315.18
    },
    NVDA: {
      estimatedPrice: 900.50,
      marketCap: "$2.26T",
      peRatio: 75.3,
      eps: 11.93,
      dividendYield: 0.02,
      profitMargin: 48.8,
      operatingMargin: 54.1,
      revenueTTM: "$60.92B",
      grossProfitTTM: "$44.30B",
      ebitda: "$34.48B",
      pegratio: 1.2,
      fiftyTwoWeekHigh: 974.00,
      fiftyTwoWeekLow: 262.20
    },
    AMZN: {
      estimatedPrice: 175.40,
      marketCap: "$1.82T",
      peRatio: 61.4,
      eps: 2.90,
      dividendYield: 0,
      profitMargin: 5.3,
      operatingMargin: 7.5,
      revenueTTM: "$574.78B",
      grossProfitTTM: "$270.00B",
      ebitda: "$85.50B",
      pegratio: 1.8,
      fiftyTwoWeekHigh: 189.77,
      fiftyTwoWeekLow: 97.71
    }
  };

  if (presets[cleanTicker]) {
    return presets[cleanTicker];
  }

  // Generic generator for unlisted companies
  const mockPrice = Math.floor(Math.random() * 280) + 20;
  const mockCap = (Math.random() * 400 + 10).toFixed(2);
  const pe = parseFloat((Math.random() * 40 + 10).toFixed(1));
  const eps = parseFloat((mockPrice / pe).toFixed(2));
  
  return {
    estimatedPrice: mockPrice,
    marketCap: `$${mockCap}B`,
    peRatio: pe,
    eps: eps,
    dividendYield: Math.random() > 0.4 ? parseFloat((Math.random() * 3).toFixed(2)) : 0,
    profitMargin: parseFloat((Math.random() * 20 + 5).toFixed(1)),
    operatingMargin: parseFloat((Math.random() * 25 + 5).toFixed(1)),
    revenueTTM: `$${(mockCap * 0.25).toFixed(2)}B`,
    grossProfitTTM: `$${(mockCap * 0.12).toFixed(2)}B`,
    ebitda: `$${(mockCap * 0.06).toFixed(2)}B`,
    pegratio: parseFloat((Math.random() * 2 + 0.5).toFixed(2)),
    fiftyTwoWeekHigh: parseFloat((mockPrice * (1 + Math.random() * 0.3)).toFixed(2)),
    fiftyTwoWeekLow: parseFloat((mockPrice * (1 - Math.random() * 0.3)).toFixed(2))
  };
}
