"use client";
import { motion, AnimatePresence } from "framer-motion";
import { ShoppingBag, Heart, Menu, X, ChevronDown, Search, Scissors, User, LogOut, Package } from "lucide-react";
import ThemeToggle from "@/components/ui/ThemeToggle";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { useCart } from "@/context/CartContext";
import { useWishlist } from "@/context/WishlistContext";
import { useAuth } from "@/context/AuthContext";
import CartDrawer from "@/components/ui/CartDrawer";
import AuthModal from "@/components/AuthModal";
import { categoryService } from "@/services/categoryService";
import { settingsService } from "@/services/settingsService";
import { Category, Settings } from "@/types";
import { createClient } from "@/utils/supabase/client";
import { subscribeContentUpdated } from "@/lib/clientRefreshBus";

function getStackedSiteNameLines(siteName: string): string[] {
  const words = siteName.trim().split(/\s+/);
  const andIndex = words.findIndex((w) => w.toLowerCase() === "and");

  if (andIndex > 0 && andIndex < words.length - 1) {
    return [
      words.slice(0, andIndex).join(" "),
      "and",
      words.slice(andIndex + 1).join(" "),
    ];
  }

  if (words.length > 1) {
    return [words.slice(0, -1).join(" "), words[words.length - 1]];
  }

  return [siteName];
}

function BrandSiteName({ siteName }: { siteName: string }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const measureRef = useRef<HTMLSpanElement>(null);
  const [useStacked, setUseStacked] = useState(false);

  const stackedLines = getStackedSiteNameLines(siteName);
  const canStack = stackedLines.length > 1;

  const nameTypography =
    "font-playfair italic text-[var(--logo-text)] text-sm tracking-[0.08em] transition-all duration-300 group-hover:tracking-[0.1em] sm:text-base sm:tracking-[0.12em] md:text-lg md:tracking-[0.15em]";

  const checkFit = useCallback(() => {
    const container = containerRef.current;
    const measure = measureRef.current;
    if (!container || !measure) return;

    const fitsOneLine = measure.scrollWidth <= container.clientWidth;
    setUseStacked(!fitsOneLine && canStack);
  }, [canStack]);

  useLayoutEffect(() => {
    checkFit();

    const container = containerRef.current;
    if (!container) return;

    const observer = new ResizeObserver(() => checkFit());
    observer.observe(container);
    window.addEventListener("resize", checkFit);

    let cancelled = false;
    if (document.fonts?.ready) {
      void document.fonts.ready.then(() => {
        if (!cancelled) checkFit();
      });
    }

    return () => {
      cancelled = true;
      observer.disconnect();
      window.removeEventListener("resize", checkFit);
    };
  }, [checkFit]);

  return (
    <div ref={containerRef} className="relative min-w-0 w-full max-w-full">
      <span
        ref={measureRef}
        className={`${nameTypography} pointer-events-none invisible absolute left-0 top-0 whitespace-nowrap`}
        aria-hidden
      >
        {siteName}
      </span>

      {useStacked ? (
        <span className={nameTypography}>
          {stackedLines.map((line, index) => (
            <span key={`${line}-${index}`} className="block text-left leading-tight">
              {line}
            </span>
          ))}
        </span>
      ) : (
        <span className={`${nameTypography} block whitespace-nowrap text-left lg:text-center`}>
          {siteName}
        </span>
      )}
    </div>
  );
}

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [catOpen, setCatOpen] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [categories, setCategories] = useState<Category[]>([]);
  const [settings, setSettings] = useState<Settings>({
    siteName: "Stitch and Twine",
    whatsappNumber: "923190691621",
    deliveryFee: 250,
    freeDeliveryThreshold: 0,
    email: "hello@stitchandtwine.com",
    address: "Rawalpindi, Pakistan",
    instagram: "",
    facebook: "",
  });
  const { totalItems } = useCart();
  const { totalItems: wishTotal } = useWishlist();
  const { user, adminUser } = useAuth();
  const activeUser = adminUser ?? user;
  const isAdmin = Boolean(adminUser);
  const pathname = usePathname();

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
    setCatOpen(false);
    setUserMenuOpen(false);
  }, [pathname]);

  const loadCategories = useCallback(async () => {
    const data = await categoryService.getCategories();
    setCategories(data);
  }, []);

  const loadSettings = useCallback(async () => {
    const data = await settingsService.getSettings();
    setSettings(data);
  }, []);

  useEffect(() => {
    // Settings are not critical for first paint; fetch during idle.
    let idleId: number | null = null;
    let timeoutId: ReturnType<typeof setTimeout> | null = null;

    const hasRequestIdleCallback =
      typeof window !== "undefined" && typeof (window as Window & typeof globalThis & { requestIdleCallback?: unknown }).requestIdleCallback === "function";

    if (hasRequestIdleCallback) {
      idleId = window.requestIdleCallback(() => {
        void loadSettings();
      }, { timeout: 1200 });
    } else {
      timeoutId = setTimeout(() => {
        void loadSettings();
      }, 200);
    }

    const unsubscribe = subscribeContentUpdated((kind) => {
      if (kind === "all" || kind === "categories") {
        if (categories.length > 0) {
          void loadCategories();
        }
      }
      if (kind === "all" || kind === "settings") {
        void loadSettings();
      }
    });

    return () => {
      if (idleId !== null && "cancelIdleCallback" in window) {
        window.cancelIdleCallback(idleId);
      }
      if (timeoutId !== null) {
        clearTimeout(timeoutId);
      }
      unsubscribe();
    };
  }, [categories.length, loadCategories, loadSettings]);

  useEffect(() => {
    // Category data is only needed when menus open.
    if (!catOpen && !mobileOpen) return;
    if (categories.length > 0) return;
    void loadCategories();
  }, [catOpen, mobileOpen, categories.length, loadCategories]);

  const handleLogout = async () => {
    const supabase = createClient();
    if (supabase) {
      await supabase.auth.signOut();
    }
    setUserMenuOpen(false);
  };

  const navLinks = [
    { label: "Shop", href: "/shop" },
    { label: "About", href: "/about" },
    { label: "Contact", href: "/contact" },
  ];

  return (
    <>
      <header
        className={`sticky top-0 left-0 right-0 z-30 glassmorphism transition-all duration-300 ${scrolled ? "shadow-md" : "shadow-sm"
          }`}
      >
        <nav className="max-w-7xl mx-auto px-3 sm:px-4 md:px-6 lg:px-8 min-h-16 py-2 sm:py-0 flex items-center justify-between gap-2 sm:gap-3 min-w-0">
          {/* Logo — stacked site name on small screens so the full name is visible */}
          <Link
            href="/"
            className="group flex items-center gap-2 sm:gap-2.5 min-w-0 flex-1 lg:flex-initial lg:min-w-0 lg:max-w-[min(100%,20rem)] shrink"
          >
            <div className="relative h-9 w-9 sm:h-10 sm:w-10 flex-shrink-0">
              <Image
                src="/logo.png"
                alt="Stitch & Twine"
                fill
                className="object-contain"
                sizes="40px"
                priority
              />
            </div>
            <div
              className="flex min-w-0 flex-1 flex-col items-start justify-center leading-tight text-left lg:items-center"
              style={{ paddingTop: "2px", position: "relative", zIndex: 10 }}
            >
              <span className="text-left text-[8px] tracking-[0.22em] uppercase text-[var(--accent-gold)] font-inter font-medium sm:text-[9px] sm:tracking-[0.28em] md:text-[10px] md:tracking-[0.3em]">
                Est. 2024
              </span>
              <BrandSiteName siteName={settings.siteName} />
            </div>
          </Link>

          {/* Desktop Nav (lg+) — includes Track Order; hidden on mobile/tablet */}
          <div className="hidden min-w-0 shrink-0 lg:flex lg:items-center lg:gap-0.5 xl:gap-1">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={`whitespace-nowrap rounded-full px-2.5 py-2 text-sm font-medium transition-all duration-200 xl:px-4 ${pathname === link.href
                  ? "text-[var(--accent-gold)] bg-[var(--nav-hover-bg)]"
                  : "text-[var(--nav-text)] hover:text-[var(--accent-gold)] hover:bg-[var(--nav-hover-bg)]"
                  }`}
              >
                {link.label}
              </Link>
            ))}

            {/* Categories Dropdown */}
            <motion.div
              className={`relative ${catOpen ? "z-50" : "z-auto"}`}
              onMouseEnter={() => setCatOpen(true)}
              onMouseLeave={() => setCatOpen(false)}
            >
              <button
                type="button"
                className={`flex items-center gap-1 whitespace-nowrap rounded-full px-2.5 py-2 text-sm font-medium transition-all duration-200 xl:px-4 ${catOpen ? "text-[var(--accent-gold)] bg-[var(--nav-hover-bg)]" : "text-[var(--nav-text)] hover:text-[var(--accent-gold)] hover:bg-[var(--nav-hover-bg)]"
                  }`}
              >
                Categories
                <ChevronDown size={14} className={`transition-transform duration-200 ${catOpen ? "rotate-180" : ""}`} />
              </button>

              <AnimatePresence>
                {catOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 10, scale: 0.96 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 10, scale: 0.96 }}
                    transition={{ duration: 0.15 }}
                    className="absolute top-full left-0 z-50 pt-1 bg-[var(--dropdown-bg)] rounded-2xl shadow-boutique-lg border border-[var(--dropdown-border)] overflow-hidden py-2 min-w-[200px]"
                  >
                    {categories.map((cat) => (
                      <Link
                        key={cat.slug}
                        href={`/category/${cat.slug}`}
                        className="flex items-center gap-3 px-4 py-2.5 text-sm text-[var(--nav-text)] hover:bg-[var(--nav-hover-bg)] hover:text-[var(--accent-gold)] transition-colors"
                      >
                        <span className="w-1.5 h-1.5 rounded-full bg-[var(--pink-soft)]" />
                        {cat.name}
                      </Link>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>

            {/* Custom Order CTA */}
            <Link
              href="/custom-order"
              className="flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full px-3 py-2 text-sm font-medium text-white transition-all duration-200 hover:opacity-90 hover:scale-105 xl:px-4"
              style={{ background: "linear-gradient(135deg, #E8A0B0, #C4A484)" }}
            >
              <Scissors size={13} />
              Custom Order
            </Link>

            {/* Track Order — desktop / laptop only (lg+); mobile & tablet use hamburger menu */}
            <Link
              href="/track-order"
              className="flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full px-3 py-2 text-sm font-medium text-white transition-all duration-200 hover:opacity-90 hover:scale-105 xl:px-4"
              style={{ background: "linear-gradient(135deg, #E8A0B0, #C4A484)" }}
            >
              <Search size={13} />
              Track Order
            </Link>
          </div>

          {/* Right actions */}
          <div className="flex shrink-0 items-center gap-0.5 sm:gap-1 overflow-visible">
            <Link
              href="/shop"
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[var(--nav-text)] transition-all hover:bg-[var(--nav-hover-bg)] hover:text-[var(--accent-gold)] sm:h-9 sm:w-9"
            >
              <Search size={18} />
            </Link>

            <Link
              href="/wishlist"
              className="relative flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[var(--nav-text)] transition-all hover:bg-[var(--pink-light)] hover:text-[var(--pink-medium)] sm:h-9 sm:w-9"
            >
              <Heart size={18} />
              {wishTotal > 0 && <span className="badge-count">{wishTotal}</span>}
            </Link>

            <button
              type="button"
              onClick={() => setCartOpen(true)}
              className="relative flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[var(--nav-text)] transition-all hover:bg-[var(--nav-hover-bg)] hover:text-[var(--accent-gold)] sm:h-9 sm:w-9"
            >
              <ShoppingBag size={18} />
              {totalItems > 0 && <span className="badge-count">{totalItems}</span>}
            </button>

            {/* Theme Toggle */}
            <ThemeToggle />

            {/* Login / Account */}
            {activeUser ? (
              // User Menu (when logged in)
              <motion.div
                className={`relative hidden shrink-0 sm:block ${userMenuOpen ? "z-50" : ""}`}
                onMouseEnter={() => setUserMenuOpen(true)}
                onMouseLeave={() => setUserMenuOpen(false)}
              >
                <button
                  type="button"
                  className={`relative z-10 flex max-w-[7rem] min-w-0 items-center gap-1 rounded-full border px-2 py-1.5 text-xs font-medium transition-all sm:max-w-[11rem] sm:gap-1.5 sm:px-3 lg:max-w-[14rem] ${userMenuOpen ? "border-[var(--accent-gold)] bg-[var(--nav-hover-bg)] text-[var(--accent-gold)]" : "border-[var(--accent-gold)] text-[var(--accent-gold)] hover:bg-[var(--nav-hover-bg)]"}`}
                >
                  <User size={13} className="shrink-0" />
                  <span className="min-w-0 truncate">{activeUser.name}</span>
                  <ChevronDown size={12} className={`shrink-0 transition-transform duration-200 ${userMenuOpen ? "rotate-180" : ""}`} />
                </button>

                <AnimatePresence>
                  {userMenuOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: 10, scale: 0.96 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 10, scale: 0.96 }}
                      transition={{ duration: 0.15 }}
                      className="absolute top-full right-0 z-50 pt-1 bg-[var(--dropdown-bg)] rounded-2xl shadow-boutique-lg border border-[var(--dropdown-border)] overflow-hidden py-2 min-w-[160px]"
                    >
                      {isAdmin && (
                        <Link
                          href="/admin"
                          className="flex items-center gap-3 px-4 py-2.5 text-sm text-[var(--nav-text)] hover:bg-[var(--nav-hover-bg)] hover:text-[var(--accent-gold)] transition-colors"
                        >
                          <Package size={14} />
                          Admin Panel
                        </Link>
                      )}
                      <Link
                        href="/orders"
                        className="flex items-center gap-3 px-4 py-2.5 text-sm text-[var(--nav-text)] hover:bg-[var(--nav-hover-bg)] hover:text-[var(--accent-gold)] transition-colors"
                      >
                        <Package size={14} />
                        My Orders
                      </Link>
                      <Link
                        href="/wishlist"
                        className="flex items-center gap-3 px-4 py-2.5 text-sm text-[var(--nav-text)] hover:bg-[var(--nav-hover-bg)] hover:text-[var(--accent-gold)] transition-colors"
                      >
                        <Heart size={14} />
                        Wishlist
                      </Link>
                      <hr className="my-1 border-[var(--dropdown-border)]" />
                      <button
                        type="button"
                        onClick={handleLogout}
                        className="flex items-center gap-3 px-4 py-2.5 text-sm text-red-600 hover:bg-red-500/10 transition-colors w-full"
                      >
                        <LogOut size={14} />
                        Logout
                      </button>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            ) : (
              // Login Button (when not logged in)
              <button
                type="button"
                onClick={() => setAuthModalOpen(true)}
                className="relative z-10 hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium border border-[var(--accent-gold)] text-[var(--accent-gold)] hover:bg-[var(--nav-hover-bg)] transition-all"
              >
                <User size={13} />
                Login
              </button>
            )}

            {/* Mobile menu */}
            <button
              type="button"
              onClick={() => setMobileOpen(!mobileOpen)}
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[var(--nav-text)] transition-all hover:bg-[var(--nav-hover-bg)] sm:h-9 sm:w-9 lg:hidden"
            >
              {mobileOpen ? <X size={18} /> : <Menu size={18} />}
            </button>
          </div>
        </nav>

        {/* Mobile Menu */}
        <AnimatePresence>
          {mobileOpen && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.25 }}
              className="lg:hidden overflow-hidden bg-[var(--mobile-bg)] backdrop-blur-xl border-t border-[var(--dropdown-border)]"
            >
              <div className="max-w-7xl mx-auto px-4 py-4 space-y-1">
                {navLinks.map((link) => (
                  <Link
                    key={link.href}
                    href={link.href}
                    className="block px-4 py-3 rounded-xl text-sm font-medium text-[var(--nav-text)] hover:bg-[var(--nav-hover-bg)] hover:text-[var(--accent-gold)] transition-colors"
                  >
                    {link.label}
                  </Link>
                ))}
                <Link
                  href="/custom-order"
                  className="flex items-center gap-2 px-4 py-3 rounded-xl text-sm font-medium text-white"
                  style={{ background: "linear-gradient(135deg, #E8A0B0, #C4A484)" }}
                >
                  <Scissors size={14} />
                  Custom Order
                </Link>
                <div className="py-2 mb-2 border-b border-[var(--dropdown-border)]">
                  {activeUser ? (
                    <>
                      <div className="px-4 py-2 text-xs text-[var(--text-secondary)]">
                        Welcome back, <span className="font-semibold">{activeUser.name}</span>
                      </div>
                      {isAdmin && (
                        <Link
                          href="/admin"
                          className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium text-[var(--nav-text)] hover:bg-[var(--nav-hover-bg)] hover:text-[var(--accent-gold)] transition-colors"
                        >
                          <Package size={14} />
                          Admin Panel
                        </Link>
                      )}
                      <Link
                        href="/orders"
                        className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium text-[var(--nav-text)] hover:bg-[var(--nav-hover-bg)] hover:text-[var(--accent-gold)] transition-colors"
                      >
                        <Package size={14} />
                        My Orders
                      </Link>
                      <Link
                        href="/track-order"
                        className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium text-[var(--nav-text)] hover:bg-[var(--nav-hover-bg)] hover:text-[var(--accent-gold)] transition-colors"
                      >
                        <Search size={14} />
                        Track Order
                      </Link>
                      <Link
                        href="/wishlist"
                        className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium text-[var(--nav-text)] hover:bg-[var(--nav-hover-bg)] hover:text-[var(--accent-gold)] transition-colors"
                      >
                        <Heart size={14} />
                        Wishlist
                      </Link>
                      <button
                        type="button"
                        onClick={handleLogout}
                        className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium text-red-600 hover:bg-red-500/10 transition-colors w-full"
                      >
                        <LogOut size={14} />
                        Logout
                      </button>
                    </>
                  ) : (
                    <>
                      <Link
                        href="/track-order"
                        className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium text-[var(--nav-text)] hover:bg-[var(--nav-hover-bg)] hover:text-[var(--accent-gold)] transition-colors"
                      >
                        <Search size={14} />
                        Track Order
                      </Link>
                      <button
                        onClick={() => setAuthModalOpen(true)}
                        className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium text-[var(--accent-gold)] bg-[var(--nav-hover-bg)] hover:bg-[var(--soft-beige)] transition-colors w-full"
                      >
                        <User size={14} />
                        Login / Sign Up
                      </button>
                    </>
                  )}
                </div>
                <div>
                  <p className="px-4 py-2 text-xs uppercase tracking-widest text-[var(--accent-gold)] font-medium">Categories</p>
                  <div className="grid grid-cols-2 gap-1">
                    {categories.map((cat) => (
                      <Link
                        key={cat.slug}
                        href={`/category/${cat.slug}`}
                        className="px-4 py-2.5 rounded-xl text-sm text-[var(--text-secondary)] hover:bg-[var(--nav-hover-bg)] hover:text-[var(--accent-gold)] transition-colors"
                      >
                        {cat.name}
                      </Link>
                    ))}
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      <CartDrawer isOpen={cartOpen} onClose={() => setCartOpen(false)} />
      <AuthModal open={authModalOpen} onOpenChange={setAuthModalOpen} />
    </>
  );
}
