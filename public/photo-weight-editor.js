import {readPhotoWeights} from './photo-weights.js';
import {measurements} from './enquiry.js';
export function bindPhotoReader(editor){
 const panel=document.createElement('section');panel.className='photo-reader';
 panel.innerHTML='<h3>Read weights from photos</h3><p>New photos are read automatically. Detected weights fill empty fields; existing entries stay unchanged. Check the values before saving.</p><label class="field">Fill measurements for<select data-scan-target></select></label><label class="field">Small tag? Read a close-up (not added to the gallery)<input data-tag-photo type="file" accept="image/jpeg,image/png,image/webp"></label><button type="button" class="text-link" data-cancel-scan hidden>Stop reading · enter manually</button><p data-scan-status role="status" aria-live="polite">Reads printed net / gross weights and labelled stone units. Photos are read on your device.</p><details hidden data-scan-evidence><summary>Text read from the photo</summary><pre></pre></details>';
 editor.querySelector('#editorPhotos').after(panel);
 const target=panel.querySelector('[data-scan-target]'),status=panel.querySelector('[data-scan-status]'),cancel=panel.querySelector('[data-cancel-scan]');
 let controller=null,reading=false;
 const refreshTargets=()=>{const selected=target.value;const rows=[...editor.querySelectorAll('[data-variant]')];target.replaceChildren(...rows.map(row=>new Option(row.querySelector('[data-field=label]').value||'Unnamed option',row.dataset.variant)));if(rows.some(r=>r.dataset.variant===selected))target.value=selected};
 refreshTargets();const optionsObserver=new MutationObserver(refreshTargets);optionsObserver.observe(editor.querySelector('#variantRows'),{childList:true});
 editor.addEventListener('input',e=>{if(e.target.matches('[data-field=label]'))refreshTargets()});
 const removal=new MutationObserver(()=>{if(!editor.isConnected){controller?.abort();removal.disconnect();optionsObserver.disconnect()}});removal.observe(document.querySelector('#app'),{childList:true,subtree:true});
 cancel.onclick=()=>controller?.abort();
 async function read(files){
  if(reading)return;
  if(!files.length)return;
  if(files.some(f=>!['image/jpeg','image/png','image/webp'].includes(f.type)||f.size>10485760)){status.textContent='Choose a JPG, PNG or WebP photo up to 10 MB.';return}
  const selected=target.value;controller=new AbortController();reading=true;cancel.hidden=false;target.disabled=true;panel.querySelector('[data-tag-photo]').disabled=true;
  const evidence=panel.querySelector('[data-scan-evidence]');evidence.hidden=true;
  try{
   const result=await readPhotoWeights(files,{signal:controller.signal,onProgress:text=>{status.textContent=text}});
   if(!editor.isConnected)return;
   const row=[...editor.querySelectorAll('[data-variant]')].find(r=>r.dataset.variant===selected);
   if(!row){status.textContent='The selected option was removed. Choose an option and scan again.';return}
   const filled=[],kept=[],pending={};
   const names={weight:'net weight',grossWeight:'gross weight',stoneCarats:'stone carats',purity:'purity'};
   const current=Object.fromEntries(['weight','grossWeight','stoneCarats'].map(k=>[k,row.querySelector(`[data-field="${k}"]`).value]));
   for(const [key,value] of Object.entries(result.values)){
    const input=key==='purity'?editor.elements.purity:row.querySelector(`[data-field="${key}"]`);
    if(!input)continue;
    if(input.value.trim()){if(String(input.value)!==String(value)&&Number(input.value)!==value)kept.push(names[key]);continue}
    pending[key]=value;
   }
   if(result.values.weight!=null&&current.weight!==''&&Number(current.weight)!==result.values.weight){for(const key of ['weight','grossWeight','stoneCarats'])delete pending[key];result.notes.push('This photo has a different net weight from the selected option. Existing measurements were kept.')}
   try{measurements({...current,...pending})}catch{for(const key of ['weight','grossWeight','stoneCarats'])delete pending[key];result.notes.push('Detected weights conflict with this option. Check or clear the existing measurements before scanning again.')}
   for(const [key,value] of Object.entries(pending)){
    const input=key==='purity'?editor.elements.purity:row.querySelector(`[data-field="${key}"]`);
    input.value=key==='purity'?value:Number(value).toFixed(3);input.classList.add('photo-filled');input.dispatchEvent(new Event('input',{bubbles:true}));filled.push(names[key]);
   }
   status.textContent=[filled.length?'Filled '+filled.join(', ')+'. Review these values before saving.':'No empty fields could be filled. Try a clearer close-up or enter the measurements manually.',kept.length?'Kept existing '+kept.join(', ')+'.':'',...result.notes].filter(Boolean).join(' ');
   if(result.evidence.length){evidence.querySelector('pre').textContent=result.evidence.join('\n');evidence.hidden=false}
  }catch(e){if(editor.isConnected)status.textContent=e.name==='AbortError'?'Reading stopped. You can enter weights manually or try a close-up.':'Could not read this photo. '+e.message+' You can still enter weights manually.'}
  finally{reading=false;cancel.hidden=true;target.disabled=false;panel.querySelector('[data-tag-photo]').disabled=false;controller=null}
 }
 panel.querySelector('[data-tag-photo]').onchange=async e=>{await read([...e.target.files]);e.target.value=''};
 editor.querySelector('#editorPhotos').addEventListener('click',async e=>{const button=e.target.closest('[data-read-photo]');if(!button||reading)return;try{const response=await fetch(button.dataset.readPhoto);if(!response.ok)throw Error();await read([await response.blob()])}catch{status.textContent='Could not open that photo. Choose a close-up from your device.'}});
 return {read,get reading(){return reading}};
}
