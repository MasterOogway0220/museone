// All site copy lives here. No em dashes in shipped copy (style rule).

export const nav = [
  { to: '/', label: 'Home' },
  { to: '/services', label: 'Services' },
  { to: '/work', label: 'Work' },
  { to: '/about', label: 'About' },
  { to: '/contact', label: 'Contact' },
]

export const services = [
  {
    id: 'web', title: 'Websites', badge: 'Built from a blank page', scope: 'Custom scope', image: '/img/web.webp',
    body: 'Marketing sites, portfolios and landing pages, designed from scratch and built to load fast on a cheap phone.',
    points: ['Custom design and motion, from a blank page', 'Fast loading, even on budget phones', 'Clean CMS so your team can update pages', 'Accessibility, cross-browser QA and launch on your domain'],
    stack: ['Design', 'Development', 'CMS', 'Performance'],
  },
  {
    id: 'apps', title: 'Web apps', badge: 'Real data, real logins', scope: 'Custom scope', image: '/img/apps.webp',
    body: 'Dashboards, portals and internal tools with real logins, real data and the edge cases thought through.',
    points: ['Dashboards, B2B client portals, CRM and internal tools', 'Real authentication, role-based access, secure APIs', 'Structured databases with edge cases thought through', 'Weekly clickable builds with zero hand-offs'],
    stack: ['React', 'APIs', 'Auth', 'Databases'],
  },
  {
    id: 'native', title: 'Mobile & desktop apps', badge: 'One codebase when it fits', scope: 'Custom scope', image: '/img/native.webp',
    body: 'iOS, Android and desktop apps. One shared codebase when it fits the product, native when it does not.',
    points: ['Cross-platform iOS and Android, or dedicated native builds', 'Desktop apps for Windows and macOS', 'Offline-capable sync, notifications and smooth touch UI', 'Store submission and release pipeline support'],
    stack: ['iOS', 'Android', 'Windows', 'macOS'],
  },
  {
    id: 'seo', title: 'SEO', badge: 'Found by the right people', scope: 'Ongoing or audit', image: '/img/seo.webp',
    body: 'Technical audits, site structure and content that search engines can read, so the right people find you.',
    points: ['Deep technical audits and crawlable site architecture', 'Core Web Vitals tuning and structured schema markup', 'Search-intent content that brings qualified traffic', 'Local SEO and transparent search reporting'],
    stack: ['Audits', 'Core Web Vitals', 'Content', 'Local'],
  },
  {
    id: 'social', title: 'Social media marketing', badge: 'Same look, every channel', scope: 'Monthly growth', image: '/img/social.webp',
    body: 'Content calendars, short videos and campaigns made in the same style as your site, so the brand reads as one.',
    points: ['Content calendars aligned with your website identity', 'Short-form video and reels built to stop the scroll', 'Targeted paid campaigns and creative testing', 'Clear monthly growth and conversion reporting'],
    stack: ['Strategy', 'Reels', 'Ads', 'Reporting'],
  },
]

export type Project = {
  id: string; title: string; client: string; category: 'Website' | 'CRM' | 'ERP'; url: string; urlLabel: string
  shot?: string; logo?: string; tag?: string
  tagline: string; challenge: string; solution: string; modules: string[]; stack: string[]
}

export const projects: Project[] = [
  {
    id: 'kesar-securities', title: 'Kesar Securities', client: 'Financial & investment services', category: 'Website',
    url: 'https://www.kesarsecurities.in', urlLabel: 'kesarsecurities.in', shot: '/img/work-kesar.webp',
    tagline: 'Corporate wealth and broking website presenting investment offerings across equities, mutual funds, IPOs, bonds, currency futures and corporate FDs.',
    challenge: 'Needed a crisp, high-trust digital flagship that clearly organizes multi-asset investment offerings while loading fast for desktop and mobile investors.',
    solution: 'A structured financial website with clear product architecture across equities, mutual funds, IPOs, bonds, currency futures and fixed deposits, backed by clean navigation and direct client inquiry flows.',
    modules: ['Equities & mutual funds showcase', 'IPOs, bonds & corporate FDs', 'Currency futures information hub', 'Fast mobile-first architecture'],
    stack: ['HTML5 / CSS3', 'Responsive UI', 'Technical SEO', 'Performance'],
  },
  {
    id: 'kedar-oak', title: 'Kedar Oak', client: 'SEBI Reg. No. INH000001055', category: 'Website',
    url: 'https://www.kedaroak.in', urlLabel: 'kedaroak.in', shot: '/img/work-kedar.webp',
    tagline: 'Unbiased, research-driven equity strategy and investor education platform for SEBI-registered Research Analyst Kedar D. Oak.',
    challenge: 'Required an authoritative, compliant online presence to communicate disciplined equity research, portfolio review services and investor mentorship without clutter.',
    solution: 'A clean, fast-loading advisory and education site highlighting SEBI registration disclosures, portfolio optimization workflows and structured market workshops covering price action, technical patterns and behavioral finance.',
    modules: ['SEBI RA credentials & disclosures', 'Portfolio review & optimization', 'Investor education & webinars', 'Long-term wealth planning guides'],
    stack: ['Modern web stack', 'Responsive design', 'SEO structure', 'Fast mobile'],
  },
  {
    id: 'kesar-crm', title: 'Kesar Securities CRM', client: 'Kesar Securities Pvt. Ltd.', category: 'CRM',
    url: 'https://www.kesarsecurities.in', urlLabel: 'kesarsecurities.in', logo: '/img/logo-kesar.webp', tag: 'Custom wealth & advisory CRM',
    tagline: 'Client relationship and advisory operations CRM for managing investors across equities, mutual funds, IPOs, bonds and corporate FDs.',
    challenge: 'Managing multi-product client relationships, follow-up schedules and onboarding across spreadsheets created fragmented visibility for relationship advisors.',
    solution: 'A bespoke CRM with real logins, centralized investor profiles, product-wise tracking across equities, mutual funds, bonds and FDs, automated follow-up reminders and role-based advisor views.',
    modules: ['Centralized 360° investor profiles', 'Multi-asset advisory pipeline', 'Onboarding & follow-up automation', 'Role-based access & activity logs'],
    stack: ['React', 'APIs & Auth', 'PostgreSQL', 'Role-based dashboards'],
  },
  {
    id: 'n-pipe-erp', title: 'N-Pipe Solutions ERP', client: 'N-Pipe Solutions Inc. · Est. 1990', category: 'ERP',
    url: 'https://www.n-pipe.com', urlLabel: 'n-pipe.com', logo: '/img/logo-npipe.webp', tag: 'Global industrial piping ERP',
    tagline: 'End-to-end industrial piping ERP for Mumbai-based global stockist N-Pipe Solutions Inc., managing carbon, stainless and alloy steel pipes, fittings and flanges across 32+ countries.',
    challenge: 'Coordinating high-specification pipe stock (ASTM/API seamless, welded, SAW), EN 10204 3.2 mill test certificates and urgent oil, gas and petrochemical export deliveries between the Opera House HQ and the Taloja MIDC-II warehouse demanded strict traceability.',
    solution: 'A tailored industrial ERP uniting multi-grade pipe and flange inventory, heat-number and EN 10204 3.2 MTC tracking, domestic and export dispatch workflows, and live stock visibility across 5,500+ executed orders.',
    modules: ['Steel pipe, fitting & flange inventory', 'EN 10204 3.2 MTC & heat traceability', 'Domestic & global export dispatch', 'Mumbai HQ & Taloja warehouse sync'],
    stack: ['React', 'Node.js APIs', 'Relational database', 'Role-based auth'],
  },
]

export const steps = [
  { title: 'Discover', body: 'We learn the business, the audience and what the project must do. You get a written brief.' },
  { title: 'Design', body: 'Key screens first. You approve the look while changes are still cheap.' },
  { title: 'Build', body: 'Small pieces you can click through every week, not a big reveal at the end.' },
  { title: 'Launch', body: 'Phones, browsers, speed and accessibility checked, then live on your domain.' },
  { title: 'Grow', body: 'SEO, social and updates keep it in front of people after launch day.' },
]

// TODO(user): replace with real names and portraits.
export const crew = [
  { name: 'Member 01', role: 'Design & motion', image: '/img/web.webp', body: 'Designs sites, interfaces and motion systems from a blank page so every screen feels intentional and unmistakable.' },
  { name: 'Member 02', role: 'Engineering', image: '/img/apps.webp', body: 'Builds fast websites, web apps with real logins and data, and iOS, Android, Windows and macOS apps.' },
  { name: 'Member 03', role: 'SEO & social', image: '/img/social.webp', body: 'Runs technical SEO audits, content calendars, reels and campaigns in the exact style of your product.' },
]

export const standards = [
  { title: 'Direct founder access.', body: 'No layers of account-manager telephone. You collaborate directly with the engineers architecting your product.' },
  { title: 'Security & ownership.', body: '100% IP transfer, clean documented repositories, encrypted data flows and zero vendor lock-in.' },
  { title: 'Performance obsessed.', body: 'Every query, interface transition and API endpoint is tuned for instant responsiveness and reliability.' },
  { title: 'Modular scalability.', body: 'Start lean and expand seamlessly. New ERP and CRM modules plug in cleanly.' },
]

export const tools = ['React', 'Node.js', 'PostgreSQL', 'APIs', 'Auth', 'CMS', 'iOS', 'Android', 'Windows', 'macOS', 'Technical SEO', 'Core Web Vitals', 'Reels', 'Ads']

export const faqs = [
  { q: 'Do we own 100% of the source code and IP?', a: 'Yes. Upon milestone completion, all source code, design files, database schemas and cloud infrastructure configurations belong 100% to your company.' },
  { q: 'Can you customize our CRM or ERP to match existing workflows?', a: 'Absolutely. Unlike rigid off-the-shelf SaaS tools, we model your exact approval hierarchies, billing rules and third-party integrations from the ground up.' },
  { q: 'How do you handle post-launch support and scaling?', a: 'Every project includes a 30-day post-launch warranty. Beyond that, we offer flexible monthly SLA retainers for new features, cloud optimization and priority support.' },
  { q: 'Can we start with an MVP and expand into a full platform?', a: 'Yes. We architect every MVP with clean modular boundaries so you can launch fast, validate with users, and add ERP, mobile or automation modules later.' },
]
