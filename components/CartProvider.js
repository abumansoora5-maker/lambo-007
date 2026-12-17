'use client';
import { createContext, useContext, useEffect, useMemo, useState } from 'react';
const CartContext = createContext(null);
export function CartProvider({children}) {
  const [cart,setCart] = useState([]), [ready,setReady] = useState(false);
  useEffect(()=>{ try { const value=JSON.parse(localStorage.getItem('veltro_cart')||'[]'); if(Array.isArray(value)) setCart(value); } catch {} setReady(true); },[]);
  useEffect(()=>{ if(ready) localStorage.setItem('veltro_cart',JSON.stringify(cart)); },[cart,ready]);
  const api = useMemo(()=>({cart,ready,count:cart.reduce((n,p)=>n+p.quantity,0),subtotal:cart.reduce((n,p)=>n+p.offerPrice*p.quantity,0), add(product){if(product.stock<1)return false;setCart(prev=>{const old=prev.find(p=>p.id===product.id);if(old){if(old.quantity>=product.stock)return prev;return prev.map(p=>p.id===product.id?{...p,quantity:p.quantity+1}:p)}return [...prev,{...product,quantity:1}]});return true}, remove(id){setCart(prev=>prev.filter(p=>p.id!==id))}, setQuantity(id,quantity){setCart(prev=>prev.map(p=>p.id===id?{...p,quantity:Math.max(1,Math.min(p.stock,quantity))}:p))},clear(){setCart([])}}),[cart,ready]);
  return <CartContext.Provider value={api}>{children}</CartContext.Provider>;
}
export function useCart(){return useContext(CartContext)}
