
export default {
  async fetch(request, env) {
    const url = new URL(request.url);
if (url.pathname === "/api/check-secret") {
  return Response.json({
    secretPresent: Boolean(env.YOUTUBE_API_KEY)
  });
}
    // Verifica collegamento al database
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

    // Ricerca musicale su YouTube
    if (url.pathname === "/api/youtube/search") {
      const year = Number(url.searchParams.get("year"));
      const query = url.searchParams.get("q");

      if (!Number.isInteger(year) || year < 1900 || year > 2027) {
        return Response.json({
          status: "error",
          message: "Inserisci un anno tra 1900 e 2027."
        }, { status: 400 });
      }

      if (!query || query.trim().length < 2) {
        return Response.json({
          status: "error",
          message: "Inserisci una ricerca musicale."
        }, { status: 400 });
      }
console.log("YouTube secret presente:", Boolean(env.YOUTUBE_API_KEY));
      if (!env.YOUTUBE_API_KEY) {
        return Response.json({
          status: "error",
          message: "Chiave YouTube API non configurata."
        }, { status: 500 });
      }

      try {
        const youtubeUrl = new URL(
          "https://www.googleapis.com/youtube/v3/search"
        );

        youtubeUrl.searchParams.set("part", "snippet");
        youtubeUrl.searchParams.set("type", "video");
        youtubeUrl.searchParams.set("videoCategoryId", "10");
        youtubeUrl.searchParams.set("videoEmbeddable", "true");
        youtubeUrl.searchParams.set("videoSyndicated", "true");
        youtubeUrl.searchParams.set("maxResults", "10");
        youtubeUrl.searchParams.set("q", `${query} ${year}`);
        youtubeUrl.searchParams.set("key", env.YOUTUBE_API_KEY);

        const response = await fetch(youtubeUrl.toString());

        if (!response.ok) {
          return Response.json({
            status: "error",
            message: `YouTube API ha restituito errore ${response.status}.`
          }, { status: 502 });
        }

        const data = await response.json();

        const tracks = (data.items || [])
          .filter(item => item.id?.videoId)
          .map(item => ({
            videoId: item.id.videoId,
            title: item.snippet.title,
            channel: item.snippet.channelTitle,
            publishedAt: item.snippet.publishedAt,
            description: item.snippet.description,
            thumbnail: item.snippet.thumbnails?.medium?.url || null,
            url: `https://www.youtube.com/watch?v=${item.id.videoId}`
          }));

        return Response.json({
          status: "success",
          year,
          query,
          returned: tracks.length,
          tracks
        });

      } catch (error) {
        return Response.json({
          status: "error",
          message: "Impossibile completare la ricerca YouTube."
        }, { status: 500 });
      }
    }

    // Tutte le altre richieste servono normalmente il sito
    return env.ASSETS.fetch(request);
  }
};
