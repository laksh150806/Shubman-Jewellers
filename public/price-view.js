import {calculatePrice} from './pricing.js';
import {getRateSnapshot} from './rates.js?v=3';
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const money=n=>'₹'+n.toLocaleString('en-IN',{minimumFractionDigits:2,maximumFractionDigits:2});
const num=n=>Number(n.toFixed(3)).toLocaleString('en-IN',{maximumFractionDigits:3});
export function priceContent(product,compact=false){
 let p;try{p=calculatePrice(product,getRateSnapshot())}catch(e){return `<p class="price-notice">${esc(e.message)}</p>`}
 if(!p.available)return `<p class="price-notice">${esc(p.reason)}</p>`;
 const label=!p.complete?'Known amount · stones pending':!p.current?'Estimate · older rate':product.sample?'Illustrative jewellery total':'Jewellery total';
 const head=`<div class="price-heading"><span>${label}</span><strong>${money(p.total)}</strong><small>${p.complete?'Includes 8% wastage & 3% GST':'Includes wastage & GST on known charges'}</small></div>`;
 if(compact)return head;
 const row=(label,formula,value)=>`<div class="price-row"><div>${label}<small>${formula}</small></div><strong>${value}</strong></div>`;
 return `<section class="jewel-price" aria-label="Jewellery price breakdown">${head}<div class="price-breakdown">${row(p.key==='silver'?'Silver value':'Gold value',`${num(p.netWeight)} g × ${money(p.rate)}/g`,money(p.metal))}${row('Wastage · 8%',`${money(p.metal)} × 8%`,money(p.wastage))}${row('Stones',p.carats==null?'Stone weight not supplied':`${num(p.carats)} ct × ₹450/ct${p.derived?` · (${num(p.grossWeight)} − ${num(p.netWeight)}) g × 5`:''}`,p.stones==null?'Pending':money(p.stones))}${row('Making charges','No making charges',money(0))}${row(p.complete?'Subtotal':'Known subtotal','Before GST',money(p.subtotal))}${row('GST · 3%',`${money(p.subtotal)} × 3%`,money(p.gst))}</div>${!p.complete?'<p class="price-notice">Stone charges and their GST are not included yet. The final amount will appear once the stone weight is supplied.</p>':''}${!p.current?'<p class="price-notice">Older or delayed rate: this is an estimate, not today’s final price.</p>':''}<p class="price-source">Rate source: Groww · ${esc(p.date)}<br>Checked ${esc(new Date(p.checkedAt).toLocaleString('en-IN',{timeZone:'Asia/Kolkata'}))} IST. Prices update with the published rate.</p><p class="price-footnote">Jewellery amount includes GST. Delivery is separate; free from 10 g total jewellery weight.</p></section>`;
}
export function priceSlot(product,compact=false){const data={purity:product.purity,material:product.material,weight:product.weight,netWeight:product.netWeight,grossWeight:product.grossWeight,stoneCarats:product.stoneCarats,sample:product.sample};return `<div class="price-slot" data-price="${esc(JSON.stringify(data))}" data-compact="${compact}">${priceContent(data,compact)}</div>`}
export function refreshPrices(){document.querySelectorAll('[data-price]').forEach(el=>{el.innerHTML=priceContent(JSON.parse(el.dataset.price),el.dataset.compact==='true')})}
document.addEventListener('shubham:rates',refreshPrices);
