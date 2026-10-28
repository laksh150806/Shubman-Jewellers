import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {customerCatalogue} from '../worker/catalogue.js';
import {deliveryText,shippingFor,combinedDelivery} from '../public/order-rules.js';

const rows=JSON.parse(await readFile(new URL('../data/catalogue.json',import.meta.url)));
const products=customerCatalogue(rows);
test('public sample catalogue contains no product price or fabricated gross/carats',()=>{for(const p of products){assert.equal('price' in p,false);assert.equal(p.grossWeight,null);assert.equal(p.stoneCarats,null)}});
const local=products.find(p=>p.delivery.hyderabadOnly),sourced=products.find(p=>!p.delivery.hyderabadOnly);
test('customer catalogue never reveals source assignments or internal labels',()=>{
 assert.equal(JSON.stringify(products).includes('bombay'),false);
 assert.equal(products.some(p=>'fulfilmentSource' in p),false);
 assert.deepEqual(local.delivery,{minDays:3,maxDays:5,hyderabadOnly:true});
 assert.deepEqual(sourced.delivery,{minDays:10,maxDays:15,hyderabadOnly:false});
 assert.throws(()=>customerCatalogue([{...rows[0],fulfilmentSource:'unknown'}]),/Unknown/);
});
test('three to five days applies only to Hyderabad, including in mixed bags',()=>{
 assert.match(deliveryText(local),/within Hyderabad/);
 assert.match(deliveryText(local,'other'),/pending/);
 assert.deepEqual(combinedDelivery([local,sourced],'hyderabad'),{minDays:10,maxDays:15});
 assert.equal(combinedDelivery([local,sourced],'other'),null);
 assert.deepEqual(combinedDelivery([sourced],'other'),{minDays:10,maxDays:15});
});
test('free-shipping threshold uses total order weight without inventing a lower-weight charge',()=>{
 assert.equal(shippingFor([{weight:9.999}]).free,false);
 assert.equal(shippingFor([{weight:8.2},{weight:1.8}]).free,true);
 assert.equal(shippingFor([{weight:10}]).charge,0);
 assert.equal(shippingFor([{weight:3.4}]).charge,null);
});
test('hosted catalogue is read-only and does not expose the internal data file',async()=>{
 const {default:worker}=await import('../dist/server/index.js');
 const response=await worker.fetch(new Request('https://example.test/api/catalogue'));
 assert.equal(response.status,200);const result=await response.json();
 assert.equal(result.preview,true);assert.equal(result.products.length,rows.length);
 assert.equal(JSON.stringify(result).includes('fulfilmentSource'),false);
 assert.equal((await worker.fetch(new Request('https://example.test/api/orders',{method:'POST'}))).status,405);
 assert.equal((await worker.fetch(new Request('https://example.test/data/catalogue.json'))).status,404);
});
