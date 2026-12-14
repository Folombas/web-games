(function(){
  const canvas = document.createElement('canvas');
  canvas.style.cssText = 'position:fixed;inset:0;pointer-events:none;z-index:9998;';
  document.body.appendChild(canvas);
  const ctx = canvas.getContext('2d');
  const label = document.createElement('div');
  label.style.cssText = 'position:fixed;top:10px;left:50%;transform:translateX(-50%);z-index:9999;font-family:Rajdhani,sans-serif;font-size:22px;color:#fff;text-shadow:0 2px 6px #000;pointer-events:none;';
  document.body.appendChild(label);

  const SEASONS = [
    { name:'Весна', kind:'petal', colors:['#ffb7c5','#ffd1dc','#ff9eb5'], wind:45, fall:35, count:60 },
    { name:'Лето',  kind:'pollen', colors:['#ffe066','#fff3b0'], wind:10, fall:-18, count:40 },
    { name:'Осень', kind:'leaf', colors:['#ff8c42','#ffd166','#e76f51','#d62828'], wind:95, fall:45, count:70 },
    { name:'Зима',  kind:'snow', colors:['#ffffff','#e6f2ff'], wind:35, fall:70, count:90 }
  ];
  let season = 0, particles = [], W, H, next = performance.now() + 45000;

  function resize(){ W = canvas.width = innerWidth; H = canvas.height = innerHeight; }
  addEventListener('resize', resize); resize();

  function spawn(p){
    const s = SEASONS[season];
    p.x = Math.random()*W;
    p.y = s.fall < 0 ? H + Math.random()*100 : -Math.random()*100;
    p.size = 4 + Math.random()*8;
    p.color = s.colors[Math.floor(Math.random()*s.colors.length)];
    p.rot = Math.random()*6.28; p.vr = (Math.random()-0.5)*0.08;
    p.vx = (Math.random()-0.5)*s.wind; p.vy = s.fall*(0.5+Math.random());
    p.kind = s.kind;
  }

  function setSeason(i){
    season = i % SEASONS.length;
    const s = SEASONS[season];
    label.textContent = s.name;
    particles = [];
    for (let k=0;k<s.count;k++){ const p={}; spawn(p); p.y=Math.random()*H; particles.push(p); }
  }

  function frame(now){
    ctx.clearRect(0,0,W,H);
    if (now > next) { next = now + 45000; setSeason(season+1); }
    for (const p of particles) {
      p.x += p.vx*0.02 + Math.sin(now*0.001 + p.rot)*0.3;
      p.y += p.vy*0.02;
      p.rot += p.vr;
      if (p.y > H+40 || p.y < -60 || p.x > W+60 || p.x < -60) spawn(p);
      ctx.save(); ctx.translate(p.x,p.y); ctx.rotate(p.rot);
      ctx.globalAlpha = 0.85; ctx.fillStyle = p.color;
      ctx.beginPath();
      if (p.kind==='snow') ctx.arc(0,0,p.size*0.45,0,6.28);
      else if (p.kind==='leaf') ctx.ellipse(0,0,p.size,p.size*0.45,0,0,6.28);
      else if (p.kind==='petal') ctx.ellipse(0,0,p.size*0.7,p.size*0.35,0,0,6.28);
      else ctx.arc(0,0,p.size*0.3,0,6.28);
      ctx.fill(); ctx.restore();
    }
    requestAnimationFrame(frame);
  }
  setSeason(0);
  requestAnimationFrame(frame);
})();
