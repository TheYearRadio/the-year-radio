
document.addEventListener("DOMContentLoaded", () => {
  const yearDisplay = document.querySelector(".year");
  const player = document.querySelector("#youtube-player");
  const titleDisplay = document.querySelector(".track-title");
  const detailsDisplay = document.querySelector(".track-details");
  const controls = document.querySelectorAll(".controls button");

  if (!yearDisplay || !player || !titleDisplay || !detailsDisplay) return;

  // Archivio musicale di prova
  const tracks = [
    {
      title: "Suru 'Au",
      artist: "'Au Tahana ensemble",
      country: "Solomon Islands",
      year: 1971,
      videoId: "w-BGoxRvgSE"
    }
  ];

  let currentTrack = 0;

  // Selezione dell'anno
  const yearSelector = document.createElement("select");
  yearSelector.className = "year-select";
  yearSelector.setAttribute("aria-label", "Choose a music year");

  for (let year = 2026; year >= 1900; year--) {
    const option = document.createElement("option");
    option.value = year;
    option.textContent = year;
    yearSelector.appendChild(option);
  }

  yearDisplay.after(yearSelector);

  function loadTrack(index) {
    const track = tracks[index];

    yearDisplay.textContent = track.year;
    yearSelector.value = track.year;

    titleDisplay.textContent = track.title;
    detailsDisplay.textContent =
      `${track.artist} · ${track.country} · ${track.year}`;

    player.src =
      `https://www.youtube.com/embed/${track.videoId}?rel=0`;
  }

  // Avvio del brano
  function playTrack() {
    const track = tracks[currentTrack];

    player.src =
      `https://www.youtube.com/embed/${track.videoId}?autoplay=1&rel=0`;
  }

  // Cambio casuale del brano
  function nextTrack() {
    if (tracks.length < 2) return;

    let nextIndex;

    do {
      nextIndex = Math.floor(Math.random() * tracks.length);
    } while (nextIndex === currentTrack);

    currentTrack = nextIndex;
    loadTrack(currentTrack);
  }

  // Brano precedente
  function previousTrack() {
    if (tracks.length < 2) return;

    currentTrack =
      (currentTrack - 1 + tracks.length) % tracks.length;

    loadTrack(currentTrack);
  }

  // Collegamento dei pulsanti
  controls[0]?.addEventListener("click", previousTrack);
  controls[1]?.addEventListener("click", playTrack);
  controls[2]?.addEventListener("click", nextTrack);

  // Cambio dell'anno
  yearSelector.addEventListener("change", () => {
    const selectedYear = Number(yearSelector.value);
    const availableTracks = tracks
      .map((track, index) => ({ track, index }))
      .filter(item => item.track.year === selectedYear);

    if (availableTracks.length > 0) {
      currentTrack = availableTracks[0].index;
      loadTrack(currentTrack);
    } else {
      titleDisplay.textContent = "No recordings available yet";
      detailsDisplay.textContent = "Explore another year";
      player.src = "";
      yearDisplay.textContent = selectedYear;
    }
  });

  // Caricamento iniziale
  loadTrack(0);
});
