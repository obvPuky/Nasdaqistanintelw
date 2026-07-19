/* ==========================================================================
   NasdaqistanIntel — dashboard logic
   ========================================================================== */

/* ---------- Candles ---------- */
function niGenSample(){
  let px = 18500, out=[], t = new Date(); t.setMinutes(0,0,0);
  for(let i=0;i<60;i++){
    const drift = (Math.random()-0.48)*22;
    const open = px;
    let close = open + drift;
    if(i%9===0){ close = open + (Math.random()>0.5?1:-1)*38; }
    const high = Math.max(open,close) + Math.random()*8;
    const low = Math.min(open,close) - Math.random()*8;
    const d = new Date(t.getTime() + i*5*60000);
    out.push({t:d, o:open, h:high, l:low, c:close});
    px = close;
  }
  return out;
}
function niParseCandles(text){
  const lines = text.trim().split('\n').map(l=>l.trim()).filter(Boolean);
  const out=[];
  for(const line of lines){
    const parts = line.split(',').map(s=>s.trim());
    if(parts.length<5) continue;
    const [d,o,h,l,c] = parts;
    const oN=parseFloat(o), hN=parseFloat(h), lN=parseFloat(l), cN=parseFloat(c);
    if([oN,hN,lN,cN].some(isNaN)) continue;
    out.push({t:d, o:oN, h:hN, l:lN, c:cN});
  }
  return out;
}
function niDetectFVG(candles){
  const gaps=[];
  for(let i=1;i<candles.length-1;i++){
    const a=candles[i-1], b=candles[i+1];
    if(a.h < b.l) gaps.push({i, type:'bull', top:b.l, bottom:a.h});
    else if(a.l > b.h) gaps.push({i, type:'bear', top:a.l, bottom:b.h});
  }
  return gaps;
}
function niDetectOB(candles){
  const obs=[];
  const bodies = candles.map(c=>Math.abs(c.c-c.o));
  const avg = bodies.reduce((a,b)=>a+b,0)/Math.max(bodies.length,1);
  for(let i=1;i<candles.length;i++){
    const cur = candles[i], prev = candles[i-1];
    const body = Math.abs(cur.c-cur.o);
    if(body > avg*1.6){
      if(cur.c>cur.o && prev.c<prev.o) obs.push({i:i-1, type:'bull'});
      else if(cur.c<cur.o && prev.c>prev.o) obs.push({i:i-1, type:'bear'});
    }
  }
  return obs;
}
let niCandles = [];
function niDrawChart(candles){
  const canvas = document.getElementById('chartCanvas');
  if(!canvas) return;
  const ctx = canvas.getContext('2d');
  const W = canvas.width, H = canvas.height;
  ctx.clearRect(0,0,W,H);
  if(!candles.length){
    ctx.fillStyle = '#8f9585'; ctx.font='12px IBM Plex Mono';
    ctx.fillText('No data plotted yet — load sample data or paste candles above.', 20, H/2);
    document.getElementById('chartStats').innerHTML='';
    return;
  }
  const pad = {l:56, r:16, t:16, b:16};
  const hi = Math.max(...candles.map(c=>c.h));
  const lo = Math.min(...candles.map(c=>c.l));
  const range = (hi-lo)||1;
  const cw = (W-pad.l-pad.r)/candles.length;
  const y = v => pad.t + (1-(v-lo)/range)*(H-pad.t-pad.b);

  ctx.strokeStyle = '#2a3327'; ctx.fillStyle = '#8f9585'; ctx.font='10px IBM Plex Mono';
  for(let g=0; g<=4; g++){
    const v = lo + range*g/4; const yy = y(v);
    ctx.beginPath(); ctx.moveTo(pad.l, yy); ctx.lineTo(W-pad.r, yy); ctx.stroke();
    ctx.fillText(v.toFixed(2), 2, yy+3);
  }

  const showFvg = document.getElementById('toggleFvg')?.checked ?? true;
  const showOb = document.getElementById('toggleOb')?.checked ?? true;

  if(showFvg){
    niDetectFVG(candles).forEach(g=>{
      const x0 = pad.l + (g.i-1)*cw, x1 = W-pad.r;
      ctx.fillStyle = g.type==='bull' ? 'rgba(111,154,106,0.16)' : 'rgba(192,89,78,0.16)';
      ctx.fillRect(x0, y(g.top), x1-x0, y(g.bottom)-y(g.top));
      ctx.strokeStyle = g.type==='bull' ? '#6f9a6a' : '#c0594e';
      ctx.strokeRect(x0, y(g.top), x1-x0, y(g.bottom)-y(g.top));
    });
  }
  if(showOb){
    niDetectOB(candles).forEach(o=>{
      const c = candles[o.i]; const x0 = pad.l + o.i*cw, x1 = W-pad.r;
      ctx.fillStyle = o.type==='bull' ? 'rgba(111,154,106,0.08)' : 'rgba(192,89,78,0.08)';
      ctx.fillRect(x0, y(c.h), x1-x0, y(c.l)-y(c.h));
    });
  }

  candles.forEach((c,i)=>{
    const x = pad.l + i*cw + cw/2;
    const bull = c.c>=c.o;
    ctx.strokeStyle = bull ? '#6f9a6a' : '#c0594e';
    ctx.fillStyle = bull ? '#6f9a6a' : '#c0594e';
    ctx.beginPath(); ctx.moveTo(x,y(c.h)); ctx.lineTo(x,y(c.l)); ctx.stroke();
    const bw = Math.max(cw*0.5,1);
    const yo = y(c.o), yc = y(c.c);
    ctx.fillRect(x-bw/2, Math.min(yo,yc), bw, Math.max(Math.abs(yc-yo),1));
  });

  const gaps = niDetectFVG(candles), obs = niDetectOB(candles);
  document.getElementById('chartStats').innerHTML =
    `<span>Candles: <b>${candles.length}</b></span> &nbsp; <span>Fair Value Gaps: <b>${gaps.length}</b></span> &nbsp; <span>Order Blocks: <b>${obs.length}</b></span>`;
}
function niInitChart(){
  const btnSample = document.getElementById('btnSample');
  const btnPlot = document.getElementById('btnPlot');
  if(btnSample) btnSample.addEventListener('click', ()=>{
    niCandles = niGenSample();
    document.getElementById('candleInput').value = niCandles.map(c=>{
      const d = c.t instanceof Date ? c.t.toISOString().slice(0,16).replace('T',' ') : c.t;
      return `${d},${c.o.toFixed(2)},${c.h.toFixed(2)},${c.l.toFixed(2)},${c.c.toFixed(2)}`;
    }).join('\n');
    niDrawChart(niCandles);
  });
  if(btnPlot) btnPlot.addEventListener('click', ()=>{
    niCandles = niParseCandles(document.getElementById('candleInput').value);
    niDrawChart(niCandles);
  });
  document.getElementById('toggleFvg')?.addEventListener('change', ()=>niDrawChart(niCandles));
  document.getElementById('toggleOb')?.addEventListener('change', ()=>niDrawChart(niCandles));
  niDrawChart([]);
}

/* ---------- Risk calculator ---------- */
function niPtValue(){
  const sel = document.getElementById('instrument').value;
  document.getElementById('customPtWrap').style.display = sel==='custom' ? 'flex' : 'none';
  return sel==='custom' ? parseFloat(document.getElementById('customPt').value||1) : parseFloat(sel);
}
function niCalc(){
  const pv = niPtValue();
  const acct = parseFloat(document.getElementById('accountSize').value)||0;
  const riskPct = parseFloat(document.getElementById('riskPct').value)||0;
  const entry = parseFloat(document.getElementById('entryPx').value)||0;
  const stop = parseFloat(document.getElementById('stopPx').value)||0;
  const target = parseFloat(document.getElementById('targetPx').value)||0;

  const riskDollars = acct*riskPct/100;
  const stopDist = Math.abs(entry-stop);
  const rewardDist = Math.abs(target-entry);
  const riskPerUnit = stopDist*pv;
  const size = riskPerUnit>0 ? Math.floor(riskDollars/riskPerUnit) : 0;
  const rr = stopDist>0 ? (rewardDist/stopDist) : 0;
  const actualRisk = size*riskPerUnit;
  const potentialReward = size*rewardDist*pv;

  document.getElementById('calcOut').innerHTML = `
    <div class="out-card"><div class="lbl">Position size</div><div class="val">${size}</div></div>
    <div class="out-card"><div class="lbl">$ at risk</div><div class="val">$${actualRisk.toFixed(2)}</div></div>
    <div class="out-card"><div class="lbl">Potential reward</div><div class="val">$${potentialReward.toFixed(2)}</div></div>
    <div class="out-card ${rr<1?'warn':''}"><div class="lbl">R : R</div><div class="val">${rr.toFixed(2)}</div></div>
  `;
}
function niInitCalc(){
  if(!document.getElementById('instrument')) return;
  ['instrument','customPt','accountSize','riskPct','entryPx','stopPx','targetPx'].forEach(id=>{
    document.getElementById(id).addEventListener('input', niCalc);
    document.getElementById(id).addEventListener('change', niCalc);
  });
  niCalc();
}

/* ---------- Trade journal (localStorage, scoped per codename) ---------- */
function niJournalKey(){
  const user = niCurrentUser() || 'guest';
  return 'ni_trades_' + user;
}
let niTrades = [];
function niLoadTrades(){
  try{ niTrades = JSON.parse(localStorage.getItem(niJournalKey())) || []; }
  catch(e){ niTrades = []; }
  niRenderTrades();
}
function niSaveTrades(){
  localStorage.setItem(niJournalKey(), JSON.stringify(niTrades));
}
function niRenderTrades(){
  const body = document.getElementById('jBody');
  if(!body) return;
  if(!niTrades.length){
    body.innerHTML = `<tr><td colspan="7" style="text-align:center;color:var(--ink-dim);padding:20px 0;">No trades logged yet.</td></tr>`;
  } else {
    body.innerHTML = niTrades.map((t,idx)=>`
      <tr>
        <td>${t.date||''}</td><td>${t.setup}</td><td>${t.dir}</td>
        <td style="color:${t.result==='Win'?'var(--ok)':t.result==='Loss'?'var(--bear)':'inherit'}">${t.result}</td>
        <td>${t.r||''}</td><td>${t.notes||''}</td>
        <td><button class="del-btn" data-idx="${idx}" style="background:none;border:none;color:var(--ink-dim);cursor:pointer;">✕</button></td>
      </tr>`).join('');
    body.querySelectorAll('.del-btn').forEach(b=>{
      b.addEventListener('click', ()=>{ niTrades.splice(parseInt(b.dataset.idx),1); niRenderTrades(); niSaveTrades(); });
    });
  }
  const wins = niTrades.filter(t=>t.result==='Win').length;
  const losses = niTrades.filter(t=>t.result==='Loss').length;
  const total = niTrades.length;
  const winRate = total ? (wins/(wins+losses||1)*100).toFixed(0) : '—';
  const avgR = total ? (niTrades.reduce((a,t)=>a+(parseFloat(t.r)||0),0)/total).toFixed(2) : '—';
  document.getElementById('jStats').innerHTML = `
    <div class="out-card"><div class="lbl">Trades logged</div><div class="val">${total}</div></div>
    <div class="out-card"><div class="lbl">Win rate</div><div class="val">${winRate}${total?'%':''}</div></div>
    <div class="out-card"><div class="lbl">Avg R</div><div class="val">${avgR}</div></div>
  `;
}
function niInitJournal(){
  const btn = document.getElementById('btnAddTrade');
  if(!btn) return;
  const scope = document.getElementById('journalScope');
  if(scope){
    const user = niCurrentUser();
    scope.textContent = user ? `Logged under codename: ${user}` : `Logged as guest — register to keep a persistent journal tied to a codename.`;
  }
  btn.addEventListener('click', ()=>{
    niTrades.unshift({
      date: document.getElementById('jDate').value,
      setup: document.getElementById('jSetup').value,
      dir: document.getElementById('jDir').value,
      result: document.getElementById('jResult').value,
      r: document.getElementById('jR').value,
      notes: document.getElementById('jNotes').value,
    });
    niRenderTrades(); niSaveTrades();
    document.getElementById('jR').value=''; document.getElementById('jNotes').value='';
  });
  niLoadTrades();
}
