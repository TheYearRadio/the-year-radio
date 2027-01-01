export default {
  async fetch(request, env) {
    const url = new URL(request.url);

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

    // Ricerca preliminare su MusicBrainz
    if (url.pathname === "/api/musicbrainz/search") {
      const year = Number(url.searchParams.get("year"));

      if (!Number.isInteger(year) || year < 1900 || year > 2027) {
        return Response.json({
          status: "error",
          message: "Inserisci un anno tra 1900 e 2027."
        }, { status: 400 });
      }

      try {
        const musicBrainzUrl = new URL(
          "https://musicbrainz.org/ws/2/recording/"
        );

        musicBrainzUrl.searchParams.set(
          "query",
          `firstreleasedate:${year}*`
        );
        musicBrainzUrl.searchParams.set("fmt", "json");
        musicBrainzUrl.searchParams.set("limit", "25");

        const response = await fetch(musicBrainzUrl.toString(), {
          headers: {
            "User-Agent": "THE YEAR RADIO/0.1 (https://github.com/TheYearRadio/the-year-radio)"
          }
        });

        if (!response.ok) {
          return Response.json({
            status: "error",
            message: `MusicBrainz ha restituito errore ${response.status}.`
          }, { status: 502 });
        }

        const data = await response.json();

        const recordings = (data.recordings || []).map(recording => ({
          id: recording.id,
          title: recording.title,
          artist: (recording["artist-credit"] || [])
            .map(item => item.name || item.artist?.name || "")
            .join(""),
          firstReleaseDate: recording["first-release-date"] || null,
          length: recording.length || null
        }));

        return Response.json({
          status: "success",
          year,
          totalResults: data.count || recordings.length,
          returned: recordings.length,
          recordings
        });

      } catch (error) {
        return Response.json({
          status: "error",
          message: "Impossibile completare la ricerca MusicBrainz."
        }, { status: 500 });
      }
    }

    // Tutte le altre richieste servono normalmente il sito
    return env.ASSETS.fetch(request);
  }
};
