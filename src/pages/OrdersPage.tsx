import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { apiFetch } from "../lib/api";
import type { OrderSummary } from "../lib/types";

const STATUS_LABEL: Record<OrderSummary["status"], { text: string; className: string }> = {
  awaiting_payment: { text: "รอโอนเงิน", className: "bg-amber-100 text-amber-800" },
  pending_review: { text: "รอตรวจสอบ", className: "bg-sky-100 text-sky-800" },
  approved: { text: "อนุมัติแล้ว", className: "bg-emerald-100 text-emerald-800" },
  rejected: { text: "ถูกปฏิเสธ", className: "bg-rose-100 text-rose-800" },
};

export function OrdersPage() {
  const [orders, setOrders] = useState<OrderSummary[] | null>(null);

  useEffect(() => {
    apiFetch<{ orders: OrderSummary[] }>("/orders").then((res) => setOrders(res.orders));
  }, []);

  if (!orders) return <p className="mx-auto max-w-3xl px-4 py-10 text-slate-500">กำลังโหลด...</p>;

  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <h1 className="mb-6 text-xl font-bold text-slate-900">คำสั่งซื้อของฉัน</h1>
      {orders.length === 0 ? (
        <p className="text-slate-500">ยังไม่มีคำสั่งซื้อ</p>
      ) : (
        <div className="space-y-3">
          {orders.map((o) => {
            const status = STATUS_LABEL[o.status];
            return (
              <Link
                key={o.id}
                to={`/orders/${o.id}`}
                className="flex items-center justify-between rounded-xl border border-slate-200 bg-white p-4 shadow-sm hover:border-amber-300"
              >
                <div>
                  <p className="font-medium text-slate-900">คำสั่งซื้อ #{o.id}</p>
                  <p className="text-xs text-slate-500">{new Date(o.createdAt).toLocaleString("th-TH")}</p>
                </div>
                <div className="flex items-center gap-3">
                  <span className="font-semibold text-slate-800">{o.expectedAmountThb.toLocaleString()} บาท</span>
                  <span className={`rounded-full px-3 py-1 text-xs font-semibold ${status.className}`}>{status.text}</span>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
