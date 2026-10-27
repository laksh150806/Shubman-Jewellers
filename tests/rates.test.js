import test from 'node:test';
import assert from 'node:assert/strict';
import {parseRates} from '../worker/rate-parser.js';

const now=Date.parse('2026-10-27T12:00:00Z');
const table=(heading,rate)=>`<h2>${heading}</h2><table><tr><th>Gram</th><th>Today</th><th>Yesterday</th><th>Price Change</th></tr>${[1,8,10].map(g=>`<tr><td>${g} ${g===1?'gram':'grams'}</td><td>₹${(g*rate).toLocaleString('en-IN')}</td><td>₹${g*(rate-10)}</td><td>+₹10</td></tr>`).join('')}</table>`;
const fixtures=(date='27 Oct 2026',city='Hyderabad')=>({
 gold:`<h1>Gold Rate in ${city}</h1>Updated On - ${date}${table('22 Carat Gold Rate in Hyderabad (Today &amp; Yesterday)',13000)}${table('18 Carat Gold Rate in Hyderabad (Today &amp; Yesterday)',10600)}`,
 silver:`<h1>Silver Rate in ${city}</h1>Updated On - ${date}${table('Silver Rate in Hyderabad (Today &amp; Yesterday)',200)}`
});
test('reads today’s one-gram prices independently for both purities and silver',()=>{
 const {gold,silver}=fixtures();const result=parseRates(gold,silver,now);
 assert.deepEqual(result.rates,{gold22:13000,gold18:10600,silver:200});
 assert.deepEqual(result.sourceDates,{gold:'2026-10-27',silver:'2026-10-27'});
 assert.equal(result.checkedAt,'2026-10-27T12:00:00.000Z');
});
test('rejects another city or a reordered today/yesterday column',()=>{
 const {gold,silver}=fixtures();
 assert.throws(()=>parseRates(gold.replace('Gold Rate in Hyderabad','Gold Rate in Chennai'),silver,now),/city/);
 assert.throws(()=>parseRates(gold.replace('<th>Today</th><th>Yesterday</th>','<th>Yesterday</th><th>Today</th>'),silver,now),/columns/);
});
test('rejects weight mismatches and missing metal tables',()=>{
 const {gold,silver}=fixtures();
 assert.throws(()=>parseRates(gold.replace('₹1,04,000','₹1,040'),silver,now),/unit mismatch/);
 assert.throws(()=>parseRates(gold.replace('18 Carat Gold Rate','24 Carat Gold Rate'),silver,now),/Missing/);
});
test('rejects invalid, future and excessively old source dates',()=>{
 for(const date of ['31 Feb 2026','28 Oct 2026','01 Oct 2026']){
  const {gold,silver}=fixtures(date);assert.throws(()=>parseRates(gold,silver,now),/date/);
 }
});
test('retains separate publication dates across the IST date boundary',()=>{
 const today=fixtures(),previous=fixtures('26 Oct 2026');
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
