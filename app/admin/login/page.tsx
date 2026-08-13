"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";

export default function AdminLoginPage() {
  const router = useRouter();

  const [email, setEmail] = useState("sumitrabhuriya142@gmail.com");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    async function checkLogin() {
      const {
        data: { session },
      } = await supabase.auth.getSession();

      if (session?.user) {
        router.replace("/admin");
      }
    }

    checkLogin();
  }, [router]);

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();

    setLoading(true);
    setMessage("");

    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      console.error("LOGIN ERROR:", error);
      setMessage("❌ Email ya password galat hai.");
      setLoading(false);
      return;
    }

    setMessage("✅ Login successful!");

    window.location.href = "/admin";
  }

  return (
    <main className="min-h-screen bg-slate-100 flex items-center justify-center p-4">
      <div className="w-full max-w-md">

        <div className="bg-white border rounded-2xl shadow-sm p-6 md:p-8">

          <div className="text-center mb-8">
            <div className="text-5xl mb-4">🔐</div>

            <h1 className="text-3xl font-bold text-blue-700">
              JobKhojo Admin
            </h1>

            <p className="text-slate-500 mt-2">
              Admin panel me login karein
            </p>
          </div>

          <form onSubmit={handleLogin} className="space-y-5">

            <div>
              <label className="block font-medium mb-2">
                Admin Email
              </label>

              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="w-full border rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="admin@example.com"
              />
            </div>

            <div>
              <label className="block font-medium mb-2">
                Password
              </label>

              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="w-full border rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Enter password"
              />
            </div>

            {message && (
              <div className="bg-slate-50 border rounded-lg p-4 text-sm">
                {message}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-blue-300 text-white py-3 rounded-lg font-bold"
            >
              {loading ? "Logging in..." : "🔑 Login"}
            </button>

          </form>

          <p className="text-center text-xs text-slate-400 mt-6">
            Authorized admin access only
          </p>

        </div>

      </div>
    </main>
  );
}