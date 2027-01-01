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
  function setTheme(theme) {
    const dark = theme === "dark";
    document.documentElement.dataset.theme = dark ? "dark" : "light";
    themeToggle.textContent = dark ? "LIGHT MODE" : "DARK MODE";
    themeToggle.setAttribute("aria-label", dark ? "Activate light mode" : "Activate dark mode");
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
    mode=modeSelector.value;
    countryGroup.hidden=mode!=="national";
    continentGroup.hidden=mode!=="continental";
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
    detailsDisplay.textContent=[track.channel,country||continent||mode.toUpperCase(),year+"–"+endYear].filter(Boolean).join(" · ");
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
              detailsDisplay.textContent=[track.channel,country||continent||mode.toUpperCase(),year+"–"+endYear].filter(Boolean).join(" · ");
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
          showMessage("Video unavailable","YouTube playback error ("+event.data+"). Moving to the next track…");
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
    if(mode==="national"&&!country){showMessage("Choose a country","Select a country before tuning in.");return;}
    if(mode==="continental"&&!continent){showMessage("Choose a continent","Select a continent before tuning in.");return;}
    loading=true;tracks=[];currentIndex=0;pendingVideo=null;if(ytReady&&ytPlayer)ytPlayer.stopVideo();
    showMessage("Searching the world of music…","Building your radio session");
    try{
      const response=await fetch("/api/youtube/session?"+makeParams());const data=await response.json();
      if(!response.ok||data.status!=="success")throw new Error(data.message||"Search failed");
      tracks=data.tracks||[];
      if(!tracks.length){showMessage("No approved tracks yet","This year and region have no editorially approved tracks in the archive.");return;}
      renderTrack(0);
      if(tracks.length<10)detailsDisplay.textContent+=" · "+tracks.length+" tracks found";
    }catch(error){showMessage("Radio unavailable",error.message);}
    finally{loading=false;}
  }
  async function nextTrack(){
    if(loading)return;
    if(currentIndex<tracks.length-1){renderTrack(currentIndex+1,true);return;}
    if(!tracks.length){await startSession();return;}
    loading=true;showMessage("Searching for the next track…","Finding something new");
    try{
      const response=await fetch("/api/youtube/next?"+makeParams(tracks.map(t=>t.videoId)));const data=await response.json();
      if(!response.ok||data.status!=="success")throw new Error(data.message||"Next track failed");
      const track=data.tracks?.[0];if(!track){showMessage("No more approved tracks","There are no other approved tracks for this year and region.");return;}
      tracks.push(track);renderTrack(tracks.length-1,true);
    }catch(error){showMessage("Couldn't find the next track",error.message);}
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
    const selectedDecade=yearSelector.value.split("-").map(Number);year=selectedDecade[0];endYear=selectedDecade[1];mode=modeSelector.value;
    country=mode==="national"?countrySelector.value:"";
    continent=mode==="continental"?continentSelector.value:"";
    startSession();
  });
  yearSelector.addEventListener("change",()=>{const selectedDecade=yearSelector.value.split("-").map(Number);year=selectedDecade[0];endYear=selectedDecade[1];yearDisplay.textContent=year+"–"+endYear;});
  updateSelectors();
  // Start with the selected default: 1970–1979, National Radio, Italy.
  startSession();
});