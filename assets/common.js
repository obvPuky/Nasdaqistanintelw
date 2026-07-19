/* ==========================================================================
   NasdaqistanIntel — shared header/session utilities
   ========================================================================== */

function niMastClock(elId){
  const el = document.getElementById(elId);
  if(!el) return;
  setInterval(()=>{ el.innerHTML = 'Local time: <b>'+new Date().toLocaleTimeString()+'</b>'; }, 1000);
}

function niAuthBadge(elId){
  const el = document.getElementById(elId);
  if(!el) return;
  const user = niCurrentUser();
  if(user){
    el.innerHTML = `Agent on file: <b>${user}</b> · <a href="#" id="niLogoutLink">log out</a>`;
    document.getElementById('niLogoutLink').addEventListener('click', (e)=>{
      e.preventDefault(); niLogout(); location.reload();
    });
  } else {
    el.innerHTML = `Not logged in · <a href="login.html">log in</a> or <a href="register.html">register</a>`;
  }
}

/* ---- Killzone session strip (ICT sessions, US Eastern → browser local) ---- */
const NI_ZONES = [
  {name:'Asian', startUTC:0,  endUTC:4,  color:'#3a4636'},
  {name:'London', startUTC:6, endUTC:9,  color:'#4a5a44'},
  {name:'London Close', startUTC:14, endUTC:16, color:'#4a5a44'},
  {name:'NY AM', startUTC:12.5, endUTC:15, color:'#786a49'},
  {name:'NY Lunch', startUTC:16, endUTC:17, color:'#33392e'},
  {name:'NY PM', startUTC:17.5, endUTC:20, color:'#786a49'},
];
function niUtcHourNow(){
  const n = new Date();
  return n.getUTCHours() + n.getUTCMinutes()/60 + n.getUTCSeconds()/3600;
}
function niCurrentZone(h){
  for(const z of NI_ZONES){ if(h>=z.startUTC && h<z.endUTC) return z; }
  return null;
}
function niBuildSessionStrip(trackId, hoursId, badgeId){
  const track = document.getElementById(trackId);
  const hours = document.getElementById(hoursId);
  if(!track) return;
  track.innerHTML=''; if(hours) hours.innerHTML='';
  NI_ZONES.forEach(z=>{
    const div = document.createElement('div');
    div.className='session-block';
    div.style.left = (z.startUTC/24*100)+'%';
    div.style.width = ((z.endUTC-z.startUTC)/24*100)+'%';
    div.style.background = z.color;
    div.textContent = z.name;
    div.dataset.name = z.name;
    track.appendChild(div);
  });
  const now = document.createElement('div');
  now.className='session-now'; now.id='niNowMarker';
  track.appendChild(now);
  if(hours){
    for(let i=0;i<=24;i+=3){
      const d = new Date(Date.UTC(2000,0,1,i,0,0));
      const span = document.createElement('span');
      span.textContent = d.toLocaleTimeString([], {hour:'2-digit', hour12:false});
      hours.appendChild(span);
    }
  }
  function tick(){
    const h = niUtcHourNow();
    const marker = document.getElementById('niNowMarker');
    if(marker) marker.style.left = (h/24*100)+'%';
    const z = niCurrentZone(h);
    document.querySelectorAll('#'+trackId+' .session-block').forEach(b=>{
      b.classList.toggle('active', z && b.dataset.name===z.name);
    });
    if(badgeId){
      const badge = document.getElementById(badgeId);
      if(badge) badge.innerHTML = z ? `Active session: <b>${z.name}</b>` : `Outside active killzones`;
    }
  }
  tick(); setInterval(tick, 1000);
}
