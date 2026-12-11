import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, FileText, Globe2, ShieldCheck } from "lucide-react";

import { SiteShell } from "@/components/dsai/SiteShell";
import { useLanguage } from "@/components/dsai/LanguageProvider";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "DSAI — বাংলা-প্রথম AI Workdesk" },
      { name: "description", content: "বাংলায় কাজ বুঝুন, খসড়া তৈরি করুন এবং পরবর্তী পদক্ষেপ গুছিয়ে নিন—মানুষের নিয়ন্ত্রণে।" },
      { property: "og:title", content: "DSAI — বাংলা-প্রথম AI Workdesk" },
      { property: "og:description", content: "বাংলায় কাজ বুঝুন, খসড়া তৈরি করুন এবং পরবর্তী পদক্ষেপ গুছিয়ে নিন—মানুষের নিয়ন্ত্রণে।" },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Index,
});

function Index() {
  const { language } = useLanguage();
  const isBn = language === "bn";

  return (
    <SiteShell>
      <section className="home-hero">
        <div className="home-hero-inner">
          <div className="home-emblem"><img src="/icons/dsai-mark.svg" alt="DSAI" /></div>
          <p className="eyebrow">{isBn ? "খুঁজুন · বুঝুন · এগিয়ে যান" : "Explore · Understand · Move forward"}</p>
          <h1 className="home-title">{isBn ? "বাংলায় কাজ শুরু করুন" : "Start your work in Bengali"}</h1>
          <p className="home-lead">
            {isBn
              ? "প্রশ্ন করুন, প্রয়োজনীয় তথ্য বুঝুন, খসড়া তৈরি করুন এবং পরবর্তী কাজ গুছিয়ে নিন—সিদ্ধান্ত থাকবে আপনার হাতে।"
              : "Ask a question, understand useful information, shape a draft, and organize the next step—while keeping the decision yours."}
          </p>
          <form className="home-prompt-form" action="/workspace" method="get">
            <Input
              type="text"
              name="prompt"
              minLength={3}
              maxLength={12000}
              aria-label={isBn ? "আপনার কাজ লিখুন" : "Describe your task"}
              placeholder={isBn ? "কী কাজে সাহায্য দরকার?" : "What would you like help with?"}
            />
            <Button type="submit"><span>{isBn ? "শুরু করুন" : "Start"}</span><ArrowRight size={16} /></Button>
          </form>
          <div className="home-trust-row" aria-label={isBn ? "DSAI-এর নীতি" : "DSAI principles"}>
            <span className="home-trust-item"><ShieldCheck size={15} />{isBn ? "মানুষের নিয়ন্ত্রণে" : "Human-controlled"}</span>
            <span className="home-trust-item"><Globe2 size={15} />{isBn ? "বাংলা ও ইংরেজি" : "Bengali and English"}</span>
            <span className="home-trust-item"><FileText size={15} />{isBn ? "খসড়া ও কাজের ধাপ" : "Drafts and next steps"}</span>
          </div>
        </div>
      </section>

      <section id="workflows" className="section-band">
        <div className="content-container">
          <div className="section-heading">
            <div>
              <p className="eyebrow">{isBn ? "একটি কর্মস্থল" : "One workspace"}</p>
              <h2 className="section-title">{isBn ? "আপনার পরের কাজটি গুছিয়ে নিন" : "Make the next step clearer"}</h2>
              <p className="section-intro">
                {isBn ? "জটিল বিষয় ভেঙে নিন, তথ্য যাচাই করুন, তারপর নিজের মতো করে এগিয়ে যান।" : "Break down a complex topic, verify the details, and choose how to move forward."}
              </p>
            </div>
          </div>
          <div className="feature-grid">
            {[
              { title: isBn ? "সহজ ভাষায় বুঝুন" : "Understand in plain language", body: isBn ? "নোটিশ, নির্দেশনা বা কোনো বিষয় নিজের ভাষায় ব্যাখ্যা করতে বলুন।" : "Ask for a plain-language explanation of a notice, instructions, or a topic." },
              { title: isBn ? "খসড়া তৈরি করুন" : "Shape a draft", body: isBn ? "ইমেইল, চিঠি বা পরিকল্পনার প্রথম খসড়া তৈরি করে নিজে সম্পাদনা করুন।" : "Create a first draft of an email, letter, or plan, then edit it yourself." },
              { title: isBn ? "পরবর্তী ধাপ সাজান" : "Organize next steps", body: isBn ? "কাজকে ছোট ছোট করণীয়তে ভাগ করুন এবং গুরুত্বপূর্ণ তথ্য যাচাই করুন।" : "Turn a task into smaller actions and verify important details." },
            ].map((item, index) => (
              <article className="feature-item" key={item.title}>
                <span className="feature-index">0{index + 1}</span>
                <h3>{item.title}</h3>
                <p>{item.body}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="section-band section-band--sage">
        <div className="content-container home-bottom-cta">
          <div>
            <h2>{isBn ? "একটি প্রশ্ন দিয়ে শুরু করুন" : "Start with one question"}</h2>
            <p>{isBn ? "উত্তর যাচাই করুন; সিদ্ধান্ত আপনার।" : "Review the reply. The decision stays yours."}</p>
          </div>
          <Link className="dsai-button dsai-button--primary" to="/workspace">
            {isBn ? "কাজের ডেস্ক খুলুন" : "Open Workdesk"}<ArrowRight size={15} />
          </Link>
        </div>
      </section>
    </SiteShell>
  );
}
