import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  Building2,
  Cable,
  ClipboardCheck,
  Database,
  Eye,
  Handshake,
  ShieldCheck,
  Settings,
  ShoppingCart,
  Sprout,
  Store,
} from "lucide-react";
import { BaitsApiPlaceholder } from "@/components/lg/Compliance";
import { BrandLockup } from "@/components/lg/Brand";
import { PhotoPanel } from "@/components/lg/PhotoPanel";
import { FARMERS, PRODUCTION, REQUIREMENTS, metCount } from "@/data/mock";
import { MATCHES } from "@/data/segments";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { title: "LocalGrow — Agricultural data, routed with proof" },
      {
        name: "description",
        content:
          "Agricultural readiness, market coordination, and traceable data routing for Botswana horticulture.",
      },
      { property: "og:title", content: "LocalGrow — Agricultural data, routed with proof" },
      {
        property: "og:description",
        content:
          "Explore LocalGrow workspaces and a sample workflow for agricultural data mapping, validation, and routing.",
      },
    ],
  }),
  component: Landing,
});

const HOME_ROUTE_STAGES = [
  {
    label: "Source",
    detail: "CSV sources provide fields for national observations and production cycles.",
  },
  {
    label: "Map",
    detail:
      "Incoming headers are matched to explicit fields; operators can inspect and adjust the mapping.",
  },
  {
    label: "Check",
    detail:
      "Rows are normalized and checked. Invalid or incomplete rows remain visible with review reasons.",
  },
  {
    label: "Output",
    detail: "Route approved aggregates to authorized views with source lineage.",
  },
] as const;

const ROLES = [
  {
    to: "/farmer",
    icon: Sprout,
    title: "Farmer",
    who: "Messages and harvest updates",
    text: "See readiness gaps and the next step toward a buyer.",
  },
  {
    to: "/buyer",
    icon: ShoppingCart,
    title: "Buyer / Procurement",
    who: "Requirements and matching",
    text: "Set clear specifications and understand where supply fits.",
  },
  {
    to: "/institution",
    icon: Building2,
    title: "Partnering Institutions",
    who: "Portfolio and support activity",
    text: "Review farmer progress and programme signals.",
  },
  {
    to: "/officer",
    icon: ClipboardCheck,
    title: "Extension Officer",
    who: "Field assessment and onboarding",
    text: "Record progress and make readiness actions visible.",
  },
  {
    to: "/marketplace",
    icon: Store,
    title: "Marketplace / Aggregator",
    who: "Harvest Window",
    text: "See upcoming harvests and coordinate directly with farmers.",
  },
  {
    to: "/switchboard",
    icon: Cable,
    title: "Data Switchboard",
    who: "Operator console",
    text: "Map, validate and route records with traceable provenance.",
  },
  {
    to: "/admin",
    icon: Settings,
    title: "Admin",
    who: "System view",
    text: "Manage users, roles, configuration and audit history.",
  },
] as const;

const ROUTE_STEPS = [
  {
    title: "Receive",
    body: "Keep the original file, source and ownership visible.",
  },
  {
    title: "Map",
    body: "Connect source columns to an explicit shared contract.",
  },
  {
    title: "Validate",
    body: "Hold bad rows with reasons; let good rows be reviewed.",
  },
  {
    title: "Route",
    body: "Publish only approved outputs to authorized views.",
  },
];

function Landing() {
  const [activeStage, setActiveStage] = useState(0);
  const ready = FARMERS.filter(
    (farmer) => farmer.readiness === "buyer_ready" || farmer.readiness === "verified",
  ).length;
  const volume = PRODUCTION.reduce((sum, cycle) => sum + cycle.volumeKg, 0);

  return (
    <main className="lg-public-page lg-home-redesign">
      <header className="lg-public-nav">
        <Link to="/" aria-label="LocalGrow home">
          <BrandLockup />
        </Link>
        <span className="lg-public-status">Agricultural data relay</span>
        <nav className="lg-public-nav-links" aria-label="Main navigation">
          <Link to="/demo">Switchboard</Link>
          <Link to="/partner-discovery" aria-label="Partner questions">
            <span className="lg-home-nav-full">Partner questions</span>
            <span className="lg-home-nav-compact">Questions</span>
          </Link>
          <Link to="/farmer" className="lg-nav-cta" aria-label="Open the platform">
            <span className="lg-home-nav-full">Open the platform</span>
            <span className="lg-home-nav-compact">Open app</span>
            <ArrowUpRight size={14} aria-hidden="true" />
          </Link>
        </nav>
      </header>

      <section className="lg-home-hero">
        <div className="lg-home-hero-copy">
          <h1>
            Field data.
            <br />
            <span>Clear routes.</span>
          </h1>
          <p>
            LocalGrow makes agricultural readiness easier to act on and gives every data hand-off a
            visible path—from source record to reviewed, permitted use.
          </p>
          <div className="lg-home-hero-actions">
            <Link to="/demo" className="lg-button lg-button--signal">
              Trace a sample batch <ArrowRight size={16} aria-hidden="true" />
            </Link>
            <Link to="/farmer" className="lg-button lg-button--outline">
              Explore a platform view <ArrowUpRight size={15} aria-hidden="true" />
            </Link>
          </div>
          <p className="lg-home-hero-note">
            Sample records only · no live Statistics Botswana feed or partner data.
          </p>
        </div>
        <article className="lg-home-route-card" aria-label="Data route overview">
          <figure className="lg-home-route-photo">
            <img
              src="/images/harvest-hands.webp"
              alt="Workers carrying harvested produce through a crop field"
              fetchPriority="high"
              loading="eager"
              decoding="async"
            />
            <figcaption>Harvested produce moves toward market.</figcaption>
          </figure>
          <div className="lg-home-route-content">
            <div className="lg-home-route-heading">
              <div>
                <p>Source-to-output workflow</p>
                <h2>One route, four visible gates</h2>
              </div>
              <span className="lg-home-route-badge">Four stages</span>
            </div>
            <div className="lg-home-stage-list" role="group" aria-label="Sample route stages">
              {HOME_ROUTE_STAGES.map((stage, index) => (
                <button
                  type="button"
                  key={stage.label}
                  aria-pressed={activeStage === index}
                  onClick={() => setActiveStage(index)}
                  className={activeStage === index ? "is-selected" : ""}
                >
                  <span>{index + 1}</span>
                  {stage.label}
                </button>
              ))}
            </div>
            <p className="lg-home-route-detail" aria-live="polite">
              {HOME_ROUTE_STAGES[activeStage]?.detail ??
                "Select a stage to inspect the data route."}
            </p>
          </div>
        </article>
      </section>

      <div className="lg-home-meta" aria-label="Platform capabilities">
        <div className="lg-home-meta-item">
          <Database size={17} aria-hidden="true" />
          <span>Versioned data contracts</span>
        </div>
        <div className="lg-home-meta-item">
          <ShieldCheck size={17} aria-hidden="true" />
          <span>Requirement-based readiness</span>
        </div>
        <div className="lg-home-meta-item">
          <Handshake size={17} aria-hidden="true" />
          <span>Direct farmer–buyer coordination</span>
        </div>
        <div className="lg-home-meta-item">
          <Eye size={17} aria-hidden="true" />
          <span>Source lineage and review</span>
        </div>
      </div>

      <section className="lg-home-section">
        <div className="lg-home-section-heading">
          <h2>One relay. Many sources, many destinations.</h2>
          <p>
            Map source records to shared contracts, validate quality and route approved outputs with
            provenance.
          </p>
        </div>
        <ol className="lg-route-steps">
          {ROUTE_STEPS.map((step, index) => (
            <li className="lg-route-step" key={step.title}>
              <span className="lg-route-step-index">{String(index + 1).padStart(2, "0")}</span>
              <h3>{step.title}</h3>
              <p>{step.body}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="lg-home-section pt-0">
        <dl className="lg-ledger-band">
          <h2>Portfolio snapshot</h2>
          {[
            ["Farmers", `${FARMERS.length}`],
            ["Buyer fit", `${ready}`],
            ["Forward supply", `${(volume / 1000).toFixed(1)} t`],
            ["Requirements", `${REQUIREMENTS.length}`],
          ].map(([label, value]) => (
            <div key={label} className="lg-ledger-stat">
              <dt>{label}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
        <p className="mt-2 text-right text-xs text-muted-foreground">
          Sample values · {MATCHES.length} requirement-specific assessments
        </p>
      </section>

      <section className="lg-home-section">
        <div className="lg-image-story">
          <PhotoPanel
            src="/images/grower-at-work.webp"
            alt="A grower tending a mixed vegetable plot"
            caption="A grower tending a mixed vegetable plot."
          />
          <div className="lg-image-story-copy">
            <h2>Readiness should feel like a next step, not a mystery.</h2>
            <p>
              Farmers, buyers, extension officers and institutions see different parts of the same
              coordination problem. Requirements, gaps and evidence stay connected to the decisions
              each role needs to make.
            </p>
            <Link to="/buyer/matching" className="lg-inline-link">
              See requirement-specific matching <ArrowRight size={15} aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>

      <section className="lg-home-section pt-0">
        <div className="lg-home-gallery">
          <PhotoPanel
            src="/images/field-rows.webp"
            alt="Aerial view of parallel cultivated crop rows"
            caption="Cultivated crop rows viewed from above."
          />
          <div className="lg-home-gallery-side">
            <PhotoPanel
              src="/images/lettuce-crate.webp"
              alt="Fresh greens being placed into a produce crate"
              caption="Fresh greens packed for market."
            />
            <div className="lg-home-gallery-note">
              <h3>A route you can inspect.</h3>
              <p>
                Follow one sample batch through source headers, mapping, validation and output
                review.
              </p>
              <Link to="/demo" className="lg-inline-link">
                Open the switchboard walkthrough <ArrowRight size={15} aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="lg-home-section">
        <div className="lg-role-directory">
          <div className="lg-role-directory-intro">
            <h2>Different roles. One connected picture.</h2>
            <p>
              Explore the workspaces for readiness, buyer matching, field activity and data routing.
            </p>
            <BaitsApiPlaceholder />
          </div>
          <nav className="lg-role-list" aria-label="Choose a platform view">
            {ROLES.map((role) => (
              <Link to={role.to} className="lg-role-link" key={role.to}>
                <span className="lg-role-link-icon">
                  <role.icon size={16} aria-hidden="true" />
                </span>
                <span>
                  <span className="lg-role-link-title">{role.title}</span>
                  <span className="lg-role-link-who">{role.who}</span>
                  <span className="lg-role-link-description">{role.text}</span>
                </span>
                <ArrowRight className="lg-role-link-arrow" size={17} aria-hidden="true" />
              </Link>
            ))}
          </nav>
        </div>
      </section>

      <section className="lg-home-section pt-0">
        <div className="lg-partner-cta">
          <div>
            <h2>Start with the hand-off, not assumptions.</h2>
            <p>
              A useful first pilot aligns ownership, schema, geography, identifiers, refresh cadence
              and permitted outputs.
            </p>
            <div className="lg-home-hero-actions">
              <Link to="/partner-discovery" className="lg-button lg-button--signal">
                Open partner questions <ArrowRight size={16} aria-hidden="true" />
              </Link>
              <Link to="/demo" className="lg-button lg-button--outline">
                Explore the walkthrough <ArrowUpRight size={15} aria-hidden="true" />
              </Link>
            </div>
          </div>
          <PhotoPanel
            src="/images/lettuce-crate.webp"
            alt="Crate of fresh leafy produce"
            caption="Fresh leafy produce prepared for delivery."
          />
        </div>
      </section>

      <footer className="lg-public-footer">
        <BrandLockup compact />
        <p>LocalGrow coordinates agricultural readiness and data hand-offs.</p>
        <p>Partner discovery: Statistics Botswana · NARDI</p>
      </footer>
    </main>
  );
}
