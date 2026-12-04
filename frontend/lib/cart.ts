export type CartLine={productId:string;slug:string;name:string;nameAr?:string|null;imageUrl?:string|null;sku:string;price:number;currency:string;quantity:number};
const KEY="sport-store-cart";
export function readCart():CartLine[]{if(typeof window==="undefined")return[];try{return JSON.parse(localStorage.getItem(KEY)||"[]") as CartLine[]}catch{return[]}}
export function writeCart(items:CartLine[]){localStorage.setItem(KEY,JSON.stringify(items));window.dispatchEvent(new Event("sport-store-cart-updated"));}
export function addToCart(item:Omit<CartLine,"quantity">,quantity=1){const items=readCart();const found=items.find(x=>x.productId===item.productId);if(found)found.quantity=Math.min(99,found.quantity+quantity);else items.push({...item,quantity});writeCart(items);}
export function updateCartQuantity(id:string,quantity:number){writeCart(readCart().map(x=>x.productId===id?{...x,quantity:Math.max(1,Math.min(99,quantity))}:x));}
export function removeCartItem(id:string){writeCart(readCart().filter(x=>x.productId!==id));}
export function clearCart(){writeCart([]);}
export function cartCount(){return readCart().reduce((n,x)=>n+x.quantity,0);}
export function cartTotal(){return readCart().reduce((n,x)=>n+x.price*x.quantity,0);}