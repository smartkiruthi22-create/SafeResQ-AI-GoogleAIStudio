import { useState, type ReactNode } from "react";
import {
  AlertTriangle,
  BookOpen,
  FilePlus2,
  Globe,
  LayoutDashboard,
  Menu,
  MessageSquareHeart,
  PhoneCall,
  SearchCheck,
  X,
} from "lucide-react";
import { getPageMeta, PAGES, type PageId } from "../types/navigation";
import type { LanguageOption } from "../data/languages";

interface AppShellProps {
  activePage: PageId;
  onNavigate: (page: PageId) => void;
  selectedLanguage: LanguageOption;
  children: ReactNode;
}

function getNavIcon(id: PageId, active: boolean) {
  const cls = `w-4 h-4 shrink-0 ${active ? "text-teal-300" : "text-slate-400"}`;
  switch (id) {
    case "home":
      return <LayoutDashboard className={cls} />;
    case "report":
      return <FilePlus2 className={cls} />;
    case "assistant":
      return <MessageSquareHeart className={cls} />;
    case "alerts":
      return <AlertTriangle className={cls} />;
    case "track":
      return <SearchCheck className={cls} />;
    case "contacts":
      return <PhoneCall className={cls} />;
    case "language":
      return <Globe className={cls} />;
    case "about":
      return <BookOpen className={cls} />;
  }
}

export default function AppShell({
  activePage,
  onNavigate,
  selectedLanguage,
  children,
}: AppShellProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const currentMeta = getPageMeta(activePage);

  const handleSelectPage = (page: PageId) => {
    onNavigate(page);
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const renderNavLinks = () => (
    <nav aria-label="Main Navigation" className="space-y-1 px-3">
      {PAGES.map((page) => {
        const isActive = activePage === page.id;
        return (
          <button
            key={page.id}
            type="button"
            onClick={() => handleSelectPage(page.id)}
            aria-current={isActive ? "page" : undefined}
            className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all duration-150 cursor-pointer text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-400 ${
              isActive
                ? "bg-teal-600/20 text-white font-semibold border border-teal-500/40"
                : "text-slate-300 hover:bg-slate-800/80 hover:text-white border border-transparent"
            }`}
          >
            {getNavIcon(page.id, isActive)}
            <span className="truncate">{page.label}</span>
          </button>
        );
      })}
    </nav>
  );

  return (
    <div className="min-h-screen flex bg-[#F1F5F9] text-slate-900">
      {/* Desktop Sidebar — Obsidian Command Rail */}
      <aside className="hidden lg:flex lg:flex-col lg:w-64 lg:fixed lg:inset-y-0 bg-[#0F172A] text-slate-100 border-r border-slate-800 z-30">
        {/* Sidebar Brand */}
        <div className="h-16 px-5 flex items-center border-b border-slate-800/90">
          <button
            type="button"
            onClick={() => handleSelectPage("home")}
            className="flex items-center gap-2.5 text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-400 rounded-md"
          >
            <svg
              width="30"
              height="30"
              viewBox="0 0 28 28"
              fill="none"
              aria-hidden="true"
              className="shrink-0"
            >
              <defs>
                <linearGradient
                  id="saferesq-sidebar-logo"
                  x1="0"
                  y1="0"
                  x2="28"
                  y2="28"
                  gradientUnits="userSpaceOnUse"
                >
                  <stop offset="0%" stopColor="#0D9488" />
                  <stop offset="100%" stopColor="#0F766E" />
                </linearGradient>
              </defs>
              <rect
                width="28"
                height="28"
                rx="8"
                fill="url(#saferesq-sidebar-logo)"
              />
              <path
                d="M14 5.5L21 8.6V14.1C21 18.4 18 21.8 14 23C10 21.8 7 18.4 7 14.1V8.6L14 5.5Z"
                stroke="white"
                strokeWidth="1.75"
                strokeLinejoin="round"
              />
              <path
                d="M14 10.5V17.5M10.5 14H17.5"
                stroke="white"
                strokeWidth="1.75"
                strokeLinecap="round"
              />
            </svg>
            <span className="font-display text-lg font-bold tracking-tight text-white whitespace-nowrap">
              SafeResQ AI
            </span>
          </button>
        </div>

        {/* Navigation Links */}
        <div className="flex-1 overflow-y-auto py-5">{renderNavLinks()}</div>

        {/* Sidebar Bottom Official 112 Quick Call */}
        <div className="p-4 border-t border-slate-800/90">
          <div className="p-3.5 rounded-xl bg-slate-900/90 border border-slate-800 text-white space-y-2">
            <p className="text-[11px] font-medium text-teal-300">
              India National Emergency
            </p>
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono text-xl font-bold tabular-nums text-white">
                112
              </span>
              <a
                href="tel:112"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-rose-600 hover:bg-rose-500 rounded-lg transition-colors whitespace-nowrap"
              >
                <PhoneCall className="w-3.5 h-3.5" />
                Dial 112
              </a>
            </div>
            <p className="text-[11px] text-slate-400 leading-snug">
              24/7 Police, Fire &amp; Medical dispatch.
            </p>
          </div>
        </div>
      </aside>

      {/* Main Content Column */}
      <div className="flex-1 lg:pl-64 flex flex-col min-w-0">
        {/* Top Contextual Header */}
        <header className="sticky top-0 z-20 h-16 bg-white/95 backdrop-blur-xl border-b border-slate-200 px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation menu"
              className="lg:hidden inline-flex items-center justify-center w-11 h-11 -ml-2 rounded-lg text-slate-700 hover:bg-slate-100 cursor-pointer shrink-0"
            >
              <Menu className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-2 min-w-0">
              <button
                type="button"
                onClick={() => handleSelectPage("home")}
                className="lg:hidden font-display text-base font-bold text-slate-900 whitespace-nowrap shrink-0 cursor-pointer"
              >
                SafeResQ AI
              </button>
              <span
                aria-hidden="true"
                className="lg:hidden text-slate-300 text-sm"
              >
                /
              </span>
              <div className="min-w-0">
                <h1 className="font-display text-sm sm:text-base font-bold text-slate-900 truncate">
                  {currentMeta.title}
                </h1>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => handleSelectPage("language")}
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200/80 border border-slate-200 rounded-lg transition-colors cursor-pointer whitespace-nowrap"
            >
              <Globe className="w-3.5 h-3.5 text-teal-700" />
              <span lang={selectedLanguage.code}>
                {selectedLanguage.nativeName}
              </span>
            </button>

            {activePage !== "report" && (
              <button
                type="button"
                onClick={() => handleSelectPage("report")}
                className="inline-flex items-center justify-center px-3.5 py-2 text-xs sm:text-sm font-semibold text-white bg-teal-700 hover:bg-teal-800 shadow-xs rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                Report Emergency
              </button>
            )}
          </div>
        </header>

        {/* Active Page Viewport */}
        <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
          {children}
        </main>

        {/* Quiet Footer */}
        <footer className="bg-[#0F172A] text-slate-300 border-t border-slate-800 mt-auto">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs">
            <p className="text-slate-400">
              SafeResQ AI · Demonstration platform storing reports locally.
              Sample alerts are simulated; no automated emergency dispatch is
              connected.
            </p>
            <a
              href="tel:112"
              className="font-mono font-semibold text-teal-300 hover:text-white whitespace-nowrap shrink-0 tabular-nums"
            >
              India National Emergency: 112
            </a>
          </div>
        </footer>
      </div>

      {/* Mobile Slide-Over Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs"
            onClick={() => setMobileMenuOpen(false)}
            aria-hidden="true"
          />
          <div className="relative w-72 max-w-[85vw] bg-[#0F172A] text-slate-100 h-full flex flex-col shadow-2xl border-r border-slate-800">
            <div className="h-16 px-5 flex items-center justify-between border-b border-slate-800">
              <span className="font-display text-lg font-bold text-white">
                SafeResQ AI
              </span>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                aria-label="Close navigation menu"
                className="w-10 h-10 inline-flex items-center justify-center rounded-lg text-slate-400 hover:bg-slate-800 hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto py-4">{renderNavLinks()}</div>

            <div className="p-4 border-t border-slate-800 space-y-2">
              <a
                href="tel:112"
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-rose-600 hover:bg-rose-500 rounded-lg"
              >
                <PhoneCall className="w-4 h-4" />
                Dial 112 (India Emergency)
              </a>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
