const port = Number(process.env.PORT ?? 4242);

const server = Bun.serve({
  port,
  fetch(req) {
    const url = new URL(req.url);

    if (url.pathname === "/health") {
      return Response.json({ ok: true, service: "loopci-control-plane" });
    }

    if (url.pathname === "/v1/runs") {
      return Response.json({
        runs: [],
        message: "Run storage is not implemented yet (Phase 2)."
      });
    }

    return new Response("Not found", { status: 404 });
  }
});

console.log(`LoopCI control plane listening on http://localhost:${server.port}`);
