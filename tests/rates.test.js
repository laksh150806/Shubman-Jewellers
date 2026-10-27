import test from 'node:test';
import assert from 'node:assert/strict';
import {parseRates} from '../worker/rate-parser.js';

const now=Date.parse('2026-10-27T12:00:00Z');
const table=(headers,rates)=>`<table><tr>${headers.map(x=>`<th>${x}</th>`).join('')}</tr>${[1,8,10].map(g=>`<tr><td>${g} Gram</td>${rates.map(rate=>`<td>₹${(g*rate).toLocaleString('en-IN')} (0.1%)</td>`).join('')}</tr>`).join('')}</table>`;
const page=(metal,data,headers,rates,city)=>`<h1>${metal} Rate in ${city}</h1>${table(headers,rates)}<script id="__NEXT_DATA__" type="application/json">${JSON.stringify({props:{pageProps:data}})}</script>`;
const fixtures=(date='2026-10-27',city='Hyderabad')=>({
 gold:page('Gold',{goldRateData:{physicalGoldRate:{hyderabad:{priceLocation:city,searchId:'gold-rate-today-in-hyderabad',date,price:{TWENTY_FOUR:14200,TWENTY_TWO:13000,EIGHTEEN:10600}}}}},['Gram','24k','22k','18k'],[14200,13000,10600],city),
 silver:page('Silver',{snapshotDate:date,currentLocation:{city,slug:'hyderabad',todayPrice:200}},['Gram','Silver'],[200],city)
});
test('reads today’s one-gram prices independently for both purities and silver',()=>{
 const {gold,silver}=fixtures();const result=parseRates(gold,silver,now);
 assert.deepEqual(result.rates,{gold22:13000,gold18:10600,silver:200});
 assert.deepEqual(result.sourceDates,{gold:'2026-10-27',silver:'2026-10-27'});
 assert.equal(result.checkedAt,'2026-10-27T12:00:00.000Z');
});
test('rejects another city or reordered purity columns',()=>{
 const {gold,silver}=fixtures();
 assert.throws(()=>parseRates(gold.replace('Gold Rate in Hyderabad','Gold Rate in Chennai'),silver,now),/city/);
 assert.throws(()=>parseRates(gold.replace('<th>22k</th><th>18k</th>','<th>18k</th><th>22k</th>'),silver,now),/columns/);
});
test('rejects weight mismatches and missing metal tables',()=>{
 const {gold,silver}=fixtures();
 assert.throws(()=>parseRates(gold.replace('₹1,04,000','₹1,040'),silver,now),/unit mismatch/);
 assert.throws(()=>parseRates(gold.replace('__NEXT_DATA__','missing'),silver,now),/Missing/);
});
test('rejects invalid, future and excessively old source dates',()=>{
 for(const date of ['2026-02-31','2026-10-28','2026-10-01']){
  const {gold,silver}=fixtures(date);assert.throws(()=>parseRates(gold,silver,now),/date/);
 }
});
test('retains separate publication dates across the IST date boundary',()=>{
 const today=fixtures(),previous=fixtures('2026-10-26');
 assert.deepEqual(parseRates(today.gold,previous.silver,Date.parse('2026-10-26T19:00:00Z')).sourceDates,{gold:'2026-10-27',silver:'2026-10-26'});
});
test('worker caches a successful check, labels delayed checks and never invents outage rates',async()=>{
 const realFetch=globalThis.fetch,realNow=Date.now;let clock=now,calls=0,fail=false;
 const source=fixtures();
 Date.now=()=>clock;
 globalThis.fetch=async (url,options)=>{assert.equal(options.redirect,'manual');calls++;if(fail)throw Error('Source offline');return new Response(String(url).includes('silver')?source.silver:source.gold,{headers:{'Content-Type':'text/html'}})};
 try{
  const {default:worker}=await import('../dist/server/index.js?cache-test');
  const request=()=>worker.fetch(new Request('https://example.test/api/rates'),{},{});
  let response=await request();assert.equal(response.status,200);assert.equal((await response.json()).status,'current');assert.equal(calls,2);
  await request();assert.equal(calls,2,'within five minutes the source is cached');
  clock+=300001;fail=true;response=await request();const old=await response.json();
  assert.equal(old.status,'check_delayed');assert.equal(old.rates.gold22,13000);
  clock+=86400000;response=await request();assert.equal(response.status,503);assert.equal((await response.json()).rates,undefined);
  const {default:cold}=await import('../dist/server/index.js?cold-test');
  assert.equal((await cold.fetch(new Request('https://example.test/api/rates'),{},{})).status,503);
  assert.equal((await worker.fetch(new Request('https://example.test/api/rates',{method:'POST'}),{},{})).status,405);
 }finally{globalThis.fetch=realFetch;Date.now=realNow}
});
test('an unavailable optional platform cache does not break a valid rate response',async()=>{
 const realFetch=globalThis.fetch,realNow=Date.now,descriptor=Object.getOwnPropertyDescriptor(globalThis,'caches');
 const source=fixtures();Date.now=()=>now;
 globalThis.fetch=async url=>new Response(String(url).includes('silver')?source.silver:source.gold,{headers:{'Content-Type':'text/html'}});
 Object.defineProperty(globalThis,'caches',{configurable:true,value:{get default(){throw Error('Default cache forbidden')},open:async()=>{throw Error('Cache unavailable')}}});
 try{
  const {default:worker}=await import('../dist/server/index.js?cache-disabled-test');
  const response=await worker.fetch(new Request('https://example.test/api/rates'),{},{});
  assert.equal(response.status,200);assert.equal((await response.json()).status,'current');
 }finally{globalThis.fetch=realFetch;Date.now=realNow;if(descriptor)Object.defineProperty(globalThis,'caches',descriptor);else delete globalThis.caches}
});
