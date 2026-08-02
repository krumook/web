import { useEffect, useState } from "react";
import { API_URL, apiFetch } from "../lib/api";
import type { LibraryItem } from "../lib/types";

export function LibraryPage() {
  const [productIds, setProductIds] = useState<number[] | null>(null);
  const [items, setItems] = useState<LibraryItem[]>([]);

  useEffect(() => {
    apiFetch<{ productIds: number[] }>("/me/entitlements").then((res) => setProductIds(res.productIds));
  }, []);

  useEffect(() => {
    if (!productIds) return;
    Promise.all(productIds.map((id) => apiFetch<LibraryItem>(`/library/${id}`))).then(setItems);
  }, [productIds]);

  if (!productIds) return <p className="mx-auto max-w-3xl px-4 py-10 text-slate-500">กำลังโหลด...</p>;

  if (productIds.length === 0) {
    return (
      <div className="mx-auto max-w-lg px-4 py-16 text-center">
        <h1 className="text-xl font-bold text-slate-900">ยังไม่มีคลิปที่ซื้อ</h1>
        <p className="mt-2 text-slate-500">เมื่อคำสั่งซื้อได้รับการอนุมัติแล้ว คลิปจะแสดงที่นี่</p>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <h1 className="mb-6 text-xl font-bold text-slate-900">คลิปของฉัน</h1>
      <div className="space-y-4">
        {items.map((item) => (
          <div key={item.productId} className="rounded-xl border border-slate-200 bg-white p-5">
            <h2 className="mb-2 font-semibold text-slate-900">{item.name}</h2>

            {item.hasPdf && (
              <a
                href={`${API_URL}/library/${item.productId}/pdf`}
                target="_blank"
                rel="noreferrer"
                className="mb-2 inline-flex items-center gap-1 rounded-lg border border-slate-300 px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                📄 เปิดเอกสาร PDF
              </a>
            )}

            {item.youtubeUrls.length > 0 ? (
              <ul className="mt-2 space-y-1">
                {item.youtubeUrls.map((url) => (
                  <li key={url}>
                    <a href={url} target="_blank" rel="noreferrer" className="text-sm font-medium text-indigo-600 hover:underline">
                      ▶️ ดูคลิปเฉลย
                    </a>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-2 text-sm text-slate-400">ครูมุกกำลังเตรียมคลิปสำหรับ paper นี้ — โปรดรอการแจ้งเตือน</p>
            )}
            <p className="mt-3 text-xs text-slate-400">
              ลิงก์ YouTube นี้ตั้งค่าให้ดูได้เฉพาะอีเมลที่ลงทะเบียนไว้เท่านั้น กรุณาอย่าส่งต่อ
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}
