export type Customer = { id: string; fullName: string; email: string; phone?: string | null };
const TOKEN_KEY = "sport-store-customer-token";
export function getCustomerToken(): string | null { if(typeof window==="undefined") return null; return localStorage.getItem(TOKEN_KEY); }
export function setCustomerSession(token:string){localStorage.setItem(TOKEN_KEY,token);}
export function clearCustomerSession(){localStorage.removeItem(TOKEN_KEY);}
export async function customerRequest<T>(path:string,init:RequestInit={}):Promise<T>{
 const base=(process.env.NEXT_PUBLIC_API_BASE_URL||"https://sport-store-api.onrender.com").replace(/\/$/,"");
 const headers=new Headers(init.headers); headers.set("Accept","application/json");
 if(init.body) headers.set("Content-Type","application/json");
 const token=getCustomerToken(); if(token) headers.set("Authorization",`Bearer ${token}`);
 const response=await fetch(`${base}${path}`,{...init,headers,cache:"no-store"});
 if(!response.ok){const body=await response.json().catch(()=>({}));throw new Error(body.message|| (response.status===401?"Please sign in again.":`Request failed (${response.status})`));}
 if(response.status===204) return undefined as T;
 return await response.json() as T;
}