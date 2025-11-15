import { serve } from "bun";
import { existsSync, watch } from "fs";

let reloadController = null;

serve({
  port: 3000,
  idleTimeout: 0,
  async fetch(req) {
    const url = new URL(req.url);

    if (url.pathname === "/client-log" && req.method === "POST") {
      const json = await req.json().catch(() => null);
    
      if (json) {
        console.log(`🖥️ Client console[${json.type}] →`, ...json.message);
      }
    
      return new Response("ok");
    }

    if (url.pathname === "/reload") {
      const stream = new ReadableStream({
        start(controller) {
          reloadController = controller;
        },
        cancel() {
          reloadController = null;
        },
      });

      return new Response(stream, {
        headers: {
          "Content-Type": "text/event-stream",
          "Cache-Control": "no-cache",
          Connection: "keep-alive",
        },
      });
    }

    const path = url.pathname === "/" ? "/index.html" : url.pathname;
    const filePath = `./src${path}`;

    if (!existsSync(filePath)) {
      return new Response("404 Not Found", { status: 404 });
    }

    return new Response(Bun.file(filePath));
  },
});

console.log("🔥 Dev server with live reload on http://localhost:3000");

// Watch files inside src/
watch("./src", { recursive: true }, () => {
  if (reloadController) {
    reloadController.enqueue("data: reload\n\n");
    console.log("Server Refreshed! 🔁");
  }
});
