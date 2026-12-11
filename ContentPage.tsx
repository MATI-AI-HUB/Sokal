import { Link } from "@tanstack/react-router";

import { SiteShell } from "@/components/dsai/SiteShell";
import { useLanguage } from "@/components/dsai/LanguageProvider";
import { DSAI_PAGES, type DSAIPageContent, type DSAIPageKey } from "@/lib/dsai-content";

export function ContentPage({ pageKey }: { pageKey: DSAIPageKey }) {
  const { language } = useLanguage();
  const page: DSAIPageContent = DSAI_PAGES[pageKey];
  const isBn = language === "bn";

  return (
    <SiteShell>
      <div className="page-wrap">
        <div className="content-container">
          <div className="page-heading">
            <p className="eyebrow">{isBn ? page.eyebrow.bn : page.eyebrow.en}</p>
            <h1 className="page-title">{isBn ? page.title.bn : page.title.en}</h1>
            <p className="page-description">{isBn ? page.description.bn : page.description.en}</p>
          </div>
          <div className="info-grid">
            {page.sections.map((section, index) => (
              <section className="info-section" key={section.heading.en}>
                <span className="feature-index">0{index + 1}</span>
                <h2>{isBn ? section.heading.bn : section.heading.en}</h2>
                <p>{isBn ? section.body.bn : section.body.en}</p>
              </section>
            ))}
          </div>
          {page.note ? (
            <aside className="page-callout">
              <p>{isBn ? page.note.bn : page.note.en}</p>
            </aside>
          ) : null}
          <div className="page-callout">
            <p>{isBn ? "একটি কাজ দিয়ে শুরু করুন—চূড়ান্ত সিদ্ধান্ত আপনার।" : "Start with a task; the final decision stays yours."}</p>
            <Link to="/workspace" className="dsai-button dsai-button--primary">
              {isBn ? "কাজের ডেস্ক খুলুন" : "Open Workdesk"}
            </Link>
          </div>
        </div>
      </div>
    </SiteShell>
  );
}
