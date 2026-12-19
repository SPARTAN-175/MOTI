/* MOTI UI: alertas y diálogos propios. Cargar como script clásico antes de los módulos. */
(function(){
  if(window.MOTIUI)return;
  let host;
  function getHost(){if(host&&host.isConnected)return host;host=document.createElement('div');host.className='moti-toast-host';host.setAttribute('aria-live','polite');document.body.appendChild(host);return host;}
  function toast(message,type='success',duration=4200){const el=document.createElement('div');el.className='moti-toast '+type;el.textContent=String(message??'');getHost().appendChild(el);setTimeout(()=>el.remove(),duration);return el;}
  function dialog({title='MOTI',message='',confirmText='Aceptar',cancelText='Cancelar',input=false,placeholder='',danger=false}={}){return new Promise(resolve=>{const back=document.createElement('div');back.className='moti-dialog-backdrop';const box=document.createElement('section');box.className='moti-dialog';const h=document.createElement('h3');h.textContent=title;const p=document.createElement('p');p.textContent=message;box.append(h,p);let field;if(input){field=document.createElement('input');field.placeholder=placeholder;box.append(field);}const actions=document.createElement('div');actions.className='moti-dialog-actions';const cancel=document.createElement('button');cancel.textContent=cancelText;const ok=document.createElement('button');ok.className='confirm';ok.textContent=confirmText;if(danger)ok.style.background='#dc2626';actions.append(cancel,ok);box.append(actions);back.append(box);document.body.append(back);if(field)field.focus();function done(v){back.remove();resolve(v);}cancel.onclick=()=>done(input?null:false);ok.onclick=()=>done(input?field.value.trim():true);back.addEventListener('click',e=>{if(e.target===back)done(input?null:false)});});}
  window.MOTIUI={toast,alert:(m)=>toast(m,'info'),error:(m)=>toast(m,'error',6500),success:(m)=>toast(m,'success'),confirm:(m,opts={})=>dialog({message:m,...opts}),prompt:(m,opts={})=>dialog({message:m,input:true,...opts})};
  // Compatibilidad con módulos antiguos: ningún alert nativo del navegador.
  window.alert=(message)=>toast(message,'info');
})();
