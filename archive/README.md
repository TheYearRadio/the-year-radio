# THE YEAR RADIO — Archive v2

THE YEAR RADIO is a random musical time machine. The listener chooses a decade and optionally a continent or country; the radio returns a varied random selection of YouTube videos.

## Time model

The public selector uses decade starts:
- 1970 = 1970–1979
- 1980 = 1980–1989
- 1990 = 1990–1999
- 2000 = 2000–2009
- 2010 = 2010–2019
- 2020 = 2020–2027 (the current, incomplete decade)

The actual release year is retained separately whenever it can be established. A decade bucket is not a claim that every video in a playlist was released in its first year.

## Geographic model

A track can have more than one geographic association. Country and continent are separate filters; World Radio ignores geographic filters. Geographic association derived from playlist search context is explicitly stored with a confidence value, not represented as independently verified fact.

## Automated discovery

Discovery jobs search public YouTube playlists in bounded batches. The job queue advances gradually to respect the YouTube Data API search quota. Playlist items and video metadata are retrieved through the official API; the application stores video IDs and metadata, not copies of audiovisual content.

Automated filtering can reject obvious non-music, duplicate, unavailable, short-form, karaoke, cover, and AI-labelled results. Text metadata cannot reliably prove that a recording is authentic or detect every AI-generated track. The archive therefore records automated flags and confidence rather than pretending that automation is infallible.

## Reset and migration safety

Archive v2 uses new tables. The existing `review_candidates` table is intentionally preserved as a legacy backup. The v2 archive becomes active only after its schema migration has been applied and the new discovery and playback endpoints have been tested. Do not drop the legacy table as part of deployment.

## Playback

YouTube remains the playback provider through the official embedded player. The archive stores YouTube video IDs and metadata; it does not extract or re-host audio.


## Compliance gate — do not activate automatic API aggregation

The official YouTube API Services Developer Policies restrict aggregating API Data across different content owners. A clarification visible in Google's Issue Tracker indicates that displaying discrete, individually attributed search records and keeping a local queue of selected records may not typically be the prohibited kind of aggregation. However, the follow-up question about a persistent, publicly searchable index of records from unrelated channels is not formally resolved there. The public archive's intended persistent index therefore needs a YouTube API Compliance Audit before activation.

The automatic crawler is intentionally not implemented or enabled in this branch. Do not deploy a persistent cross-channel index until the API Compliance team has reviewed the use case. The schema and decade model are design work only; they do not authorize collection or aggregation. Non-authorized API Data also has a 30-day refresh-or-delete requirement.
