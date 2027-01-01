
export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    // Test del collegamento al database
    if (url.pathname === "/api/status") {
      try {
        const result = await env.DB.prepare(
          "SELECT 1 AS connected"
        ).first();

        return Response.json({
          status: "online",
          database: result.connected === 1 ? "connected" : "error"
        });
      } catch (error) {
        return Response.json({
          status: "error",
          message: error.message
        }, { status: 500 });
      }
    }

    // Tutte le altre richieste continuano a servire il sito
    return env.ASSETS.fetch(request);
  }
};
