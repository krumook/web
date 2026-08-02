import { useEffect, useState } from "react";
import { apiFetch } from "../lib/api";
import { getCart, toggleCartItem } from "../lib/cart";
import type { Product } from "../lib/types";

interface Props {
  onCartChange: (ids: number[]) => void;
}

export function CatalogPage({ onCartChange }: Props) {
  const [products, setProducts] = useState<Product[] | null>(null);
  const [cart, setCartState] = useState<number[]>(getCart());
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    apiFetch<{ products: Product[] }>("/products")
      .then((res) => setProducts(res.products))
      .catch(() => setError("โหลดรายการสินค้าไม่สำเร็จ กรุณาลองใหม่"));
  }, []);

  function handleToggle(id: number) {
    const next = toggleCartItem(id);
    setCartState(next);
    onCartChange(next);
  }

  if (error) {
    return <p className="mx-auto max-w-3xl px-4 py-10 text-rose-600">{error}</p>;
  }

  if (!products) {
    return <p className="mx-auto max-w-3xl px-4 py-10 text-slate-500">กำลังโหลดสินค้า...</p>;
  }

  const grouped = products.reduce<Record<string, Product[]>>((acc, p) => {
    (acc[p.category] ??= []).push(p);
    return acc;
  }, {});

  return (
    <div className="mx-auto max-w-5xl px-4 py-8">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-slate-900">คลิปเฉลยข้อสอบ</h1>
        <p className="mt-1 text-slate-500">เลือกข้อสอบที่ต้องการ แล้วกด "ตะกร้า" ด้านบนเพื่อไปชำระเงิน</p>
      </div>

      <div className="space-y-8">
        {Object.entries(grouped).map(([category, items]) => (
          <section key={category}>
            <h2 className="mb-3 text-lg font-semibold text-slate-800">{category}</h2>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {items.map((p) => {
                const inCart = cart.includes(p.id);
                return (
                  <div
                    key={p.id}
                    className={`rounded-xl border p-4 shadow-sm transition ${
                      p.owned ? "border-emerald-300 bg-emerald-50" : "border-slate-200 bg-white"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="font-medium text-slate-900">{p.name}</p>
                        {p.variant && <p className="text-xs text-slate-500">{p.variant}</p>}
                      </div>
                      <p className="whitespace-nowrap font-bold text-amber-600">{p.priceThb.toLocaleString()} บาท</p>
                    </div>

                    <div className="mt-3">
                      {p.owned ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-700">
                          ✅ ซื้อแล้ว
                        </span>
                      ) : (
                        <button
                          onClick={() => handleToggle(p.id)}
                          className={`w-full rounded-lg px-3 py-1.5 text-sm font-semibold transition ${
                            inCart
                              ? "bg-slate-800 text-white hover:bg-slate-900"
                              : "border border-amber-400 text-amber-700 hover:bg-amber-50"
                          }`}
                        >
                          {inCart ? "อยู่ในตะกร้าแล้ว ✓" : "เพิ่มลงตะกร้า"}
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
