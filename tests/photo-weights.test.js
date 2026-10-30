import test from 'node:test';import assert from 'node:assert/strict';
import {parsePhotoWeights,mergePhotoReadings} from '../public/photo-weight-parser.js';
test('supplier footer reads labelled weights and purity, never item or barcode numbers',()=>{
 const r=parsePhotoWeights('MFG Code: 68102\nItem Code: SHS3717\nBarcode No: 68102\nGross Wt.: 15.400\nNet Wt.: 15.400\nKarat: 22');
 assert.deepEqual(r.values,{grossWeight:15.4,weight:15.4,purity:'22K Gold'});
});
test('net-only caption preserves optional unknown measurements',()=>assert.deepEqual(parsePhotoWeights('Net Weight: 5 Grams').values,{weight:5}));
test('stone grams convert to carats, while explicit carats retain their unit',()=>{
 assert.equal(parsePhotoWeights('G: 65.940 g\nS: 20.730 g\nN: 45.210 g').values.stoneCarats,103.65);
 assert.equal(parsePhotoWeights('Stone Wt: 103.650 ct').values.stoneCarats,103.65);
 assert.equal(parsePhotoWeights('Stone Wt: 20.730').values.stoneCarats,undefined);
 assert.equal(parsePhotoWeights('Stones: 0 ct').values.stoneCarats,0);
});
test('conflicting labels, inconsistent measurements and unlabelled values stay unfilled',()=>{
 assert.deepEqual(parsePhotoWeights('Price 15400\nItem 68102\nWeight 5').values,{});
 assert.equal(parsePhotoWeights('Net Wt: 5.000\nNet Wt: 6.000').values.weight,undefined);
 assert.deepEqual(parsePhotoWeights('Gross Wt: 4\nNet Wt: 5').values,{});
 assert.equal(parsePhotoWeights('Net Wt: 15,400').values.weight,undefined);
 assert.equal(parsePhotoWeights('Net Wt: 0').values.weight,undefined);
 assert.equal(parsePhotoWeights('Net Wt: 5 ct').values.weight,undefined);
 assert.equal(parsePhotoWeights('G: 65.940\nN: 45.210\nS: 20.730 ct').values.stoneCarats,undefined);
});
test('multiple photos agree or leave conflicting fields to review',()=>{
 assert.equal(mergePhotoReadings([parsePhotoWeights('Net Weight: 5 g'),parsePhotoWeights('Net Wt: 5.000')]).values.weight,5);
 assert.equal(mergePhotoReadings([parsePhotoWeights('Net Weight: 5 g'),parsePhotoWeights('Net Wt: 6.000')]).values.weight,undefined);
});
