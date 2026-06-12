import {
  CopilotRuntime,
  ExperimentalEmptyAdapter,
  copilotRuntimeNextJSAppRouterEndpoint,
} from "@copilotkit/runtime";
import { LangGraphHttpAgent } from "@copilotkit/runtime/langgraph";
import { NextRequest } from "next/server";

const serviceAdapter = new ExperimentalEmptyAdapter();
const copilotkitAgentUrl =
  process.env.COPILOTKIT_AGENT_URL || "http://127.0.0.1:8455/copilotkit";

const runtime = new CopilotRuntime({
  agents: {
    sales_agent: new LangGraphHttpAgent({
      url: copilotkitAgentUrl,
    }),
  },
});

export const POST = async (req: NextRequest) => {
  const { handleRequest } = copilotRuntimeNextJSAppRouterEndpoint({
    runtime,
    serviceAdapter,
    endpoint: "/api/copilotkit",
  });

  return handleRequest(req);
};
