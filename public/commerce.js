import {resolveLine} from './product-options.js';
import {api} from './shop-api.js';
import {deliveryText,shippingFor,combinedDelivery} from './order-rules.js';

export function commerce({products,getBag,modal,close,esc,money,image,app,shopSettings={}}) {
  let address={};
  const items=()=>getBag().map(key=>resolveLine(products,key)).filter(Boolean);
  const input=(name,label,attributes='')=>`<label class="field">${label}<input name="${name}" value="${esc(address[name]||'')}" ${attributes} required></label>`;
  function summary(list,region='unknown') {
    const shipping=shippingFor(list),delivery=combinedDelivery(list,region);
    return `<aside class="checkout-summary"><span class="eyebrow">YOUR SELECTION</span><h2>A little extraordinary.</h2>${list.map(p=>`<div class="checkout-item">${image(p.img,p.name)}<div><a href="#/piece/${p.id}">${esc(p.name)}</a>${p.optionLabel?`<small>${esc(p.optionLabel)}</small>`:''}<span>${money(p.price)}</span><small>${deliveryText(p,region)}</small></div></div>`).join('')}<dl class="order-totals"><div><dt>Item subtotal · illustrative</dt><dd>${money(list.reduce((s,p)=>s+p.price,0))}</dd></div><div><dt>Sample total weight</dt><dd>${shipping.weight.toLocaleString('en-IN')} g</dd></div><div><dt>Shipping</dt><dd>${shipping.free?'Free':shopSettings.shipping_below_10g!=null?money(shopSettings.shipping_below_10g):'Charge not configured yet'}</dd></div></dl><p class="shipping-note">Free shipping from 10 g total order weight. Below 10 g, a delivery charge applies.</p>${region!=='unknown'?`<div class="delivery-summary"><strong>${delivery?`Estimated arrival: ${delivery.minDays}–${delivery.maxDays} days`:'An estimate is not yet available for this destination'}</strong><p>${delivery?'For a combined shipment, the longest item estimate applies. Estimates start after successful payment.':'The 3–5-day window applies only to Hyderabad deliveries.'}</p></div>`:''}<p class="demo-note">Sample prices and weights only. Shop pricing, tax treatment and delivery charges must be configured before a payable total can be shown.</p></aside>`;
  }
  function bagView() {
    const list=items();
    modal(`Your jewellery bag <small style="font:12px var(--sans)">(${list.length})</small>`,list.length?`<p>Your selection, ready for the next step.</p>${list.map(p=>`<div class="bag-item">${image(p.img,p.name)}<div><a href="#/piece/${p.id}"><h3>${esc(p.name)}</h3>${p.optionLabel?`<p>${esc(p.optionLabel)}</p>`:''}</a><p>${money(p.price)} · illustrative price</p><small>${deliveryText(p)}</small></div><button data-remove="${esc(p.lineKey)}" aria-label="Remove ${esc(p.name)}">×</button></div>`).join('')}<div class="bag-total"><span>Item subtotal · illustrative</span><strong>${money(list.reduce((s,p)=>s+p.price,0))}</strong></div><p class="shipping-note">${shippingFor(list).free?'Free shipping · total sample weight is at least 10 g':'Delivery charge applies below 10 g; the shop has not configured this charge yet.'}</p><a class="btn full" href="#/checkout">Continue to checkout →</a><p class="demo-note">Checkout preview. No order or payment is submitted.</p>`:`<div class="empty"><h2>A beautiful beginning.</h2><p>Your bag is waiting for something special.</p><a class="btn" href="#/shop">Explore the collection ↗</a></div>`);
  }
  function checkout(step='address') {
    const list=items();close();
    if(!list.length){app.innerHTML=`<section class="section empty"><h1>Your bag is waiting.</h1><p>Add a design before continuing to checkout.</p><a href="#/shop" class="btn">Explore jewellery →</a></section>`;return}
    app.innerHTML=`<section class="checkout-page"><div class="breadcrumbs"><a href="#/shop">← Continue shopping</a><span>/</span><span>Checkout</span></div><div class="checkout-title"><span class="eyebrow">A FEW DETAILS. A PRECIOUS DELIVERY.</span><h1>${step==='review'?'Review your selection.':'Where shall it arrive?'}</h1><p>Direct checkout · Full online payment when ordering is enabled.</p></div><div class="checkout-steps"><span class="${step==='address'?'current':''}">01 Delivery address</span><span class="${step==='review'?'current':''}">02 Review & payment</span></div><p class="preview-notice">Design preview: ordering and payment are not live. Your address stays in this tab and is not sent to the shop.</p><div class="checkout-layout"><div class="checkout-form">${step==='review'?reviewBody():addressForm()}</div>${summary(list,step==='review'?address.region:'unknown')}</div></section>`;
    if(step==='address') {
      const form=document.querySelector('#checkoutForm');
      document.querySelector('#useSaved').onclick=async()=>{try{const user=await api.user();if(!user){location.hash='/account';return}const p=(await api.data('customer_profiles?user_id=eq.'+user.id))[0];if(!p)throw Error('Save your details in Your account first.');address={...p.address,name:p.preferred_name,region:/hyderabad/i.test(p.address.city||'')?'hyderabad':'other'};checkout()}catch(e){document.querySelector('#addressError').textContent=e.message}};
      form.elements.region.value=address.region||'hyderabad';
      const updateRegion=()=>{
        const local=form.elements.region.value==='hyderabad';
        form.elements.city.closest('label').hidden=local;form.elements.city.required=!local;
        form.elements.state.closest('label').hidden=local;form.elements.state.required=!local;
        form.elements.pincode.setCustomValidity('');
      };
      form.elements.region.onchange=updateRegion;form.elements.pincode.oninput=()=>form.elements.pincode.setCustomValidity('');updateRegion();
      form.onsubmit=e=>{
        e.preventDefault();const data=Object.fromEntries(new FormData(form));
        for(const k of Object.keys(data))data[k]=data[k].trim();
        if(!data.name||!data.line1){document.querySelector('#addressError').textContent='Please enter your name and full street address.';return}
        if(data.region==='hyderabad'&&!/^500\d{3}$/.test(data.pincode)){form.elements.pincode.setCustomValidity('Check your Hyderabad pincode, or select another city.');form.elements.pincode.reportValidity();return}
        address={...data,city:data.region==='hyderabad'?'Hyderabad':data.city,state:data.region==='hyderabad'?'Telangana':data.state};
        checkout('review');window.scrollTo({top:0,behavior:'instant'});
      };
    } else document.querySelector('#editAddress').onclick=()=>checkout();
  }
  function addressForm() {
    return `<h2>Delivery details</h2><div class="manage-actions"><a class="text-link" href="#/account">Sign in / manage details ↗</a><button class="text-link" type="button" id="useSaved">Use my saved address</button></div><form id="checkoutForm"><div class="form-grid">${input('name','Full name','autocomplete="name" maxlength="80"')}${input('phone','Mobile number','type="tel" inputmode="tel" autocomplete="tel-national" pattern="[6-9][0-9]{9}" maxlength="10" placeholder="10-digit Indian mobile number"')}</div>${input('line1','House / flat, building and street','autocomplete="address-line1" maxlength="180"')}<label class="field">Area / landmark (optional)<input name="line2" autocomplete="address-line2" maxlength="120" value="${esc(address.line2||'')}"></label><div class="form-grid"><label class="field">Delivery city<select name="region"><option value="hyderabad">Hyderabad</option><option value="other">Another city in India</option></select></label>${input('pincode','Pincode','inputmode="numeric" autocomplete="postal-code" pattern="[1-9][0-9]{5}" maxlength="6"')}</div><div class="form-grid">${input('city','City','autocomplete="address-level2" maxlength="80"')}${input('state','State','autocomplete="address-level1" maxlength="80"')}</div><p id="addressError" role="alert"></p><button class="btn full" type="submit">Review selection & delivery →</button></form>`;
  }
  function reviewBody() {
    return `<div class="review-address"><span class="eyebrow">DELIVER TO</span><h2>${esc(address.name)}</h2><p>${esc(address.line1)}${address.line2?'<br>'+esc(address.line2):''}<br>${esc(address.city)}, ${esc(address.state)} – ${esc(address.pincode)}<br>India · +91 ${esc(address.phone)}</p><button id="editAddress" class="text-link">Edit delivery address</button></div><div class="payment-panel"><span class="eyebrow">PAYMENT</span><h2>One simple checkout.</h2><p>The agreed order flow uses full online payment. There is no quotation-approval step or advance-payment split.</p><div class="payment-unavailable"><strong>Online ordering is not enabled yet</strong><p>The shop’s final launch settings and payment gateway still need to be completed.</p></div><button class="btn full" disabled>Place order & pay · Not enabled</button><p class="demo-note">No order has been placed. No payment has been taken.</p></div>`;
  }
  return {bagView,checkout,clear:()=>{address={}}};
}
