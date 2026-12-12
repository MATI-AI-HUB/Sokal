export type LocalizedText = { bn: string; en: string };

export type ContentSection = {
  heading: LocalizedText;
  body: LocalizedText;
};

export type DSAIPageContent = {
  eyebrow: LocalizedText;
  title: LocalizedText;
  description: LocalizedText;
  sections: ContentSection[];
  note?: LocalizedText;
};

export const DSAI_PAGES = {
  "/ai-hub": {
    eyebrow: { bn: "AI সেবা", en: "AI services" },
    title: { bn: "কাজের উপযোগী AI খুঁজুন", en: "Find AI for the work at hand" },
    description: { bn: "গবেষণা, লেখা, নথি বোঝা ও সৃজনশীল কাজে সাহায্য পেতে Workdesk-এ একটি কাজ শুরু করুন।", en: "Start a Workdesk task for help with research, writing, documents, or creative work." },
    sections: [
      { heading: { bn: "লেখা ও খসড়া", en: "Writing and drafts" }, body: { bn: "চিঠি, সারাংশ, পরিকল্পনা বা উত্তর গুছিয়ে লিখুন—চূড়ান্ত সিদ্ধান্ত আপনার।", en: "Shape letters, summaries, plans, or replies while keeping the final decision yours." } },
      { heading: { bn: "গবেষণা ও ব্যাখ্যা", en: "Research and explanation" }, body: { bn: "বিষয়টি সহজ ভাষায় বুঝুন, তারপর গুরুত্বপূর্ণ তথ্য নির্ভরযোগ্য উৎসে যাচাই করুন।", en: "Explore a topic in plain language, then verify important details against reliable sources." } },
      { heading: { bn: "কাজের পরবর্তী ধাপ", en: "Next steps" }, body: { bn: "জটিল কাজকে ছোট ছোট করণীয়তে ভাগ করে নিন।", en: "Break a complex task into smaller, actionable steps." } },
    ],
  },
  "/learn": {
    eyebrow: { bn: "শিখুন", en: "Learn" },
    title: { bn: "একটি প্রশ্ন দিয়ে শুরু করুন", en: "Start with one clear question" },
    description: { bn: "DSAI-তে কাজের ধাপগুলো আপনার নিয়ন্ত্রণে থাকে—প্রশ্ন করুন, ফল যাচাই করুন, তারপর এগিয়ে যান।", en: "You stay in control of each step: ask, review the result, and decide what comes next." },
    sections: [
      { heading: { bn: "১ · প্রসঙ্গ দিন", en: "1 · Add context" }, body: { bn: "আপনার লক্ষ্য, পছন্দের ভাষা এবং প্রয়োজনীয় সীমা উল্লেখ করুন। ব্যক্তিগত বা গোপন তথ্য এড়িয়ে চলুন।", en: "Share your goal, preferred language, and relevant constraints. Avoid sensitive personal information." } },
      { heading: { bn: "২ · ফল পর্যালোচনা করুন", en: "2 · Review the result" }, body: { bn: "তথ্য, নাম, তারিখ ও হিসাব মিলিয়ে নিন। AI ভুল বা অসম্পূর্ণ হতে পারে।", en: "Check facts, names, dates, and calculations. AI can be wrong or incomplete." } },
      { heading: { bn: "৩ · নিজের সিদ্ধান্ত নিন", en: "3 · Decide for yourself" }, body: { bn: "গুরুত্বপূর্ণ বিষয়ে সরকারি বা যোগ্য পেশাদার উৎসের সঙ্গে যাচাই করে নিন।", en: "For consequential matters, verify with an official source or qualified professional." } },
    ],
  },
  "/documents": {
    eyebrow: { bn: "নথি", en: "Documents" },
    title: { bn: "নথি ব্যবহারের নিরাপত্তা আগে", en: "Document safety comes first" },
    description: { bn: "এই preview-তে নিরাপদ ফাইল-স্ক্যান সংযোগ এখনো প্রস্তুত নয়, তাই নথি আপলোড চালু করা হয়নি।", en: "Secure file scanning is not connected in this preview, so document uploads are not enabled yet." },
    sections: [
      { heading: { bn: "আগের ফাইল অন্তর্ভুক্ত হয়নি", en: "Previous files are not included" }, body: { bn: "আপলোড করা ফাইলের bytes এই source archive-এ ছিল না। বিদ্যমান ফাইল সরানোর আগে আলাদা নিরাপদ handoff প্রয়োজন।", en: "Uploaded file bytes were not part of the source archive. Existing files need a separate, secure handoff before they can move." } },
      { heading: { bn: "স্ক্যান ছাড়া ব্যবহার নয়", en: "No use before scanning" }, body: { bn: "ফাইল নিরাপত্তা যাচাই পরিষ্কার ফল না দেওয়া পর্যন্ত পড়া বা ডাউনলোড করা উচিত নয়।", en: "Files should not be read or downloaded until security scanning returns a clean result." } },
      { heading: { bn: "এখনই কাজ শুরু করুন", en: "Continue without a file" }, body: { bn: "নথির সংবেদনশীল অংশ বাদ দিয়ে Workdesk-এ প্রশ্ন লিখে কাজ শুরু করতে পারেন।", en: "You can start in Workdesk by describing the task without sharing sensitive document content." } },
    ],
  },
  "/scholarship": {
    eyebrow: { bn: "শিক্ষার্থী সহায়তা", en: "Student support" },
    title: { bn: "বৃত্তির প্রস্তুতি গুছিয়ে নিন", en: "Organize your scholarship preparation" },
    description: { bn: "যোগ্যতা বোঝা, প্রয়োজনীয় কাগজের তালিকা করা এবং আবেদন-পরিকল্পনা সাজাতে সাহায্য নিন।", en: "Get help understanding eligibility, organizing document checklists, and planning an application." },
    sections: [
      { heading: { bn: "যোগ্যতার শর্ত মিলিয়ে দেখুন", en: "Check the eligibility rules" }, body: { bn: "প্রতিটি বৃত্তির সর্বশেষ শর্ত, সময়সীমা ও পরিমাণ মূল সরকারি বা প্রতিষ্ঠানের উৎসে যাচাই করুন।", en: "Verify the latest criteria, deadlines, and award amounts with the official institution." } },
      { heading: { bn: "প্রস্তুতির তালিকা করুন", en: "Make a preparation list" }, body: { bn: "শিক্ষাগত নথি, পরিচয়পত্র, সুপারিশ ও প্রবন্ধের খসড়ার জন্য আলাদা ধাপ লিখে রাখুন।", en: "Track academic records, identification, references, and essay drafts as separate steps." } },
      { heading: { bn: "আবেদন নিজে যাচাই করুন", en: "Review the application yourself" }, body: { bn: "জমা দেওয়ার আগে সব তথ্য ও সংযুক্তি নিজে পরীক্ষা করুন। DSAI আবেদন জমা দেয় না।", en: "Check every field and attachment before submission. DSAI does not submit applications for you." } },
    ],
  },
  "/plans": {
    eyebrow: { bn: "ব্যবহার ও খরচ", en: "Usage and costs" },
    title: { bn: "খরচ বুঝে তারপর এগোন", en: "Understand costs before continuing" },
    description: { bn: "এই preview-তে কোনো subscription বা payment checkout চালু নেই। AI উত্তর তৈরির আগে ব্যবহার-সম্মতি দেখানো হয়।", en: "This preview does not activate subscriptions or payment checkout. AI replies require a usage-consent check first." },
    sections: [
      { heading: { bn: "AI ব্যবহার", en: "AI usage" }, body: { bn: "AI উত্তর hosted service-এর ব্যবহারসীমা বা খরচ ব্যবহার করতে পারে। পাঠানোর আগে সম্মতি দিন।", en: "AI replies may use hosted-service quota or incur usage. Confirm before sending a request." } },
      { heading: { bn: "বাইরের provider", en: "External providers" }, body: { bn: "কোনো বাইরের paid provider ব্যবহার করার আগে তার billing শর্ত আলাদা করে দেখুন।", en: "Review a provider's billing terms separately before using a paid external service." } },
      { heading: { bn: "কোনো স্বয়ংক্রিয় চার্জ নয়", en: "No automatic charges" }, body: { bn: "কোনো payment method বা subscription এখানে স্বয়ংক্রিয়ভাবে চালু করা হয়নি।", en: "No payment method or subscription is activated automatically here." } },
    ],
  },
  "/about": {
    eyebrow: { bn: "DSAI সম্পর্কে", en: "About DSAI" },
    title: { bn: "বাংলায় কাজে লাগুক AI", en: "AI that works in Bengali" },
    description: { bn: "DSAI জটিল তথ্য বোঝা, খসড়া তৈরি এবং পরবর্তী কাজ গুছিয়ে নেওয়ার একটি বাংলা-প্রথম কর্মস্থল।", en: "DSAI is a Bengali-first workspace for understanding information, shaping drafts, and organizing next steps." },
    sections: [
      { heading: { bn: "মানুষ সিদ্ধান্ত নেয়", en: "People make the decisions" }, body: { bn: "AI সহায়তা দিতে পারে, কিন্তু যাচাই, অনুমোদন ও বাস্তব পদক্ষেপ মানুষের হাতে থাকে।", en: "AI can assist, but review, approval, and real-world action remain with people." } },
      { heading: { bn: "সহজ ভাষা, স্পষ্ট সীমা", en: "Plain language, clear limits" }, body: { bn: "প্রয়োজনীয় সহায়তা দিন, অনিশ্চয়তা জানান, এবং ভুলকে সত্য হিসেবে উপস্থাপন করবেন না।", en: "Offer useful help, acknowledge uncertainty, and never present guesses as facts." } },
      { heading: { bn: "বাংলা ও ইংরেজি", en: "Bengali and English" }, body: { bn: "বাংলা দিয়ে শুরু করুন; প্রয়োজন হলে উপরের ভাষা নিয়ন্ত্রণ থেকে English বেছে নিন।", en: "Start in Bengali, or switch to English from the language control above." } },
    ],
  },
  "/privacy": {
    eyebrow: { bn: "গোপনীয়তা", en: "Privacy" },
    title: { bn: "আপনার কাজ আপনার অ্যাকাউন্টে", en: "Your work stays with your account" },
    description: { bn: "এই preview-তে আগের কোনো conversation বা account record আমদানি করা হয়নি। নতুন saved work ব্যক্তিগত account access দিয়ে সুরক্ষিত।", en: "No previous conversation or account records have been imported into this preview. New saved work is protected by account access." },
    sections: [
      { heading: { bn: "কাজ সংরক্ষণ", en: "Saved work" }, body: { bn: "আপনি sign in করলে Workdesk conversation আপনার account-এর সঙ্গে সংরক্ষিত হয়।", en: "When signed in, Workdesk conversations are saved to your account." } },
      { heading: { bn: "AI অনুরোধ", en: "AI requests" }, body: { bn: "আপনি স্পষ্ট সম্মতি দিয়ে Send চাপলে prompt hosted AI service-এ পাঠানো হয়।", en: "A prompt is sent to the hosted AI service only after you confirm usage and choose Send." } },
      { heading: { bn: "পুরোনো তথ্য", en: "Existing information" }, body: { bn: "পুরোনো account এবং application data export-এর অপেক্ষায় আছে; সেগুলো এই preview-তে নেই।", en: "Previous account and application data are pending export and are not present in this preview." } },
    ],
  },
  "/terms": {
    eyebrow: { bn: "ব্যবহারের শর্ত", en: "Terms" },
    title: { bn: "AI সহায়তা ব্যবহার করুন বিচার-বিবেচনায়", en: "Use AI assistance with care" },
    description: { bn: "DSAI ফলাফল তৈরি ও কাজ গুছিয়ে নিতে সহায়তা করে; গুরুত্বপূর্ণ সিদ্ধান্তের একমাত্র ভিত্তি নয়।", en: "DSAI helps draft and organize work; it should not be the sole basis for important decisions." },
    sections: [
      { heading: { bn: "ফল যাচাই করুন", en: "Verify the result" }, body: { bn: "তথ্য, আইন, চিকিৎসা, অর্থ বা সরকারি নিয়মের ক্ষেত্রে মূল উৎসে যাচাই করুন।", en: "Verify factual, legal, medical, financial, and government information with primary sources." } },
      { heading: { bn: "নিজের নিয়ন্ত্রণ রাখুন", en: "Keep control" }, body: { bn: "কোনো খসড়া বা AI পরামর্শ নিজে পর্যালোচনা না করে জমা বা পাঠাবেন না।", en: "Do not submit or send a draft or AI suggestion without reviewing it yourself." } },
      { heading: { bn: "ব্যবহার-সম্মতি", en: "Usage consent" }, body: { bn: "AI উত্তর তৈরির আগে ব্যবহার-সম্মতি প্রয়োজন; বাইরের provider-এর আলাদা শর্ত থাকতে পারে।", en: "AI replies require usage consent; external providers may have separate terms." } },
    ],
  },
  "/safety": {
    eyebrow: { bn: "নিরাপদ ব্যবহার", en: "Safety" },
    title: { bn: "AI-কে সহকারী রাখুন, সিদ্ধান্তদাতা নয়", en: "Keep AI as an assistant, not a decision-maker" },
    description: { bn: "AI উত্তর ভুল, পুরোনো বা অসম্পূর্ণ হতে পারে—বিশেষ করে গুরুত্বপূর্ণ বিষয়ে।", en: "AI responses can be wrong, outdated, or incomplete, especially on consequential topics." },
    sections: [
      { heading: { bn: "গুরুত্বপূর্ণ তথ্য যাচাই", en: "Verify important information" }, body: { bn: "তারিখ, নিয়ম, যোগ্যতা ও যোগাযোগের তথ্য মূল উৎসে মিলিয়ে নিন।", en: "Check dates, requirements, eligibility, and contacts with the original source." } },
      { heading: { bn: "সংবেদনশীল তথ্য দেবেন না", en: "Do not share sensitive information" }, body: { bn: "পাসওয়ার্ড, আর্থিক তথ্য, পরিচয়পত্র নম্বর বা গোপন নথি prompt-এ লিখবেন না।", en: "Do not put passwords, financial details, identity numbers, or confidential documents in prompts." } },
      { heading: { bn: "পেশাদার পরামর্শ নিন", en: "Seek qualified advice" }, body: { bn: "আইন, চিকিৎসা বা আর্থিক সিদ্ধান্তে যোগ্য পেশাদার বা সরকারি সেবার সঙ্গে কথা বলুন।", en: "For legal, medical, or financial decisions, consult a qualified professional or official service." } },
    ],
  },
  "/security": {
    eyebrow: { bn: "নিরাপত্তা", en: "Security" },
    title: { bn: "অ্যাকাউন্টভিত্তিক ব্যক্তিগত কাজ", en: "Private work tied to your account" },
    description: { bn: "Cloud access rules আলাদা account-এর saved workspace ও message আলাদা রাখে।", en: "Cloud access rules keep each account's saved workspaces and messages private." },
    sections: [
      { heading: { bn: "ইমেইল যাচাই", en: "Email verification" }, body: { bn: "নতুন account-এ sign in করার আগে email confirmation প্রয়োজন।", en: "New accounts must confirm their email before signing in." } },
      { heading: { bn: "ভূমিকা যাচাই", en: "Role checks" }, body: { bn: "প্রশাসনিক role browser-এ নয়, সুরক্ষিত server-side access-এ যাচাই করা হয়।", en: "Administrative roles are verified on the server, not trusted from browser state." } },
      { heading: { bn: "ফাইল নিরাপত্তা", en: "File safety" }, body: { bn: "Malware scan সংযোগ প্রস্তুত না হওয়ায় file upload preview-তে বন্ধ রাখা হয়েছে।", en: "File uploads remain off in the preview until malware-scanning is connected." } },
    ],
  },
  "/contact": {
    eyebrow: { bn: "যোগাযোগ", en: "Contact" },
    title: { bn: "DSAI দলের সঙ্গে যোগাযোগ করুন", en: "Contact the DSAI team" },
    description: { bn: "প্রশ্ন, মতামত বা নিরাপত্তা-সংক্রান্ত বিষয়ে ইমেইল করুন।", en: "Send questions, feedback, or security concerns by email." },
    sections: [
      { heading: { bn: "ইমেইল", en: "Email" }, body: { bn: "info@banglarvoice24news.com", en: "info@banglarvoice24news.com" } },
      { heading: { bn: "ব্যবহারকারীর নিয়ন্ত্রণ", en: "User control" }, body: { bn: "কোনো বাইরের provider, payment বা account migration নিশ্চিত না হলে আমরা সেটিকে চালু বলে দাবি করি না।", en: "We do not claim a provider, payment, or account migration is active until it has been verified." } },
      { heading: { bn: "নিরাপত্তা প্রতিবেদন", en: "Security reports" }, body: { bn: "অ্যাকাউন্টের পাসওয়ার্ড বা গোপন key ইমেইলে পাঠাবেন না।", en: "Never send account passwords or secret keys by email." } },
    ],
  },
} as const satisfies Record<string, DSAIPageContent>;

export type DSAIPageKey = keyof typeof DSAI_PAGES;

export function pageHead(path: DSAIPageKey) {
  const page = DSAI_PAGES[path];
  const title = `${page.title.bn} | DSAI`;
  return {
    meta: [
      { title },
      { name: "description", content: page.description.bn },
      { property: "og:title", content: title },
      { property: "og:description", content: page.description.bn },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  };
}
