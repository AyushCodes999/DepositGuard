import React from "react";
import BrandLogo from "./BrandLogo";

export default function Footer({ onNavigate, theme = "night" }) {
  const isDay = theme === "day";

  return (
    <footer
      className={`backdrop-blur-xl border-t text-xs py-8 mt-auto relative z-10 transition-colors duration-300 ${
        isDay
          ? "bg-[#FAF7F2]/90 border-[#E7E1D7] text-stone-600"
          : "bg-slate-950/70 border-white/[0.08] text-slate-400"
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row items-center justify-between gap-4">
        <div>
          <div
            onClick={() => (onNavigate ? onNavigate("landing") : (window.location.pathname = "/"))}
            className="flex items-center space-x-2 cursor-pointer select-none hover:opacity-85 transition"
            title="DepositGuard Home"
          >
            <BrandLogo variant={isDay ? "light" : "dark"} className="h-7" showTagline={false} />
            <span className={isDay ? "text-stone-400" : "text-slate-600"}>&bull;</span>
            <span className={isDay ? "text-stone-700 font-medium" : "text-slate-400"}>
              Rental Security Deposit Verification
            </span>
          </div>
          <p className={`mt-1 text-[11px] ${isDay ? "text-stone-500" : "text-slate-500"}`}>
            Designed for Indian rental flats, apartments, and PG accommodations under Model Tenancy Act, 2021.
          </p>
        </div>

        <div className="text-center md:text-right max-w-md">
          <p
            className={`rounded-xl px-3.5 py-1.5 font-mono text-[11px] backdrop-blur-sm border ${
              isDay
                ? "bg-amber-50/90 border-amber-200/90 text-amber-900"
                : "bg-slate-900/60 border-white/[0.08] text-amber-300/90"
            }`}
          >
            Legal notice: Records are tamper-evident, not tamper-proof &bull; documentation, not legal advice.
          </p>
        </div>
      </div>
    </footer>
  );
}
