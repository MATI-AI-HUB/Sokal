import { Link } from "@tanstack/react-router";
import { ArrowRight, Menu, X } from "lucide-react";
import { useState, type ReactNode } from "react";

import { useCloudAuth } from "@/components/dsai/AuthProvider";
import { useLanguage } from "@/components/dsai/LanguageProvider";
import { Button } from "@/components/ui/button";

export function SiteHeader() {
  const { language, setLanguage } = useLanguage();
  const { user, signOut } = useCloudAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const [signOutError, setSignOutError] = useState(false);
  const isBn = language === "bn";

  const handleSignOut = async () => {
    setSignOutError(false);
    const { error } = await signOut();
    if (error) setSignOutError(true);
  };

  return (
    <header className="site-header">
      <Link to="/" className="site-brand">
        <span className="brand-mark">
          <img src="/icons/dsai-mark.svg" alt="" width={24} height={24} />
        </span>
        <span className="brand-name">DSAI</span>
        <span className="brand-badge">{isBn ? "বাংলা" : "BN"}</span>
      </Link>
      <nav className={`site-nav ${menuOpen ? "open" : ""}`} aria-label={isBn ? "মূল মেনু" : "Main menu"}>
        <Link to="/" onClick={() => setMenuOpen(false)}>{isBn ? "শুরু" : "Home"}</Link>
        <Link to="/workspace" onClick={() => setMenuOpen(false)}>{isBn ? "কাজের ডেস্ক" : "Workdesk"}</Link>
        <Link to="/ai-hub" onClick={() => setMenuOpen(false)}>{isBn ? "AI সেবা" : "AI services"}</Link>
        <Link to="/learn" onClick={() => setMenuOpen(false)}>{isBn ? "শিখুন" : "Learn"}</Link>
        <Link to="/documents" onClick={() => setMenuOpen(false)}>{isBn ? "নথি" : "Documents"}</Link>
        <Link to="/plans" onClick={() => setMenuOpen(false)}>{isBn ? "পরিকল্পনা" : "Plans"}</Link>
        <Link to="/about" onClick={() => setMenuOpen(false)}>{isBn ? "আমাদের কথা" : "About"}</Link>
      </nav>
      <div className="header-actions">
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
