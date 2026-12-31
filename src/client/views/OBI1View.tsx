import React, { useState } from 'react';
import { BookOpen, ExternalLink, ShieldCheck, ArrowRight, Search } from 'lucide-react';
import { OBI1Archive } from './OBI1Archive';
import { publicPages, publicPosts } from '../data/obi1PublicArchive';
import { OBI1Hero } from './OBI1Hero';
import { entries, hubSections, getEntry, type OBI1Entry } from '../data/obi1Reference';

interface Props { currentRoute: string; onNavigate: (route: string) => void }
const card = 'rounded-xl border border-[#1e293b] bg-[#0d1322] p-4';
const linkClass = 'text-cyan-300 hover:text-cyan-100 underline underline-offset-4 break-words';
const selectedStateClass = (e:OBI1Entry) => e.state === 'Source incomplete' || e.state === 'Source template' ? 'text-amber-300' : 'text-cyan-300';

export function OBI1View({currentRoute,onNavigate}:Props) {
 const [query,setQuery]=useState('');
 const current=getEntry(currentRoute);
 const isHome=currentRoute==='/obi1'||currentRoute==='/obi1/';
 const isArchive=currentRoute==='/obi1/archive'||currentRoute.startsWith('/obi1/archive/');
 const q=query.trim().toLowerCase();
 const visible=entries.filter(e=>[e.title,e.summary,e.group,e.state,...e.points].join(' ').toLowerCase().includes(q));
 const nav=(e:OBI1Entry)=>onNavigate('/obi1/'+e.slug);
 return <section className="h-full overflow-y-auto text-slate-100">
   <div className="max-w-6xl mx-auto p-4 md:p-7 space-y-6">
     <header className="border-b border-[#1e293b] pb-5 space-y-3">
       <div className="flex flex-wrap items-center gap-3">
         <div aria-hidden="true" className="p-3 border border-[#d4af37]/60 rounded-xl bg-[#d4af37]/10 text-[#d4af37] font-mono font-bold">OBI-1</div>
         <div>
           <div className="text-[11px] font-mono text-cyan-300 uppercase tracking-widest">ONEGODIAN, LLC · OHI-ACC reference</div>
           <h1 className="font-display font-bold text-2xl md:text-3xl">OBI-1™ Governed Execution Infrastructure</h1>
         </div>
       </div>
       <p className="text-slate-300 leading-relaxed text-sm">A consolidated reference for OBI-1’s architecture and public documentation, maintained within the existing Agent Command Console.</p>
       <div className="flex flex-wrap gap-2 text-xs">
        <span className="rounded-full border border-cyan-400/40 px-3 py-1 text-cyan-300">Reference only</span>
        <span className="rounded-full border border-[#1e293b] px-3 py-1 text-slate-300">Source review · Dec 31, 2026</span>
       </div>
       <div className="flex flex-wrap gap-3 text-xs items-center">
         <button type="button" onClick={()=>onNavigate('/obi1')} className="min-h-[44px] px-3 rounded-lg border border-[#1e293b] hover:border-cyan-500 text-cyan-300">Reference home</button>
         <button type="button" onClick={()=>onNavigate('/obi1/archive')} className="min-h-[44px] px-3 rounded-lg border border-[#1e293b] hover:border-cyan-500 text-cyan-300">Original source archive</button>
         <a className={linkClass} href="https://obi1.quantumohi.com/" target="_blank" rel="noopener noreferrer">Legacy OBI-1 website <ExternalLink aria-hidden="true" className="inline w-3 h-3"/></a>
       </div>
     </header>
     <div className="rounded-xl border border-amber-500/30 bg-amber-950/15 p-4 text-sm text-amber-100 flex gap-3">
       <ShieldCheck className="w-5 h-5 shrink-0 text-amber-300" aria-hidden="true"/>
       <p><strong>Authority remains unchanged.</strong> This content does not create an execution runtime, approve requests, alter credentials, verify uptime or establish legal compliance. Legacy templates and inaccessible sources are explicitly marked.</p>
     </div>
     {isHome && <>
       <OBI1Hero onNavigate={onNavigate}/>
       <div className={card}>
         <h2 className="text-lg font-bold mb-2">Architecture at a glance</h2>
         <p className="text-sm text-slate-400 mb-4">Illustrative boundary map, not live telemetry.</p>
         <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2" aria-label="Illustrative governed execution sequence">
          {[
            ['ACC','Intake and governed console'],
            ['OCP™','Policy and human approvals'],
            ['OEG™','Authorized execution transport'],
            ['Evidence','Verification and review']
          ].map(([title,desc],index)=><div key={title} className="relative bg-[#070b14] rounded-lg border border-[#1e293b] p-3">
            <div className="font-mono text-xs text-[#d4af37]">{String(index+1).padStart(2,'0')}</div>
            <h3 className="font-semibold mt-1">{title}</h3><p className="text-xs text-slate-400 mt-1">{desc}</p>
          </div>)}
         </div>
         <button type="button" onClick={()=>onNavigate('/obi1/architecture')} className="text-cyan-300 mt-3 text-sm hover:underline min-h-[44px]">View architecture <ArrowRight className="inline w-4 h-4" aria-hidden="true"/></button>
       </div>
       <div>
         <label className="flex items-center gap-2 text-sm font-semibold mb-2" htmlFor="obi1-search"><Search className="w-4 h-4 text-cyan-300" aria-hidden="true"/> Search OBI-1 references</label>
         <input id="obi1-search" value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search architecture, articles, security…" className="w-full rounded-lg border border-[#1e293b] bg-[#0d1322] px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-cyan-400"/>
         <p aria-live="polite" className="text-slate-400 text-xs mt-2">{visible.length} references</p>
       </div>
       {visible.length===0 && <p className={card}>No matching references. Try another search.</p>}
       {hubSections.map(group=>{
         const items=visible.filter(e=>e.group===group);
         return items.length>0&&<section key={group} className="space-y-3">
          <h2 className="font-display text-xl font-bold">{group}</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
           {items.map(entry=><button key={entry.slug} type="button" onClick={()=>nav(entry)} className={card+' text-left hover:border-cyan-500 focus-visible:outline focus-visible:outline-cyan-300 min-h-[120px] flex flex-col gap-2'}>
             <span className={'text-xs font-mono '+selectedStateClass(entry)}>{entry.state}</span>
             <span className="text-base font-semibold flex items-center gap-1"><BookOpen className="w-4 h-4 shrink-0 text-slate-400" aria-hidden="true"/>{entry.title}</span>
             <span className="text-sm text-slate-400 leading-relaxed">{entry.summary}</span>
           </button>)}
          </div>
         </section>
       })}
     </>}
     {isArchive&&<OBI1Archive currentRoute={currentRoute} onNavigate={onNavigate}/>}
     {!isHome && !isArchive && current && <article className={card+' space-y-5'}>
       <div className="space-y-2">
         <div className={'text-xs font-mono uppercase '+selectedStateClass(current)}>{current.group} · {current.state}</div>
         <h2 className="text-2xl font-bold">{current.title}</h2>
         <p className="text-slate-300 leading-relaxed">{current.summary}</p>
       </div>
       {current.slug==='hero-animation'&&<OBI1Hero onNavigate={onNavigate}/>}
       {current.points.length>0&&<ul className="list-disc pl-6 space-y-2 text-sm text-slate-300 leading-relaxed">{current.points.map(p=><li key={p}>{p}</li>)}</ul>}
       {current.related.length>0&&<div>
        <h3 className="font-semibold mb-2">Related references</h3>
        <div className="flex flex-wrap gap-2">{current.related.map(slug=>{const entry=entries.find(e=>e.slug===slug); return entry&&<button key={slug} type="button" onClick={()=>nav(entry)} className="px-3 py-2 min-h-[44px] text-sm text-cyan-300 border border-[#1e293b] rounded-lg hover:border-cyan-500">{entry.title}</button>})}</div>
       </div>}
       <div className="space-y-2">
        {[...publicPages,...publicPosts].filter(record=>current.sources.some(source=>source.replace(/\/$/,'')===record.source.replace(/\/$/,''))).map(record=><button key={record.id} className="block min-h-[44px] px-3 rounded-lg text-cyan-300 border border-[#1e293b] hover:border-cyan-500" onClick={()=>onNavigate('/obi1/archive/'+record.kind+'/'+record.id)}>View preserved source text · {record.title}</button>)}
       </div>
       <div className="border-t border-[#1e293b] pt-4">
        <h3 className="font-semibold mb-2">Original sources</h3>
        <ul className="space-y-2 text-xs">{current.sources.map(source=><li key={source}><a href={source} target="_blank" rel="noopener noreferrer" className={linkClass}>{source} <ExternalLink aria-hidden="true" className="inline w-3 h-3"/></a></li>)}</ul>
       </div>
     </article>}
     {!isHome && !isArchive && !current && <div className={card+' space-y-3'}><h2 className="text-lg font-semibold">Reference not found</h2><p className="text-sm text-slate-400">The requested path does not identify a migrated OBI-1 reference.</p><button type="button" className="text-cyan-300 min-h-[44px]" onClick={()=>onNavigate('/obi1')}>Return to reference home</button></div>}
     <footer className="border-t border-[#1e293b] pt-4 text-xs text-slate-400">© 2026 ONEGODIAN, LLC · OBI-1™ historical public reference · ACC execution and authentication remain separate.</footer>
   </div>
 </section>;
}
