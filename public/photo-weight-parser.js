// Read labelled measurements only. Item codes, prices and unlabelled numbers are never weights.
const numberPattern='([0-9]+(?:[.][0-9]+|[ \\t]+[0-9]{3}(?![0-9]))?)';
const labels={weight:'(?:net(?:[ \\t]*(?:metal|gold))?(?:[ \\t]*(?:weight|wt\\.?))?|n[ \\t]*wt\\.?|n)',grossWeight:'(?:gross(?:[ \\t]*(?:weight|wt\\.?))?|gr[ \\t]*wt\\.?|g[ \\t]*wt\\.?|g)',stoneCarats:'(?:stones?(?:[ \\t]*(?:weight|wt\\.?))?|s[ \\t]*wt\\.?|s)'};
export function parsePhotoWeights(text){
 const values={},notes=[],evidence=[],found={};
 for(const raw of String(text).split(/\r?\n/)){
  const line=raw.replace(/[–—]/g,':').trim();
  for(const [field,label] of Object.entries(labels)){
   const re=new RegExp('(?:^|[|; \\t])'+label+'[ \\t]*[:=.-]?[ \\t]*'+numberPattern+'[ \\t]*(carats?|cts?|grams?|gms?|gm|g)?\\b','ig');
   for(const match of line.matchAll(re)){
    // Do not accept a partial number such as 15 from "15,400" or 5 from "5.2.1".
    if(/^[.,][0-9]/.test(line.slice(match.index+match[0].length)))continue;
    let value=Number(match[1].replace(/[ \t]+/,'.'));const unit=(match[2]||'').toLowerCase();
    if(!Number.isFinite(value)||value<0||value>5000||(field!=='stoneCarats'&&value===0))continue;
    if(field==='stoneCarats'){
     if(/^g/.test(unit))value*=5;
     else if(!/^c/.test(unit)){notes.push('Stone weight was found without a clear unit. Use gross and net weights, or enter stone carats.');continue}
    }else if(/^c/.test(unit))continue;
    (found[field]??=[]).push(value);evidence.push(raw.trim());
   }
  }
  const purity=line.match(/\b(?:karat|carat|purity)\s*[:=.-]?\s*(18|22|24)\b/i)||line.match(/\b(18|22|24)\s*k(?:t|arat)?\b/i);
  if(purity)(found.purity??=[]).push(purity[1]+'K Gold');
 }
 for(const [key,list] of Object.entries(found)){
  const unique=[...new Set(list.map(x=>typeof x==='number'?Math.round(x*1000)/1000:x))];
  if(unique.length===1)values[key]=unique[0];else notes.push('Conflicting '+({weight:'net weights',grossWeight:'gross weights',stoneCarats:'stone weights',purity:'purities'}[key])+' found. Enter this field manually.');
 }
 if(values.weight!=null&&values.grossWeight!=null&&values.weight>values.grossWeight){delete values.weight;delete values.grossWeight;notes.push('The detected net weight exceeds gross weight. Please use a clearer close-up.');}
 if(values.stoneCarats!=null&&values.grossWeight!=null&&values.weight!=null&&Math.abs(values.stoneCarats/5-(values.grossWeight-values.weight))>0.01){delete values.stoneCarats;notes.push('Detected stones do not match gross minus net; stone carats were not filled.');}
 return {values,notes:[...new Set(notes)],evidence:[...new Set(evidence)]};
}
export function mergePhotoReadings(readings){
 const values={},notes=readings.flatMap(r=>r.notes),evidence=readings.flatMap(r=>r.evidence);
 for(const key of ['weight','grossWeight','stoneCarats','purity']){
  const list=[...new Set(readings.map(r=>r.values[key]).filter(x=>x!=null))];
  if(list.length===1)values[key]=list[0];else if(list.length>1)notes.push('Photos disagree on '+key+'. That field was left for you to check.');
 }
 if(values.weight!=null&&values.grossWeight!=null&&values.weight>values.grossWeight){delete values.weight;delete values.grossWeight;notes.push('Detected net and gross weights conflict. Please check the tag.');}
 return {values,notes:[...new Set(notes)],evidence:[...new Set(evidence)]};
}
