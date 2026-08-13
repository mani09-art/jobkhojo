export default function Footer() {
  return (
    <footer className="bg-slate-900 text-slate-400 py-8 border-t border-slate-800">
      <div className="max-w-6xl mx-auto px-4 text-center space-y-3">
        <h3 className="text-white text-lg font-bold">JobKhojo Portal</h3>
        <p className="text-xs max-w-xl mx-auto text-slate-400">
          Disclaimer: JobKhojo is an informational platform providing government & private recruitment notifications. Please verify details on the official website before applying.
        </p>
        <p className="text-xs text-slate-500">
          © {new Date().getFullYear()} JobKhojo. All rights reserved.
        </p>
      </div>
    </footer>
  );
}