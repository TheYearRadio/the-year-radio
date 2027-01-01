
function durationToSeconds(duration) {
  const match = duration.match(
    /PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/
  );

  if (!match) return 0;

  return (
    Number(match[1] || 0) * 3600 +
    Number(match[2] || 0) * 60 +
    Number(match[3] || 0)
  );
}

function isLikelySingleTrack(title, description) {
  const text = `${title} ${description}`.toLowerCase();

  const excluded = [
    "full album",
    "full lp",
    "complete album",
    "entire album",
    "full playlist",
    "greatest hits",
    "top 10",
    "top 20",
    "top 100",
    "compilation",
    "best of",
    "album collection",
    "discography",
    "nonstop mix",
    "continuous mix",
    "megamix",
    "karaoke",
    "reaction",
    "review",
    "ranking"
  ];

  return !excluded.some(word => text.includes(word));
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
if (url.pathname === "/api/check-secret") {
  return Response.json({
    secretPresent: Boolean(env.YOUTUBE_API_KEY)
  });
}
    // Verifica database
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

    // Ricerca musicale YouTube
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

      if (!env.YOUTUBE_API_KEY) {
        return Response.json({
          status: "error",
          message: "Chiave YouTube API non configurata."
        }, { status: 500 });
      }

      try {
        const searchUrl = new URL(
          "https://www.googleapis.com/youtube/v3/search"
        );

        searchUrl.searchParams.set("part", "snippet");
        searchUrl.searchParams.set("type", "video");
        searchUrl.searchParams.set("videoCategoryId", "10");
        searchUrl.searchParams.set("videoEmbeddable", "true");
        searchUrl.searchParams.set("maxResults", "25");
        searchUrl.searchParams.set("q", `${query} ${year}`);
        searchUrl.searchParams.set("key", env.YOUTUBE_API_KEY);

        const searchResponse = await fetch(searchUrl);

        if (!searchResponse.ok) {
          return Response.json({
            status: "error",
            message: `YouTube Search error ${searchResponse.status}.`
          }, { status: 502 });
        }

        const searchData = await searchResponse.json();

        const items = searchData.items || [];

        if (items.length === 0) {
          return Response.json({
            status: "success",
            year,
            query,
            returned: 0,
            tracks: []
          });
        }

        const videoIds = items
          .map(item => item.id?.videoId)
          .filter(Boolean);

        const detailsUrl = new URL(
          "https://www.googleapis.com/youtube/v3/videos"
        );

        detailsUrl.searchParams.set("part", "contentDetails");
        detailsUrl.searchParams.set("id", videoIds.join(","));
        detailsUrl.searchParams.set("key", env.YOUTUBE_API_KEY);

        const detailsResponse = await fetch(detailsUrl);

        if (!detailsResponse.ok) {
          return Response.json({
            status: "error",
            message: `YouTube video details error ${detailsResponse.status}.`
          }, { status: 502 });
        }

        const detailsData = await detailsResponse.json();

        const durationMap = new Map(
          (detailsData.items || []).map(video => [
            video.id,
            durationToSeconds(video.contentDetails.duration)
          ])
        );

        const tracks = items
          .map(item => {
            const videoId = item.id?.videoId;
            const snippet = item.snippet || {};
            const duration = durationMap.get(videoId) || 0;

            return {
              videoId,
              title: snippet.title,
              channel: snippet.channelTitle,
              publishedAt: snippet.publishedAt,
              description: snippet.description,
              thumbnail: snippet.thumbnails?.medium?.url || null,
              durationSeconds: duration,
              url: `https://www.youtube.com/watch?v=${videoId}`
            };
          })
          .filter(track =>
            track.videoId &&
            track.durationSeconds >= 60 &&
            track.durationSeconds <= 720 &&
            isLikelySingleTrack(track.title, track.description)
          );

        return Response.json({
          status: "success",
          year,
          query,
          searched: items.length,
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

    return env.ASSETS.fetch(request);
  }
};
