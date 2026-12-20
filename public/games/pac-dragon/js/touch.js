(function(){
  function dispatch(type, code){
    const e = new KeyboardEvent(type, {bubbles:true, cancelable:true});
    Object.defineProperty(e, 'keyCode', {get(){ return code; }});
    Object.defineProperty(e, 'which', {get(){ return code; }});
    window.dispatchEvent(e);
  }
  function makeBtn(text, code, extra){
    const b = document.createElement('button');
    b.textContent = text;
    b.style.cssText = 'position:fixed;bottom:24px;z-index:10000;width:74px;height:74px;border-radius:50%;border:2px solid rgba(255,255,255,.5);background:rgba(20,20,40,.45);color:#fff;font-size:30px;user-select:none;touch-action:none;' + extra;
    b.addEventListener('pointerdown', function(e){ e.preventDefault(); dispatch('keydown', code); });
    ['pointerup','pointercancel','pointerleave','pointerout'].forEach(function(ev){ b.addEventListener(ev, function(){ dispatch('keyup', code); }); });
    document.body.appendChild(b);
  }
  if (matchMedia('(pointer: coarse)').matches) {
    makeBtn('◀', 37, 'left:20px;');
    makeBtn('▶', 39, 'left:110px;');
    makeBtn('⤒', 32, 'right:20px;');
  }
})();
