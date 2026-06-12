(function () {
  var script = document.currentScript;
  var existingIframe = document.getElementById("edilaix-copilot-widget-frame");

  if (!script || existingIframe) {
    return;
  }

  var scriptUrl = new URL(script.src);
  var widgetUrl = new URL(
    script.dataset.widgetUrl || "/chatbot",
    scriptUrl.origin,
  ).toString();
  var iframe = document.createElement("iframe");
  var openWidth = script.dataset.openWidth || "min(468px, calc(100vw - 24px))";
  var openHeight = script.dataset.openHeight || "min(656px, calc(100vh - 24px))";
  var closedSize = script.dataset.closedSize || "96px";
  var openRadius = script.dataset.openRadius || "20px";
  var closedRadius = script.dataset.closedRadius || "999px";

  iframe.id = "edilaix-copilot-widget-frame";
  iframe.title = script.dataset.title || "Assistant Edilaix";
  iframe.src = widgetUrl;
  iframe.allow = "clipboard-write; microphone";
  iframe.style.position = "fixed";
  iframe.style.right = script.dataset.right || "24px";
  iframe.style.bottom = script.dataset.bottom || "24px";
  iframe.style.width = closedSize;
  iframe.style.height = closedSize;
  iframe.style.border = "0";
  iframe.style.borderRadius = closedRadius;
  iframe.style.background = "transparent";
  iframe.style.colorScheme = "normal";
  iframe.style.overflow = "hidden";
  iframe.style.transition =
    "width 180ms ease, height 180ms ease, border-radius 180ms ease, box-shadow 180ms ease";
  iframe.style.zIndex = script.dataset.zIndex || "2147483647";

  function resize(open) {
    iframe.style.width = open ? openWidth : closedSize;
    iframe.style.height = open ? openHeight : closedSize;
    iframe.style.borderRadius = open ? openRadius : closedRadius;
    iframe.style.boxShadow = open
      ? "0 20px 56px rgba(15, 23, 42, 0.18)"
      : "none";
  }

  window.addEventListener("message", function (event) {
    var expectedOrigin = new URL(widgetUrl).origin;

    if (event.source !== iframe.contentWindow || event.origin !== expectedOrigin) {
      return;
    }

    if (!event.data || event.data.source !== "edilaix-copilot-widget") {
      return;
    }

    if (event.data.type === "open") {
      resize(true);
    }

    if (event.data.type === "close") {
      resize(false);
    }
  });

  document.body.appendChild(iframe);
})();
