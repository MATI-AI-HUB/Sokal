import { Link, useNavigate } from "@tanstack/react-router";
import { ArrowRight, Menu, X } from "lucide-react";
import { useState, type ReactNode } from "react";

import { useCloudAuth } from "@/components/dsai/AuthProvider";
import { useLanguage } from "@/components/dsai/LanguageProvider";
import { Button } from "@/components/ui/button";

const navigation = [
  { to: "/ai-hub", bn: "AI সেবা", en: "AI services" },
  { to: "/learn", bn: "শিখুন", en: "Learn" },
  { to: "/scholarship", bn: "শিক্ষার্থী সহায়তা", en: "Student support" },
] as const;

export function SiteHeader() {
  const { user, signOut } = useCloudAuth();
  const { language, setLanguage } = useLanguage();
  const [menuOpen, setMenuOpen] = useState(false);
  const [signOutError, setSignOutError] = useState(false);
  const navigate = useNavigate();
  const isBn = language === "bn";

  const handleSignOut = async () => {
    setSignOutError(false);
    try {
      await signOut();
      await navigate({ to: "/" });
    } catch {
      setSignOutError(true);
    }
  };

  return (
    <header className="site-header">
      <Link to="/" className="brand-link" aria-label="DSAI home">
        <img src="/icons/dsai-mark.svg" className="brand-mark" alt="" />
        <span className="brand-copy">
          <span className="brand-name">DSAI</span>
          <span className="brand-caption">{isBn ? "বাংলা-প্রথম AI Workdesk" : "Bengali-first AI Workdesk"}</span>
        </span>
      </Link>

      <nav className="site-nav" data-open={menuOpen} aria-label={isBn ? "প্রধান নেভিগেশন" : "Main navigation"}>
        {navigation.map((item) => (
          <Link key={item.to} to={item.to} className="site-nav-link" onClick={() => setMenuOpen(false)}>
            {isBn ? item.bn : item.en}
          </Link>
        ))}
      </nav>

      <div className="site-actions">
        <div className="language-switch" role="group" aria-label={isBn ? "ভাষা" : "Language"}>
          <Button type="button" variant="language" aria-pressed={isBn} onClick={() => setLanguage("bn")}>BN</Button>
          <Button type="button" variant="language" aria-pressed={!isBn} onClick={() => setLanguage("en")}>EN</Button>
        </div>
        {user ? (
          <>
            <Button type="button" variant="outline" onClick={handleSignOut}>
              {isBn ? "লগ আউট" : "Sign out"}
            </Button>
            <Link to="/workspace" className="dsai-button dsai-button--primary" aria-label={isBn ? "কাজের ডেস্ক খুলুন" : "Open Workdesk"}>
              <span>{isBn ? "কাজের ডেস্ক" : "Workdesk"}</span><ArrowRight size={15} />
            </Link>
          </>
        ) : (
          <Link to="/auth/login" className="dsai-button dsai-button--primary dsai-button--small">
            {isBn ? "শুরু করুন" : "Get started"}
          </Link>
        )}
        <Button
          type="button"
          variant="quiet"
          className="mobile-menu-button dsai-button--icon"
          aria-label={menuOpen ? (isBn ? "মেনু বন্ধ করুন" : "Close menu") : (isBn ? "মেনু খুলুন" : "Open menu")}
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen((open) => !open)}
          title={menuOpen ? (isBn ? "মেনু বন্ধ করুন" : "Close menu") : (isBn ? "মেনু খুলুন" : "Open menu")}
        >
          {menuOpen ? <X size={18} /> : <Menu size={18} />}
        </Button>
      </div>
      {signOutError ? <span className="site-header-feedback" role="alert">{isBn ? "লগ আউট করা যায়নি" : "Could not sign out"}</span> : null}
    </header>
  );
}

export function SiteFooter() {
  const { language } = useLanguage();
  const isBn = language === "bn";

  return (
    <footer className="site-footer">
      <span>{isBn ? "DSAI · মানুষের নিয়ন্ত্রণে AI সহায়তা" : "DSAI · AI assistance, under human control"}</span>
      <nav className="footer-links" aria-label={isBn ? "সহায়ক লিংক" : "Footer links"}>
        <Link to="/privacy">{isBn ? "গোপনীয়তা" : "Privacy"}</Link>
        <Link to="/security">{isBn ? "নিরাপত্তা" : "Security"}</Link>
        <Link to="/contact">{isBn ? "যোগাযোগ" : "Contact"}</Link>
      </nav>
    </footer>
  );
}

export function SiteShell({ children }: { children: ReactNode }) {
  return (
    <div className="dsai-app">
      <SiteHeader />
      <main className="site-main">{children}</main>
      <SiteFooter />
    </div>
  );
}
