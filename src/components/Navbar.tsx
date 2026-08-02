import { Link, useLocation } from "react-router-dom";
import type { MeProfile } from "../lib/types";
import { discordLoginUrl } from "../lib/api";

interface Props {
  user: MeProfile | null;
  cartCount: number;
}

export function Navbar({ user, cartCount }: Props) {
  const location = useLocation();

  const navLink = (to: string, label: string) => (
    <Link
      to={to}
      className={`rounded-lg px-3 py-2 text-sm font-medium transition ${
        location.pathname === to ? "bg-amber-100 text-amber-900" : "text-slate-600 hover:bg-slate-100"
      }`}
    >
      {label}
    </Link>
  );

  return (
    <header className="sticky top-0 z-20 border-b border-slate-200 bg-white/90 backdrop-blur">
      <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3">
        <Link to="/" className="flex items-center gap-2 text-lg font-bold text-slate-900">
          <span className="text-2xl">📘</span>
          เรียนกับครูมุก
        </Link>

        <nav className="flex items-center gap-1">
          {navLink("/", "สินค้า")}
          {user && navLink("/orders", "คำสั่งซื้อของฉัน")}
          {user && navLink("/library", "คลิปของฉัน")}
          {user && navLink("/profile", "โปรไฟล์")}

          <Link
            to="/checkout"
            className="relative ml-2 rounded-lg bg-amber-500 px-3 py-2 text-sm font-semibold text-white shadow-sm hover:bg-amber-600"
          >
            ตะกร้า
            {cartCount > 0 && (
              <span className="absolute -right-2 -top-2 flex h-5 w-5 items-center justify-center rounded-full bg-rose-600 text-xs font-bold text-white">
                {cartCount}
              </span>
            )}
          </Link>

          {!user && (
            <a
              href={discordLoginUrl(`${window.location.origin}/checkout`)}
              className="ml-2 rounded-lg border border-slate-300 px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
            >
              เข้าสู่ระบบด้วย Discord
            </a>
          )}
          {user && (
            <span className="ml-2 hidden rounded-lg bg-slate-100 px-3 py-2 text-sm text-slate-700 sm:inline">
              สวัสดี, {user.nickname ?? user.discordUsername}
            </span>
          )}
        </nav>
      </div>
    </header>
  );
}
