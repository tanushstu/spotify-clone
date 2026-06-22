// Supabase front-end connection details
const SUPABASE_URL = 'https://vgsshiqwqxgwnvtllvsq.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InZnc3NoaXF3cXhnd252dGxsdnNxIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODEyNTI5NzUsImV4cCI6MjA5NjgyODk3NX0.dd7tXKJCiaa4PiNOOUGS2hqqTtT35pT6nRrTlaKIGq0'; // replace with your Supabase anon/public key
const SUPABASE_BUCKET = 'pvt';
const supabaseClient = typeof supabase !== 'undefined' ? supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY) : null;

const audioElement = document.getElementById('audioPlayer');

console.log('Supabase client available?', !!supabaseClient);
const coverUrl = 'note-icon.svg';
const localFallbackAudio = 'song.mp3';
const tracks = [
  {id:1,title:"DUCKWORTH.",artist:"Kendrick Lamar",album:"DAMN.",duration:249,cover:coverUrl,audioPath:'duckworth.mp3'},
  {id:2,title:"Jukebox Joints",artist:"A$AP Rocky",album:"AT.LONG.LAST.A$AP",duration:324,cover:coverUrl,audioPath:'jukebox-joints.mp3'},
  {id:3,title:"Nangs",artist:"Tame Impala",album:"Currents",duration:108,cover:coverUrl,audioPath:'nangs.mp3'},
  {id:4,title:"Dark Red",artist:"Steve Lacy",album:"Dark Red",duration:173,cover:coverUrl,audioPath:'dark-red.mp3'},
  {id:5,title:"Blinding Lights",artist:"The Weeknd",album:"After Hours",duration:200,cover:coverUrl,audioPath:'1.mp3'},
  {id:6,title:"Runaway",artist:"Kanye West",album:"My Beautiful Dark Twisted Fantasy",duration:320,cover:coverUrl,audioPath:'2.mp3'},
  {id:7,title:"Love. - Live",artist:"Kendrick Lamar",album:"good kid, m.A.A.d city",duration:210,cover:coverUrl,audioPath:'love-live.mp3'},
  {id:8,title:"Borderline",artist:"Tame Impala",album:"Currents",duration:281,cover:coverUrl,audioPath:'borderline.mp3'}
];

let state = { currentId: null, isPlaying:false, currentPlaylist:null };

const playlists = {
  'Liked Songs': [1,5,7],
  'non-existent funky me': [2,3,4],
  'mAn': [1,3,6,8],
  'wOmEn, yes': [4,5,8],
  'daylist · psychedelic': [2,3,7],
  'Feel Good Anthems': [1,5,6]
};

// Helpers
function fmt(s){
  const m = Math.floor(s/60); const sec = s%60; return m+":"+String(sec).padStart(2,'0');
}

async function getAudioUrl(track){
  console.log('getAudioUrl track:', track.audioPath);
  if(!supabaseClient){
    console.warn('No Supabase client; using local fallback');
    return localFallbackAudio;
  }

  try {
    const { data, error } = await supabaseClient.storage.from(SUPABASE_BUCKET).createSignedUrl(track.audioPath, 60);
    console.log('createSignedUrl response:', { data, error });
    if(error || !data || !data.signedUrl){
      console.warn('Signed URL missing, falling back', error);
      return localFallbackAudio;
    }

    // Optional: probe the signed URL to see if it is reachable (may be CORS-restricted)
    try{
      const probe = await fetch(data.signedUrl, { method: 'HEAD' });
      console.log('Signed URL HEAD status:', probe.status, probe.type);
    }catch(probeErr){
      console.warn('Signed URL probe failed (likely CORS):', probeErr);
    }

    return data.signedUrl;
  } catch (fetchError) {
    console.warn('Supabase storage signed URL fetch failed, falling back to local file:', fetchError);
    return localFallbackAudio;
  }
}

// Render functions
function renderHome(){
  const newMusic = document.getElementById('newMusic'); newMusic.innerHTML = '';
  const made = document.getElementById('madeForYou'); made.innerHTML = '';
  tracks.slice(0,5).forEach(t=>{
    const el = document.createElement('div'); el.className='card';
    el.innerHTML = `<div class='cover' style="background-image:url('${t.cover}'); background-size:cover"></div><div class='title'>${t.title}</div><div class='sub'>${t.artist}</div>`;
    el.addEventListener('click',()=>playTrack(t.id));
    newMusic.appendChild(el);
  });
  tracks.slice(2,7).forEach(t=>{
    const el = document.createElement('div'); el.className='card';
    el.innerHTML = `<div class='cover' style="background-image:url('${t.cover}'); background-size:cover"></div><div class='title'>${t.title}</div><div class='sub'>${t.artist}</div>`;
    el.addEventListener('click',()=>playTrack(t.id));
    made.appendChild(el);
  });
}

function renderPlaylist(playlistName){
  if(!playlistName) playlistName = state.currentPlaylist;
  if(!playlistName) return;
  const trackIds = playlists[playlistName] || [];
  const playlistTracks = trackIds.map(id=>tracks.find(t=>t.id===id)).filter(t=>t);
  document.getElementById('playlist-title').textContent = playlistName;
  document.getElementById('playlist-sub').textContent = `${playlistTracks.length} songs`;
  const wrap = document.getElementById('playlist-tracks'); wrap.innerHTML='';
  playlistTracks.forEach((t,i)=>{
    const row = document.createElement('div'); row.className='track-row';
    row.innerHTML = `
      <div class='num'>${i+1}</div>
      <div class='track-title'><img src='${t.cover}' alt='c'/><div><div class='title-small'>${t.title}</div><div class='muted'>${t.artist}</div></div></div>
      <div class='muted'>${t.album}</div>
      <div>${fmt(t.duration)}</div>
    `;
    row.addEventListener('click',()=>playTrack(t.id));
    wrap.appendChild(row);
  });
}

function renderSearch(results){
  const wrap = document.getElementById('searchResults'); wrap.innerHTML='';
  results.forEach((t,i)=>{
    const row = document.createElement('div'); row.className='track-row';
    row.innerHTML = `
      <div class='num'>${i+1}</div>
      <div class='track-title'><img src='${t.cover}' alt='c'/><div><div class='title-small'>${t.title}</div><div class='muted'>${t.artist}</div></div></div>
      <div class='muted'>${t.album}</div>
      <div>${fmt(t.duration)}</div>
    `;
    row.addEventListener('click',()=>playTrack(t.id));
    wrap.appendChild(row);
  });
}

// SPA nav
function showView(name){
  ['home','playlist','search'].forEach(v=>{
    const el = document.getElementById(v+'View');
    if(el) el.style.display = (v===name)?'block':'none';
  });
  document.querySelectorAll('.nav-btn').forEach(b=>b.classList.toggle('active', b.dataset.view===name));
}

// playTrack implementation
async function playTrack(trackId){
  const t = tracks.find(x=>x.id===trackId); if(!t) return;
  state.currentId = t.id; state.isPlaying = true;
  // update bottom player
  document.getElementById('player-title').textContent = t.title;
  document.getElementById('player-artist').textContent = t.artist;
  document.getElementById('player-cover').src = t.cover;
  // update right sidebar
  document.getElementById('now-cover').src = t.cover;
  document.getElementById('now-title').textContent = t.title;
  document.getElementById('now-artist').textContent = t.artist;
  document.getElementById('now-album').textContent = t.album;
  // set audio and play
  const audioSrc = await getAudioUrl(t);
  document.getElementById('audioPlayer').src = audioSrc;
  document.getElementById('audioPlayer').currentTime = 0;
  document.getElementById('audioPlayer').play().catch(err=>console.warn('Playback blocked:', err));
  // update play/pause button
  updatePlayButton();
  // duration
  document.getElementById('duration').textContent = fmt(t.duration);
  document.getElementById('currentTime').textContent = '0:00';
  document.getElementById('seek').value = 0;
}

function updatePlayButton(){
  const el = document.getElementById('playBtn');
  el.textContent = state.isPlaying? '⏸' : '▶';
}

// search handler
const searchInput = document.getElementById('searchInput');
if(searchInput){
  searchInput.addEventListener('input',e=>{
    const q = e.target.value.trim().toLowerCase();
    if(!q){ renderSearch([]); return; }
    const res = tracks.filter(t=> (t.title+t.artist+t.album).toLowerCase().includes(q) );
    renderSearch(res);
  });
}

// nav attach
document.querySelectorAll('.nav-btn').forEach(b=>{
  b.addEventListener('click',()=>{ showView(b.dataset.view); });
});

// player controls
document.getElementById('playBtn').addEventListener('click',()=>{
  if(!audioElement.src){
    playTrack(tracks[0].id);
    return;
  }

  if(state.isPlaying){
    audioElement.pause();
    state.isPlaying = false;
  } else {
    audioElement.play().catch(err=>console.warn('Playback failed:', err));
    state.isPlaying = true;
  }
  updatePlayButton();
});

document.getElementById('prevBtn').addEventListener('click',()=>{
  if(state.currentId==null) return;
  const idx = tracks.findIndex(t=>t.id===state.currentId);
  const prev = tracks[(idx-1+tracks.length)%tracks.length];
  playTrack(prev.id);
});
document.getElementById('nextBtn').addEventListener('click',()=>{
  if(state.currentId==null) return;
  const idx = tracks.findIndex(t=>t.id===state.currentId);
  const next = tracks[(idx+1)%tracks.length];
  playTrack(next.id);
});

audioElement.addEventListener('timeupdate', ()=>{
  const current = Math.floor(audioElement.currentTime);
  const total = Math.floor(audioElement.duration) || 0;
  document.getElementById('currentTime').textContent = fmt(current);
  document.getElementById('seek').value = total ? (current / total) * 100 : 0;
});

audioElement.addEventListener('ended', ()=>{
  if(state.currentId==null) return;
  const idx = tracks.findIndex(t=>t.id===state.currentId);
  const next = tracks[(idx+1)%tracks.length];
  playTrack(next.id);
});

document.getElementById('seek').addEventListener('input', e=>{
  const total = audioElement.duration || 0;
  audioElement.currentTime = (e.target.value / 100) * total;
});

// initial render
state.currentPlaylist = 'Liked Songs';
renderHome(); renderPlaylist('Liked Songs'); showView('home');

// expose for console
window.playTrack = playTrack;

// scroll buttons functionality
document.querySelectorAll('.scroll-btn').forEach(btn=>{
  btn.addEventListener('click', e=>{
    const targetId = btn.dataset.target; const row = document.getElementById(targetId);
    if(!row) return;
    const amount = (btn.classList.contains('left'))? -300 : 300;
    row.scrollBy({left: amount, behavior:'smooth'});
  });
});

// library playlist items click
document.querySelectorAll('.playlist-item').forEach(item=>{
  item.addEventListener('click',e=>{
    const playlistName = item.dataset.playlist;
    state.currentPlaylist = playlistName;
    renderPlaylist(playlistName);
    showView('playlist');
  });
});
