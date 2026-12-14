"use strict";

if ("serviceWorker" in navigator && window.isSecureContext) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("./sw.js")
      .then(() => console.info("Grønne Hjerter PWA: OK"))
      .catch(error => console.warn("PWA:", error));
  });
}
