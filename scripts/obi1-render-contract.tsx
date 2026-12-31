import React from 'react';
import assert from 'node:assert/strict';
import { renderToStaticMarkup } from 'react-dom/server';
import { OBI1View } from '../src/client/views/OBI1View';
import { entries } from '../src/client/data/obi1Reference';

const render=(route:string)=>renderToStaticMarkup(<OBI1View currentRoute={route} onNavigate={()=>{}}/>);
const home=render('/obi1');
assert.match(home,/OBI-1™ Governed Execution Infrastructure/);
assert.match(home,/36 references/);
assert.match(home,/Reference only/);
assert.match(home,/Search OBI-1 references/);
for (const e of entries){
 const html=render('/obi1/'+e.slug);
 assert.ok(html.includes(e.title.replaceAll('&','&amp;')), e.slug);
 for(const url of e.sources) assert.ok(html.includes(url.replaceAll('&','&amp;')), e.slug);
 assert.ok(html.includes(e.state),e.slug);
 assert.ok(!html.includes('<form'),e.slug);
 assert.ok(!html.includes('action="/api/'),e.slug);
}
assert.match(render('/obi1/privacy-policy'),/not a new ACC legal agreement/);
assert.match(render('/obi1/not-a-route'),/Reference not found/);
console.log('PASS: React render of hub, 36 detail views, sources, evidence labels and unknown-route state');
