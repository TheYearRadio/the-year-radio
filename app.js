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
    de:{subtitle:"Musik jenseits von Grenzen und Zeit",decade:"JAHRZEHNT WÄHLEN",radioMode:"RADIO-MODUS",world:"WELT-RADIO",continental:"KONTINENTAL-RADIO",national:"LANDES-RADIO",continent:"KONTINENT",country:"LAND",chooseContinent:"Kontinent auswählen",chooseCountry:"Land auswählen",tuneIn:"STARTEN",selectionNote:"Wähle Jahrzehnt und Radiomodus und drücke STARTEN, um die Auswahl zu übernehmen.",previous:"ZURÜCK",play:"ABSPIELEN",next:"WEITER",footer:"EINE OFFENE REISE DURCH DIE MUSIK DER WELT",chooseYearRadio:"Zeitraum und Radio auswählen",waiting:"EINE WELT VOLLER MUSIK ERWARTET DICH",darkMode:"DUNKLER MODUS",lightMode:"HELLER MODUS",searching:"Musik aus aller Welt wird gesucht…",building:"Dein Radio wird vorbereitet",noApproved:"Noch keine Titel freigegeben",noApprovedDetail:"Für diesen Zeitraum und diese Region gibt es keine freigegebenen Titel im Archiv.",radioUnavailable:"Radio nicht verfügbar",chooseCountryTitle:"Land auswählen",selectCountry:"Bitte wähle vor dem Start ein Land aus.",chooseContinentTitle:"Kontinent auswählen",selectContinent:"Bitte wähle vor dem Start einen Kontinent aus.",videoUnavailable:"Video nicht verfügbar",playbackError:"YouTube-Wiedergabefehler",movingNext:"Weiter zum nächsten Titel…",searchNext:"Suche nach dem nächsten Titel…",findingNew:"Suche nach neuer Musik",noMore:"Keine weiteren freigegebenen Titel",noMoreDetail:"Für diesen Zeitraum und diese Region gibt es keine weiteren freigegebenen Titel.",couldNotFind:"Der nächste Titel konnte nicht gefunden werden",tracksFound:"Titel gefunden"},
    ja:{subtitle:"国境と時代を越える音楽",decade:"年代を選択",radioMode:"ラジオの種類",world:"ワールドラジオ",continental:"大陸別ラジオ",national:"国別ラジオ",continent:"大陸",country:"国",chooseContinent:"大陸を選択",chooseCountry:"国を選択",tuneIn:"再生する",selectionNote:"年代とラジオの種類を選び、「再生する」を押して選択を適用してください。",previous:"前へ",play:"再生",next:"次へ",footer:"世界の音楽をめぐる旅",chooseYearRadio:"年代とラジオを選択",waiting:"世界の音楽が待っています",darkMode:"ダークモード",lightMode:"ライトモード",searching:"世界の音楽を検索中…",building:"ラジオを準備しています",noApproved:"承認済みの曲はありません",noApprovedDetail:"この年代と地域には、編集承認済みの曲がありません。",radioUnavailable:"ラジオを利用できません",chooseCountryTitle:"国を選択",selectCountry:"再生する前に国を選択してください。",chooseContinentTitle:"大陸を選択",selectContinent:"再生する前に大陸を選択してください。",videoUnavailable:"動画を再生できません",playbackError:"YouTube再生エラー",movingNext:"次の曲に移動しています…",searchNext:"次の曲を検索中…",findingNew:"新しい音楽を探しています",noMore:"承認済みの曲はこれ以上ありません",noMoreDetail:"この年代と地域に他の承認済みの曲はありません。",couldNotFind:"次の曲が見つかりません",tracksFound:"曲が見つかりました"},
    zh:{subtitle:"跨越地域与时代的音乐",decade:"选择年代",radioMode:"电台模式",world:"世界电台",continental:"洲际电台",national:"国家电台",continent:"大洲",country:"国家",chooseContinent:"选择大洲",chooseCountry:"选择国家",tuneIn:"开始收听",selectionNote:"选择年代和电台模式，然后点击“开始收听”以应用设置。",previous:"上一首",play:"播放",next:"下一首",footer:"开启一段世界音乐之旅",chooseYearRadio:"选择年代和电台",waiting:"世界音乐正在等待你",darkMode:"深色模式",lightMode:"浅色模式",searching:"正在探索世界音乐…",building:"正在准备你的电台",noApproved:"暂无已审核曲目",noApprovedDetail:"该年代和地区的曲库中暂无经过编辑审核的曲目。",radioUnavailable:"电台暂不可用",chooseCountryTitle:"选择国家",selectCountry:"请先选择国家再开始收听。",chooseContinentTitle:"选择大洲",selectContinent:"请先选择大洲再开始收听。",videoUnavailable:"视频无法播放",playbackError:"YouTube 播放错误",movingNext:"正在切换到下一首…",searchNext:"正在寻找下一首…",findingNew:"正在寻找新音乐",noMore:"没有更多已审核曲目",noMoreDetail:"该年代和地区没有其他已审核曲目。",couldNotFind:"无法找到下一首曲目",tracksFound:"首曲目"},
    ar:{subtitle:"موسيقى تتجاوز الحدود والزمن",decade:"اختر عقداً زمنياً",radioMode:"وضع الراديو",world:"راديو عالمي",continental:"راديو القارات",national:"راديو وطني",continent:"القارة",country:"الدولة",chooseContinent:"اختر قارة",chooseCountry:"اختر دولة",tuneIn:"ابدأ الاستماع",selectionNote:"اختر العقد الزمني ووضع الراديو، ثم اضغط «ابدأ الاستماع» لتطبيق اختيارك.",previous:"السابق",play:"تشغيل",next:"التالي",footer:"رحلة مفتوحة عبر موسيقى العالم",chooseYearRadio:"اختر الفترة والراديو",waiting:"عالم من الموسيقى بانتظارك",darkMode:"الوضع الداكن",lightMode:"الوضع الفاتح",searching:"جارٍ البحث في موسيقى العالم…",building:"جارٍ إعداد محطتك",noApproved:"لا توجد مقطوعات معتمدة بعد",noApprovedDetail:"لا توجد مقطوعات معتمدة لهذه الفترة والمنطقة.",radioUnavailable:"الراديو غير متاح",chooseCountryTitle:"اختر دولة",selectCountry:"يرجى اختيار دولة قبل بدء الاستماع.",chooseContinentTitle:"اختر قارة",selectContinent:"يرجى اختيار قارة قبل بدء الاستماع.",videoUnavailable:"الفيديو غير متاح",playbackError:"خطأ في تشغيل YouTube",movingNext:"الانتقال إلى المقطوعة التالية…",searchNext:"جارٍ البحث عن المقطوعة التالية…",findingNew:"البحث عن موسيقى جديدة",noMore:"لا توجد مقطوعات معتمدة أخرى",noMoreDetail:"لا توجد مقطوعات أخرى لهذه الفترة والمنطقة.",couldNotFind:"تعذر العثور على المقطوعة التالية",tracksFound:"مقطوعات تم العثور عليها"},
    ru:{subtitle:"Музыка вне границ и времени",decade:"ВЫБЕРИТЕ ДЕСЯТИЛЕТИЕ",radioMode:"РЕЖИМ РАДИО",world:"МИРОВОЕ РАДИО",continental:"КОНТИНЕНТАЛЬНОЕ РАДИО",national:"НАЦИОНАЛЬНОЕ РАДИО",continent:"КОНТИНЕНТ",country:"СТРАНА",chooseContinent:"Выберите континент",chooseCountry:"Выберите страну",tuneIn:"НАСТРОИТЬ",selectionNote:"Выберите десятилетие и режим радио, затем нажмите «НАСТРОИТЬ», чтобы применить выбор.",previous:"НАЗАД",play:"ВОСПРОИЗВЕСТИ",next:"ДАЛЕЕ",footer:"ОТКРЫТОЕ ПУТЕШЕСТВИЕ ПО МУЗЫКЕ МИРА",chooseYearRadio:"Выберите период и радио",waiting:"МИР МУЗЫКИ ЖДЁТ ВАС",darkMode:"ТЁМНАЯ ТЕМА",lightMode:"СВЕТЛАЯ ТЕМА",searching:"Поиск музыки со всего мира…",building:"Подготовка вашего радио",noApproved:"Нет одобренных композиций",noApprovedDetail:"В архиве нет одобренных композиций для этого периода и региона.",radioUnavailable:"Радио недоступно",chooseCountryTitle:"Выберите страну",selectCountry:"Выберите страну перед настройкой радио.",chooseContinentTitle:"Выберите континент",selectContinent:"Выберите континент перед настройкой радио.",videoUnavailable:"Видео недоступно",playbackError:"Ошибка воспроизведения YouTube",movingNext:"Переход к следующей композиции…",searchNext:"Поиск следующей композиции…",findingNew:"Поиск новой музыки",noMore:"Больше нет одобренных композиций",noMoreDetail:"Для этого периода и региона больше нет одобренных композиций.",couldNotFind:"Не удалось найти следующую композицию",tracksFound:"найдено композиций"}
  };
  const countryLanguages = {};
  const assignCountries = (codes, language) => codes.split(" ").forEach(code => countryLanguages[code] = language);
  assignCountries("IT SM VA", "it");
  assignCountries("BR PT AO MZ CV GW ST TL", "pt");
  assignCountries("ES MX AR BO CL CO CR CU DO EC SV GQ GT HN NI PA PY PE PR UY VE", "es");
  assignCountries("FR SN CI CM CD CG MG NE BF ML TD GN HT GA TG BJ CF DJ RW", "fr");
  assignCountries("DE AT LI LU CH", "de");
  assignCountries("AU NZ GB US CA IE ZA IN", "en");
  assignCountries("JP", "ja");
  assignCountries("CN TW HK MO SG", "zh");
  assignCountries("SA AE EG MA DZ TN JO LB IQ KW QA BH OM YE SD LY PS SY MR SO KM", "ar");
  assignCountries("RU BY KZ KG", "ru");
  let locale = "en";
  const t = key => translations[locale]?.[key] || translations.en[key] || key;
  function applyTranslations() {
    document.documentElement.lang = locale;
    document.documentElement.dir = locale === "ar" ? "rtl" : "ltr";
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
  let year=1980, endYear=1989, mode="world", country="", continent="", tracks=[], currentIndex=0, loading=false;
  let ytPlayer=null, ytReady=false, pendingVideo=null, autoAdvancePending=false, sessionRun=0;

  const decades=[["1970-1979","1970–1979"],["1980-1989","1980–1989"],["1990-1999","1990–1999"],["2000-2009","2000–2009"],["2010-2019","2010–2019"],["2020-2027","2020–2027"]];
  decades.forEach(([value,label])=>{const option=document.createElement("option");option.value=value;option.textContent=label;yearSelector.appendChild(option);});
  yearSelector.value="1980-1989";
  countries.forEach(name=>{const option=document.createElement("option");option.value=name;option.textContent=name;countrySelector.appendChild(option);});
  countrySelector.value=country;
  modeSelector.value=mode;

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
  function setPlayerVisible(visible){
    const frame=ytPlayer?.getIframe?.()||playerFrame;
    if(frame)frame.style.visibility=visible?"visible":"hidden";
  }
  function renderTrack(index,autoplay=false){
    const track=tracks[index];if(!track||!track.videoId){setPlayerVisible(false);return;}
    setPlayerVisible(true);
    currentIndex=index;yearDisplay.textContent=year+"–"+endYear;titleDisplay.textContent=track.title;
    detailsDisplay.textContent=[track.channel,country||continent||t(mode),year+"–"+endYear,track.source==="apple_youtube"?"Apple · YouTube" : track.source==="spotify_apple_youtube"?"Spotify · Apple · YouTube":track.source==="manual"?"Archivio":"Ricerca automatica"].filter(Boolean).join(" · ");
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
          setPlayerVisible(Boolean(pendingVideo));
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
              detailsDisplay.textContent=[track.channel,country||continent||t(mode),year+"–"+endYear,track.source==="apple_youtube"?"Apple · YouTube" : track.source==="spotify_apple_youtube"?"Spotify · Apple · YouTube":track.source==="manual"?"Archivio":"Ricerca automatica"].filter(Boolean).join(" · ");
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
  async function fetchAppleResults() {
    const decadeLabel = Math.floor(year / 10) + "s";
    const terms = mode === "national" ? [country + " music " + decadeLabel] :
      mode === "continental" ? [continent + " music " + decadeLabel] :
      ["world music " + decadeLabel, "international music " + decadeLabel];
    const storefront = mode === "national" ? ({
      Australia:"au",Italy:"it",France:"fr",Germany:"de",Japan:"jp",Brazil:"br",
      "United Kingdom":"gb","United States":"us",Spain:"es",Canada:"ca",India:"in"
    }[country] || "us") : "us";
    const responses = await Promise.all(terms.map(async term => {
      const url = new URL("https://itunes.apple.com/search");
      url.searchParams.set("term",term);
      url.searchParams.set("country",storefront);
      url.searchParams.set("media","music");
      url.searchParams.set("entity","song");
      url.searchParams.set("limit","50");
      const response = await fetch(url.toString(),{headers:{"Accept":"application/json"}});
      if(!response.ok) throw new Error("Apple Search API HTTP "+response.status);
      return response.json();
    }));
    const unique = new Map();
    for(const result of responses) for(const item of result.results||[]) if(item.trackId) unique.set(item.trackId,item);
    return [...unique.values()];
  }
  async function startSession(){
    const run=++sessionRun;
    if(mode==="national"&&!country){showMessage(t("chooseCountryTitle"),t("selectCountry"));return;}
    if(mode==="continental"&&!continent){showMessage(t("chooseContinentTitle"),t("selectContinent"));return;}
    loading=true;tracks=[];currentIndex=0;pendingVideo=null;
    setPlayerVisible(false);
    if(ytReady&&ytPlayer)ytPlayer.stopVideo();
    showMessage(t("searching"),t("building"));
    try{
      const appleResults=await fetchAppleResults();
      const response=await fetch("/api/youtube/session?"+makeParams(),{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({appleResults})});
      const data=await response.json();
      if(run!==sessionRun)return;
      if(!response.ok||data.status!=="success")throw new Error(data.message||"Search failed");
      tracks=(data.tracks||[]).filter(track=>track&&track.videoId);
      if(!tracks.length){
        setPlayerVisible(false);
        showMessage(t("noApproved"),data.discoveryError||t("noApprovedDetail"));
        return;
      }
      renderTrack(0);
      if(tracks.length<10)detailsDisplay.textContent+=" · "+tracks.length+" "+t("tracksFound");
      if(data.discoveryError)detailsDisplay.textContent+=" · Ricerca automatica non disponibile: "+data.discoveryError;
    }catch(error){if(run===sessionRun){setPlayerVisible(false);showMessage(t("radioUnavailable"),error.message);}}
    finally{if(run===sessionRun)loading=false;}
  }
  async function nextTrack(){
    if(loading)return;
    if(currentIndex<tracks.length-1){renderTrack(currentIndex+1,true);return;}
    if(!tracks.length){await startSession();return;}
    loading=true;const run=sessionRun;showMessage(t("searchNext"),t("findingNew"));
    try{
      const appleResults=await fetchAppleResults();
      const response=await fetch("/api/youtube/next?"+makeParams(tracks.map(t=>t.videoId)),{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({appleResults})});
      const data=await response.json();
      if(run!==sessionRun)return;
      if(!response.ok||data.status!=="success")throw new Error(data.message||"Next track failed");
      const batch=(data.tracks||[]).filter(item=>item&&item.videoId);
      if(!batch.length){showMessage(t("noMore"),data.discoveryError||t("noMoreDetail"));return;}
      const known=new Set(tracks.map(item=>item.videoId));
      const fresh=batch.filter(item=>!known.has(item.videoId));
      if(!fresh.length){showMessage(t("noMore"),t("noMoreDetail"));return;}
      tracks.push(...fresh);renderTrack(tracks.length-fresh.length,true);
    }catch(error){if(run===sessionRun)showMessage(t("couldNotFind"),error.message);}
    finally{if(run===sessionRun)loading=false;}
  }
  $("#previous-track").addEventListener("click",()=>{if(currentIndex>0)renderTrack(currentIndex-1);});
  $("#play-track").addEventListener("click",()=>{
    if(!tracks[currentIndex]){startSession();return;}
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