
document.addEventListener("DOMContentLoaded", () => {
  const yearDisplay = document.querySelector(".year");
  const player = document.querySelector("#youtube-player");
  const titleDisplay = document.querySelector(".track-title");
  const detailsDisplay = document.querySelector(".track-details");
  const controls = document.querySelectorAll(".controls button");
  const modeButtons = document.querySelectorAll(".radio-modes button");

  if (!yearDisplay || !player || !titleDisplay || !detailsDisplay) return;

  const STORAGE_KEY = "theYearRadioSession";
  let year = 1970;
  let mode = "world";
  let country = "";
  let continent = "";
  let tracks = [];
  let currentIndex = 0;
  let loading = false;

  const yearSelector = document.createElement("select");
  yearSelector.className = "year-select";
  yearSelector.setAttribute("aria-label", "Choose a music year");
  for (let value = new Date().getFullYear(); value >= 1900; value--) {
    const option = document.createElement("option");
    option.value = String(value);
    option.textContent = String(value);
    yearSelector.appendChild(option);
  }
  yearDisplay.after(yearSelector);

  function saveSession() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({
      year, mode, country, continent, tracks, currentIndex
    }));
  }

  function showMessage(title, detail) {
    titleDisplay.textContent = title;
    detailsDisplay.textContent = detail;
  }

  function renderTrack(index, autoplay = false) {
    const track = tracks[index];
    if (!track) return;
    currentIndex = index;
    yearDisplay.textContent = String(year);
    yearSelector.value = String(year);
    titleDisplay.textContent = track.title;
    detailsDisplay.textContent = [track.channel, country || continent || mode.toUpperCase(), year]
      .filter(Boolean).join(" · ");
    player.src = \`https://www.youtube.com/embed/\${track.videoId}?rel=0\${autoplay ? "&autoplay=1" : ""}\`;
    saveSession();
  }

  function makeParams(exclude = []) {
    const params = new URLSearchParams({
      year: String(year),
      mode,
      ...(country ? {country} : {}),
      ...(continent ? {continent} : {})
    });
    if (exclude.length) params.set("exclude", exclude.join(","));
    return params;
  }

  async function startSession() {
    if (loading) return;
    loading = true;
    tracks = [];
    currentIndex = 0;
    player.src = "";
    showMessage("Searching the world of music…", "Building your radio session");
    try {
      const response = await fetch(\`/api/youtube/session?\${makeParams()}\`);
      const data = await response.json();
      if (!response.ok || data.status !== "success") throw new Error(data.message || "Search failed");
      tracks = data.tracks || [];
      if (!tracks.length) {
        showMessage("No tracks found", "Try another year or radio mode");
        return;
      }
      renderTrack(0);
      if (tracks.length < 10) {
        detailsDisplay.textContent += \` · \${tracks.length} tracks found\`;
      }
    } catch (error) {
      showMessage("Radio unavailable", error.message);
    } finally {
      loading = false;
    }
  }

  async function nextTrack() {
    if (loading) return;
    if (currentIndex < tracks.length - 1) {
      renderTrack(currentIndex + 1);
      return;
    }

    loading = true;
    showMessage("Searching for the next track…", "Finding something you haven't heard in this session");
    try {
      const exclude = tracks.map(track => track.videoId);
      const response = await fetch(\`/api/youtube/next?\${makeParams(exclude)}\`);
      const data = await response.json();
      if (!response.ok || data.status !== "success") throw new Error(data.message || "Next track failed");
      const newTrack = data.tracks?.[0];
      if (!newTrack) {
        showMessage("No new track found", "Try another radio mode or start a new session");
        return;
      }
      tracks.push(newTrack);
      renderTrack(tracks.length - 1, true);
    } catch (error) {
      showMessage("Couldn't find the next track", error.message);
    } finally {
      loading = false;
    }
  }

  function previousTrack() {
    if (currentIndex > 0) renderTrack(currentIndex - 1);
  }

  function playTrack() {
    if (tracks[currentIndex]) renderTrack(currentIndex, true);
  }

  controls[0]?.addEventListener("click", previousTrack);
  controls[1]?.addEventListener("click", playTrack);
  controls[2]?.addEventListener("click", nextTrack);

  yearSelector.addEventListener("change", () => {
    year = Number(yearSelector.value);
    startSession();
  });

  modeButtons[0]?.addEventListener("click", () => {
    mode = "world";
    country = "";
    continent = "";
    startSession();
  });

  modeButtons[1]?.addEventListener("click", () => {
    const value = window.prompt("Choose a continent (Africa, Asia, Europe, North America, South America, Oceania):");
    if (!value?.trim()) return;
    mode = "continental";
    continent = value.trim();
    country = "";
    startSession();
  });

  modeButtons[2]?.addEventListener("click", () => {
    const value = window.prompt("Enter a country (for example: Netherlands, Brazil, Japan):");
    if (!value?.trim()) return;
    mode = "national";
    country = value.trim();
    continent = "";
    startSession();
  });

  // Restore the previous listening session after refresh.
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "null");
    if (saved && Array.isArray(saved.tracks) && saved.tracks.length) {
      year = saved.year || year;
      mode = saved.mode || mode;
      country = saved.country || "";
      continent = saved.continent || "";
      tracks = saved.tracks;
      currentIndex = Math.min(saved.currentIndex || 0, tracks.length - 1);
      renderTrack(currentIndex);
    } else {
      yearSelector.value = String(year);
      startSession();
    }
  } catch {
    startSession();
  }
});
