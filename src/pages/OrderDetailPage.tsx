import { useCallback, useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { API_URL, apiFetch } from "../lib/api";
import { PAYMENT_INFO } from "../lib/paymentInfo";
import type { OrderDetail } from "../lib/types";

export function OrderDetailPage() {
  const { id } = useParams<{ id: string }>();
  const [order, setOrder] = useState<OrderDetail | null>(null);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);

  const load = useCallback(() => {
    if (!id) return;
    apiFetch<OrderDetail>(`/orders/${id}`).then(setOrder);
  }, [id]);

  useEffect(() => {
    load();
  }, [load]);

  async function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file || !order) return;

    const allowed = ["image/jpeg", "image/png", "image/webp"];
    if (!allowed.includes(file.type)) {
      setUploadError("รองรับเฉพาะไฟล์ JPG, PNG, WEBP เท่านั้น");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setUploadError("ไฟล์ต้องมีขนาดไม่เกิน 5MB");
      return;
    }

    setUploading(true);
    setUploadError(null);
    try {
      const buffer = await file.arrayBuffer();
      const res = await fetch(`${API_URL}/orders/${order.id}/slip`, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": file.type, "X-Krumook-Client": "1" },
        body: buffer,
      });
      if (!res.ok) throw new Error("upload_failed");
      load();
    } catch (err) {
      setUploadError("อัปโหลดสลิปไม่สำเร็จ กรุณาลองใหม่");
      console.error(err);
    } finally {
      setUploading(false);
    }
  }

  if (!order) return <p className="mx-auto max-w-2xl px-4 py-10 text-slate-500">กำลังโหลด...</p>;

  return (
    <div className="mx-auto max-w-2xl px-4 py-10">
      <h1 className="mb-1 text-xl font-bold text-slate-900">คำสั่งซื้อ #{order.id}</h1>
      <p className="mb-6 text-slate-500">สถานะปัจจุบัน: {statusText(order.status)}</p>

      <div className="mb-6 divide-y divide-slate-200 rounded-xl border border-slate-200 bg-white">
        {order.items.map((item) => (
          <div key={item.productId} className="flex items-center justify-between px-4 py-3">
            <span className="text-sm text-slate-800">{item.name}</span>
            <span className="text-sm font-semibold text-slate-900">{item.priceThb.toLocaleString()} บาท</span>
          </div>
        ))}
        <div className="flex items-center justify-between bg-slate-50 px-4 py-3">
          <span className="font-semibold text-slate-900">ยอดที่ต้องโอน</span>
          <span className="text-lg font-bold text-amber-600">{order.expectedAmountThb.toLocaleString()} บาท</span>
        </div>
      </div>

      {order.status === "rejected" && (
        <p className="mb-6 rounded-lg bg-rose-50 px-4 py-3 text-sm text-rose-700">
          คำสั่งซื้อถูกปฏิเสธ: {order.rejectReason ?? "ไม่ระบุเหตุผล"} — กรุณาติดต่อครูมุกหรือสั่งซื้อใหม่
        </p>
      )}

      {(order.status === "awaiting_payment" || order.status === "pending_review") && (
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <h2 className="mb-3 font-semibold text-slate-900">ข้อมูลการโอนเงิน</h2>
          <dl className="mb-4 space-y-1 text-sm text-slate-700">
            <div className="flex justify-between">
              <dt>ธนาคาร</dt>
              <dd className="font-medium">{PAYMENT_INFO.bankName}</dd>
            </div>
            <div className="flex justify-between">
              <dt>ชื่อบัญชี</dt>
              <dd className="font-medium">{PAYMENT_INFO.accountName}</dd>
            </div>
            <div className="flex justify-between">
              <dt>เลขบัญชี</dt>
              <dd className="font-medium">{PAYMENT_INFO.accountNumber}</dd>
            </div>
            <div className="flex justify-between">
              <dt>พร้อมเพย์</dt>
              <dd className="font-medium">{PAYMENT_INFO.promptPay}</dd>
            </div>
          </dl>

          <h2 className="mb-2 font-semibold text-slate-900">แนบสลิปการโอนเงิน</h2>
          {order.hasSlip && (
            <p className="mb-2 text-sm text-emerald-700">มีการแนบสลิปแล้ว — สามารถแนบใหม่ทับได้ถ้าโอนผิด</p>
          )}
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={handleFileChange}
            disabled={uploading}
            className="block w-full text-sm text-slate-600 file:mr-3 file:rounded-lg file:border-0 file:bg-amber-500 file:px-4 file:py-2 file:text-sm file:font-semibold file:text-white hover:file:bg-amber-600"
          />
          {uploading && <p className="mt-2 text-sm text-slate-500">กำลังอัปโหลด...</p>}
          {uploadError && <p className="mt-2 text-sm text-rose-600">{uploadError}</p>}
          <p className="mt-3 text-xs text-slate-400">
            หลังแนบสลิปแล้ว รอครูมุกตรวจสอบและอนุมัติ เมื่ออนุมัติแล้วสิทธิ์ Discord และคลิปจะเปิดให้อัตโนมัติ
          </p>
        </div>
      )}
    </div>
  );
}

function statusText(status: OrderDetail["status"]): string {
  switch (status) {
    case "awaiting_payment":
      return "รอโอนเงิน";
    case "pending_review":
      return "รอครูมุกตรวจสอบ";
    case "approved":
      return "อนุมัติแล้ว 🎉";
    case "rejected":
      return "ถูกปฏิเสธ";
  }
}
