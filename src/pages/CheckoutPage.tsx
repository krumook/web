import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ApiError, apiFetch, discordLoginUrl } from "../lib/api";
import { clearCart, getCart } from "../lib/cart";
import { ProfileForm } from "../components/ProfileForm";
import type { MeProfile, Product, ProfileInput } from "../lib/types";

interface Props {
  user: MeProfile | null;
  userLoading: boolean;
  onProfileSaved: () => void;
  onCartChange: (ids: number[]) => void;
}

export function CheckoutPage({ user, userLoading, onProfileSaved, onCartChange }: Props) {
  const [products, setProducts] = useState<Product[] | null>(null);
  const [saving, setSaving] = useState(false);
  const [placingOrder, setPlacingOrder] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const navigate = useNavigate();

  useEffect(() => {
    apiFetch<{ products: Product[] }>("/products").then((res) => setProducts(res.products));
  }, []);

  async function handleProfileSubmit(input: ProfileInput) {
    setSaving(true);
    setFormError(null);
    try {
      await apiFetch("/me", { method: "PATCH", body: input });
      onProfileSaved();
    } catch (err) {
      setFormError("บันทึกข้อมูลไม่สำเร็จ กรุณาตรวจสอบข้อมูลแล้วลองใหม่");
      console.error(err);
    } finally {
      setSaving(false);
    }
  }

  async function handlePlaceOrder(cartIds: number[]) {
    setPlacingOrder(true);
    setFormError(null);
    try {
      const res = await apiFetch<{ orderId: number }>("/orders", {
        method: "POST",
        body: { productIds: cartIds },
      });
      clearCart();
      onCartChange([]);
      navigate(`/orders/${res.orderId}`);
    } catch (err) {
      if (err instanceof ApiError && err.code === "already_owned") {
        setFormError("มีบางรายการที่คุณซื้อไปแล้ว กรุณากลับไปที่หน้าสินค้าเพื่อปรับตะกร้า");
      } else {
        setFormError("สร้างคำสั่งซื้อไม่สำเร็จ กรุณาลองใหม่");
      }
      console.error(err);
    } finally {
      setPlacingOrder(false);
    }
  }

  if (userLoading || !products) {
    return <p className="mx-auto max-w-2xl px-4 py-10 text-slate-500">กำลังโหลด...</p>;
  }

  if (!user) {
    return (
      <div className="mx-auto max-w-md px-4 py-16 text-center">
        <h1 className="text-xl font-bold text-slate-900">เข้าสู่ระบบเพื่อดำเนินการต่อ</h1>
        <p className="mt-2 text-slate-500">ระบบใช้ Discord ในการยืนยันตัวตนและเปิดสิทธิ์ใน Discord ให้อัตโนมัติ</p>
        <a
          href={discordLoginUrl(`${window.location.origin}/checkout`)}
          className="mt-6 inline-block rounded-lg bg-indigo-600 px-5 py-2.5 font-semibold text-white shadow hover:bg-indigo-700"
        >
          เข้าสู่ระบบด้วย Discord
        </a>
      </div>
    );
  }

  if (!user.profileComplete) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-10">
        <h1 className="mb-1 text-xl font-bold text-slate-900">ลงทะเบียนนักเรียน</h1>
        <p className="mb-6 text-slate-500">กรอกข้อมูลครั้งแรกก่อนสั่งซื้อ (แก้ไขภายหลังได้ที่หน้าโปรไฟล์)</p>
        {formError && <p className="mb-4 rounded-lg bg-rose-50 px-4 py-2 text-sm text-rose-700">{formError}</p>}
        <ProfileForm initial={user} submitting={saving} submitLabel="บันทึกและไปต่อ" onSubmit={handleProfileSubmit} />
      </div>
    );
  }

  const cartIds = getCart();
  const byId = new Map(products.map((p) => [p.id, p]));
  const items = cartIds.map((id) => byId.get(id)).filter((p): p is Product => p !== undefined && !p.owned);
  const total = items.reduce((sum, p) => sum + p.priceThb, 0);

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-lg px-4 py-16 text-center">
        <h1 className="text-xl font-bold text-slate-900">ยังไม่มีสินค้าในตะกร้า</h1>
        <p className="mt-2 text-slate-500">กลับไปหน้าสินค้าเพื่อเลือกข้อสอบที่ต้องการ</p>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-xl px-4 py-10">
      <h1 className="mb-6 text-xl font-bold text-slate-900">สรุปคำสั่งซื้อ</h1>
      {formError && <p className="mb-4 rounded-lg bg-rose-50 px-4 py-2 text-sm text-rose-700">{formError}</p>}

      <div className="divide-y divide-slate-200 rounded-xl border border-slate-200 bg-white">
        {items.map((p) => (
          <div key={p.id} className="flex items-center justify-between px-4 py-3">
            <span className="text-sm text-slate-800">{p.name}</span>
            <span className="text-sm font-semibold text-slate-900">{p.priceThb.toLocaleString()} บาท</span>
          </div>
        ))}
        <div className="flex items-center justify-between bg-slate-50 px-4 py-3">
          <span className="font-semibold text-slate-900">รวมทั้งหมด</span>
          <span className="text-lg font-bold text-amber-600">{total.toLocaleString()} บาท</span>
        </div>
      </div>

      <button
        onClick={() => handlePlaceOrder(items.map((p) => p.id))}
        disabled={placingOrder}
        className="mt-6 w-full rounded-lg bg-amber-500 px-4 py-2.5 font-semibold text-white shadow-sm hover:bg-amber-600 disabled:opacity-50"
      >
        {placingOrder ? "กำลังสร้างคำสั่งซื้อ..." : "ยืนยันคำสั่งซื้อ ไปหน้าชำระเงิน"}
      </button>
    </div>
  );
}