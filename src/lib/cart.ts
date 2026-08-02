const CART_KEY = "krumook.cart.v1";

/** ตะกร้าเก็บใน localStorage ก่อน login (แค่รายการ id สินค้าที่เลือกไว้ ไม่ผูกข้อมูลอ่อนไหวใด ๆ) */
export function getCart(): number[] {
  try {
    const raw = localStorage.getItem(CART_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((x) => typeof x === "number") : [];
  } catch {
    return [];
  }
}

export function setCart(ids: number[]): void {
  localStorage.setItem(CART_KEY, JSON.stringify(Array.from(new Set(ids))));
}

export function toggleCartItem(id: number): number[] {
  const current = getCart();
  const next = current.includes(id) ? current.filter((x) => x !== id) : [...current, id];
  setCart(next);
  return next;
}

export function clearCart(): void {
  localStorage.removeItem(CART_KEY);
}
