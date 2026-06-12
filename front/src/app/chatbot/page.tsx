import { ChatbotWidget } from "./chatbot_component/ChatbotWidget";

export default function WidgetPage() {
  return (
    <>
      <style>{`
        html,
        body {
          background: transparent !important;
          margin: 0;
          overflow: hidden;
        }
      `}</style>
      <ChatbotWidget iframeMode />
    </>
  );
}
