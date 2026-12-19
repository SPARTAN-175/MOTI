import {auth,db,storage} from './firebase-config.js';
import {onAuthStateChanged} from 'https://www.gstatic.com/firebasejs/12.0.0/firebase-auth.js';
import {collection,addDoc,doc,getDoc,getDocs,query,where,serverTimestamp} from 'https://www.gstatic.com/firebasejs/12.0.0/firebase-firestore.js';
import {ref,uploadBytes,getDownloadURL} from 'https://www.gstatic.com/firebasejs/12.0.0/firebase-storage.js';
const $=id=>document.getElementById(id); let currentUser=null;
const plans={basico:{nombre:'Básico',precio:50,dias:7},rendidora:{nombre:'Rendidora',precio:100,dias:15},grande:{nombre:'Grande',precio:170,dias:30}};
document.querySelectorAll('[data-plan]').forEach(b=>b.addEventListener('click',()=>{const p=plans[b.dataset.plan];$('planId').value=b.dataset.plan;$('planName').value=`${p.nombre} · $${p.precio} · ${p.dias} días`; }));
onAuthStateChanged(auth,async user=>{if(!user){$('status').textContent='Debes iniciar sesión como conductor para gestionar tu suscripción.';return;}currentUser=user;const u=await getDoc(doc(db,'usuarios',user.uid));if(!u.exists()||u.data().tipo!=='conductor'){$('status').textContent='Esta sección es exclusiva para cuentas de conductor.';return;}const d=u.data();$('status').textContent=d.suscripcion?.estado==='activa'&&d.suscripcion?.venceEn?.toDate?.()>new Date()?`Suscripción activa hasta ${d.suscripcion.venceEn.toDate().toLocaleDateString('es-MX')}`:`Estado de cuenta: ${d.estadoCuenta||'pendiente de revisión'}. Para recibir viajes necesitas una suscripción activa y cuenta aprobada.`;const cfg=await getDoc(doc(db,'configuracion','pagos'));if(cfg.exists()){const x=cfg.data();$('bankData').textContent=`Banco: ${x.banco||'—'}
Titular: ${x.titular||'—'}
CLABE: ${x.clabe||'—'}
Cuenta: ${x.cuenta||'—'}
Tarjeta: ${x.tarjeta||'—'}
Concepto: ${x.concepto||'MOTI + tu nombre'}

${x.instrucciones||''}`;}await loadPayments();});
async function loadPayments(){const q=query(collection(db,'pagosSuscripcion'),where('conductorId','==',currentUser.uid));const s=await getDocs(q);const docs=[...s.docs].sort((a,b)=>(b.data().creadoEn?.toMillis?.()||0)-(a.data().creadoEn?.toMillis?.()||0));$('payments').innerHTML=s.empty?'Aún no has enviado comprobantes.':docs.map(d=>{const x=d.data();return `<div class="payment-row"><b>${x.planNombre} · $${x.monto}</b><br>Estado: ${x.estado} · ${x.creadoEn?.toDate?.().toLocaleString('es-MX')||'Reciente'}${x.motivoRechazo?`<br>Motivo: ${x.motivoRechazo}`:''}</div>`}).join('');}
$('paymentForm').addEventListener('submit',async e=>{
 e.preventDefault();
 if(!currentUser){window.MOTIUI?.error('Inicia sesión para enviar tu comprobante.');return;}
 const plan=plans[$('planId').value],file=$('receipt').files[0];
 if(!plan){window.MOTIUI?.error('Selecciona primero un plan.');return;}
 if(!file){window.MOTIUI?.error('Adjunta tu comprobante de transferencia.');return;}
 if(file.size>8*1024*1024){window.MOTIUI?.error('El comprobante no debe superar 8 MB.');return;}
 if(!['image/jpeg','image/png','application/pdf'].includes(file.type)){window.MOTIUI?.error('Formato no permitido. Usa JPG, PNG o PDF.');return;}
 const btn=e.submitter;const original=btn?.textContent||'Enviar comprobante';if(btn){btn.disabled=true;btn.textContent='Subiendo comprobante…';}
 let paymentRef=null, uploadedPath=null;
 try{
   paymentRef=doc(collection(db,'pagosSuscripcion'));
   const path=`comprobantes-suscripcion/${currentUser.uid}/${paymentRef.id}/${file.name.replace(/[^a-zA-Z0-9._-]/g,'_')}`;
   await uploadBytes(ref(storage,path),file,{contentType:file.type,customMetadata:{conductorId:currentUser.uid,paymentId:paymentRef.id}});
   uploadedPath=path;
   await import('https://www.gstatic.com/firebasejs/12.0.0/firebase-firestore.js').then(({setDoc})=>setDoc(paymentRef,{conductorId:currentUser.uid,conductorCorreo:currentUser.email||'',planId:$('planId').value,planNombre:plan.nombre,monto:plan.precio,dias:plan.dias,referencia:$('reference').value.trim(),comprobantePath:path,estado:'pendiente',creadoEn:serverTimestamp()}));
   e.target.reset();$('planName').value='';window.MOTIUI?.success('Comprobante enviado. Administración revisará tu transferencia.');await loadPayments();
 }catch(err){
   console.error('Error enviando comprobante MOTI:',err);
   if(uploadedPath){try{const {deleteObject}=await import('https://www.gstatic.com/firebasejs/12.0.0/firebase-storage.js');await deleteObject(ref(storage,uploadedPath));}catch(cleanupError){console.warn('No se pudo limpiar archivo temporal',cleanupError);}}
   const code=err?.code||'';
   const msg=code==='storage/unauthorized'?'Firebase Storage rechazó la carga. Publica las reglas storage.rules actualizadas.':code==='permission-denied'?'Firestore rechazó el registro. Revisa las reglas de Firestore publicadas.':code==='storage/canceled'?'La carga fue cancelada.':'No se pudo enviar el comprobante. Intenta nuevamente.';
   window.MOTIUI?.error(msg);
 }finally{if(btn){btn.disabled=false;btn.textContent=original;}}
});
