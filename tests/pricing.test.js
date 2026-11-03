import test from 'node:test';
import assert from 'node:assert/strict';
import {calculatePrice} from '../public/pricing.js';
const now=Date.parse('2026-10-30T10:00:00Z');
const feed={rates:{gold22:12000,gold18:10000,silver:210},checkedAt:new Date(now).toISOString(),sourceDates:{gold:'2026-10-30',silver:'2026-10-30'},status:'current'};
const base={purity:'22 K Gold',weight:45.210,grossWeight:65.940};
test('necklace derives carats from gross minus net and includes wastage before GST',()=>{
 const p=calculatePrice(base,feed,now);
 assert.equal(p.carats,103.65);assert.equal(p.stones,46642.5);assert.equal(p.metal,542520);assert.equal(p.wastage,43401.6);assert.equal(p.subtotal,632564.1);assert.equal(p.gst,18976.92);assert.equal(p.total,651541.02);assert.equal(p.complete,true);
});
test('optional measurements treat unspecified stones as zero and preserve supplied carats',()=>{
 const missing=calculatePrice({purity:'22K',weight:2,grossWeight:'',stoneCarats:''},feed,now);
 assert.equal(missing.complete,true);assert.equal(missing.stones,0);assert.equal(missing.total,26697.6);
 assert.equal(calculatePrice({purity:'22K',weight:2,stoneCarats:0},feed,now).complete,true);
 assert.equal(calculatePrice({...base,stoneCarats:103.65},feed,now).total,651541.02);
 assert.equal(calculatePrice({...base,stoneCarats:2},feed,now).stones,900);
 assert.equal(calculatePrice({purity:'22K',weight:2,grossWeight:2},feed,now).stones,0);
});
test('matching purity rates, invalid inputs and outages',()=>{
 assert.equal(calculatePrice({purity:'18 KT Gold',weight:2,stoneCarats:0},feed,now).metal,20000);
 assert.equal(calculatePrice({purity:'925 Silver',material:'Silver',weight:10,stoneCarats:0},feed,now).metal,2100);
 assert.equal(calculatePrice({purity:'24K Gold',weight:2},feed,now).available,false);
 assert.equal(calculatePrice(base,null,now).available,false);
 assert.throws(()=>calculatePrice({...base,weight:0},feed,now));
 assert.throws(()=>calculatePrice({...base,grossWeight:20},feed,now));
});
test('previous-day published rates are usable after a recent check; delayed and expired rates are not',()=>{
 assert.equal(calculatePrice(base,{...feed,sourceDates:{...feed.sourceDates,gold:'2026-10-29'}},now).current,true);
 assert.equal(calculatePrice(base,{...feed,sourceDates:{...feed.sourceDates,gold:'2026-10-28'}},now).current,false);
 assert.equal(calculatePrice(base,{...feed,status:'check_delayed'},now).current,false);
 assert.equal(calculatePrice(base,feed,now+16*60000).current,false);
 assert.equal(calculatePrice(base,feed,now+25*3600000).available,false);
});
