import React from 'react';
import assert from 'node:assert/strict';
import {renderToStaticMarkup} from 'react-dom/server';
import {OBI1Archive} from '../src/client/views/OBI1Archive';
import {publicPosts,publicPages,categories,mediaInventory,advertisedMediaCount,recordFor} from '../src/client/data/obi1PublicArchive';
assert.equal(publicPosts.length,163);
assert.equal(publicPages.length,141);
assert.equal(categories.length,24);
assert.equal(mediaInventory.length,219);
assert.equal(advertisedMediaCount,235);
for(const records of [publicPosts,publicPages,mediaInventory]){
 assert.equal(new Set(records.map(r=>r.id)).size,records.length);
 for(const r of records) {
   const u=new URL(r.source); assert.equal(u.protocol,'https:'); assert.ok(!u.username&&!u.password);
 }
}
assert.equal(publicPages.filter(r=>r.state==='Source template').length,113);
assert.equal(publicPages.filter(r=>r.state==='Empty source').length,7);
assert.equal(publicPages.filter(r=>r.state==='Legacy shell excluded').length,12);
assert.equal(publicPages.filter(r=>r.state==='Published historical content').length,9);
assert.equal(publicPosts.filter(r=>r.body.length>0).length,163);
assert.ok(publicPages.filter(r=>r.state==='Legacy shell excluded').every(r=>r.body.length===0));
assert.ok(publicPages.find(r=>r.slug==='obi-1-hero-animation')!.body.join(' ').includes('Governed Execution Infrastructure'));
const render=(path:string)=>renderToStaticMarkup(<OBI1Archive currentRoute={path} onNavigate={()=>{}}/>);
assert.match(render('/obi1/archive'),/163 published posts/);
assert.match(render('/obi1/archive'),/219 of 235/);
for(const record of [...publicPosts,...publicPages]){
 const path='/obi1/archive/'+record.kind+'/'+record.id;
 assert.equal(recordFor(path)?.id,record.id);
 const html=render(path);
 assert.ok(html.includes('Source #'+record.id));
 assert.ok(!html.includes('<form')&&!html.includes('<script')&&!html.includes('<iframe'));
}
for(const r of mediaInventory) assert.equal(recordFor('/obi1/archive/media/'+r.id)?.id,r.id);
assert.match(render('/obi1/archive/media/999999'),/Original reference not available/);
assert.match(render('/obi1/archive/page/2223'),/Published source contained no recoverable body/);
console.log('PASS: 163 posts, 141 page records, 24 categories, 219/235 attachments; 304 React source detail renders, metadata and inert shell checks');
