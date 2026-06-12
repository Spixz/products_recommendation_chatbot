"use client";

import { useEffect } from "react";
import { CopilotPopup, useRenderTool } from "@copilotkit/react-core/v2";
import { z } from "zod";
import { SearchArticlesToolComponent } from "./SearchArticlesToolComponent";

type ChatbotWidgetProps = {
  iframeMode?: boolean;
};

function notifyParent(open: boolean) {
  window.parent.postMessage(
    {
      source: "edilaix-copilot-widget",
      type: open ? "open" : "close",
    },
    "*",
  );
}

function isPopupVisible() {
  const popup = document.querySelector("[data-copilot-popup]");

  if (!(popup instanceof HTMLElement)) {
    return false;
  }

  return window.getComputedStyle(popup).pointerEvents !== "none";
}

export function ChatbotWidget({ iframeMode = false }: ChatbotWidgetProps) {
  useRenderTool(
    {
      name: "search_articles",
      parameters: z.object({
        query: z.string(),
        limit: z.number().int().optional(),
      }),
      render: ({ status, parameters }) => {
        const isSearching = status === "inProgress" || status === "executing";

        return (
          <SearchArticlesToolComponent
            isSearching={isSearching}
            query={parameters.query ?? ""}
          />
        );
      },
    },
    [],
  );

  useEffect(() => {
    const style = document.createElement("style");

    style.textContent = `
      [data-copilot-popup],
      .copilotKitPopup {
        background: #ffffff !important;
        border-radius: 20px !important;
        overflow: hidden !important;
      }

      .copilotKitButton {
        background: #c00a27 !important;
        border-color: #c00a27 !important;
      }
    `;
    document.head.appendChild(style);

    return () => {
      style.remove();
    };
  }, []);

  useEffect(() => {
    if (!iframeMode) {
      return;
    }

    const htmlBackground = document.documentElement.style.background;
    const bodyBackground = document.body.style.background;
    const bodyMargin = document.body.style.margin;
    const htmlOverflow = document.documentElement.style.overflow;
    const bodyOverflow = document.body.style.overflow;

    document.documentElement.style.background = "transparent";
    document.documentElement.style.overflow = "hidden";
    document.body.style.background = "transparent";
    document.body.style.margin = "0";
    document.body.style.overflow = "hidden";

    const updateParentSize = () => notifyParent(isPopupVisible());
    const observer = new MutationObserver(updateParentSize);

    observer.observe(document.body, {
      attributes: true,
      attributeFilter: ["class", "style"],
      childList: true,
      subtree: true,
    });

    updateParentSize();

    return () => {
      observer.disconnect();
      document.documentElement.style.background = htmlBackground;
      document.documentElement.style.overflow = htmlOverflow;
      document.body.style.background = bodyBackground;
      document.body.style.margin = bodyMargin;
      document.body.style.overflow = bodyOverflow;
    };
  }, [iframeMode]);

  return (
    <CopilotPopup
      defaultOpen={false}
      labels={{
        modalHeaderTitle: "Assistant Edilaix",
        welcomeMessageText:
          "Bienvenue sur l'assistant de recherche Edilaix. Sur quel sujet porte votre recherche ?",
      }}
    />
  );
}
