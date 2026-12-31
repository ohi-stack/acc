import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createRequire} from 'node:module';
const require=createRequire(import.meta.url);
const source='src/client/data/obi1Reference.ts';
assert.ok(fs.existsSync(source), 'OBI-1 public reference data must be present');
const {entries, getEntry, hubSections}=require('../dist/client/data/obi1Reference.js');
assert.equal(hubSections.length,6);
assert.equal(new Set(entries.map(e=>e.slug)).size,entries.length);
const required=['platform','solutions','developers','security','company','get-started','hero-animation','architecture','ocp','oeg','identity-security','verification-layer','changelog','api-contracts','webhook-examples','webhook-spec','runtime-specification','openapi-spec','github','status-page','privacy-policy','terms-of-use','data-processing-addendum','responsible-disclosure','compliance-overview','consultation','contact','services','publications','navigation-architecture','category-structure','publishing-calendar'];
for(const slug of required) assert.ok(getEntry('/obi1/'+slug), 'missing route '+slug);
for(const entry of entries) {
  assert.ok(entry.sources.length && entry.summary && entry.state, entry.slug);
  for(const url of entry.sources) { const u=new URL(url); assert.equal(u.protocol,'https:'); assert.equal(u.hostname,'obi1.quantumohi.com'); }
  assert.equal(getEntry('/obi1/'+entry.slug+'/')?.slug,entry.slug);
}
assert.equal(getEntry('/obi1/nonexistent'), undefined);
assert.equal(getEntry('/api/v1'), undefined);
assert.equal(getEntry('/obi1/architecture/deeper'), undefined);
const legal=['privacy-policy','terms-of-use','data-processing-addendum','responsible-disclosure','compliance-overview'];
for(const s of legal) assert.equal(getEntry('/obi1/'+s).state,'Source incomplete');
assert.match(fs.readFileSync('src/client/App.tsx','utf8'), /<OBI1View/);
assert.match(fs.readFileSync('src/client/components/Sidebar.tsx','utf8'), /route: '\/obi1'/);
assert.match(fs.readFileSync('src/app.ts','utf8'), /app\.use\('\/api\/v1', apiAuth, v1Router\)/);
console.log('PASS: '+entries.length+' OBI-1 references, six sections, explicit unknown routes, source provenance, legal gaps, existing private API and console navigation');
