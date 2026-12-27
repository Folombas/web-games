(function(){
  const c = document.createElement('canvas');
  c.style.cssText = 'position:fixed;inset:0;pointer-events:none;z-index:9998;';
  document.body.appendChild(c);
  const ctx = c.getContext('2d');
  const label = document.createElement('div');
  label.style.cssText = 'position:fixed;bottom:16px;left:16px;z-index:9999;font-family:Rajdhani,sans-serif;font-size:18px;color:#fff;text-shadow:0 2px 4px #000;pointer-events:none;';
  document.body.appendChild(label);
  const S=[{n:'Весна',k:'petal',c:['#ffb7c5','#ffd1dc'],w:40,f:35,q:50},{n:'Лето',k:'pollen',c:['#ffe066'],w:10,f:-15,q:35},{n:'Осень',k:'leaf',c:['#ff8c42','#ffd166','#e76f51'],w:90,f:45,q:60},{n:'Зима',k:'snow',c:['#fff','#e6f2ff'],w:35,f:70,q:80}];
  let cur=0, arr=[], W, H, nxt=performance.now()+45000;
  function rs(){ W=c.width=innerWidth; H=c.height=innerHeight; } addEventListener('resize',rs); rs();
  function sp(p){ const s=S[cur]; p.x=Math.random()*W; p.y=s.f<0?H+50:-50; p.r=4+Math.random()*6; p.col=s.c[(Math.random()*s.c.length)|0]; p.vx=(Math.random()-0.5)*s.w; p.vy=s.f*(0.5+Math.random()); p.k=s.k; }
  function set(i){ cur=i%S.length; window.currentSeason=cur; window.currentSeasonSince=performance.now(); try{ window.dispatchEvent(new CustomEvent('pd-season-change',{detail:cur})); }catch(e){} label.textContent=S[cur].n; arr=[]; for(let j=0;j<S[cur].q;j++){ let p={}; sp(p); p.y=Math.random()*H; arr.push(p);} }
  function loop(t){ ctx.clearRect(0,0,W,H); if(t>nxt){ nxt=t+45000; set(cur+1);} for(const p of arr){ p.x+=p.vx*0.02; p.y+=p.vy*0.02; if(p.y>H+40||p.y<-60||p.x>W+40||p.x<-40) sp(p); ctx.fillStyle=p.col; ctx.globalAlpha=.85; ctx.beginPath(); if(p.k==='snow') ctx.arc(p.x,p.y,p.r*.45,0,6.28); else ctx.ellipse(p.x,p.y,p.r,p.r*.45,0.3,0,6.28); ctx.fill(); } requestAnimationFrame(loop); }
  set(0); requestAnimationFrame(loop);
})();
