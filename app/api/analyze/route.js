import { researchGraph } from "@/graph/workflow";

export const runtime = "nodejs"; // langgraph requires nodejs environment due to fetch/file systems

export async function POST(req) {
  try {
    const body = await req.json();
    const { companyName } = body;

    if (!companyName || !companyName.trim()) {
      return new Response(JSON.stringify({ error: "Company name is required." }), {
        status: 400,
        headers: { "Content-Type": "application/json" }
      });
    }

    const encoder = new TextEncoder();
    
    // Create ReadableStream for SSE
    const stream = new ReadableStream({
      async start(controller) {
        const sendEvent = (event, data) => {
          try {
            controller.enqueue(
              encoder.encode(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`)
            );
          } catch (e) {
            // Controller might be closed if client disconnected
            console.warn("Attempted to send SSE event after controller closed.");
          }
        };

        try {
          sendEvent("step", { step: "initiate", status: "running" });

          // Stream graph updates step-by-step
          const graphStream = await researchGraph.stream(
            { companyName },
            { streamMode: "updates" }
          );

          let finalStateAccumulator = {};

          for await (const update of graphStream) {
            const nodeName = Object.keys(update)[0];
            const nodeData = update[nodeName];

            // Accumulate state updates
            finalStateAccumulator = {
              ...finalStateAccumulator,
              ...nodeData
            };

            // Stream step completion details
            sendEvent("step", {
              step: nodeName,
              status: "complete",
              data: nodeData
            });

            // Gating: If company is validated as false, we stop and send validation error
            if (nodeName === "validateCompany" && !nodeData.isValidCompany) {
              sendEvent("error", {
                step: "validateCompany",
                message: nodeData.errors?.[0] || "Invalid publicly-traded company query."
              });
              controller.close();
              return;
            }
          }

          // Complete streaming by sending final compiled state
          sendEvent("done", { finalState: finalStateAccumulator });
          controller.close();

        } catch (error) {
          console.error("LangGraph processing pipeline crashed:", error);
          sendEvent("error", {
            step: "pipeline",
            message: `Analysis pipeline crashed: ${error.message}`
          });
          controller.close();
        }
      }
    });

    return new Response(stream, {
      headers: {
        "Content-Type": "text/event-stream",
        "Cache-Control": "no-cache, no-transform",
        "Connection": "keep-alive",
        "X-Accel-Buffering": "no" // Disable buffering for Nginx/Vercel to enable immediate flush
      }
    });

  } catch (error) {
    console.error("API route error:", error);
    return new Response(JSON.stringify({ error: `Internal Server Error: ${error.message}` }), {
      status: 500,
      headers: { "Content-Type": "application/json" }
    });
  }
}
