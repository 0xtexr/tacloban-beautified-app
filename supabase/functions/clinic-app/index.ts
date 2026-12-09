const APP_URL = "https://0xtexr.github.io/tacloban-beautified-app/";

Deno.serve((req: Request) => {
  if (req.method !== "GET" && req.method !== "HEAD") {
    return new Response("Method not allowed", { status: 405 });
  }
  return new Response(null, {
    status: 302,
    headers: {
      "Location": APP_URL,
      "Cache-Control": "no-store"
    }
  });
});
