import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft, ArrowRight, Download, Printer, Trash2 } from "lucide-react";
import { useEffect, useState } from "react";
import { BrandLockup } from "@/components/lg/Brand";
import { PhotoPanel } from "@/components/lg/PhotoPanel";

export const Route = createFileRoute("/partner-discovery")({
  head: () => ({
    meta: [
      { title: "Partner data discovery — LocalGrow" },
      {
        name: "description",
        content:
          "A working questionnaire for discussing agricultural data sources, formats, governance, quality and integration with Statistics Botswana.",
      },
    ],
  }),
  component: PartnerDiscovery,
});

type Answers = Record<string, string>;

const STORAGE_KEY = "localgrow.partner-discovery.answers.v1";

const QUESTION_GROUPS = [
  {
    title: "Data ownership and meaning",
    description: "Start with the datasets and the people accountable for them.",
    questions: [
      {
        id: "datasets",
        label:
          "Which agricultural datasets, indicators or publications could be relevant to a first pilot?",
        hint: "Name the dataset and its owning unit; mark anything that is out of scope.",
      },
      {
        id: "definitions",
        label:
          "Where are the current schema, data dictionary and indicator definitions maintained?",
        hint: "Please describe the source of truth and who can approve a definition change.",
      },
      {
        id: "owners",
        label: "Who should review the data contract and approve a pilot exchange?",
        hint: "Roles or teams are enough. Do not enter personal contact details here.",
      },
    ],
  },
  {
    title: "Structure, place and time",
    description: "These details determine whether two records can be compared safely.",
    questions: [
      {
        id: "granularity",
        label: "What geographic and time granularity is available and permitted?",
        hint: "For example: district, sub-district, year, quarter, month, or reporting period.",
      },
      {
        id: "identifiers",
        label:
          "Which geography, crop, establishment or other identifiers are used, and are crosswalks available?",
        hint: "Describe code systems and versioning. Do not paste personal or farmer-level identifiers.",
      },
      {
        id: "formats",
        label:
          "Which formats and representative non-sensitive sample files can be shared for schema review?",
        hint: "CSV, XLSX, JSON, database views, or other formats; include encoding and delimiter notes if known.",
      },
    ],
  },
  {
    title: "Refresh and data quality",
    description: "Agree how data changes, and what should happen when a row fails a check.",
    questions: [
      {
        id: "cadence",
        label:
          "How often are these datasets refreshed, and what are typical file sizes or row counts?",
        hint: "Note whether delivery is scheduled, event-based, or requested case by case.",
      },
      {
        id: "quality",
        label: "Which validation rules, known limitations or quality thresholds must be preserved?",
        hint: "How are corrections, missing values, revisions and late records represented?",
      },
      {
        id: "exceptions",
        label: "Who investigates rejected rows, and what response or correction loop is preferred?",
        hint: "Include expected acknowledgement, retry, and escalation practices if they exist.",
      },
    ],
  },
  {
    title: "Governance and permitted use",
    description: "The integration must follow each organization's rules, not assume them.",
    questions: [
      {
        id: "classification",
        label: "What classification, privacy, consent, retention or residency rules apply?",
        hint: "Describe requirements or link to a policy; do not enter confidential content.",
      },
      {
        id: "outputs",
        label: "Which outputs may LocalGrow receive, and at what level of aggregation or access?",
        hint: "Clarify publication, internal-use, partner-viewer and suppression requirements.",
      },
      {
        id: "audit",
        label: "What provenance, audit, access logging and retention evidence is required?",
        hint: "Include who needs to review or export the records and how long they are kept.",
      },
    ],
  },
  {
    title: "Connection and pilot success",
    description: "Choose an integration method and a measurable first outcome together.",
    questions: [
      {
        id: "protocol",
        label: "Which exchange methods are supported or preferred for a pilot?",
        hint: "For example: secure file exchange, managed storage, API, or a controlled manual transfer.",
      },
      {
        id: "security",
        label: "What authentication, network, encryption and environment requirements must be met?",
        hint: "Share requirements only; never include passwords, tokens, private keys or endpoint secrets.",
      },
      {
        id: "success",
        label: "What would make a limited pilot useful, safe and worth expanding?",
        hint: "Describe the sample dataset, review steps, expected output and acceptance criteria.",
      },
    ],
  },
] as const;

const QUESTION_COUNT = QUESTION_GROUPS.reduce((count, group) => count + group.questions.length, 0);

function PartnerDiscovery() {
  const [answers, setAnswers] = useState<Answers>({});
  const [storageReady, setStorageReady] = useState(false);
  const [storageMessage, setStorageMessage] = useState("");

  useEffect(() => {
    try {
      const stored = window.localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const parsed: unknown = JSON.parse(stored);
        if (typeof parsed !== "object" || parsed === null || Array.isArray(parsed)) {
          throw new Error("Saved answers are not in the expected format.");
        }
        const restored: Answers = {};
        for (const [key, value] of Object.entries(parsed)) {
          if (typeof value === "string") restored[key] = value;
        }
        setAnswers(restored);
      }
      setStorageMessage("Responses stay in this browser until you export them.");
    } catch (error) {
      setStorageMessage(
        error instanceof Error
          ? `Browser storage could not be read: ${error.message}`
          : "Browser storage could not be read. You can still export your answers.",
      );
    } finally {
      setStorageReady(true);
    }
  }, []);

  useEffect(() => {
    if (!storageReady) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(answers));
    } catch (error) {
      setStorageMessage(
        error instanceof Error
          ? `Answers are only in this page right now: ${error.message}`
          : "Answers are only in this page right now. Export them before leaving.",
      );
    }
  }, [answers, storageReady]);

  const answeredCount = Object.values(answers).filter((answer) => answer.trim().length > 0).length;

  function updateAnswer(questionId: string, value: string) {
    setAnswers((current) => ({ ...current, [questionId]: value }));
  }

  function exportResponses() {
    const payload = {
      document: "LocalGrow partner data discovery questionnaire",
      exportedAt: new Date().toISOString(),
      notice:
        "Discussion draft. Do not include personal data, credentials or confidential records.",
      responses: answers,
    };
    const url = URL.createObjectURL(
      new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" }),
    );
    const link = document.createElement("a");
    link.href = url;
    link.download = "localgrow-partner-data-discovery-responses.json";
    link.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  function clearResponses() {
    if (!window.confirm("Clear all questionnaire responses saved in this browser?")) return;
    setAnswers({});
    try {
      window.localStorage.removeItem(STORAGE_KEY);
      setStorageMessage("Responses cleared from this browser.");
    } catch (error) {
      setStorageMessage(
        error instanceof Error
          ? `Could not clear browser storage: ${error.message}`
          : "Could not clear browser storage.",
      );
    }
  }

  return (
    <main className="lg-public-page">
      <header className="lg-public-nav print:hidden">
        <Link to="/" aria-label="LocalGrow home">
          <BrandLockup />
        </Link>
        <span className="lg-public-status">Partner discovery · local draft</span>
        <Link to="/demo" className="lg-nav-cta">
          <ArrowLeft size={14} aria-hidden="true" /> Back to the walkthrough
        </Link>
      </header>

      <section className="lg-question-hero">
        <div>
          <h1>Start with the hand-off, not assumptions.</h1>
          <p>
            Align ownership, schema, identifiers, geography, refresh cadence and permitted outputs
            for a useful first integration.
          </p>
          <div className="lg-home-hero-actions print:hidden">
            <button
              type="button"
              onClick={() => window.print()}
              className="lg-button lg-button--primary"
            >
              <Printer size={16} aria-hidden="true" /> Print or save as PDF
            </button>
            <a
              href="/documents/statistics-botswana-discovery-questionnaire.md"
              download
              className="lg-button lg-button--outline"
            >
              <Download size={16} aria-hidden="true" /> Download blank questionnaire
            </a>
          </div>
        </div>
        <PhotoPanel
          src="/images/lettuce-crate.webp"
          alt="Fresh leafy produce being placed into a crate"
          caption="Fresh leafy produce packed for delivery."
        />
      </section>

      <div className="lg-question-body">
        <div>
          <div className="mb-8 flex flex-wrap items-center justify-between gap-3 border-b border-border pb-4">
            <p className="text-sm font-semibold">
              {answeredCount} of {QUESTION_COUNT} prompts answered
            </p>
            <p role="status" aria-live="polite" className="text-xs text-muted-foreground">
              {storageMessage}
            </p>
          </div>

          <form onSubmit={(event) => event.preventDefault()}>
            {QUESTION_GROUPS.map((group) => (
              <fieldset key={group.title} className="mb-10 border-0 p-0">
                <legend className="lg-question-group-title">{group.title}</legend>
                <p className="mt-3 text-sm text-muted-foreground">{group.description}</p>
                <div className="mt-5 space-y-7">
                  {group.questions.map((question) => (
                    <div key={question.id}>
                      <label
                        htmlFor={question.id}
                        className="block text-sm font-semibold leading-6"
                      >
                        {question.label}
                      </label>
                      <p
                        id={`${question.id}-hint`}
                        className="mt-1 text-xs leading-5 text-muted-foreground"
                      >
                        {question.hint}
                      </p>
                      <textarea
                        id={question.id}
                        name={question.id}
                        rows={3}
                        value={answers[question.id] ?? ""}
                        onChange={(event) => updateAnswer(question.id, event.currentTarget.value)}
                        aria-describedby={`${question.id}-hint`}
                        className="field mt-3 min-h-24 resize-y leading-6"
                        placeholder="Add notes for discussion…"
                      />
                    </div>
                  ))}
                </div>
              </fieldset>
            ))}
          </form>

          <div className="border-t border-border pt-6 print:hidden">
            <p className="max-w-[72ch] text-sm leading-6 text-muted-foreground">
              No response is sent to LocalGrow or Statistics Botswana. Export the answers and share
              them through an agreed channel. Please do not enter personal data, credentials or
              confidential source records.
            </p>
            <div className="mt-5 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={exportResponses}
                className="inline-flex items-center gap-2 rounded-full bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground transition hover:bg-primary/90"
              >
                <Download className="size-4" aria-hidden="true" /> Export responses
              </button>
              <button
                type="button"
                onClick={clearResponses}
                className="inline-flex items-center gap-2 rounded-full border border-border px-4 py-2.5 text-sm font-semibold text-muted-foreground transition hover:border-destructive hover:text-destructive"
              >
                <Trash2 className="size-4" aria-hidden="true" /> Clear browser responses
              </button>
            </div>
          </div>
        </div>

        <aside className="lg-questionnaire-progress print:hidden">
          <h2 className="font-semibold">Before sharing</h2>
          <strong>
            {answeredCount}/{QUESTION_COUNT}
          </strong>
          <p>Prompts answered · draft stays in this browser</p>
          <div
            className="lg-questionnaire-progress-track"
            role="progressbar"
            aria-label="Questionnaire progress"
            aria-valuemin={0}
            aria-valuemax={QUESTION_COUNT}
            aria-valuenow={answeredCount}
          >
            <span style={{ width: `${(answeredCount / QUESTION_COUNT) * 100}%` }} />
          </div>
          <ul className="mt-3 space-y-3 text-sm leading-6 text-muted-foreground">
            <li>Use roles or team names, not personal contact details.</li>
            <li>Do not paste credentials, private keys or confidential rows.</li>
            <li>All responses remain in this browser until you export them.</li>
          </ul>
          <button
            type="button"
            onClick={() => window.print()}
            className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-primary underline-offset-4 hover:underline"
          >
            Print questionnaire <ArrowRight className="size-4" aria-hidden="true" />
          </button>
        </aside>
      </div>
      <footer className="lg-public-footer print:hidden">
        <BrandLockup compact />
        <p>Discussion guide only · responses are not transmitted to either organization.</p>
      </footer>
    </main>
  );
}
