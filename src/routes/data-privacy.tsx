import { createFileRoute, Link } from "@tanstack/react-router";
import { PageShell } from "@/components/layout/PageShell";
import { canonicalLink } from "@/lib/seo";

export const Route = createFileRoute("/data-privacy")({
  head: () => ({
    meta: [
      { title: "Data Privacy | Rylestate" },
      {
        name: "description",
        content: "Learn what information Rylestate collects and how to contact us about privacy.",
      },
    ],
    links: [canonicalLink("/data-privacy")],
  }),
  component: DataPrivacyPage,
});

const sections = [
  {
    title: "Information we collect",
    body: "When you create an account, Rylestate stores account details such as your name, email address, phone number, account type, and authentication records. When you use the site, we process the property searches and filters needed to return results, saved searches and alert preferences you choose to save, and support or listing issue reports you submit.",
  },
  {
    title: "Property search and browsing",
    body: "Search terms, locations, filters, and listing identifiers are sent to the services needed to provide the feature you use. Some comparison assumptions and saved-property selections are stored in your browser. Saved searches are stored with your account so you can manage them across sessions. We do not describe ordinary listing views as a personal profile unless a feature explicitly stores that information.",
  },
  {
    title: "Payments and transactions",
    body: "Rylestate uses Stripe for membership and payment flows. The application stores payment status, amount, currency, plan, and payment-provider references needed to show account history and handle confirmations. Payment card details are handled through Stripe; Rylestate does not use its property negotiation feature to initiate a payment.",
  },
  {
    title: "How we use information",
    body: "We use information to operate accounts, authenticate requests, provide search and saved-search features, manage bookings and membership payments, respond to support requests, deliver opted-in listing alerts, protect the service, and improve the operation of Rylestate.",
  },
  {
    title: "Storage and security",
    body: "Application account, property, booking, saved-search, negotiation, and operational records are stored in MongoDB Atlas. Authentication uses password hashes and signed sessions. Uploaded property images are stored by the application in MongoDB-backed object records. No storage system or transmission method can be described as risk-free; contact us if you have a security concern.",
  },
  {
    title: "Service providers and integrations",
    body: "Depending on the feature used, Rylestate connects to Stripe for payments, Resend for email delivery, Apify and property-data providers such as RentCast and Repliers for listing data, Google services for configured search analytics and AI features, and map tile services for map display. Requests to these providers may include the information required to return the requested service. Their own privacy terms apply to data they receive.",
  },
  {
    title: "Cookies, browser storage, and tracking",
    body: "Rylestate uses authentication cookies and browser storage for session tokens, theme preference, and certain locally saved comparison or search preferences. The site also uses the browser's standard network and security mechanisms. We do not claim that every third-party provider operates without its own cookies or tracking; consult that provider's privacy information when using its features.",
  },
  {
    title: "Your choices and privacy requests",
    body: "You can update profile details and manage saved searches in your account. To request access, correction, or deletion of account information, email support@rylestate.com from the address associated with your account and describe your request. We may need to verify account control before making a change.",
  },
  {
    title: "Retention",
    body: "We retain account and feature records while they are needed to provide the service, maintain account and transaction history, resolve disputes, or meet applicable operational requirements. Rylestate does not currently publish a fixed deletion schedule for every record type. You may contact us to request deletion; some transaction or security records may need to be retained for a limited period.",
  },
  {
    title: "Contact",
    body: "For privacy questions or requests, contact support@rylestate.com or write to Menmint LLC, 2438 Industrial Blvd #590, Abilene, TX 79605.",
  },
];

function DataPrivacyPage() {
  return (
    <PageShell
      title="Data Privacy"
      description="How Rylestate handles account, search, listing, and transaction information."
    >
      <article className="mx-auto max-w-4xl space-y-8 pb-14">
        <header className="rounded-3xl border border-border bg-card p-6 sm:p-9">
          <p className="text-xs font-bold uppercase tracking-[.18em] text-primary-light">
            Your information
          </p>
          <h1 className="mt-3 text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
            Data Privacy at Rylestate
          </h1>
          <p className="mt-4 text-sm leading-7 text-muted-foreground">
            We aim to collect and use information for the features you choose to use. This page
            describes the current Rylestate application at a practical level. Provider practices may
            change; we avoid making security or legal-compliance guarantees here.
          </p>
        </header>
        <nav
          aria-label="Data privacy contents"
          className="rounded-2xl border border-border bg-card p-5 sm:p-7"
        >
          <h2 className="font-semibold text-foreground">On this page</h2>
          <ul className="mt-4 grid gap-2 text-sm sm:grid-cols-2">
            {sections.map((section, index) => (
              <li key={section.title}>
                <a
                  className="text-primary-light underline-offset-4 hover:underline"
                  href={`#privacy-${index}`}
                >
                  {section.title}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        {sections.map((section, index) => (
          <section
            id={`privacy-${index}`}
            key={section.title}
            className="scroll-mt-24 rounded-2xl border border-border bg-card p-5 sm:p-7"
          >
            <h2 className="text-xl font-semibold text-foreground">{section.title}</h2>
            <p className="mt-3 text-sm leading-7 text-muted-foreground">{section.body}</p>
          </section>
        ))}
        <p className="text-sm text-muted-foreground">
          Questions?{" "}
          <Link to="/consult" className="text-primary-light underline underline-offset-4">
            Contact Rylestate
          </Link>
          .
        </p>
      </article>
    </PageShell>
  );
}
