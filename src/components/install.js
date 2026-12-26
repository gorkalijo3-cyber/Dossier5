let prompt=null;
const standalone=()=>matchMedia('(display-mode: standalone)').matches||matchMedia('(display-mode: fullscreen)').matches||navigator.standalone===true;
export const mustInstall=()=>!standalone()&&!localStorage.getItem('d5-installed');
addEventListener('beforeinstallprompt',e=>{e.preventDefault();prompt=e;});
function steps(){
  const u=navigator.userAgent;
  if(/Instagram|FBAN|FBAV|Line\//.test(u))return'Abre esta página en Safari o Chrome desde el menú de arriba.';
  if(/iPhone|iPad|iPod/.test(u)||(/Macintosh/.test(u)&&navigator.maxTouchPoints>1))return'Pulsa el botón Compartir y elige "Añadir a pantalla de inicio". Después abre DOSSIER 5 desde su icono.';
  if(/Android/.test(u))return'Abre el menú ⋮ del navegador y elige "Instalar aplicación" o "Añadir a pantalla de inicio".';
  if(/Edg\/|Chrome\//.test(u))return'Pulsa el icono de instalar en la barra de direcciones, o en el menú ⋮ busca "Instalar DOSSIER 5".';
  if(/Safari\//.test(u))return'En el menú Archivo, elige "Añadir al Dock".';
  return'Abre esta página en Chrome o Edge para instalarla.';
}
export function installGate(done){
  const box=document.createElement('dialog'), sala=new URLSearchParams(location.search).get('sala');
  let ok=false;
  const finish=()=>{ok=true;box.close();box.remove();done();};
  box.innerHTML=`<img class="brand big" src="/logo.webp" alt="DOSSIER 5"><h2>Instala la app para jugar</h2><p>${steps()}</p>
    ${sala?'<p>Código de tu sala: <b id="gs"></b>. Apúntalo para escribirlo en la app.</p>':''}
    <button id="gi">Instalar DOSSIER 5</button><button id="gn" class="link">No puedo instalarla</button>`;
  document.body.append(box);
  if(sala)box.querySelector('#gs').textContent=sala.toUpperCase().slice(0,4);
  box.querySelector('#gi').onclick=async()=>{
    if(!prompt)return alert(steps());
    prompt.prompt();const {outcome}=await prompt.userChoice;prompt=null;
    if(outcome==='accepted'){localStorage.setItem('d5-installed','1');finish();}
  };
  box.querySelector('#gn').onclick=finish; // salida para navegadores que no permiten instalar
  box.addEventListener('cancel',e=>e.preventDefault());
  box.addEventListener('close',()=>!ok&&box.showModal());
  addEventListener('appinstalled',()=>{localStorage.setItem('d5-installed','1');if(!ok)finish();});
  box.showModal();
}
