import { serve } from "bun";
import { existsSync } from "fs";

serve({
  port: 3000,
  async fetch(req) {
    const url = new URL(req.url);
    const path = url.pathname === "/" ? "/index.html" : url.pathname;
    const filePath = `./src${path}`;

    if (!existsSync(filePath)) {
      return new Response("404 Not Found", { status: 404 });
    }

    const file = Bun.file(filePath);
    return new Response(file);
  },
});

console.log("✅ Serving P5.js project on http://localhost:3000");
