export const materialNames=['Gold','Silver','Diamonds','Lab-Grown Diamonds','Pearls'];
export function deliveryText(product,region='unknown') {
  const d=product.delivery;
  if (!d) return 'Delivery estimate not available yet';
  if (d.hyderabadOnly && region==='other') return 'Delivery estimate pending for this destination';
  return `Estimated ${d.minDays}–${d.maxDays} days${d.hyderabadOnly && region==='unknown'?' within Hyderabad':''}`;
}
export function shippingFor(items) {
  // Integer milligrams avoid a floating point error at the 10 g boundary.
  const weightMg=items.reduce((sum,p)=>sum+Math.round(p.weight*1000),0);
  return {weight:weightMg/1000,free:weightMg>=10000,charge:weightMg>=10000?0:null};
}
export function combinedDelivery(items,region) {
  if(!items.length)return null;
  if(items.some(p=>!p.delivery || p.delivery.hyderabadOnly && region!=='hyderabad'))return null;
  return {minDays:Math.max(...items.map(p=>p.delivery.minDays)),maxDays:Math.max(...items.map(p=>p.delivery.maxDays))};
}
