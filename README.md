# THE YEAR RADIO

A project to explore the recorded musical memory of countries and periods through on-demand, source-based research.

## Current research direction

The research engine is being redesigned around an on-demand workflow:

1. Discover catalogues, discographies, archives and local sources for a selected country and period.
2. Extract candidate recordings and their source evidence.
3. Resolve the identity of each track, performer and version.
4. Verify the original release year independently from the album year or video upload date.
5. Find a legitimate listening destination without downloading or redistributing protected recordings.
6. Keep source URLs and evidence so results can be checked and reused.

A local AI model (Ollama / Qwen) may help compare and organize evidence. It is not treated as a source of facts and must never invent missing data.

## First source experiment: Brazil / IMMuB

`immub_probe.py` is a small, read-only source probe. It searches public, indexed IMMuB album pages for each year from 1980 to 1989, extracts visible album metadata and tracklists, and writes a JSON report.

It uses the packages already listed in `requirements-research.txt`.

Run locally:

```bash
source .venv/bin/activate
python3 immub_probe.py
```

The script creates `immub_brazil_1980_1989_probe.json` in the project folder.

Important limits:

- This is a source-access test, not a complete Brazilian discography.
- The current probe samples up to four indexed album pages per year.
- An album's release year is not automatically the first release year of every track on it. Track-level years require separate evidence.
- IMMuB says that some audio can be played on its website for research reference, but it does not provide audio downloads. Its catalogue is not a music-use licence.
- The probe collects metadata and links only. It does not download or redistribute audio.
- If a source blocks automated access or requires an account, the engine must respect that limit rather than bypass it.

## Legacy components

`research_app.py` and the existing public radio are earlier prototypes. They have not yet been refactored to use the new multi-source research workflow. Do not treat their current search pipeline as the design for the new engine.

## Local AI

Ollama can be used for local analysis after evidence has been collected:

```bash
ollama pull qwen3:8b
```

No hosted LLM or paid AI API is required for the initial experiment.

## Editorial and rights safeguards

- Missing or ambiguous evidence means a candidate stays unverified.
- AI-generated tracks, cloned voices and AI covers must not be accepted as authentic recordings. Automated text checks alone cannot guarantee detection; editorial review remains necessary.
- Metadata discovery, audio access and permission to publicly play a recording are separate questions.
- Public playback must use an authorized embed or listening destination and respect the relevant platform and rights-holder terms.
