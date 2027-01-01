#!/usr/bin/env python3
"""Small, read-only IMMuB source probe for THE YEAR RADIO.

It discovers public, indexed IMMuB album pages through DuckDuckGo and reads
their visible catalogue metadata. It does not download or redistribute audio.
"""
import json
import re
import time
from urllib.parse import parse_qs, unquote, urlparse

import requests
from bs4 import BeautifulSoup

DDG_URL = "https://html.duckduckgo.com/html/"
USER_AGENT = "THE YEAR RADIO research prototype (contact: local project)"
HEADERS = {"User-Agent": USER_AGENT, "Accept-Language": "pt-BR,pt;q=0.9,en;q=0.7"}
YEARS = range(1980, 1990)
RESULTS_PER_YEAR = 4
PAUSE_SECONDS = 0.6


def unwrap_url(url):
    parsed = urlparse(url)
    if "duckduckgo.com" in parsed.netloc:
        target = parse_qs(parsed.query).get("uddg", [])
        if target:
            return unquote(target[0])
    return url


def discover_album_urls(year, session):
    query = f'site:immub.org/album "Ano: {year}"'
    response = session.get(DDG_URL, params={"q": query}, headers=HEADERS, timeout=30)
    response.raise_for_status()
    soup = BeautifulSoup(response.text, "html.parser")
    found = []
    seen = set()
    links = soup.select("a.result__a") or soup.select(".result a[href]")
    for link in links:
        url = unwrap_url(link.get("href", ""))
        parsed = urlparse(url)
        if parsed.netloc.lower().removeprefix("www.") != "immub.org":
            continue
        if not parsed.path.startswith("/album/") or url in seen:
            continue
        seen.add(url)
        found.append({"url": url, "search_title": link.get_text(" ", strip=True), "query": query})
        if len(found) >= RESULTS_PER_YEAR:
            break
    return found


def parse_album(page, url, query_year):
    soup = BeautifulSoup(page, "html.parser")
    text = soup.get_text(" ", strip=True)
    title_tag = soup.find("title")
    page_title = title_tag.get_text(" ", strip=True) if title_tag else ""
    album_title = page_title.split(" - ", 1)[-1].strip() if " - " in page_title else page_title

    year_match = re.search(r"\bAno\s*:\s*(19\d{2}|20\d{2})\b", text, re.I)
    if not year_match:
        return None
    album_year = int(year_match.group(1))
    if album_year != query_year:
        return None

    label_match = re.search(r"\bGravadora\s*:\s*(.*?)\s+Catálogo\s*:", text, re.I)
    catalog_match = re.search(r"\bCatálogo\s*:\s*(.*?)\s+Ano\s*:", text, re.I)
    artist_match = re.search(r"\bArtista\(s\)\s*:\s*(.*?)\s+(?:Compartilhar|Faixas)", text, re.I)
    label = label_match.group(1).strip() if label_match else None
    catalog_number = catalog_match.group(1).strip() if catalog_match else None
    album_artist = artist_match.group(1).strip() if artist_match else None

    tracks = []
    if "Faixas" in text:
        track_section = text.split("Faixas", 1)[1]
        track_section = re.sub(r"^.*?Voltar", "", track_section, count=1)
        track_section = re.split(r"\s+Ficha Técnica\b", track_section, maxsplit=1)[0]
        pattern = re.compile(r"(\d+)\s*\|\s*\|\s*(.*?)(?=(?:\s+\d+\s*\|\s*\|)|$)", re.S)
        for match in pattern.finditer(track_section):
            body = match.group(2).strip()
            performer_match = re.search(r"Intérprete\(s\)\s*:\s*(.*)$", body, re.I)
            performer = performer_match.group(1).strip() if performer_match else album_artist
            raw_title = body.split("Intérprete(s):", 1)[0].strip()
            raw_title = re.sub(r"\s*\([^)]*\)\s*$", "", raw_title).strip()
            raw_title = re.sub(r"\s+", " ", raw_title).strip(" |–-")
            if not raw_title:
                continue
            if performer and performer.lower() in {"diversos", "vários", "varios"}:
                performer = None
            tracks.append({
                "track_number": int(match.group(1)),
                "title": raw_title,
                "artist": performer,
                "album": album_title,
                "album_artist": album_artist,
                "album_year": album_year,
                "label": label,
                "catalog_number": catalog_number,
                "source_url": url,
                "source_name": "IMMuB"
            })

    return {
        "album": album_title,
        "album_artist": album_artist,
        "album_year": album_year,
        "label": label,
        "catalog_number": catalog_number,
        "url": url,
        "tracks": tracks
    }


def main():
    session = requests.Session()
    albums = []
    seen_urls = set()
    errors = []

    for year in YEARS:
        try:
            candidates = discover_album_urls(year, session)
            print(f"{year}: {len(candidates)} pagine album trovate")
        except requests.RequestException as exc:
            errors.append(f"Ricerca {year}: {exc}")
            print(f"{year}: errore ricerca ({exc})")
            continue

        for candidate in candidates:
            if candidate["url"] in seen_urls:
                continue
            seen_urls.add(candidate["url"])
            try:
                response = session.get(candidate["url"], headers=HEADERS, timeout=30)
                response.raise_for_status()
                album = parse_album(response.text, candidate["url"], year)
                if album and album["tracks"]:
                    albums.append(album)
                    print(f"  OK · {album['album_year']} · {album['album']} · {len(album['tracks'])} brani")
                else:
                    print(f"  SKIP · pagina senza tracklist leggibile: {candidate['url']}")
            except requests.RequestException as exc:
                errors.append(f"{candidate['url']}: {exc}")
                print(f"  ERRORE · {candidate['url']} · {exc}")
            time.sleep(PAUSE_SECONDS)
        time.sleep(PAUSE_SECONDS)

    all_tracks = [track for album in albums for track in album["tracks"]]
    payload = {
        "country": "Brazil",
        "period": "1980-1989",
        "catalogue": "IMMuB",
        "albums_found": len(albums),
        "tracks_found": len(all_tracks),
        "albums": albums,
        "errors": errors
    }
    output = "immub_brazil_1980_1989_probe.json"
    with open(output, "w", encoding="utf-8") as file:
        json.dump(payload, file, ensure_ascii=False, indent=2)

    print("\n=== RISULTATO ===")
    print(f"Album catalogati con tracklist leggibile: {len(albums)}")
    print(f"Brani estratti: {len(all_tracks)}")
    print(f"Errori: {len(errors)}")
    print(f"JSON salvato in: {output}")
    print("\nEsempi:")
    for track in all_tracks[:25]:
        print(f"- {track['album_year']} · {track['artist'] or 'Interprete non indicato'} — {track['title']}")


if __name__ == "__main__":
    main()
