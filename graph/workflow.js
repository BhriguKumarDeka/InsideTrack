import { StateGraph, START, END } from "@langchain/langgraph";
import { GraphState } from "./state";
import {
  validateCompanyNode,
  researchCompanyNode,
  fetchFinancialsNode,
  fetchNewsNode,
  analyzeFinancialsNode,
  analyzeNewsSentimentNode,
  identifyRisksNode,
  generateRecommendationNode,
  generateReportNode
} from "./nodes";

// Instantiate the state graph
const workflow = new StateGraph(GraphState)
  .addNode("validateCompany", validateCompanyNode)
  .addNode("researchCompany", researchCompanyNode)
  .addNode("fetchFinancials", fetchFinancialsNode)
  .addNode("fetchNews", fetchNewsNode)
  .addNode("analyzeFinancials", analyzeFinancialsNode)
  .addNode("analyzeNewsSentiment", analyzeNewsSentimentNode)
  .addNode("identifyRisks", identifyRisksNode)
  .addNode("generateRecommendation", generateRecommendationNode)
  .addNode("generateReport", generateReportNode);

// Define linear & fanned relationships
workflow.addEdge(START, "validateCompany");

// Validation conditional routing
workflow.addConditionalEdges(
  "validateCompany",
  (state) => {
    return state.isValidCompany ? "valid" : "invalid";
  },
  {
    valid: "researchCompany",
    invalid: END
  }
);

// Fork into parallel paths
workflow.addEdge("researchCompany", "fetchFinancials");
workflow.addEdge("researchCompany", "fetchNews");

// Run analysis steps in parallel paths
workflow.addEdge("fetchFinancials", "analyzeFinancials");
workflow.addEdge("fetchNews", "analyzeNewsSentiment");

// Join fanned paths into identifyRisks node
workflow.addEdge("analyzeFinancials", "identifyRisks");
workflow.addEdge("analyzeNewsSentiment", "identifyRisks");

// Final linear segments
workflow.addEdge("identifyRisks", "generateRecommendation");
workflow.addEdge("generateRecommendation", "generateReport");
workflow.addEdge("generateReport", END);

// Compile graph
export const researchGraph = workflow.compile();
export default researchGraph;
