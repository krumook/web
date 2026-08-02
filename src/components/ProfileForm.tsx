import { useState, type FormEvent } from "react";
import type { MeProfile, ProfileInput } from "../lib/types";

interface Props {
  initial: MeProfile | null;
  submitting: boolean;
  submitLabel: string;
  onSubmit: (input: ProfileInput) => void;
  onSyncNotice?: boolean;
}

const emptyForm: ProfileInput = {
  fullName: "",
  nickname: "",
  age: 15,
  schoolFull: "",
  schoolAbbr: "",
  curriculum: "",
  grade: "",
  youtubeEmail: "",
  studentPhone: "",
  parentPhone: "",
  registrantRelationship: "",
  locale: "th",
};

export function ProfileForm({ initial, submitting, submitLabel, onSubmit }: Props) {
  const [form, setForm] = useState<ProfileInput>(
    initial
      ? {
          fullName: initial.fullName ?? "",
          nickname: initial.nickname ?? "",
          age: initial.age ?? 15,
          schoolFull: initial.schoolFull ?? "",
          schoolAbbr: initial.schoolAbbr ?? "",
          curriculum: initial.curriculum ?? "",
          grade: initial.grade ?? "",
          youtubeEmail: initial.youtubeEmail ?? "",
          studentPhone: initial.studentPhone ?? "",
          parentPhone: initial.parentPhone ?? "",
          registrantRelationship: initial.registrantRelationship ?? "",
          locale: initial.locale ?? "th",
        }
      : emptyForm,
  );

  function update<K extends keyof ProfileInput>(key: K, value: ProfileInput[K]) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    onSubmit(form);
  }

  const field = "w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-amber-500 focus:outline-none focus:ring-1 focus:ring-amber-500";
  const label = "mb-1 block text-sm font-medium text-slate-700";

  return (
    <form onSubmit={handleSubmit} className="grid grid-cols-1 gap-4 sm:grid-cols-2">
      <div>
        <label className={label}>ชื่อ-นามสกุล</label>
        <input className={field} required value={form.fullName} onChange={(e) => update("fullName", e.target.value)} />
      </div>
      <div>
        <label className={label}>ชื่อเล่น</label>
        <input className={field} required value={form.nickname} onChange={(e) => update("nickname", e.target.value)} />
      </div>
      <div>
        <label className={label}>อายุ</label>
        <input
          type="number"
          min={3}
          max={100}
          className={field}
          required
          value={form.age}
          onChange={(e) => update("age", Number(e.target.value))}
        />
      </div>
      <div>
        <label className={label}>ชั้นเรียน / เกรด</label>
        <input className={field} required value={form.grade} onChange={(e) => update("grade", e.target.value)} placeholder="เช่น Grade 10" />
      </div>
      <div>
        <label className={label}>โรงเรียน (ชื่อเต็ม)</label>
        <input className={field} required value={form.schoolFull} onChange={(e) => update("schoolFull", e.target.value)} />
      </div>
      <div>
        <label className={label}>ชื่อโรงเรียนแบบย่อ</label>
        <input
          className={field}
          required
          value={form.schoolAbbr}
          onChange={(e) => update("schoolAbbr", e.target.value)}
          placeholder="ใช้แสดงในชื่อ Discord ของนักเรียน"
        />
      </div>
      <div>
        <label className={label}>หลักสูตร</label>
        <input className={field} required value={form.curriculum} onChange={(e) => update("curriculum", e.target.value)} placeholder="เช่น IGCSE, A-Level" />
      </div>
      <div>
        <label className={label}>ภาษาหลัก</label>
        <select className={field} value={form.locale} onChange={(e) => update("locale", e.target.value as "th" | "en")}>
          <option value="th">ไทย</option>
          <option value="en">English</option>
        </select>
      </div>
      <div>
        <label className={label}>อีเมล (สำหรับดูคลิป YouTube)</label>
        <input
          type="email"
          className={field}
          required
          value={form.youtubeEmail}
          onChange={(e) => update("youtubeEmail", e.target.value)}
          placeholder="ต้องเป็นอีเมล Google/YouTube ที่ใช้จริง"
        />
      </div>
      <div>
        <label className={label}>เบอร์โทรศัพท์นักเรียน</label>
        <input className={field} required value={form.studentPhone} onChange={(e) => update("studentPhone", e.target.value)} />
      </div>
      <div>
        <label className={label}>เบอร์โทรศัพท์ผู้ปกครอง</label>
        <input className={field} required value={form.parentPhone} onChange={(e) => update("parentPhone", e.target.value)} />
      </div>
      <div>
        <label className={label}>ผู้ลงทะเบียนเกี่ยวข้องอะไรกับผู้เรียน</label>
        <input
          className={field}
          required
          value={form.registrantRelationship}
          onChange={(e) => update("registrantRelationship", e.target.value)}
          placeholder="เช่น ตัวนักเรียนเอง, แม่, พ่อ"
        />
      </div>

      <div className="sm:col-span-2">
        <button
          type="submit"
          disabled={submitting}
          className="w-full rounded-lg bg-amber-500 px-4 py-2.5 font-semibold text-white shadow-sm transition hover:bg-amber-600 disabled:opacity-50"
        >
          {submitting ? "กำลังบันทึก..." : submitLabel}
        </button>
      </div>
    </form>
  );
}
