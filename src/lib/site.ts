// Single source of truth for navigation, so header, mobile drawer, footer and sitemap stay in sync.
export const SITE_URL = "https://adept-tech.us";

export type NavLink = { label: string; href: string };

export const SERVICE_GROUPS: { title: string; links: NavLink[] }[] = [
  {
    title: "AI & Integrations",
    links: [
      { label: "Cognitive AI & Model Orchestration", href: "/index.php/cognitive-ai-model-orchestration/" },
      { label: "Contact Center Intelligence & Telephony", href: "/index.php/contact-center-intel-tele/" },
      { label: "Enterprise Automation & iPaaS", href: "/index.php/enterprise-automation-ipaas/" },
    ],
  },
  {
    title: "Engineering & Development",
    links: [
      { label: "Full-Stack Product Engineering", href: "/index.php/full-stack-product-engineering/" },
      { label: "Enterprise Web & Application Development", href: "/index.php/enterprise-web-app-development/" },
      { label: "DevOps & Cloud Infrastructure", href: "/index.php/devops-cloud-infrastructure/" },
    ],
  },
  {
    title: "Other Dedicated Services",
    links: [
      { label: "OKR Strategy & Execution Coaching", href: "/index.php/okr-strategy-execution-coaching/" },
      { label: "24/7 Platform Reliability & QA", href: "/index.php/24-7-platform-reliability-qa/" },
      { label: "Financial services", href: "/index.php/financial-services-2/" },
    ],
  },
];

export const TOP_LINKS: NavLink[] = [
  { label: "About Us", href: "/index.php/about-us/" },
  { label: "Contact Us", href: "/index.php/contact-us/" },
];

export const FOOTER_COLUMNS: { title: string; links: NavLink[]; logo?: boolean }[] = [
  {
    title: "Engineering",
    logo: true,
    links: [
      { label: "Full-Stack Product Engineering", href: "/index.php/full-stack-product-engineering/" },
      { label: "24/7 Platform Reliability & QA", href: "/index.php/24-7-platform-reliability-qa/" },
      { label: "Enterprise Web & App Development", href: "/index.php/enterprise-web-app-development/" },
      { label: "Enterprise Automation & iPaaS", href: "/index.php/enterprise-automation-ipaas/" },
    ],
  },
  {
    title: "Operations",
    links: [
      { label: "Contact Center Intelligence & Telephony", href: "/index.php/contact-center-intel-tele/" },
      { label: "Cognitive AI & Model Orchestration", href: "/index.php/cognitive-ai-model-orchestration/" },
      { label: "DevOps & Cloud Infrastructure", href: "/index.php/devops-cloud-infrastructure/" },
      { label: "OKR Strategy & Execution Coaching", href: "/index.php/okr-strategy-execution-coaching/" },
    ],
  },
  {
    title: "Company",
    links: [
      { label: "About Us", href: "/index.php/about-us/" },
      { label: "Careers", href: "/index.php/careers/" },
      { label: "Contact", href: "/index.php/contact-us/" },
    ],
  },
];

export const HUBS: { name: string; place: string; flag: string }[][] = [
  [
    { name: "United States (HQ)", place: "San Francisco, CA", flag: "/assets/1f1fa-1f1f8-8ae4f182.svg" },
    { name: "India", place: "Bengaluru, KA", flag: "/assets/1f1ee-1f1f3-8d48b734.svg" },
    { name: "Sri Lanka", place: "Colombo, WP", flag: "/assets/1f1f1-1f1f0-e29a8c7a.svg" },
  ],
  [
    { name: "Brazil", place: "São Paulo", flag: "/assets/1f1e7-1f1f7-ad37842e.svg" },
    { name: "Colombia", place: "Bogotá", flag: "/assets/1f1e8-1f1f4-4d404894.svg" },
  ],
];

// Every static route, used by the sitemap and link checks.
export const ROUTES = [
  "/",
  ...SERVICE_GROUPS.flatMap((g) => g.links.map((l) => l.href)),
  "/index.php/about-us/",
  "/index.php/careers/",
  "/index.php/contact-us/",
];
