import {measurements} from './enquiry.js';
export const WASTAGE_PERCENT=8, GST_PERCENT=3, STONE_RATE=450;
const round=n=>Math.round((n+Number.EPSILON)*100)/100;
export function calculatePrice(product,feed,now=Date.now()) {
 const m=measurements(product);
 if(m.netWeight==null)throw Error('Enter net metal weight to calculate a price.');
 const purity=String(product.purity||'').toLowerCase();
 const key=/silver/.test(purity)||product.material==='Silver'?'silver':/\b22\s*k(?:t)?\b|\b916\b|91\.6/.test(purity)?'gold22':/\b18\s*k(?:t)?\b|\b750\b/.test(purity)?'gold18':null;
 const rate=feed?.rates?.[key];
 if(!key)return {available:false,reason:'A rate for this metal / purity is not available yet.'};
 if(!Number.isFinite(rate)||rate<=0||!Number.isFinite(Date.parse(feed?.checkedAt)))return {available:false,reason:'Waiting for a verified metal rate. Please check again shortly.'};
 const date=feed.sourceDates?.[key==='silver'?'silver':'gold'];
 if(!/^\d{4}-\d{2}-\d{2}$/.test(date||''))return {available:false,reason:'The metal rate source date is unavailable.'};
 const age=now-Date.parse(feed.checkedAt);
 if(age>86400000||age< -60000)return {available:false,reason:'The metal rate is out of date. Please check again shortly.'};
 const today=new Date(now+19800000).toISOString().slice(0,10);const sourceAgeDays=Math.floor((Date.parse(today+'T00:00:00Z')-Date.parse(date+'T00:00:00Z'))/86400000);const current=feed.status!=='check_delayed'&&age<=900000&&sourceAgeDays>=0&&sourceAgeDays<=1;
 const derived=m.stoneCarats==null&&m.grossWeight!=null;
 const carats=m.stoneCarats??(derived?Math.round((m.grossWeight-m.netWeight)*5000)/1000:0);
 // Supplied carats take precedence; unspecified stones are treated as zero by shop policy.
 const metal=round(m.netWeight*rate),wastage=round(metal*WASTAGE_PERCENT/100),stones=round(carats*STONE_RATE);
 const subtotal=round(metal+wastage+(stones??0)),gst=round(subtotal*GST_PERCENT/100),total=round(subtotal+gst);
 return {available:true,current,complete:true,key,rate,date,checkedAt:feed.checkedAt,...m,carats,derived,metal,wastage,stones,making:0,subtotal,gst,total};
}
