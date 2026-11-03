export function measurements(v){
 const number=(x,label,positive=false)=>{if(x==null||String(x).trim()==='')return null;const n=Number(x);if(!Number.isFinite(n)||n<0||(positive&&n===0))throw Error(label+' must be '+(positive?'positive':'zero or positive')+'.');return n};
 const netWeight=number(v.netWeight??v.weight,'Net weight',true),grossWeight=number(v.grossWeight,'Gross weight',true),stoneCarats=number(v.stoneCarats,'Stone carats');
 if(netWeight!=null&&grossWeight!=null&&netWeight>grossWeight)throw Error('Net weight cannot exceed gross weight.');
 return {netWeight,grossWeight,stoneCarats};
}
export function measurementLines(v){const m=measurements(v);const carats=m.stoneCarats??(m.netWeight!=null&&m.grossWeight!=null?Math.round((m.grossWeight-m.netWeight)*5000)/1000:null);return [['Gross weight',m.grossWeight,'g'],['Net metal weight',m.netWeight,'g'],['Stone weight',carats,'ct']].map(([label,n,unit])=>`${label}: ${n==null?'Not specified':n+' '+unit}`)}
export function enquiryUrl(p,base){const m=measurementLines(p);const url=new URL(base);url.hash='/piece/'+encodeURIComponent(p.id);const text=['Hello Shubham Jewellers & Pearls, please share the price and availability for:',p.name+' (SJ-'+p.id.toUpperCase()+')',p.optionLabel||p.label?'Option: '+(p.optionLabel||p.label):'',p.purity,...m,p.sample?'Illustrative design reference — please confirm availability.':'',url.href,'Please confirm delivery and payment details.'].filter(Boolean).join('\n');return 'https://wa.me/919959935547?text='+encodeURIComponent(text)}
