import React,{useEffect,useRef} from 'react';
/** Native, bounded port of the public legacy canvas design. No network or execution actions. */
export function OBI1Hero({onNavigate}:{onNavigate:(path:string)=>void}) {
 const canvasRef=useRef<HTMLCanvasElement>(null);
 useEffect(()=>{
  const canvas=canvasRef.current; if(!canvas)return;
  const ctx=canvas.getContext('2d'); if(!ctx)return;
  const motion=window.matchMedia('(prefers-reduced-motion: reduce)');
  const particles:{x:number;y:number;vx:number;vy:number;r:number}[]=[];
  let frame=0,w=0,h=0,seed=1234567;
  const rnd=()=> (seed=seed*16807%2147483647)/2147483647;
  const resize=()=>{
    w=canvas.clientWidth;h=canvas.clientHeight; const dpr=Math.min(2,window.devicePixelRatio||1);
    canvas.width=Math.max(1,Math.floor(w*dpr));canvas.height=Math.max(1,Math.floor(h*dpr));ctx.setTransform(dpr,0,0,dpr,0,0);
    particles.length=0; seed=1234567; const n=Math.max(28,Math.min(70,Math.floor(w*h/18000)));
    for(let i=0;i<n;i++)particles.push({x:rnd()*w,y:rnd()*h,vx:(rnd()-.5)*.18,vy:(rnd()-.5)*.18,r:.8+rnd()*1.8})
  };
  const draw=(ts:number)=>{
    ctx.clearRect(0,0,w,h);const drift=(ts*.016)%46;
    ctx.strokeStyle='rgba(255,255,255,.05)';ctx.lineWidth=1;
    for(let x=-46;x<w+46;x+=46){ctx.beginPath();ctx.moveTo(x+drift,0);ctx.lineTo(x+drift,h);ctx.stroke()}
    for(let y=-46;y<h+46;y+=46){ctx.beginPath();ctx.moveTo(0,y+drift);ctx.lineTo(w,y+drift);ctx.stroke()}
    for(const p of particles){p.x=(p.x+p.vx+w+20)%(w+20);p.y=(p.y+p.vy+h+20)%(h+20)}
    for(let i=0;i<particles.length;i++)for(let j=i+1;j<particles.length;j++){
      const a=particles[i],b=particles[j],dist=Math.hypot(a.x-b.x,a.y-b.y);if(dist<150){ctx.strokeStyle='rgba(255,255,255,'+((1-dist/150)*.1)+')';ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.stroke()}
    }
    for(const p of particles){ctx.fillStyle='rgba(255,255,255,.65)';ctx.beginPath();ctx.arc(p.x,p.y,p.r,0,Math.PI*2);ctx.fill()}
    if(!motion.matches)frame=requestAnimationFrame(draw)
  };
  const start=()=>{cancelAnimationFrame(frame);resize(); if(!motion.matches)frame=requestAnimationFrame(draw);else ctx.clearRect(0,0,w,h)};
  const observer=new ResizeObserver(start);observer.observe(canvas);
  motion.addEventListener('change',start);start();
  return()=>{cancelAnimationFrame(frame);observer.disconnect();motion.removeEventListener('change',start)};
 },[]);
 return <div className="relative overflow-hidden rounded-xl border border-[#1e293b] min-h-[260px] bg-[#071c2a]">
  <div aria-hidden="true" className="absolute inset-0 bg-cover bg-center opacity-30" style={{backgroundImage:'url(/obi1-assets/hero.webp)'}}/>
  <canvas ref={canvasRef} className="absolute inset-0 w-full h-full" aria-hidden="true"/>
  <div className="relative p-5 md:p-8 space-y-4 z-10">
   <img src="/obi1-assets/logo.webp" alt="Original OBI-1 architectural brand illustration" loading="lazy" className="w-36 rounded border border-cyan-600/40"/>
   <p className="font-mono text-xs text-cyan-300">OBI-1™ · Historical public design</p>
   <h2 className="text-3xl font-display font-bold">Governed execution infrastructure</h2>
   <p className="text-slate-200 text-sm">Authority-preserving architecture · deterministic design · reviewable evidence</p>
   <button type="button" className="min-h-[44px] border border-cyan-400 text-cyan-100 px-4 rounded-lg bg-[#071c2a]/80" onClick={()=>onNavigate('/obi1/architecture')}>Explore architecture</button>
  </div>
 </div>;
}
