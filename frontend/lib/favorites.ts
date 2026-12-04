export type Favorite={id:string;slug:string;name:string;nameAr?:string|null;imageUrl?:string|null;price:number;currency:string};
const KEY="sport-store-favorites";
export function readFavorites():Favorite[]{if(typeof window==="undefined")return[];try{return JSON.parse(localStorage.getItem(KEY)||"[]") as Favorite[]}catch{return[]}}
export function toggleFavorite(item:Favorite){const rows=readFavorites();const next=rows.some(x=>x.id===item.id)?rows.filter(x=>x.id!==item.id):[...rows,item];localStorage.setItem(KEY,JSON.stringify(next));window.dispatchEvent(new Event("sport-store-favorites-updated"));return next}
export function isFavorite(id:string){return readFavorites().some(x=>x.id===id)}
