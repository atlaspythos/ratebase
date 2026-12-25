/**
 * RateBase Configuration
 * Customize this file with your own domain, affiliate links, or digital product URLs
 * without touching the calculator logic in app.js.
 */
window.RATEBASE_CONFIG = {
  siteName: "RateBase",
  siteUrl: "https://atlaspythos.github.io/ratebase",

  // Optional banner/link for your own digital product (e.g., Gumroad/Payhip invoice & proposal kit).
  // Set `enabled: true` and replace `url` with your real storefront link once published.
  digitalProduct: {
    enabled: true,
    badge: "Template Pack",
    title: "Freelance Proposal & Invoice Kit",
    description:
      "Editable 3-tier proposal, auto-calculating invoice, 8 client email scripts, scope checklist, and tax tracker.",
    ctaLabel: "Get the kit",
    url: "https://auringer.gumroad.com/l/juzkcu"
  },

  // Set `enabled: true` once you add approved AdSense or sponsor HTML in index.html
  showSponsorSlot: false,

  // Helpful resources shown below the FAQ.
  // Replace `url` values with your own approved affiliate links as you join partner programs.
  resources: [
    {
      category: "Taxes",
      name: "IRS Self-Employed Tax Center",
      summary: "Official guidance on quarterly estimated taxes, deductions, and Schedule C.",
      url: "https://www.irs.gov/businesses/small-businesses-self-employed/self-employed-individuals-tax-center",
      cta: "View guide",
      affiliate: false
    },
    {
      category: "Invoicing",
      name: "Wave Accounting",
      summary: "Free starter invoicing and basic bookkeeping built for solo freelancers.",
      url: "https://www.waveapps.com/",
      cta: "Explore Wave",
      affiliate: false
    },
    {
      category: "Accounting",
      name: "FreshBooks",
      summary: "Time tracking, client proposals, recurring invoices, and expense categorization.",
      url: "https://www.freshbooks.com/",
      cta: "Explore FreshBooks",
      affiliate: false
    }
  ]
};
