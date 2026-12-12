(() => {
  if(document.getElementById('portfolio-demo-bar')) return;
  let prefixes=[];try{prefixes=JSON.parse(document.currentScript?.dataset.resetPrefixes||'[]');}catch{}
  const style=document.createElement('style');
  style.textContent='#portfolio-demo-bar{position:relative;z-index:2147483640;display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:10px;padding:10px 18px;background:#12251d;color:#e6f5e9;font:500 12px/1.5 system-ui,sans-serif;border-bottom:1px solid #43664e}#portfolio-demo-bar a{color:inherit;text-decoration:none}#portfolio-demo-bar span{color:#b7d9bf}#portfolio-demo-bar button{padding:5px 10px;border:1px solid #6f9579;border-radius:6px;background:transparent;color:inherit;cursor:pointer;font:inherit}#portfolio-demo-bar a:focus-visible,#portfolio-demo-bar button:focus-visible{outline:2px solid #c4f398;outline-offset:3px}@media(max-width:480px){#portfolio-demo-bar{padding:9px 12px;font-size:11px}}';
  document.head.append(style);
  const bar=document.createElement('aside');bar.id='portfolio-demo-bar';bar.setAttribute('aria-label','Controles de demostración');
  const back=document.createElement('a');back.href='/';back.textContent='← Portafolio';
  const label=document.createElement('span');label.textContent='Demo interactiva · datos ficticios';
  const reset=document.createElement('button');reset.type='button';reset.textContent='Restablecer demo';
  reset.addEventListener('click',()=>{if(!confirm('¿Restablecer los datos de esta demostración?')) return;const slug=location.pathname.split('/')[2];try{for(const storage of [localStorage,sessionStorage]){for(const key of Object.keys(storage)){if(key.includes(slug)||key.startsWith('portfolio-demo:'+slug+':')||prefixes.some(prefix=>key.startsWith(prefix)))storage.removeItem(key);}}}catch{}window.dispatchEvent(new CustomEvent('portfolio-demo-reset'));location.reload();});
  bar.append(back,label,reset);document.body.prepend(bar);
})();
