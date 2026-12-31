import React,{useState} from 'react';
import {publicPosts,publicPages,mediaInventory,categories,advertisedMediaCount,publicRoute,recordFor} from '../data/obi1PublicArchive';
interface Props{currentRoute:string;onNavigate:(path:string)=>void}
const card='rounded-xl border border-[#1e293b] bg-[#0d1322] p-4';
const button='min-h-[44px] rounded-lg border border-[#1e293b] text-cyan-300 px-3 py-2 hover:border-cyan-400';
function SafeCitation({source}:{source:string}) {
 try {
  const u=new URL(source);
  if(u.protocol!=='https:' || u.hostname!=='obi1.quantumohi.com' || u.username || u.password) return <span className="break-all">{source}</span>;
  return <a className="text-cyan-300 underline break-all" href={source} target="_blank" rel="noopener noreferrer">{source}</a>;
 } catch { return <span className="break-all">{source}</span> }
}
export function OBI1Archive({currentRoute,onNavigate}:Props){
 const [scope,setScope]=useState<'post'|'page'|'media'>('post');
 const [query,setQuery]=useState('');
 const [category,setCategory]=useState<number|undefined>();
 const [page,setPage]=useState(0);
 const route=publicRoute(currentRoute), record=recordFor(currentRoute);
 const home=currentRoute==='/obi1/archive'||currentRoute==='/obi1/archive/';
 const changeScope=(s:'post'|'page'|'media')=>{setScope(s);setPage(0);setQuery('');setCategory(undefined)};
 const q=query.trim().toLowerCase();
 const rows=(scope==='post'?publicPosts:scope==='page'?publicPages:mediaInventory).filter(r=>
  (category===undefined||('categories'in r&&r.categories.includes(category))) &&
  [r.title,r.slug,'body'in r?r.body.join(' '):r.alt].join(' ').toLowerCase().includes(q));
 const pageCount=Math.max(1,Math.ceil(rows.length/20));
 const categoryLabel=(id:number)=>categories.find(c=>c.id===id)?.name||'Category '+id;
 return <section className="space-y-4">
  <div className="flex flex-wrap gap-2">
   <button className={button} type="button" onClick={()=>onNavigate('/obi1')}>Reference home</button>
   <button className={button} type="button" onClick={()=>onNavigate('/obi1/archive')}>Source archive</button>
  </div>
  <h2 className="text-xl font-bold">Original public content archive</h2>
  <p className="text-sm leading-relaxed text-slate-300">WordPress snapshot: 163 published posts · 141 published page records · 24 categories · 219 of 235 advertised media records. Historical source text only; template and empty page labels do not imply active services. Account and store shells have metadata only. Media references are preserved, not all attachment files.</p>
  {home&&<>
   <div className="flex flex-wrap gap-2">
    {(['post','page','media'] as const).map(s=><button key={s} type="button" aria-pressed={scope===s} className={button+(scope===s?' border-cyan-400 bg-cyan-950/40':'')} onClick={()=>changeScope(s)}>{s==='post'?'Articles · 163':s==='page'?'Pages · 141':'Media · 219/235'}</button>)}
   </div>
   <label className="block text-sm font-semibold" htmlFor="obi1-archive-search">Search source archive</label>
   <input id="obi1-archive-search" value={query} onChange={e=>{setQuery(e.target.value);setPage(0)}} placeholder="Search original title or text" className="w-full px-3 py-3 rounded-lg border border-[#1e293b] bg-[#0d1322]"/>
   {scope==='post'&&<label className="text-xs block">Category <select value={category??''} className="bg-[#0d1322] border border-[#1e293b] ml-1 p-2 rounded" onChange={e=>{setCategory(e.target.value?Number(e.target.value):undefined);setPage(0)}}><option value="">All 24 categories</option>{categories.map(c=><option key={c.id} value={c.id}>{c.name}</option>)}</select></label>}
   <div className="text-xs text-slate-400" aria-live="polite">{rows.length} records · Page {page+1} of {pageCount}</div>
   <div className="grid gap-3 md:grid-cols-2">{rows.slice(page*20,page*20+20).map(r=><button key={r.id} type="button" className={card+' text-left hover:border-cyan-400 space-y-1'} onClick={()=>onNavigate('/obi1/archive/'+scope+'/'+r.id)}>
     <span className="block text-xs font-mono text-cyan-300">{'state'in r?r.state:r.mime}</span>
     <span className="block font-semibold">{r.title}</span>
     <span className="block text-xs text-slate-400">{r.date.slice(0,10)} · WordPress #{r.id}</span>
   </button>)}</div>
   {!rows.length&&<p className={card}>No records matched.</p>}
   <div className="flex gap-2"><button className={button+' disabled:opacity-50'} disabled={page===0} onClick={()=>setPage(p=>p-1)}>Previous</button><button className={button+' disabled:opacity-50'} disabled={page+1>=pageCount} onClick={()=>setPage(p=>p+1)}>Next</button></div>
  </>}
  {!home&&record&&route&&<article className={card+' space-y-4'}>
   <div className="text-xs text-cyan-300 font-mono">{'state'in record?record.state:record.mime} · Source #{record.id}</div>
   <h3 className="text-2xl font-bold">{record.title}</h3>
   <p className="text-xs text-slate-400">{record.date.slice(0,10)} · Original source metadata</p>
   {'body'in record?<>
     {record.categories.length>0&&<p className="text-xs text-slate-300">{record.categories.map(categoryLabel).join(' · ')}</p>}
     {!record.body.length&&<p className="text-amber-200 text-sm">{record.state==='Legacy shell excluded'?'Legacy account/store/theme shell retained by title and source only. Existing ACC identity and commerce are unchanged.':'Published source contained no recoverable body.'}</p>}
     {record.body.map((line,i)=><p key={i} className="leading-relaxed break-words whitespace-pre-wrap">{line}</p>)}
     {record.featuredMedia&&<button className={button} onClick={()=>onNavigate('/obi1/archive/media/'+record.featuredMedia)}>Featured media #{record.featuredMedia}</button>}
     {!!record.mediaIds.length&&<div className="space-y-2"><h4 className="font-semibold">Referenced source media</h4><div className="flex flex-wrap gap-2">{record.mediaIds.map(id=><button key={id} className={button} onClick={()=>onNavigate('/obi1/archive/media/'+id)}>Attachment #{id}</button>)}</div></div>}
     {!!record.media.length&&<div className="space-y-1"><h4 className="font-semibold">Additional source media references</h4>{record.media.map(u=><p className="text-xs break-all text-slate-400" key={u}>{u}</p>)}</div>}
     {!!record.links.length&&<div className="space-y-1"><h4 className="font-semibold">Historical links (reference, not active workflows)</h4>{record.links.map(u=><p className="text-xs break-all text-slate-400" key={u}>{u}</p>)}</div>}
   </>:<p className="text-sm text-slate-300">{record.alt||'No alternate description in public record.'} Attachment metadata retained; original media bytes must be retained in the independent backup.</p>}
   <p className="border-t border-[#1e293b] pt-3 text-sm">Source: <SafeCitation source={record.source}/></p>
  </article>}
  {!home&&!record&&<div className={card}><h3 className="font-bold">Original reference not available</h3><p className="text-sm text-slate-400">An attachment or old page may not have been returned by the legacy API. No placeholder data has been invented.</p></div>}
 </section>;
}
