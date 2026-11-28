const paperStyles={default:'Use app theme',mist:'Blue mist',grid:'Notebook',rose:'Rose'};
export function createWallpapers({state,read,esc,icon,modal,closeModal,renderPage,toast}){
  const key=id=>'paper:'+(state.user?.id||'demo-'+state.role)+':'+id;
  function setting(id){return read(key(id),'default');}
  function isImage(value){return typeof value==='string'&&/^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(value);}
  function surface(id){
    const chosen=setting(id);
    return isImage(chosen)?`<img class="paper-image" alt="" src="${esc(chosen)}">`:`<div class="paper-fill paper-${Object.hasOwn(paperStyles,chosen)?chosen:'default'}"></div>`;
  }
  function dialog(id){
    const current=setting(id);
    modal('Chat wallpaper',`<p class="modal-subtitle">Choose a background for this chat on this device.</p><div class="wall-options">${Object.entries(paperStyles).map(([name,label])=>`<button class="wall-choice" aria-pressed="${current===name}" data-action="set-paper" data-id="${esc(id)}" data-paper="${name}"><span class="paper-sample paper-${name}"></span>${label}</button>`).join('')}</div><label class="upload-paper">${icon('image')} Choose your own photo<input id="paper-file" data-room="${esc(id)}" type="file" accept="image/jpeg,image/png,image/webp"></label><p class="quiet">JPG, PNG or WebP · up to 8 MB</p>`);
  }
  function save(id,choice){
    if(!Object.hasOwn(paperStyles,choice)&&!isImage(choice))return;
    try{localStorage.setItem('bc:'+key(id),JSON.stringify(choice));}catch{throw new Error('This device is out of storage. Choose a preset wallpaper.');}
    closeModal();renderPage();toast('Chat wallpaper saved.');
  }
  async function upload(id,file){
    if(!file)return;
    if(!['image/png','image/jpeg','image/webp'].includes(file.type)||file.size>8*1024*1024)throw new Error('Choose a JPG, PNG or WebP image up to 8 MB.');
    const photo=new Image(), url=URL.createObjectURL(file);
    try{
      photo.src=url;await photo.decode();
      const scale=Math.min(1,960/Math.max(photo.naturalWidth,photo.naturalHeight));
      const canvas=document.createElement('canvas');canvas.width=Math.max(1,Math.round(photo.naturalWidth*scale));canvas.height=Math.max(1,Math.round(photo.naturalHeight*scale));
      const ctx=canvas.getContext('2d');ctx.fillStyle='#faf9f6';ctx.fillRect(0,0,canvas.width,canvas.height);ctx.drawImage(photo,0,0,canvas.width,canvas.height);
      save(id,canvas.toDataURL('image/jpeg',0.76));
    }finally{URL.revokeObjectURL(url);}
  }
  return {surface,dialog,save,upload};
}
