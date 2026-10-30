import {parsePhotoWeights,mergePhotoReadings} from './photo-weight-parser.js';
const root='/vendor/ocr/';
// OCR resources are self-hosted and only loaded after an admin scans a photo.
export async function readPhotoWeights(files,{signal,onProgress=()=>{}}={}){
 let worker,timer,finished=false;
 const cancelled=()=>{if(signal?.aborted)throw new DOMException('Reading cancelled','AbortError')};
 const stop=()=>worker?.terminate().catch(()=>{});
 signal?.addEventListener('abort',stop,{once:true});
 try{
  cancelled();onProgress('Preparing the photo reader…');
  const {default:Tesseract}=await import('./vendor/ocr/tesseract.esm.min.js');
  cancelled();
  const task=(async()=>{
   worker=await Tesseract.createWorker('eng',1,{workerPath:root+'worker.min.js',corePath:root+'tesseract-core-lstm.wasm.js',langPath:root,workerBlobURL:false,gzip:true,logger:m=>{if(m.status==='recognizing text')onProgress('Reading printed weights… '+Math.round(m.progress*100)+'%')}});
   if(finished||signal?.aborted){await stop();throw new DOMException('Reading cancelled','AbortError')}
   cancelled();await worker.setParameters({tessedit_pageseg_mode:'11'});
   const readings=[];
   for(let i=0;i<files.length;i++){
    cancelled();onProgress(`Reading photo ${i+1} of ${files.length}…`);
    const bitmap=await createImageBitmap(files[i]);
    try{
     const scan=async(bottom=false)=>{
      const canvas=document.createElement('canvas');const cropY=bottom?Math.floor(bitmap.height*.68):0;
      const scale=Math.min(3,2400/bitmap.width,3200/(bitmap.height-cropY));
      canvas.width=Math.round(bitmap.width*scale);canvas.height=Math.round((bitmap.height-cropY)*scale);
      const ctx=canvas.getContext('2d');ctx.fillStyle='white';ctx.fillRect(0,0,canvas.width,canvas.height);ctx.drawImage(bitmap,0,cropY,bitmap.width,bitmap.height-cropY,0,0,canvas.width,canvas.height);
      const {data}=await worker.recognize(canvas,{rotateAuto:true},{text:true,blocks:true});
      cancelled();
      // Individual text lines can be clear even when most of a jewellery photo is not text.
      const lines=(data.blocks||[]).flatMap(b=>b.paragraphs||[]).flatMap(p=>p.lines||[]).filter(l=>l.confidence>=55).map(l=>l.text);
      return parsePhotoWeights(lines.join('\n'));
     };
     const full=await scan();readings.push(full);
     // Large captions are often printed along the bottom of supplier photographs.
     if(full.values.weight==null){const bottom=await scan(true);readings.push(bottom)}
    }finally{bitmap.close()}
   }
   return mergePhotoReadings(readings);
  })();
  const timeout=new Promise((_,reject)=>{timer=setTimeout(()=>reject(Error('Photo reading took too long. Try a close-up of the printed weights.')),90000)});
  const abort=new Promise((_,reject)=>signal?.addEventListener('abort',()=>reject(new DOMException('Reading cancelled','AbortError')),{once:true}));
  return await Promise.race([task,timeout,abort]);
 }finally{finished=true;clearTimeout(timer);signal?.removeEventListener('abort',stop);await stop()}
}
