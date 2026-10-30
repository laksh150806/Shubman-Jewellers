import {priceSlot} from './price-view.js';
import {resolveLine} from './product-options.js';
import {enquiryUrl,measurementLines} from './enquiry.js';
export function commerce({products,getBag,modal,close,esc,image,app}) {
 const items=()=>getBag().map(key=>resolveLine(products,key)).filter(Boolean);
 const selection=()=>items().map(p=>`<div class="bag-item">${image(p.img,p.name)}<div><a href="#/piece/${p.id}"><h3>${esc(p.name)}</h3></a>${p.optionLabel?`<p>${esc(p.optionLabel)}</p>`:''}<p>${measurementLines(p).map(esc).join('<br>')}</p>${priceSlot(p,true)}<a class="text-link" href="${esc(enquiryUrl(p,location.href))}" target="_blank" rel="noopener">Enquire on WhatsApp ↗</a></div><button data-remove="${esc(p.lineKey)}" aria-label="Remove ${esc(p.name)}">×</button></div>`).join('');
 function bagView(){modal('Your enquiry shortlist',items().length?`<p>Ask the shop about each selected design. WhatsApp opens a draft for you to review and send.</p>${selection()}<p>No order or payment is placed on this website.</p>`:'<div class="empty"><h2>Find your favourites.</h2><p>Add designs to your enquiry shortlist.</p><a class="btn" href="#/shop">Explore jewellery ↗</a></div>')}
 function checkout(){close();app.innerHTML=`<section class="section"><div class="breadcrumbs"><a href="#/shop">← Back to jewellery</a></div><h1>Discuss your selection.</h1><p>Prices, delivery and payment are confirmed directly with Shubham on WhatsApp. This website does not take orders or payments.</p>${selection()||'<p>Your shortlist is empty.</p>'}<a class="btn outline" href="#/shop">Explore jewellery →</a></section>`}
 return {bagView,checkout,clear:()=>{}};
}
