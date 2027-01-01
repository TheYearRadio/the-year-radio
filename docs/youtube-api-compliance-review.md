# YouTube API compliance review — THE YEAR RADIO

## Product description

THE YEAR RADIO is a free, worldwide, random music time-machine. A listener chooses a decade (1970–1979, 1980–1989, 1990–1999, 2000–2009, 2010–2019, or 2020–2027) and optionally a continent or country. The service randomly selects music videos and plays them using the official YouTube embedded player. YouTube remains the playback provider; the service does not extract, download, re-host, separate, or play audio outside the YouTube player.

## Proposed discovery and archive workflow

1. Use the documented YouTube Data API `search.list` endpoint to discover public playlists relevant to a selected decade and geographic area.
2. Retrieve playlist items and video metadata using documented API endpoints.
3. Maintain a persistent, searchable index of video IDs and their API-returned metadata so the radio can select random tracks without repeating a search for every listener.
4. Organize records into decade, continent, and country views. Decade and geographic classification may be inferred from the playlist search context and/or release-year clues in the returned title and description.
5. Play selected videos using the official YouTube IFrame Player API, preserving the YouTube player, controls, links, and ads. No background playback is attempted.

## Questions for YouTube API Services Compliance

Please review this exact use case and clarify:

1. Is a persistent public index of individually attributed video records from unrelated YouTube channels permitted, where each record retains its original YouTube video ID, title, channel attribution, and YouTube link, and the service does not calculate cross-channel performance metrics?
2. Does this use case constitute prohibited cross-content-owner aggregation under Section III.E.2, or can it be treated as a searchable collection of discrete search records as described in API search functionality?
3. Is it permitted to classify and filter records by decade, country, and continent using playlist search context and/or release-year clues in API-returned titles/descriptions? If this is a derived-data or content-categorization use case, what explicit approval is required?
4. Can the service retain non-authorized API Data for up to 30 days, refresh it at least every 30 days, and delete or refresh records when videos/playlists become unavailable?
5. Are there additional display, attribution, privacy, or player requirements for this discovery-and-playback workflow?

## Compliance commitments

- Use only documented YouTube API endpoints and the official embedded player.
- Do not scrape YouTube pages or use undocumented endpoints.
- Do not download, cache, extract, separate, or re-host audiovisual content.
- Do not enable background playback of the YouTube player.
- Preserve the YouTube player and its standard controls, links, branding, and advertising.
- Clearly identify YouTube as the source of YouTube content.
- Respect API quotas and the required refresh-or-delete period for non-authorized API Data.
- Do not activate the persistent cross-channel archive until the YouTube API Compliance team has reviewed this design.

## Relevant official documentation

- YouTube API Services Developer Policies: https://developers.google.com/youtube/terms/developer-policies
- Complying with YouTube's Developer Policies: https://developers.google.com/youtube/terms/developer-policies-guide
- YouTube Data API quota overview: https://developers.google.com/youtube/data/getting-started
- YouTube IFrame Player API: https://developers.google.com/youtube/iframe_api_reference
- API Compliance Audit form: https://support.google.com/youtube/contact/yt_api_form
