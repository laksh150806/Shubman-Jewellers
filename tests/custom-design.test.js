import test from 'node:test';
import assert from 'node:assert/strict';
import {briefText,whatsappUrl,validPhoto} from '../public/custom-design.js';
const design={piece:'Pendant',metal:'18K rose gold',style:'Minimal',stones:'Pearls',personalisation:'A & R ♥',measurement:'20 mm',weight:'8.5',budget:'₹25,000–₹50,000',occasion:'Wedding',idea:'नाम / a memory? #1'};
test('WhatsApp draft preserves personal wording, requirements and separate photo instructions',()=>{
 const url=new URL(whatsappUrl(design,2));
 assert.equal(url.origin+url.pathname,'https://wa.me/919959935547');
 const text=url.searchParams.get('text');
 for(const value of Object.values(design))assert.ok(text.includes(value));
 assert.match(text,/2 reference photos separately/);
 assert.match(text,/not an order/);
 assert.equal(url.hash,'');
});
test('an undecided brief omits unset optional values and never quotes a price or delivery',()=>{
 const text=briefText({piece:'Ring',metal:'Help me choose',style:'Minimal',stones:'No preference'},0);
 assert.doesNotMatch(text,/undefined|null|NaN|Approximate weight|reference photo|3–5|10–15/);
 assert.match(text,/final price and completion time/);
});
test('reference photos reject unsupported files and oversized images',()=>{
 assert.ok(validPhoto({type:'image/jpeg',size:10*1024*1024}));
 assert.ok(!validPhoto({type:'image/png',size:10*1024*1024+1}));
 assert.ok(!validPhoto({type:'image/svg+xml',size:1024}));
 assert.ok(!validPhoto({type:'application/pdf',size:1024}));
});
