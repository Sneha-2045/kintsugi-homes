import { createFileRoute } from "@tanstack/react-router";
import { HeroSearch } from "@/components/home/HeroSearch";
import { InvestmentPlatform } from "@/components/home/InvestmentPlatform";
import { HomeDiscovery } from "@/components/home/HomeDiscovery";
import { HomeValueSections } from "@/components/home/HomeValueSections";
import { OpportunityCategories } from "@/components/home/OpportunityCategories";
import { FreshListings } from "@/components/home/FreshListings";
import { RentalListings } from "@/components/home/RentalListings";
import { AgentSpotlight } from "@/components/home/AgentSpotlight";
import { MemberPromo } from "@/components/home/MemberPromo";
import { RentRewardsPromo } from "@/components/home/RentRewardsPromo";
import { PricingSection } from "@/components/home/PricingSection";
import { MembershipComparison } from "@/components/home/MembershipComparison";
import { AudioArticles } from "@/components/home/AudioArticles";
import { AkiyaInfo } from "@/components/home/AkiyaInfo";
import { FAQSection } from "@/components/home/FAQSection";
import { RegionGrid } from "@/components/home/RegionGrid";
import { faqs } from "@/data/faq";
import { canonicalLink } from "@/lib/seo";

const title = "AI Real Estate Investment Intelligence | Rylestate.com";
const description =
  "Discover property listings, compare rental markets, analyze investment assumptions, and research land parcels with Rylestate’s connected real estate tools.";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
    ],
    links: [canonicalLink("/")],
  }),
  component: Home,
});

const faqLd = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: faqs.map((f) => ({
    "@type": "Question",
    name: f.question,
    acceptedAnswer: { "@type": "Answer", text: f.answer },
  })),
};

function Home() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqLd) }}
      />
      <HeroSearch />
      <InvestmentPlatform />
      <RentRewardsPromo />
      <FreshListings />
      <RentalListings />
      <AgentSpotlight />
      <OpportunityCategories />
      <HomeDiscovery />
      <MemberPromo />
      <PricingSection />
      <MembershipComparison />
      <AudioArticles />
      <AkiyaInfo />
      <RegionGrid />
      <HomeValueSections />
      <FAQSection />
    </>
  );
}
