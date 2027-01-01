
function durationToSeconds(duration = "") {
  const match = duration.match(/PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/);
  if (!match) return 0;
  return Number(match[1] || 0) * 3600 +
    Number(match[2] || 0) * 60 + Number(match[3] || 0);
}

function cleanText(value = "") {
  return value.normalize("NFKD").toLowerCase();
}

function scoreTrack(item, year, terms) {
  const title = item.snippet?.title || "";
  const description = item.snippet?.description || "";
  const channel = item.snippet?.channelTitle || "";
  const text = cleanText(title + " " + description + " " + channel);
  let score = 50;

  if (text.includes(String(year))) score += 8;
  if (/\bofficial\b|\btopic\b|\bvevo\b|\b(label|records|recordings)\b/i.test(channel)) score += 9;
  if (/\b(top \d+|greatest hits|full album|full lp|complete album|entire album|compilation|best of|playlist|discography|nonstop mix|continuous mix|megamix|medley|karaoke|reaction|review|ranking|shorts?|teaser|trailer)\b/i.test(text)) score -= 55;
  if (/\b(cover|tribute|tribute band|performed by|in the style of)\b/i.test(text)) score -= 24;
  if (/\b(live|concert|festival)\b/i.test(text)) score -= 4;
  if (terms.some(term => cleanText(title).includes(cleanText(term)))) score += 5;

  return Math.max(0, Math.min(100, score));
}

function makeQueries({year, mode, country, continent}) {
  if (mode === "national") {
    if (!country) throw new Error("Per NATIONAL RADIO serve il nome del paese.");
    return [
      \`\${country} popular music singles \${year} original song\`,
      \`\${country} \${year} pop rock soul local music single\`
    ];
  }
  if (mode === "continental") {
    if (!continent) throw new Error("Per CONTINENTAL RADIO serve il continente.");
    return [
      \`\${continent} music singles \${year} popular local songs\`,
      \`\${continent} \${year} pop rock soul folk music original song\`
    ];
  }
  return [
    \`world music international hits and local songs \${year} original single\`,
    \`popular music around the world \${year} regional local songs\`
  ];
}

async function searchCandidates(query, env) {
  const searchUrl = new URL("https://www.googleapis.com/youtube/v3/search");
  for (const [key, value] of Object.entries({
    part: "snippet",
    type: "video",
    videoCategoryId: "10",
    videoEmbeddable: "true",
    maxResults: "25",
    q: query,
    key: env.YOUTUBE_API_KEY
  })) searchUrl.searchParams.set(key, value);

  const response = await fetch(searchUrl);
  if (!response.ok) throw new Error(\`YouTube Search error \${response.status}\`);
  const data = await response.json();
  return data.items || [];
}

async function enrichCandidates(items, year, terms, env) {
  const unique = [...new Map(items
    .filter(item => item.id?.videoId)
    .map(item => [item.id.videoId, item])).values()];

  if (!unique.length) return [];

  const detailsUrl = new URL("https://www.googleapis.com/youtube/v3/videos");
  detailsUrl.searchParams.set("part", "contentDetails,status");
  detailsUrl.searchParams.set("id", unique.map(item => item.id.videoId).join(","));
  detailsUrl.searchParams.set("key", env.YOUTUBE_API_KEY);

  const response = await fetch(detailsUrl);
  if (!response.ok) throw new Error(\`YouTube video details error \${response.status}\`);
  const data = await response.json();
  const details = new Map((data.items || []).map(video => [video.id, video]));

  return unique.map(item => {
    const id = item.id.videoId;
    const video = details.get(id);
    const snippet = item.snippet || {};
    const durationSeconds = durationToSeconds(video?.contentDetails?.duration);
    const score = scoreTrack(item, year, terms);
    return {
      videoId: id,
      title: snippet.title || "Unknown title",
      channel: snippet.channelTitle || "",
      publishedAt: snippet.publishedAt || null,
      description: snippet.description || "",
      thumbnail: snippet.thumbnails?.medium?.url || null,
      durationSeconds,
      score,
      url: \`https://www.youtube.com/watch?v=\${id}\`
    };
  }).filter(track =>
    track.durationSeconds >= 90 &&
    track.durationSeconds <= 600 &&
    details.get(track.videoId)?.status?.embeddable !== false &&
    track.score >= 35
  );
}

async function discover({year, mode, country, continent, exclude = [], count = 10}, env) {
  if (!env.YOUTUBE_API_KEY) throw new Error("Chiave YouTube API non configurata.");
  const queries = makeQueries({year, mode, country, continent});
  const results = await Promise.all(queries.map(query => searchCandidates(query, env)));
  const all = results.flat();
  const terms = [country, continent].filter(Boolean);
  const candidates = await enrichCandidates(all, year, terms, env);
  const excluded = new Set(exclude);
  const available = candidates
    .filter(track => !excluded.has(track.videoId))
    .sort((a, b) => b.score - a.score);

  const selected = [];
  const seenChannels = new Set();
  for (const track of available) {
    if (selected.length >= count) break;
    const channelKey = cleanText(track.channel);
    if (seenChannels.has(channelKey) && available.length > count + 3) continue;
    selected.push(track);
    seenChannels.add(channelKey);
  }

  return {
    status: "success",
    year,
    mode,
    country: country || null,
    continent: continent || null,
    queries,
    searched: all.length,
    returned: selected.length,
    tracks: selected
  };
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname === "/api/status") {
      try {
        const result = await env.DB.prepare("SELECT 1 AS connected").first();
        return Response.json({
          status: "online",
          database: result.connected === 1 ? "connected" : "error"
        });
      } catch (error) {
        return Response.json({status: "error", message: error.message}, {status: 500});
      }
    }

    if (url.pathname === "/api/youtube/session" || url.pathname === "/api/youtube/next") {
      const year = Number(url.searchParams.get("year"));
      const mode = (url.searchParams.get("mode") || "world").toLowerCase();
      const country = url.searchParams.get("country") || "";
      const continent = url.searchParams.get("continent") || "";
      const count = url.pathname.endsWith("/next") ? 1 : 10;
      let exclude = [];

      try {
        if (!Number.isInteger(year) || year < 1900 || year > new Date().getFullYear()) {
          return Response.json({status: "error", message: "Anno non valido."}, {status: 400});
        }
        if (!["world", "continental", "national"].includes(mode)) {
          return Response.json({status: "error", message: "Modalità radio non valida."}, {status: 400});
        }
        if (mode === "national" && !country.trim()) {
          return Response.json({status: "error", message: "Seleziona un paese."}, {status: 400});
        }
        if (mode === "continental" && !continent.trim()) {
          return Response.json({status: "error", message: "Seleziona un continente."}, {status: 400});
        }
        if (url.searchParams.has("exclude")) {
          exclude = url.searchParams.get("exclude").split(",").filter(Boolean).slice(0, 100);
        }

        const result = await discover({year, mode, country, continent, exclude, count}, env);
        return Response.json(result);
      } catch (error) {
        return Response.json({
          status: "error",
          message: error.message || "Impossibile completare la ricerca musicale."
        }, {status: 502});
      }
    }

    // Endpoint di ricerca semplice mantenuto per i test.
    if (url.pathname === "/api/youtube/search") {
      const year = Number(url.searchParams.get("year"));
      const query = url.searchParams.get("q");
      if (!Number.isInteger(year) || year < 1900 || year > new Date().getFullYear() || !query?.trim()) {
        return Response.json({status: "error", message: "Anno o ricerca non validi."}, {status: 400});
      }
      try {
        const items = await searchCandidates(\`\${query} \${year}\`, env);
        const tracks = await enrichCandidates(items, year, [query], env);
        return Response.json({status: "success", year, query, searched: items.length, returned: tracks.length, tracks});
      } catch (error) {
        return Response.json({status: "error", message: error.message}, {status: 502});
      }
    }

    return env.ASSETS.fetch(request);
  }
};
