import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  Database,
  Eye,
  GitBranch,
  ShieldCheck,
} from "lucide-react";
import { BrandLockup } from "@/components/lg/Brand";

export const Route = createFileRoute("/demo")({
  head: () => ({
    meta: [
      { title: "Data workflow — LocalGrow" },
      {
        name: "description",
        content: "See how LocalGrow structures data intake, review, and authorized outputs.",
      },
    ],
  }),
  component: Demo,
});

const stages = [
  {
    title: "Receive",
    detail: "Keep the original file, source, and ownership visible.",
    icon: Database,
  },
  {
    title: "Map",
    detail: "Connect source columns to an explicit shared data contract.",
    icon: GitBranch,
  },
  {
    title: "Validate",
    detail: "Review quality issues before records can be approved.",
    icon: CheckCircle2,
  },
  {
    title: "Route",
    detail: "Publish only approved outputs to authorized workspaces.",
    icon: ShieldCheck,
  },
];

function Demo() {
  return (
    <main className="lg-public-page lg-home-redesign">
      <header className="lg-public-nav">
        <Link to="/" aria-label="LocalGrow home">
          <BrandLockup />
        </Link>
        <nav className="lg-public-nav-links" aria-label="Main navigation">
          <Link to="/demo" aria-current="page">
            Demo
          </Link>
          <Link to="/switchboard">Switchboard</Link>
          <Link to="/login" className="lg-nav-cta">
            Sign in <ArrowUpRight size={14} aria-hidden="true" />
          </Link>
        </nav>
      </header>

      <section className="lg-home-section">
        <div className="lg-home-section-heading">
          <h1 className="font-display text-4xl font-semibold sm:text-5xl">
            A reviewable route for agricultural data.
          </h1>
          <p>
            This page describes the workflow without loading sample records. No farmer, buyer,
            production, compliance, or national-indicator data is fabricated for the demo.
          </p>
        </div>
        <ol className="lg-route-steps">
          {stages.map(({ title, detail, icon: Icon }) => (
            <li className="lg-route-step" key={title}>
              <span className="lg-role-link-icon">
                <Icon size={16} aria-hidden="true" />
              </span>
              <h2>{title}</h2>
              <p>{detail}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="lg-home-section pt-0">
        <div className="card-surface flex flex-col gap-5 p-6 sm:flex-row sm:items-center sm:justify-between sm:p-8">
          <div className="max-w-2xl">
            <h2 className="font-display text-2xl font-semibold">
              No source records are connected here.
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
              The authenticated Switchboard workspace accepts CSV imports for review. Farmer, buyer,
              and partner data will appear only after a verified source is connected.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link to="/login" className="lg-button lg-button--signal">
              Sign in to your workspace <ArrowRight size={16} aria-hidden="true" />
            </Link>
            <Link to="/" className="lg-button lg-button--outline">
              Return home <Eye size={15} aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>

      <footer className="lg-public-footer">
        <BrandLockup compact />
        <p>Workflow preview · no sample records</p>
      </footer>
    </main>
  );
}
