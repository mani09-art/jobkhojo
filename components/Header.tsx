"use client";

import Link from "next/link";

export default function Header() {
  return (
    <header className="bg-white border-b sticky top-0 z-50 shadow-sm">
      <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between">
        {/* Logo */}
        <Link href="/" className="text-2xl font-black text-blue-700 tracking-tight">
          Job<span className="text-orange-500">Khojo</span>
        </Link>

        {/* Navigation Links */}
        <nav className="flex items-center gap-4 text-sm font-semibold">
          <Link
            href="/"
            className="text-slate-700 hover:text-blue-600 transition"
          >
            Home
          </Link>
          <Link
            href="/admin"
            className="bg-blue-600 hover:bg-blue-700 text-white px-3.5 py-2 rounded-lg transition"
          >
            Admin Panel
          </Link>
        </nav>
      </div>
    </header>
  );
}