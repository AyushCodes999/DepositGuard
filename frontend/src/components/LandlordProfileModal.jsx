import React, { useState } from "react";
import {
  X,
  Mail,
  Phone,
  MessageSquare,
  ShieldCheck,
  Star,
  MapPin,
  Clock,
  CheckCircle2,
  Copy,
  Check,
  ExternalLink,
  Building,
  Calendar,
} from "lucide-react";

/**
 * LandlordProfileModal
 *
 * Interactive pop-out profile card for property landlords.
 * Supports both Obsidian Dark ("night") and Heritage Ivory ("day") themes.
 */
export default function LandlordProfileModal({
  landlord,
  property,
  onClose,
  theme = "night",
}) {
  const isDay = theme === "day";
  const [copiedType, setCopiedType] = useState(null); // 'email' | 'phone'
  const [inquiryText, setInquiryText] = useState(
    `Hi ${landlord?.name || "Landlord"}, I saw your property listing for "${property?.title || "your property"}" on DepositGuard. I would like to schedule a visit and review the move-in condition baseline.`
  );

  if (!landlord) return null;

  const email = landlord.email || "verified.host@depositguard.in";
  const phone = landlord.phone || "+91 98450 12890";
  const cleanPhone = phone.replace(/[^0-9]/g, "");

  const handleCopy = (text, type) => {
    navigator.clipboard.writeText(text);
    setCopiedType(type);
    setTimeout(() => setCopiedType(null), 2500);
  };

  const gmailComposeUrl = `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(
    email
  )}&su=${encodeURIComponent(
    `Inquiry: ${property?.title || "Rental Property"} (via DepositGuard)`
  )}&body=${encodeURIComponent(inquiryText)}`;

  const whatsappUrl = `https://wa.me/${cleanPhone}?text=${encodeURIComponent(
    inquiryText
  )}`;

  return (
    <div
      className={`fixed inset-0 z-50 backdrop-blur-md flex items-center justify-center p-3 sm:p-4 overflow-y-auto animate-fade-in ${
        isDay ? "bg-slate-950/65" : "bg-black/75"
      }`}
      onClick={onClose}
    >
      <div
        className={`rounded-3xl max-w-xl w-full border shadow-2xl overflow-hidden my-6 transform transition-all duration-300 relative ${
          isDay
            ? "bg-white border-slate-200/90 text-slate-900"
            : "bg-[#0D141F] border-white/[0.1] shadow-[0_24px_80px_rgba(0,0,0,0.8)] text-slate-100"
        }`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Cover Banner */}
        <div
          className={`h-32 relative p-4 flex justify-between items-start border-b ${
            isDay
              ? "bg-gradient-to-r from-emerald-900 via-teal-900 to-slate-900 border-transparent"
              : "bg-gradient-to-r from-[#0A251E] via-[#0B1B2B] to-[#090F17] border-white/[0.08]"
          }`}
        >
          <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 backdrop-blur-md border border-white/20 text-white text-[11px] font-semibold">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-300" />
            <span>DepositGuard Verified Host</span>
          </div>

          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-black/45 hover:bg-black/70 border border-white/10 text-white flex items-center justify-center transition cursor-pointer"
            aria-label="Close landlord profile"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Profile Card Body */}
        <div className="px-6 pt-0 pb-6 relative">
          {/* Avatar & Key Header Details */}
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 -mt-12 mb-4">
            <div className="flex items-end gap-3.5">
              <div
                className={`w-20 h-20 rounded-2xl p-1 shadow-xl border ${
                  isDay
                    ? "bg-white border-slate-200/80"
                    : "bg-[#0D141F] border-white/[0.12]"
                }`}
              >
                <div className="w-full h-full rounded-xl bg-gradient-to-br from-emerald-600 to-teal-800 text-white flex items-center justify-center text-3xl font-black shadow-inner">
                  {(landlord.name || "L")[0]}
                </div>
              </div>

              <div className="mb-1">
                <div className="flex items-center gap-2">
                  <h3
                    className={`text-xl sm:text-2xl font-extrabold leading-tight ${
                      isDay ? "text-slate-900" : "text-white"
                    }`}
                  >
                    {landlord.name}
                  </h3>
                  <CheckCircle2
                    className={`w-5 h-5 flex-shrink-0 ${
                      isDay ? "text-emerald-600 fill-emerald-100" : "text-emerald-400"
                    }`}
                  />
                </div>
                <div
                  className={`flex items-center gap-2 text-xs mt-0.5 ${
                    isDay ? "text-slate-500" : "text-slate-400"
                  }`}
                >
                  <span
                    className={`flex items-center gap-1 font-bold ${
                      isDay ? "text-amber-600" : "text-amber-400"
                    }`}
                  >
                    <Star className="w-3.5 h-3.5 fill-amber-500 text-amber-500" />
                    <span>{landlord.rating || 4.9}</span>
                  </span>
                  <span>&bull;</span>
                  <span>{landlord.reviewsCount || 24} Verified Reviews</span>
                </div>
              </div>
            </div>

            <span
              className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full border text-xs font-bold self-start sm:self-end ${
                isDay
                  ? "bg-emerald-50 text-emerald-800 border-emerald-200"
                  : "bg-emerald-500/15 text-emerald-300 border-emerald-500/30"
              }`}
            >
              <span
                className={`w-2 h-2 rounded-full ${
                  isDay ? "bg-emerald-500" : "bg-emerald-400"
                }`}
              />
              <span>Available for Inquiries</span>
            </span>
          </div>

          {/* Quick Meta Row */}
          <div
            className={`flex flex-wrap items-center gap-y-2 gap-x-4 text-xs pb-4 border-b ${
              isDay
                ? "text-slate-600 border-slate-100"
                : "text-slate-400 border-white/[0.08]"
            }`}
          >
            <div className="flex items-center gap-1">
              <MapPin className="w-3.5 h-3.5 opacity-70" />
              <span>{landlord.city || property?.city || "Bangalore"}, India</span>
            </div>
            <div className="flex items-center gap-1">
              <Building className="w-3.5 h-3.5 opacity-70" />
              <span>{landlord.propertiesCount || 1} Listed Properties</span>
            </div>
            <div className="flex items-center gap-1">
              <Calendar className="w-3.5 h-3.5 opacity-70" />
              <span>Joined {landlord.memberSince || "2023"}</span>
            </div>
            <div className="flex items-center gap-1">
              <Clock className={`w-3.5 h-3.5 ${isDay ? "text-emerald-600" : "text-emerald-400"}`} />
              <span className={`font-medium ${isDay ? "text-emerald-700" : "text-emerald-300"}`}>
                Responds in &lt; 30 mins
              </span>
            </div>
          </div>

          {/* Bio statement */}
          {landlord.bio && (
            <p
              className={`text-xs mt-3 leading-relaxed p-3.5 rounded-xl border ${
                isDay
                  ? "text-slate-600 bg-slate-50 border-slate-200/60"
                  : "text-slate-300 bg-[#070B11]/80 border-white/[0.06]"
              }`}
            >
              &ldquo;{landlord.bio}&rdquo;
            </p>
          )}

          {/* ================= CONTACT CHANNELS ================= */}
          <div className="mt-5 space-y-3">
            <h4
              className={`text-xs font-mono uppercase tracking-wider font-bold ${
                isDay ? "text-slate-500" : "text-slate-400"
              }`}
            >
              Direct Contact Channels
            </h4>

            {/* Email Box */}
            <div
              className={`p-3.5 rounded-2xl border flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                isDay
                  ? "bg-gradient-to-r from-red-50/60 via-slate-50 to-white border-red-200/70"
                  : "bg-[#070B11]/90 border-white/[0.08]"
              }`}
            >
              <div className="flex items-center gap-3 min-w-0">
                <div
                  className={`w-10 h-10 rounded-xl border flex items-center justify-center flex-shrink-0 ${
                    isDay
                      ? "bg-red-100/90 text-red-600 border-red-200"
                      : "bg-rose-500/15 text-rose-400 border-rose-500/25"
                  }`}
                >
                  <Mail className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <span className="text-[10px] uppercase font-mono font-bold text-slate-500 block">
                    Verified Email
                  </span>
                  <span
                    className={`text-sm font-bold select-all font-mono truncate block ${
                      isDay ? "text-slate-900" : "text-slate-100"
                    }`}
                  >
                    {email}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => handleCopy(email, "email")}
                  className={`px-2.5 py-1.5 rounded-lg border text-xs font-medium transition flex items-center gap-1 cursor-pointer ${
                    isDay
                      ? "bg-white hover:bg-slate-100 border-slate-200 text-slate-700 shadow-sm"
                      : "bg-slate-900 hover:bg-slate-800 border-white/10 text-slate-300"
                  }`}
                  title="Copy email to clipboard"
                >
                  {copiedType === "email" ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-500" />
                      <span className="text-emerald-600 dark:text-emerald-300 font-bold">Copied!</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5 opacity-70" />
                      <span>Copy</span>
                    </>
                  )}
                </button>

                <a
                  href={gmailComposeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-3 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold transition flex items-center gap-1"
                >
                  <span>Gmail</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>

            {/* Phone & WhatsApp Box */}
            <div
              className={`p-3.5 rounded-2xl border flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                isDay
                  ? "bg-gradient-to-r from-emerald-50/60 via-slate-50 to-white border-emerald-200/70"
                  : "bg-[#070B11]/90 border-white/[0.08]"
              }`}
            >
              <div className="flex items-center gap-3">
                <div
                  className={`w-10 h-10 rounded-xl border flex items-center justify-center flex-shrink-0 ${
                    isDay
                      ? "bg-emerald-100/90 text-emerald-700 border-emerald-200"
                      : "bg-emerald-500/15 text-emerald-400 border-emerald-500/25"
                  }`}
                >
                  <Phone className="w-5 h-5" />
                </div>
                <div>
                  <span className="text-[10px] uppercase font-mono font-bold text-slate-500 block">
                    Mobile & WhatsApp
                  </span>
                  <span
                    className={`text-sm font-bold select-all font-mono ${
                      isDay ? "text-slate-900" : "text-slate-100"
                    }`}
                  >
                    {phone}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleCopy(phone, "phone")}
                  className={`px-2.5 py-1.5 rounded-lg border text-xs font-medium transition flex items-center gap-1 cursor-pointer ${
                    isDay
                      ? "bg-white hover:bg-slate-100 border-slate-200 text-slate-700 shadow-sm"
                      : "bg-slate-900 hover:bg-slate-800 border-white/10 text-slate-300"
                  }`}
                  title="Copy phone to clipboard"
                >
                  {copiedType === "phone" ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-500" />
                      <span className="text-emerald-600 dark:text-emerald-300 font-bold">Copied!</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5 opacity-70" />
                      <span>Copy</span>
                    </>
                  )}
                </button>

                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition flex items-center gap-1 ${
                    isDay
                      ? "bg-emerald-700 hover:bg-emerald-800 text-white"
                      : "bg-emerald-500 hover:bg-emerald-400 text-slate-950"
                  }`}
                >
                  <MessageSquare className="w-3.5 h-3.5" />
                  <span>WhatsApp</span>
                </a>
              </div>
            </div>
          </div>

          {/* Quick Pre-filled Inquiry Box */}
          <div
            className={`mt-4 pt-4 border-t ${
              isDay ? "border-slate-100" : "border-white/[0.08]"
            }`}
          >
            <label
              className={`text-[11px] font-bold block mb-1.5 ${
                isDay ? "text-slate-700" : "text-slate-300"
              }`}
            >
              Personalize Your Direct Inquiry:
            </label>
            <textarea
              value={inquiryText}
              onChange={(e) => setInquiryText(e.target.value)}
              rows={2}
              className={`w-full text-xs border rounded-xl p-2.5 focus:outline-none transition resize-none leading-relaxed ${
                isDay
                  ? "text-slate-800 bg-slate-50 border-slate-200 focus:border-emerald-600 focus:bg-white"
                  : "text-slate-200 bg-[#070B11] border-white/[0.1] focus:border-emerald-500"
              }`}
            />
          </div>

          {/* Statutory Trust Guarantees */}
          <div
            className={`mt-4 p-3.5 rounded-2xl border space-y-1 text-[11px] ${
              isDay
                ? "bg-emerald-50/70 border-emerald-200/80 text-emerald-950"
                : "bg-emerald-500/10 border-emerald-500/20 text-emerald-200"
            }`}
          >
            <div className="flex items-center gap-2 font-medium">
              <span className={isDay ? "text-emerald-600 font-bold" : "text-emerald-400 font-bold"}>✓</span>
              <span>Deposit capped at strictly 2 months rent (Model Tenancy Act)</span>
            </div>
            <div className="flex items-center gap-2 font-medium">
              <span className={isDay ? "text-emerald-600 font-bold" : "text-emerald-400 font-bold"}>✓</span>
              <span>Aadhaar KYC & Title Deed Verified on DepositGuard</span>
            </div>
            <div className="flex items-center gap-2 font-medium">
              <span className={isDay ? "text-emerald-600 font-bold" : "text-emerald-400 font-bold"}>✓</span>
              <span>SHA-256 baseline inspection ready — zero silent deductions</span>
            </div>
          </div>

          {/* Footer Actions */}
          <div className="mt-5 flex items-center gap-2.5">
            <button
              onClick={onClose}
              className={`flex-1 py-2.5 px-4 rounded-xl font-semibold text-xs transition cursor-pointer text-center ${
                isDay
                  ? "bg-slate-100 hover:bg-slate-200 text-slate-700"
                  : "bg-white/[0.06] hover:bg-white/[0.1] border border-white/[0.08] text-slate-200"
              }`}
            >
              Close Profile
            </button>
            <a
              href={gmailComposeUrl}
              target="_blank"
              rel="noopener noreferrer"
              className={`flex-1 py-2.5 px-4 rounded-xl font-bold text-xs transition text-center flex items-center justify-center gap-1.5 ${
                isDay
                  ? "bg-slate-900 hover:bg-slate-800 text-white shadow-md shadow-slate-900/10"
                  : "bg-emerald-500 hover:bg-emerald-400 text-slate-950"
              }`}
            >
              <Mail className="w-3.5 h-3.5" />
              <span>Contact via Gmail</span>
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
