import { useState } from "react";
import { apiFetch } from "../lib/api";
import { ProfileForm } from "../components/ProfileForm";
import type { MeProfile, ProfileInput } from "../lib/types";

interface Props {
  user: MeProfile;
  onSaved: () => void;
}

export function ProfilePage({ user, onSaved }: Props) {
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

  async function handleSubmit(input: ProfileInput) {
    setSaving(true);
    setMessage(null);
    try {
      const res = await apiFetch<{ needsDiscordSync: boolean }>("/me", { method: "PATCH", body: input });
      onSaved();
      setMessage({
        type: "success",
        text: res.needsDiscordSync
          ? "บันทึกข้อมูลแล้ว ระบบจะอัปเดตชื่อใน Discord ให้ในไม่ช้า"
          : "บันทึกข้อมูลเรียบร้อยแล้ว",
      });
    } catch (err) {
      setMessage({ type: "error", text: "บันทึกข้อมูลไม่สำเร็จ กรุณาลองใหม่" });
      console.error(err);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <h1 className="mb-1 text-xl font-bold text-slate-900">แก้ไขข้อมูลลงทะเบียน</h1>
      <p className="mb-6 text-slate-500">
        การแก้ชื่อ / ชั้นเรียน / โรงเรียนแบบย่อ จะทำให้ชื่อพื้นที่ของคุณบน Discord ถูกอัปเดตตามใหม่ในภายหลัง
      </p>
      {message && (
        <p
          className={`mb-4 rounded-lg px-4 py-2 text-sm ${
            message.type === "success" ? "bg-emerald-50 text-emerald-700" : "bg-rose-50 text-rose-700"
          }`}
        >
          {message.text}
        </p>
      )}
      <ProfileForm initial={user} submitting={saving} submitLabel="บันทึกการแก้ไข" onSubmit={handleSubmit} />
    </div>
  );
}
