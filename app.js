document.addEventListener("DOMContentLoaded", () => {
  const $ = (selector) => document.querySelector(selector);
  const yearDisplay = $(".year"), playerFrame = $("#youtube-player");
  const titleDisplay = $(".track-title"), detailsDisplay = $(".track-details");
  const yearSelector = $("#year-select"), modeSelector = $("#radio-mode");
  const countrySelector = $("#country-select"), continentSelector = $("#continent-select");
  const countryGroup = $("#country-group"), continentGroup = $("#continent-group");
  const STORAGE_KEY = "theYearRadioSession";
  const THEME_KEY = "theYearRadioTheme";
  const themeToggle = $("#theme-toggle");

  const translations = {
    en:{subtitle:"Music beyond borders and time",decade:"CHOOSE A DECADE",radioMode:"RADIO MODE",world:"WORLD RADIO",continental:"CONTINENTAL RADIO",national:"COUNTRY RADIO",continent:"CONTINENT",country:"COUNTRY",chooseContinent:"Choose a continent",chooseCountry:"Choose a country",tuneIn:"TUNE IN",selectionNote:"Choose your decade and radio mode, then press TUNE IN to apply your selection.",previous:"PREVIOUS",play:"PLAY",next:"NEXT",footer:"AN OPEN JOURNEY THROUGH THE MUSIC OF THE WORLD",chooseYearRadio:"Choose your year and radio",waiting:"A WORLD OF MUSIC IS WAITING",darkMode:"DARK MODE",lightMode:"LIGHT MODE",searching:"Searching the world of music…",building:"Building your radio session",noApproved:"No approved tracks yet",noApprovedDetail:"This year and region have no editorially approved tracks in the archive.",radioUnavailable:"Radio unavailable",chooseCountryTitle:"Choose a country",selectCountry:"Select a country before tuning in.",chooseContinentTitle:"Choose a continent",selectContinent:"Select a continent before tuning in.",videoUnavailable:"Video unavailable",playbackError:"YouTube playback error",movingNext:"Moving to the next track…",searchNext:"Searching for the next track…",findingNew:"Finding something new",noMore:"No more approved tracks",noMoreDetail:"There are no other approved tracks for this year and region.",couldNotFind:"Could not find the next track",tracksFound:"tracks found"},
    it:{subtitle:"Musica oltre i confini e il tempo",decade:"SCEGLI UN DECENNIO",radioMode:"MODALITÀ RADIO",world:"RADIO MONDIALE",continental:"RADIO CONTINENTALE",national:"RADIO NAZIONALE",continent:"CONTINENTE",country:"PAESE",chooseContinent:"Scegli un continente",chooseCountry:"Scegli un Paese",tuneIn:"ASCOLTA",selectionNote:"Scegli decennio e modalità radio, poi premi ASCOLTA per applicare la selezione.",previous:"PRECEDENTE",play:"RIPRODUCI",next:"SUCCESSIVO",footer:"UN VIAGGIO APERTO NELLA MUSICA DEL MONDO",chooseYearRadio:"Scegli il periodo e la radio",waiting:"UN MONDO DI MUSICA TI ASPETTA",darkMode:"MODALITÀ SCURA",lightMode:"MODALITÀ CHIARA",searching:"Ricerca nella musica del mondo…",building:"Preparazione della tua radio",noApproved:"Nessun brano approvato",noApprovedDetail:"Non ci sono brani approvati nell'archivio per questo periodo e questa regione.",radioUnavailable:"Radio non disponibile",chooseCountryTitle:"Scegli un Paese",selectCountry:"Seleziona un Paese prima di avviare la radio.",chooseContinentTitle:"Scegli un continente",selectContinent:"Seleziona un continente prima di avviare la radio.",videoUnavailable:"Video non disponibile",playbackError:"Errore di riproduzione YouTube",movingNext:"Passaggio al brano successivo…",searchNext:"Ricerca del brano successivo…",findingNew:"Cerco nuova musica",noMore:"Nessun altro brano approvato",noMoreDetail:"Non ci sono altri brani approvati per questo periodo e questa regione.",couldNotFind:"Impossibile trovare il brano successivo",tracksFound:"brani trovati"},
    pt:{subtitle:"Música além das fronteiras e do tempo",decade:"ESCOLHA UMA DÉCADA",radioMode:"MODO DE RÁDIO",world:"RÁDIO MUNDIAL",continental:"RÁDIO CONTINENTAL",national:"RÁDIO NACIONAL",continent:"CONTINENTE",country:"PAÍS",chooseContinent:"Escolha um continente",chooseCountry:"Escolha um país",tuneIn:"SINTONIZAR",selectionNote:"Escolha a década e o modo de rádio e pressione SINTONIZAR para aplicar a seleção.",previous:"ANTERIOR",play:"REPRODUZIR",next:"PRÓXIMA",footer:"UMA VIAGEM ABERTA PELA MÚSICA DO MUNDO",chooseYearRadio:"Escolha o período e a rádio",waiting:"UM MUNDO DE MÚSICA ESPERA POR VOCÊ",darkMode:"MODO ESCURO",lightMode:"MODO CLARO",searching:"Pesquisando a música do mundo…",building:"Preparando sua rádio",noApproved:"Nenhuma faixa aprovada",noApprovedDetail:"Não há faixas aprovadas no arquivo para este período e região.",radioUnavailable:"Rádio indisponível",chooseCountryTitle:"Escolha um país",selectCountry:"Selecione um país antes de sintonizar.",chooseContinentTitle:"Escolha um continente",selectContinent:"Selecione um continente antes de sintonizar.",videoUnavailable:"Vídeo indisponível",playbackError:"Erro de reprodução do YouTube",movingNext:"Passando para a próxima faixa…",searchNext:"Procurando a próxima faixa…",findingNew:"Procurando novas músicas",noMore:"Não há mais faixas aprovadas",noMoreDetail:"Não há outras faixas aprovadas para este período e região.",couldNotFind:"Não foi possível encontrar a próxima faixa",tracksFound:"faixas encontradas"},
    es:{subtitle:"Música más allá de las fronteras y del tiempo",decade:"ELIGE UNA DÉCADA",radioMode:"MODO DE RADIO",world:"RADIO MUNDIAL",continental:"RADIO CONTINENTAL",national:"RADIO NACIONAL",continent:"CONTINENTE",country:"PAÍS",chooseContinent:"Elige un continente",chooseCountry:"Elige un país",tuneIn:"SINTONIZAR",selectionNote:"Elige la década y el modo de radio; después pulsa SINTONIZAR para aplicar la selección.",previous:"ANTERIOR",play:"REPRODUCIR",next:"SIGUIENTE",footer:"UN VIAJE ABIERTO POR LA MÚSICA DEL MUNDO",chooseYearRadio:"Elige el período y la radio",waiting:"UN MUNDO DE MÚSICA TE ESPERA",darkMode:"MODO OSCURO",lightMode:"MODO CLARO",searching:"Buscando en la música del mundo…",building:"Preparando tu radio",noApproved:"Todavía no hay canciones aprobadas",noApprovedDetail:"No hay canciones aprobadas en el archivo para este período y región.",radioUnavailable:"Radio no disponible",chooseCountryTitle:"Elige un país",selectCountry:"Selecciona un país antes de sintonizar.",chooseContinentTitle:"Elige un continente",selectContinent:"Selecciona un continente antes de sintonizar.",videoUnavailable:"Vídeo no disponible",playbackError:"Error de reproducción de YouTube",movingNext:"Pasando a la siguiente canción…",searchNext:"Buscando la siguiente canción…",findingNew:"Buscando música nueva",noMore:"No hay más canciones aprobadas",noMoreDetail:"No hay otras canciones aprobadas para este período y región.",couldNotFind:"No se pudo encontrar la siguiente canción",tracksFound:"canciones encontradas"},
    fr:{subtitle:"La musique au-delà des frontières et du temps",decade:"CHOISIR UNE DÉCENNIE",radioMode:"MODE RADIO",world:"RADIO MONDIALE",continental:"RADIO CONTINENTALE",national:"RADIO NATIONALE",continent:"CONTINENT",country:"PAYS",chooseContinent:"Choisir un continent",chooseCountry:"Choisir un pays",tuneIn:"ÉCOUTER",selectionNote:"Choisissez la décennie et le mode radio, puis appuyez sur ÉCOUTER pour appliquer votre sélection.",previous:"PRÉCÉDENT",play:"LECTURE",next:"SUIVANT",footer:"UN VOYAGE OUVERT À TRAVERS LA MUSIQUE DU MONDE",chooseYearRadio:"Choisissez la période et la radio",waiting:"UN MONDE DE MUSIQUE VOUS ATTEND",darkMode:"MODE SOMBRE",lightMode:"MODE CLAIR",searching:"Recherche dans la musique du monde…",building:"Préparation de votre radio",noApproved:"Aucun titre approuvé",noApprovedDetail:"Aucun titre approuvé n'est disponible pour cette période et cette région.",radioUnavailable:"Radio indisponible",chooseCountryTitle:"Choisir un pays",selectCountry:"Sélectionnez un pays avant de lancer la radio.",chooseContinentTitle:"Choisir un continent",selectContinent:"Sélectionnez un continent avant de lancer la radio.",videoUnavailable:"Vidéo indisponible",playbackError:"Erreur de lecture YouTube",movingNext:"Passage au titre suivant…",searchNext:"Recherche du titre suivant…",findingNew:"Recherche de nouveaux titres",noMore:"Aucun autre titre approuvé",noMoreDetail:"Il n'y a pas d'autres titres approuvés pour cette période et cette région.",couldNotFind:"Impossible de trouver le titre suivant",tracksFound:"titres trouvés"},
    de:{subtitle:"Musik jenseits von Grenzen und Zeit",decade:"JAHRZEHNT WÄHLEN",radioMode:"RADIO-MODUS",world:"WELT-RADIO",continental:"KONTINENTAL-RADIO",national:"LANDES-RADIO",continent:"KONTINENT",country:"LAND",chooseContinent:"Kontinent auswählen",chooseCountry:"Land auswählen",tuneIn:"STARTEN",selectionNote:"Wähle Jahrzehnt und Radiomodus und drücke STARTEN, um die Auswahl zu übernehmen.",previous:"ZURÜCK",play:"ABSPIELEN",next:"WEITER",footer:"EINE OFFENE REISE DURCH DIE MUSIK DER WELT",chooseYearRadio:"Zeitraum und Radio auswählen",waiting:"EINE WELT VOLLER MUSIK ERWARTET DICH",darkMode:"DUNKLER MODUS",lightMode:"HELLER MODUS",searching:"Musik aus aller Welt wird gesucht…",building:"Dein Radio wird vorbereitet",noApproved:"Noch keine Titel freigegeben",noApprovedDetail:"Für diesen Zeitraum und diese Region gibt es keine freigegebenen Titel im Archiv.",radioUnavailable:"Radio nicht verfügbar",chooseCountryTitle:"Land auswählen",selectCountry:"Bitte wähle vor dem Start ein Land aus.",chooseContinentTitle:"Kontinent auswählen",selectContinent:"Bitte wähle vor dem Start einen Kontinent aus.",videoUnavailable:"Video nicht verfügbar",playbackError:"YouTube-Wiedergabefehler",movingNext:"Weiter zum nächsten Titel…",searchNext:"Suche nach dem nächsten Titel…",findingNew:"Suche nach neuer Musik",noMore:"Keine weiteren freigegebenen Titel",noMoreDetail:"Für diesen Zeitraum und diese Region gibt es keine weiteren freigegebenen Titel.",couldNotFind:"Der nächste Titel konnte nicht gefunden werden",tracksFound:"Titel gefunden"}
  };
  const countryLanguages = {};
  const assignCountries = (codes, language) => codes.split(" ").forEach(code => countryLanguages[code] = language);
  assignCountries("IT SM VA", "it");
  assignCountries("BR PT AO MZ CV GW ST TL", "pt");
  assignCountries("ES MX AR BO CL CO CR CU DO EC SV GQ GT HN NI PA PY PE PR UY VE", "es");
  assignCountries("FR SN CI CM CD CG MG NE BF ML TD GN HT GA TG BJ CF DJ RW", "fr");
  assignCountries("DE AT LI LU CH", "de");
  let locale = "en";
  const t = key => translations[locale]?.[key] || translations.en[key] || key;
  function applyTranslations() {
    document.documentElement.lang = locale;
    document.querySelectorAll("[data-i18n]").forEach(element => {
      const key = element.dataset.i18n;
      if (translations[locale]?.[key]) element.textContent = t(key);
    });
    themeToggle.textContent = document.documentElement.dataset.theme === "dark" ? t("lightMode") : t("darkMode");
    themeToggle.setAttribute("aria-label", themeToggle.textContent);
  }
  async function detectLocale() {
    try {
      const response = await fetch("/api/locale");
      if (response.ok) {
        const data = await response.json();
        locale = countryLanguages[data.countryCode] || "en";
      }
    } catch (_) { locale = "en"; }
    applyTranslations();
  }

  function setTheme(theme) {
    const dark = theme === "dark";
    document.documentElement.dataset.theme = dark ? "dark" : "light";
    themeToggle.textContent = dark ? t("lightMode") : t("darkMode");
    themeToggle.setAttribute("aria-label", themeToggle.textContent);
    themeToggle.setAttribute("aria-pressed", String(dark));
  }
  let savedTheme = "light";
  try { savedTheme = localStorage.getItem(THEME_KEY) || "light"; } catch (_) {}
  setTheme(savedTheme);
  themeToggle.addEventListener("click", () => {
    const nextTheme = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
    setTheme(nextTheme);
    try { localStorage.setItem(THEME_KEY, nextTheme); } catch (_) {}
  });
  const countries = [
    "Afghanistan","Albania","Algeria","Andorra","Angola","Antigua and Barbuda","Argentina","Armenia","Australia","Austria","Azerbaijan",
    "Bahamas","Bahrain","Bangladesh","Barbados","Belarus","Belgium","Belize","Benin","Bhutan","Bolivia","Bosnia and Herzegovina","Botswana","Brazil","Brunei","Bulgaria","Burkina Faso","Burundi",
    "Cabo Verde","Cambodia","Cameroon","Canada","Central African Republic","Chad","Chile","China","Colombia","Comoros","Costa Rica","Croatia","Cuba","Cyprus","Czechia",
    "Democratic Republic of the Congo","Denmark","Djibouti","Dominica","Dominican Republic",
    "Ecuador","Egypt","El Salvador","Equatorial Guinea","Eritrea","Estonia","Eswatini","Ethiopia",
    "Fiji","Finland","France",
    "Gabon","Gambia","Georgia","Germany","Ghana","Greece","Grenada","Guatemala","Guinea","Guinea-Bissau","Guyana",
    "Haiti","Honduras","Hungary",
    "Iceland","India","Indonesia","Iran","Iraq","Ireland","Israel","Italy","Ivory Coast",
    "Jamaica","Japan","Jordan",
    "Kazakhstan","Kenya","Kiribati","Kosovo","Kuwait","Kyrgyzstan",
    "Laos","Latvia","Lebanon","Lesotho","Liberia","Libya","Liechtenstein","Lithuania","Luxembourg",
    "Madagascar","Malawi","Malaysia","Maldives","Mali","Malta","Marshall Islands","Mauritania","Mauritius","Mexico","Micronesia","Moldova","Monaco","Mongolia","Montenegro","Morocco","Mozambique","Myanmar",
    "Namibia","Nauru","Nepal","Netherlands","New Zealand","Nicaragua","Niger","Nigeria","North Korea","North Macedonia","Norway",
    "Oman",
    "Pakistan","Palau","Palestine","Panama","Papua New Guinea","Paraguay","Peru","Philippines","Poland","Portugal",
    "Qatar",
    "Republic of the Congo","Romania","Russia","Rwanda",
    "Saint Kitts and Nevis","Saint Lucia","Saint Vincent and the Grenadines","Samoa","San Marino","Sao Tome and Principe","Saudi Arabia","Senegal","Serbia","Seychelles","Sierra Leone","Singapore","Slovakia","Slovenia","Solomon Islands","Somalia","South Africa","South Korea","South Sudan","Spain","Sri Lanka","Sudan","Suriname","Sweden","Switzerland","Syria",
    "Taiwan","Tajikistan","Tanzania","Thailand","Timor-Leste","Togo","Tonga","Trinidad and Tobago","Tunisia","Turkey","Turkmenistan","Tuvalu",
    "Uganda","Ukraine","United Arab Emirates","United Kingdom","United States","Uruguay","Uzbekistan",
    "Vanuatu","Vatican City","Venezuela","Vietnam",
    "Yemen",
    "Zambia","Zimbabwe"
  ];
  let year=1970, endYear=1979, mode="national", country="Italy", continent="", tracks=[], currentIndex=0, loading=false;
  let ytPlayer=null, ytReady=false, pendingVideo=null, autoAdvancePending=false;

  const decades=[["1970-1979","1970–1979"],["1980-1989","1980–1989"],["1990-1999","1990–1999"],["2000-2009","2000–2009"],["2010-2019","2010–2019"],["2020-2027","2020–2027"]];
  decades.forEach(([value,label])=>{const option=document.createElement("option");option.value=value;option.textContent=label;yearSelector.appendChild(option);});
  yearSelector.value="1970-1979";
  countries.forEach(name=>{const option=document.createElement("option");option.value=name;option.textContent=name;countrySelector.appendChild(option);});
  countrySelector.value=country;

  function updateSelectors(){
    const selectedMode=modeSelector.value;
    countryGroup.hidden=selectedMode!=="national";
    continentGroup.hidden=selectedMode!=="continental";
  }
  function saveSession(){localStorage.setItem(STORAGE_KEY,JSON.stringify({year,mode,country,continent,tracks,currentIndex}));}
  function showMessage(title,detail){titleDisplay.textContent=title;detailsDisplay.textContent=detail;}

  // Integrates the YouTube player with iOS Safari's system media controls.
  function updateMediaSession(track, playbackState) {
    if (!("mediaSession" in navigator)) return;
    try {
      if (track && "MediaMetadata" in window) {
        navigator.mediaSession.metadata = new MediaMetadata({
          title: track.title || "THE YEAR RADIO",
          artist: track.channel || "THE YEAR RADIO",
          album: [track.year, track.country || track.continent || track.mode].filter(Boolean).join(" · ")
        });
      }
      if (playbackState) navigator.mediaSession.playbackState = playbackState;
    } catch (_) {}
  }
  function setupMediaSession() {
    if (!("mediaSession" in navigator)) return;
    const actions = {
      play: () => { if (ytReady && ytPlayer) ytPlayer.playVideo(); },
      pause: () => { if (ytReady && ytPlayer) ytPlayer.pauseVideo(); },
      nexttrack: () => { nextTrack(); },
      previoustrack: () => { if (currentIndex > 0) renderTrack(currentIndex - 1, true); }
    };
    for (const [name, handler] of Object.entries(actions)) {
      try { navigator.mediaSession.setActionHandler(name, handler); } catch (_) {}
    }
  }
  setupMediaSession();

  function playlistIds(){return tracks.map(track=>track.videoId).filter(Boolean);}
  function renderTrack(index,autoplay=false){
    const track=tracks[index];if(!track)return;
    currentIndex=index;yearDisplay.textContent=year+"–"+endYear;titleDisplay.textContent=track.title;
    detailsDisplay.textContent=[track.channel,country||continent||t(mode),year+"–"+endYear].filter(Boolean).join(" · ");
    updateMediaSession(track, autoplay ? "playing" : "paused");
    pendingVideo={index,autoplay};
    if(ytReady&&ytPlayer){
      const ids=playlistIds();
      const loadedIds=Array.isArray(ytPlayer.getPlaylist?.())?ytPlayer.getPlaylist():[];
      const samePlaylist=ids.length===loadedIds.length&&ids.every((id,i)=>id===loadedIds[i]);
      if(samePlaylist){
        if(autoplay)ytPlayer.playVideoAt(index);
        else ytPlayer.cuePlaylist(ids,index,0);
      }else if(autoplay){
        ytPlayer.loadPlaylist(ids,index,0);
      }else{
        ytPlayer.cuePlaylist(ids,index,0);
      }
      pendingVideo=null;
    }
    saveSession();
  }
  function onYouTubeReady(){
    if(ytReady)return;
    ytPlayer=new YT.Player("youtube-player",{
      playerVars:{rel:0,playsinline:1},
      events:{
        onReady:()=>{
          ytReady=true;
          if(pendingVideo){
            const next=pendingVideo;pendingVideo=null;
            const ids=playlistIds();
            if(next.autoplay)ytPlayer.loadPlaylist(ids,next.index,0);
            else ytPlayer.cuePlaylist(ids,next.index,0);
          }
        },
        onStateChange:event=>{
          if(event.data===YT.PlayerState.PLAYING){
            const playlistIndex=ytPlayer.getPlaylistIndex();
            if(Number.isInteger(playlistIndex)&&playlistIndex>=0&&tracks[playlistIndex]){
              currentIndex=playlistIndex;
              const track=tracks[currentIndex];
              titleDisplay.textContent=track.title;
              detailsDisplay.textContent=[track.channel,country||continent||t(mode),year+"–"+endYear].filter(Boolean).join(" · ");
              saveSession();
            }
            updateMediaSession(tracks[currentIndex], "playing");
          }else if(event.data===YT.PlayerState.PAUSED || event.data===YT.PlayerState.CUED){
            updateMediaSession(tracks[currentIndex], "paused");
          }else if(event.data===YT.PlayerState.ENDED){
            updateMediaSession(tracks[currentIndex], "none");
            const playlistIndex=ytPlayer.getPlaylistIndex();
            const playlistLength=ytPlayer.getPlaylist()?.length||0;
            if(playlistIndex>=playlistLength-1&&!autoAdvancePending){
              autoAdvancePending=true;
              nextTrack().finally(()=>{autoAdvancePending=false;});
            }
          }
        },
        onError:event=>{
          showMessage(t("videoUnavailable"),t("playbackError")+" ("+event.data+"). "+t("movingNext"));
          if(!autoAdvancePending){
            autoAdvancePending=true;
            const playlistIndex=ytPlayer.getPlaylistIndex();
            const playlistLength=ytPlayer.getPlaylist()?.length||0;
            if(playlistIndex>=0&&playlistIndex<playlistLength-1){
              ytPlayer.nextVideo();
              autoAdvancePending=false;
            }else{
              nextTrack().finally(()=>{autoAdvancePending=false;});
            }
          }
        }
      }
    });
  }
  window.onYouTubeIframeAPIReady=onYouTubeReady;
  const youtubeApiScript=document.createElement("script");
  youtubeApiScript.src="https://www.youtube.com/iframe_api";
  youtubeApiScript.async=true;
  document.head.appendChild(youtubeApiScript);
  function makeParams(exclude=[]){
    const params=new URLSearchParams({year:String(year),endYear:String(endYear),mode,...(country?{country}:{}),...(continent?{continent}:{})});
    if(exclude.length)params.set("exclude",exclude.join(","));return params;
  }
  async function startSession(){
    if(loading)return;
    if(mode==="national"&&!country){showMessage(t("chooseCountryTitle"),t("selectCountry"));return;}
    if(mode==="continental"&&!continent){showMessage(t("chooseContinentTitle"),t("selectContinent"));return;}
    loading=true;tracks=[];currentIndex=0;pendingVideo=null;if(ytReady&&ytPlayer)ytPlayer.stopVideo();
    showMessage(t("searching"),t("building"));
    try{
      const response=await fetch("/api/youtube/session?"+makeParams());const data=await response.json();
      if(!response.ok||data.status!=="success")throw new Error(data.message||"Search failed");
      tracks=data.tracks||[];
      if(!tracks.length){showMessage(t("noApproved"),t("noApprovedDetail"));return;}
      renderTrack(0);
      if(tracks.length<10)detailsDisplay.textContent+=" · "+tracks.length+" "+t("tracksFound");
    }catch(error){showMessage(t("radioUnavailable"),error.message);}
    finally{loading=false;}
  }
  async function nextTrack(){
    if(loading)return;
    if(currentIndex<tracks.length-1){renderTrack(currentIndex+1,true);return;}
    if(!tracks.length){await startSession();return;}
    loading=true;showMessage(t("searchNext"),t("findingNew"));
    try{
      const response=await fetch("/api/youtube/next?"+makeParams(tracks.map(t=>t.videoId)));const data=await response.json();
      if(!response.ok||data.status!=="success")throw new Error(data.message||"Next track failed");
      const track=data.tracks?.[0];if(!track){showMessage(t("noMore"),t("noMoreDetail"));return;}
      tracks.push(track);renderTrack(tracks.length-1,true);
    }catch(error){showMessage(t("couldNotFind"),error.message);}
    finally{loading=false;}
  }
  $("#previous-track").addEventListener("click",()=>{if(currentIndex>0)renderTrack(currentIndex-1);});
  $("#play-track").addEventListener("click",()=>{
    if(!tracks[currentIndex])return;
    if(ytReady&&ytPlayer&&ytPlayer.getPlayerState()===YT.PlayerState.PLAYING)ytPlayer.pauseVideo();
    else renderTrack(currentIndex,true);
  });
  $("#next-track").addEventListener("click",nextTrack);
  modeSelector.addEventListener("change",updateSelectors);
  $("#tune-in").addEventListener("click",()=>{
    const selectedDecade=yearSelector.value.split("-").map(Number);
    const selectedMode=modeSelector.value;
    const selectedCountry=selectedMode==="national"?countrySelector.value:"";
    const selectedContinent=selectedMode==="continental"?continentSelector.value:"";
    if(selectedMode==="national"&&!selectedCountry){showMessage(t("chooseCountryTitle"),t("selectCountry"));return;}
    if(selectedMode==="continental"&&!selectedContinent){showMessage(t("chooseContinentTitle"),t("selectContinent"));return;}
    year=selectedDecade[0];endYear=selectedDecade[1];mode=selectedMode;
    country=selectedCountry;continent=selectedContinent;
    startSession();
  });
  updateSelectors();
  // Selector changes remain pending until the visitor presses TUNE IN.
  detectLocale().finally(()=>startSession());
});