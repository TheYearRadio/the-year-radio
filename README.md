# THE YEAR RADIO

A global musical discovery radio across countries and eras.

## Radio periods

The public radio uses six periods: 1970–1979, 1980–1989, 1990–1999, 2000–2009, 2010–2019 and 2020–2027.

## Local research engine

`research_app.py` is a separate local curator. It uses:
- DuckDuckGo's public HTML search results for broad web research.
- A local Ollama model (default: `qwen3:8b`) to identify candidate songs from the retrieved evidence.
- MusicBrainz public recording search to cross-check artist/title and first release year.
- A final public YouTube search and YouTube oEmbed check to locate/confirm the playback video.

It does **not** use the YouTube Data API, a paid search API, or a hosted LLM. YouTube is used only at the final playback-link stage. Search engines may throttle automated requests, and MusicBrainz requests are deliberately spaced.

### Run locally

Install Ollama and pull the model:

```bash
ollama pull qwen3:8b
```

In the repository folder:

```bash
python3 -m venv .venv
source .venv/bin/activate
python -m pip install -r requirements-research.txt
python -m streamlit run research_app.py
```

Open the local Streamlit address shown in the terminal (normally `http://localhost:8501`).

### Review and import

The research engine exports JSON for the private admin area. The admin endpoint `/api/admin/import-research` accepts up to 10 tracks per request. Each track must include:
- title, artist and original release year;
- an exact YouTube playback URL;
- at least one independent web source URL and evidence snippet.

The Worker checks the YouTube URL with oEmbed, stores candidates as **pending**, and never auto-approves them. The public radio only plays tracks after editorial approval. Research-imported tracks are temporary and expire from public playback after 30 days; the pre-existing manually curated archive is not affected.

## Important verification limits

No automated system can reliably prove that a recording is not AI-generated from search snippets alone. Keyword exclusions, source checks, MusicBrainz matching and YouTube metadata reduce risk but do not guarantee authenticity. Human review remains mandatory. A missing or ambiguous source should result in rejection, not a guess.

## Deployment

The public site is served by a Cloudflare Worker with static assets and a D1 database. GitHub commits do not by themselves prove that the Cloudflare deployment has completed; check the Cloudflare deployment status separately.
