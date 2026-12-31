import posts1 from './obi1-public/posts-1.json';
import posts2 from './obi1-public/posts-2.json';
import posts3 from './obi1-public/posts-3.json';
import posts4 from './obi1-public/posts-4.json';
import posts5 from './obi1-public/posts-5.json';
import pages1 from './obi1-public/pages-1.json';
import pages2 from './obi1-public/pages-2.json';
import pages3 from './obi1-public/pages-3.json';
import pages4 from './obi1-public/pages-4.json';
import pages5 from './obi1-public/pages-5.json';
import pages6 from './obi1-public/pages-6.json';
import media1 from './obi1-public/media-1.json';
import media2 from './obi1-public/media-2.json';
import media3 from './obi1-public/media-3.json';
import taxonomy from "./obi1-public/categories.json";
export interface PublicRecord {kind:string; id:number; slug:string; title:string; state:string; date:string; source:string; body:string[]; links:string[]; media:string[]; categories:number[]; tags:number[]; featuredMedia:number|null; parent:number|null; mediaIds:number[]}
export interface MediaRecord {id:number; slug:string; title:string; date:string; alt:string; mime:string; source:string}
export const publicPosts:PublicRecord[]=[posts1,posts2,posts3,posts4,posts5].flat();
export const publicPages:PublicRecord[]=[pages1,pages2,pages3,pages4,pages5,pages6].flat();
export const mediaInventory:MediaRecord[]=[media1,media2,media3].flat();
export const categories=taxonomy;
export const advertisedMediaCount=235;
export function publicRoute(route:string): {type:'post'|'page'|'media'; id:number} | undefined {
 const match=/^\/obi1\/archive\/(post|page|media)\/([1-9][0-9]*)\/?$/.exec(route);
 if(!match) return undefined;
 const id=Number(match[2]); if(!Number.isSafeInteger(id)) return undefined;
 return {type:match[1] as 'post'|'page'|'media',id};
}
export function recordFor(route:string):PublicRecord|MediaRecord|undefined{
 const key=publicRoute(route);
 if(!key)return undefined;
 return (key.type==='post'?publicPosts:key.type==='page'?publicPages:mediaInventory).find(r=>r.id===key.id);
}
