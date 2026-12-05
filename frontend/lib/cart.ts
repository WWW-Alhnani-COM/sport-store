import { customerRequest, getCustomerToken } from "./customer-session";

export type CartLine={productId:string;variantId?:string;variantName?:string;slug:string;name:string;nameAr?:string|null;imageUrl?:string|null;sku:string;price:number;currency:string;quantity:number};
const KEY="sport-store-cart";
const OWNER_KEY="sport-store-cart-owner";
export function cartLineKey(item: Pick<CartLine,"productId"|"variantId">){return item.productId+":"+(item.variantId||"");}
export function readCart():CartLine[]{if(typeof window==="undefined")return[];try{return JSON.parse(localStorage.getItem(KEY)||"[]") as CartLine[]}catch{return[]}}
let persistQueue: Promise<void> = Promise.resolve();

function persistCustomerCart(items: CartLine[]) {
  if (!getCustomerToken()) return;
  const payload = { items: items.map(item => ({ productId: item.productId, variantId: item.variantId || null, quantity: item.quantity })) };
  persistQueue = persistQueue.catch(() => undefined).then(async () => {
    await customerRequest<void>("/api/v1/account/cart", { method: "PUT", body: JSON.stringify(payload) });
  }).catch(() => undefined);
}

export function writeCart(items:CartLine[]){
  localStorage.setItem(KEY,JSON.stringify(items));
  window.dispatchEvent(new Event("sport-store-cart-updated"));
  persistCustomerCart(items);
}

export async function syncCustomerCart(): Promise<CartLine[]> {
  if (!getCustomerToken()) return readCart();
  try {
    await persistQueue.catch(() => undefined);
    const customer = await customerRequest<{ id: string }>("/api/v1/account/me");
    const remote = await customerRequest<CartLine[]>("/api/v1/account/cart");
    const previousOwner = localStorage.getItem(OWNER_KEY);
    const merged = new Map<string, CartLine>();
    for (const item of remote) merged.set(cartLineKey(item), item);

    // Merge browser-only guest items once. A local cart already associated with
    // this account is only a cache and must never be added a second time.
    if (!previousOwner) {
      for (const item of readCart()) {
        const key = cartLineKey(item);
        const existing = merged.get(key);
        merged.set(key, existing
          ? { ...existing, quantity: Math.min(99, existing.quantity + item.quantity) }
          : item);
      }
    }

    const result = [...merged.values()];
    localStorage.setItem(OWNER_KEY, customer.id);
    writeCart(result);
    await persistQueue;
    return result;
  } catch {
    return readCart();
  }
}
export function addToCart(item:Omit<CartLine,"quantity">,quantity=1){const items=readCart();const key=cartLineKey(item);const found=items.find(x=>cartLineKey(x)===key);if(found)found.quantity=Math.min(99,found.quantity+quantity);else items.push({...item,quantity});writeCart(items);}
export function updateCartQuantity(id:string,quantity:number){writeCart(readCart().map(x=>cartLineKey(x)===id?{...x,quantity:Math.max(1,Math.min(99,quantity))}:x));}
export function removeCartItem(id:string){writeCart(readCart().filter(x=>cartLineKey(x)!==id));}
export function clearCart(){writeCart([]);localStorage.removeItem(OWNER_KEY);}
export function cartCount(){return readCart().reduce((n,x)=>n+x.quantity,0);}
export function cartTotal(){return readCart().reduce((n,x)=>n+x.price*x.quantity,0);}
