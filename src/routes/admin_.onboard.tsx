import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useCallback, useEffect, useState, type ChangeEvent, type FormEvent } from "react";
import { ZodError } from "zod";
import { AppShell } from "@/components/lg/Shell";
import {
  parseFarmerOnboardingCsv,
  farmerProfileInputSchema,
  type FarmerCsvPreview,
  type FarmerProfileInput,
} from "@/lib/farmer-onboarding";
import {
  linkFarmerAccount,
  listFarmerProfiles,
  saveFarmerProfiles,
  setFarmerProfileStatus,
  unlinkFarmerAccount,
  type FarmerProfile,
} from "@/lib/farmer-profiles.functions";
import { useDashboardRole } from "@/lib/use-dashboard-role";
import { useSession } from "@/lib/use-session";

export const Route = createFileRoute("/admin_/onboard")({
  head: () => ({
    meta: [{ title: "Farmer onboarding — LocalGrow" }, { name: "robots", content: "noindex" }],
  }),
  component: FarmerOnboarding,
});

type FarmerForm = {
  farmerId: string;
  email: string;
  name: string;
  location: string;
  district: string;
  phone: string;
  channel: "" | "Web" | "WhatsApp" | "USSD";
  programme: string;
  crops: string;
  plots: string;
  waterSource: string;
  totalLandHeldHa: string;
  activelyCultivatedHa: string;
};

const EMPTY_FORM: FarmerForm = {
  farmerId: "",
  email: "",
  name: "",
  location: "",
  district: "",
  phone: "",
  channel: "",
  programme: "",
  crops: "",
  plots: "",
  waterSource: "",
  totalLandHeldHa: "",
  activelyCultivatedHa: "",
};

function nullableNumber(value: string) {
  return value.trim() ? Number(value) : null;
}

function errorMessage(cause: unknown, fallback: string) {
  if (cause instanceof ZodError) return cause.issues.map((issue) => issue.message).join(" ");
  return cause instanceof Error ? cause.message : fallback;
}

function formRecord(form: FarmerForm, profile: FarmerProfile | null): FarmerProfileInput {
  return farmerProfileInputSchema.parse({
    farmerId: form.farmerId.trim() || null,
    sourceSystem: profile?.sourceSystem ?? "localgrow_admin",
    sourceRecordId: profile?.sourceRecordId ?? null,
    email: form.email.trim(),
    name: form.name,
    location: form.location,
    district: form.district,
    phone: form.phone,
    channel: form.channel || null,
    programme: form.programme,
    crops: form.crops
      .split(/[;|]/u)
      .map((crop) => crop.trim())
      .filter(Boolean),
    plots: nullableNumber(form.plots),
    waterSource: form.waterSource,
    totalLandHeldHa: nullableNumber(form.totalLandHeldHa),
    activelyCultivatedHa: nullableNumber(form.activelyCultivatedHa),
  });
}

function formFromProfile(profile: FarmerProfile): FarmerForm {
  return {
    farmerId: profile.farmerId,
    email: profile.email ?? "",
    name: profile.name,
    location: profile.location ?? "",
    district: profile.district ?? "",
    phone: profile.phone ?? "",
    channel: profile.channel ?? "",
    programme: profile.programme ?? "",
    crops: profile.crops.join("; "),
    plots: profile.plots?.toString() ?? "",
    waterSource: profile.waterSource ?? "",
    totalLandHeldHa: profile.totalLandHeldHa?.toString() ?? "",
    activelyCultivatedHa: profile.activelyCultivatedHa?.toString() ?? "",
  };
}

function FarmerOnboarding() {
  const { userId } = useSession();
  const { data: dashboardRole } = useDashboardRole(userId);
  const isAdmin = dashboardRole === "admin";
  const listProfiles = useServerFn(listFarmerProfiles);
  const saveProfiles = useServerFn(saveFarmerProfiles);
  const setStatus = useServerFn(setFarmerProfileStatus);
  const linkAccount = useServerFn(linkFarmerAccount);
  const unlinkAccount = useServerFn(unlinkFarmerAccount);

  const [profiles, setProfiles] = useState<FarmerProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [form, setForm] = useState<FarmerForm>(EMPTY_FORM);
  const [editing, setEditing] = useState<FarmerProfile | null>(null);
  const [csvPreview, setCsvPreview] = useState<FarmerCsvPreview | null>(null);
  const [csvFileName, setCsvFileName] = useState("");

  const loadProfiles = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      setProfiles(await listProfiles());
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not load farmer profiles.");
    } finally {
      setLoading(false);
    }
  }, [listProfiles]);

  useEffect(() => {
    void loadProfiles();
  }, [loadProfiles]);

  async function saveRecord(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError("");
    setNotice("");
    try {
      const record = formRecord(form, editing);
      const result = await saveProfiles({ data: { records: [record] } });
      setForm(EMPTY_FORM);
      setEditing(null);
      setNotice(
        result.created
          ? `Farmer record ${result.records[0]?.farmerId} created.`
          : `Farmer record ${result.records[0]?.farmerId} updated.`,
      );
      await loadProfiles();
    } catch (cause) {
      setError(errorMessage(cause, "Could not save this farmer profile."));
    } finally {
      setBusy(false);
    }
  }

  async function importCsv() {
    if (
      !csvPreview ||
      csvPreview.issues.length ||
      csvPreview.rows.some((row) => row.issues.length)
    ) {
      return;
    }
    const records = csvPreview.rows.flatMap((row) => (row.record ? [row.record] : []));
    if (!records.length) return;
    setBusy(true);
    setError("");
    setNotice("");
    try {
      const result = await saveProfiles({ data: { records } });
      setCsvPreview(null);
      setCsvFileName("");
      setNotice(
        `CSV import complete: ${result.created} created and ${result.updated} updated. Review duplicate IDs and source record IDs before retrying.`,
      );
      await loadProfiles();
    } catch (cause) {
      setError(errorMessage(cause, "Could not import these farmer records."));
    } finally {
      setBusy(false);
    }
  }

  async function chooseCsv(event: ChangeEvent<HTMLInputElement>) {
    const file = event.currentTarget.files?.[0];
    setCsvPreview(null);
    setCsvFileName("");
    setError("");
    setNotice("");
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      setError("The CSV is larger than 2 MB. Split it into smaller imports.");
      event.currentTarget.value = "";
      return;
    }
    try {
      const preview = parseFarmerOnboardingCsv(await file.text());
      setCsvPreview(preview);
      setCsvFileName(file.name);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not read this CSV file.");
    }
  }

  async function changeStatus(profile: FarmerProfile, status: "active" | "archived") {
    if (
      status === "archived" &&
      !window.confirm(
        `${profile.farmerId} will stop appearing as an active farm in the production import flow. Continue?`,
      )
    ) {
      return;
    }
    setBusy(true);
    setError("");
    setNotice("");
    try {
      await setStatus({ data: { farmerId: profile.farmerId, status } });
      setNotice(`${profile.farmerId} is now ${status}.`);
      await loadProfiles();
    } catch (cause) {
      setError(errorMessage(cause, "Could not update this farmer's status."));
    } finally {
      setBusy(false);
    }
  }

  async function linkSuggestedAccount(profile: FarmerProfile) {
    if (
      !profile.suggestedUserId ||
      profile.matchingRecordCount !== 1 ||
      !window.confirm(
        `Link the verified account ${profile.suggestedUserEmail} to ${profile.farmerId}?`,
      )
    ) {
      return;
    }
    setBusy(true);
    setError("");
    setNotice("");
    try {
      await linkAccount({
        data: { farmerId: profile.farmerId, userId: profile.suggestedUserId },
      });
      setNotice(`Verified account linked to ${profile.farmerId}.`);
      await loadProfiles();
    } catch (cause) {
      setError(errorMessage(cause, "Could not link this account."));
    } finally {
      setBusy(false);
    }
  }

  async function unlinkFarmer(profile: FarmerProfile) {
    if (!window.confirm(`Unlink the account from ${profile.farmerId}?`)) return;
    setBusy(true);
    setError("");
    setNotice("");
    try {
      await unlinkAccount({ data: { farmerId: profile.farmerId } });
      setNotice(`Account unlinked from ${profile.farmerId}.`);
      await loadProfiles();
    } catch (cause) {
      setError(errorMessage(cause, "Could not unlink this account."));
    } finally {
      setBusy(false);
    }
  }

  function editProfile(profile: FarmerProfile) {
    setEditing(profile);
    setForm(formFromProfile(profile));
    setError("");
    setNotice("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  const canImport =
    Boolean(csvPreview) &&
    !csvPreview?.issues.length &&
    !csvPreview?.rows.some((row) => row.issues.length);

  return (
    <AppShell
      role="admin"
      wide
      title="Farmer onboarding"
      subtitle="Create the LocalGrow farmer record first, then connect a verified account only when the identity match is exact."
    >
      <section className="card-surface mb-5 p-5">
        <h2 className="font-semibold">Identity and account linking</h2>
        <p className="mt-2 max-w-3xl text-sm leading-relaxed text-muted-foreground">
          The LocalGrow farmer ID is the stable link used by production records. Email is only a
          match suggestion: CSV imports do not create login accounts, and an account is linked only
          after an administrator confirms a unique, verified email match.
        </p>
        <a
          className="mt-3 inline-flex min-h-10 items-center text-sm font-medium text-primary underline"
          href="/samples/farmer-onboarding-template.csv"
          download
        >
          Download farmer CSV template
        </a>
      </section>

      {error && (
        <p role="alert" className="mb-5 rounded-lg bg-destructive/10 p-4 text-sm text-destructive">
          {error}
        </p>
      )}
      {notice && (
        <p
          role="status"
          className="mb-5 rounded-lg bg-status-green-soft p-4 text-sm text-status-green"
        >
          {notice}
        </p>
      )}

      <section className="card-surface mb-5 p-5" aria-labelledby="create-farmer-title">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 id="create-farmer-title" className="font-display text-xl font-semibold">
              {editing ? `Edit ${editing.farmerId}` : "Add a farmer"}
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Leave the LocalGrow ID blank to assign one automatically. Only the name is required.
            </p>
          </div>
          {editing && (
            <button
              type="button"
              className="min-h-10 rounded-lg border px-3 text-sm font-medium hover:bg-muted"
              onClick={() => {
                setEditing(null);
                setForm(EMPTY_FORM);
              }}
            >
              Cancel editing
            </button>
          )}
        </div>
        <form onSubmit={(event) => void saveRecord(event)} className="mt-4">
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            <label className="text-sm font-medium">
              Farmer name
              <input
                className="field mt-1.5"
                required
                maxLength={120}
                value={form.name}
                onChange={(event) => setForm({ ...form, name: event.currentTarget.value })}
              />
            </label>
            <label className="text-sm font-medium">
              LocalGrow farmer ID
              <input
                className="field mt-1.5"
                maxLength={64}
                placeholder="Assigned automatically"
                readOnly={Boolean(editing)}
                value={form.farmerId}
                onChange={(event) => setForm({ ...form, farmerId: event.currentTarget.value })}
              />
            </label>
            <label className="text-sm font-medium">
              Email
              <input
                className="field mt-1.5"
                type="email"
                maxLength={254}
                autoComplete="email"
                value={form.email}
                onChange={(event) => setForm({ ...form, email: event.currentTarget.value })}
              />
            </label>
            <label className="text-sm font-medium">
              Location
              <input
                className="field mt-1.5"
                maxLength={120}
                value={form.location}
                onChange={(event) => setForm({ ...form, location: event.currentTarget.value })}
              />
            </label>
            <label className="text-sm font-medium">
              District
              <input
                className="field mt-1.5"
                maxLength={120}
                value={form.district}
                onChange={(event) => setForm({ ...form, district: event.currentTarget.value })}
              />
            </label>
            <label className="text-sm font-medium">
              Phone
              <input
                className="field mt-1.5"
                type="tel"
                maxLength={40}
                value={form.phone}
                onChange={(event) => setForm({ ...form, phone: event.currentTarget.value })}
              />
            </label>
            <label className="text-sm font-medium">
              Signup / contact channel
              <select
                className="field mt-1.5"
                value={form.channel}
                onChange={(event) =>
                  setForm({
                    ...form,
                    channel: event.currentTarget.value as FarmerForm["channel"],
                  })
                }
              >
                <option value="">Not recorded</option>
                <option value="Web">Web</option>
                <option value="WhatsApp">WhatsApp</option>
                <option value="USSD">USSD</option>
              </select>
            </label>
            <label className="text-sm font-medium">
              Programme
              <input
                className="field mt-1.5"
                maxLength={120}
                value={form.programme}
                onChange={(event) => setForm({ ...form, programme: event.currentTarget.value })}
              />
            </label>
            <label className="text-sm font-medium">
              Crops
              <input
                className="field mt-1.5"
                placeholder="Separate crops with semicolons"
                value={form.crops}
                onChange={(event) => setForm({ ...form, crops: event.currentTarget.value })}
              />
            </label>
            <label className="text-sm font-medium">
              Number of plots
              <input
                className="field mt-1.5"
                type="number"
                min={0}
                max={999999}
                step={1}
                value={form.plots}
                onChange={(event) => setForm({ ...form, plots: event.currentTarget.value })}
              />
            </label>
            <label className="text-sm font-medium">
              Water source
              <input
                className="field mt-1.5"
                maxLength={120}
                value={form.waterSource}
                onChange={(event) => setForm({ ...form, waterSource: event.currentTarget.value })}
              />
            </label>
            <label className="text-sm font-medium">
              Total land held (ha)
              <input
                className="field mt-1.5"
                type="number"
                min={0}
                max={999999999.99}
                step="0.01"
                value={form.totalLandHeldHa}
                onChange={(event) =>
                  setForm({ ...form, totalLandHeldHa: event.currentTarget.value })
                }
              />
            </label>
            <label className="text-sm font-medium">
              Actively cultivated (ha)
              <input
                className="field mt-1.5"
                type="number"
                min={0}
                max={999999999.99}
                step="0.01"
                value={form.activelyCultivatedHa}
                onChange={(event) =>
                  setForm({ ...form, activelyCultivatedHa: event.currentTarget.value })
                }
              />
            </label>
          </div>
          <div className="mt-4 flex flex-wrap gap-3">
            <button
              type="submit"
              disabled={busy}
              className="min-h-11 rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {busy ? "Saving…" : editing ? "Save changes" : "Create farmer record"}
            </button>
          </div>
        </form>
      </section>

      <section className="card-surface mb-5 p-5" aria-labelledby="import-farmers-title">
        <h2 id="import-farmers-title" className="font-display text-xl font-semibold">
          Import farmer records
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Preview and validate the full file before saving. Imports are atomic: any invalid row
          holds the entire file.
        </p>
        <label className="mt-4 block max-w-xl text-sm font-medium">
          CSV file (up to 2 MB; maximum 200 records)
          <input
            className="field mt-1.5"
            type="file"
            accept=".csv,text/csv"
            onChange={(event) => void chooseCsv(event)}
          />
        </label>
        {csvFileName && <p className="mt-2 text-xs text-muted-foreground">{csvFileName}</p>}
        {csvPreview && (
          <div className="mt-4">
            {csvPreview.issues.map((message) => (
              <p key={message} role="alert" className="mb-2 text-sm text-destructive">
                {message}
              </p>
            ))}
            <div className="max-h-64 overflow-auto rounded-lg border">
              <table className="w-full min-w-[58rem] text-left text-sm">
                <thead className="sticky top-0 bg-surface">
                  <tr>
                    <th scope="col" className="px-3 py-2">
                      Row
                    </th>
                    <th scope="col" className="px-3 py-2">
                      Farmer ID
                    </th>
                    <th scope="col" className="px-3 py-2">
                      Name
                    </th>
                    <th scope="col" className="px-3 py-2">
                      Email
                    </th>
                    <th scope="col" className="px-3 py-2">
                      Location
                    </th>
                    <th scope="col" className="px-3 py-2">
                      Crops
                    </th>
                    <th scope="col" className="px-3 py-2">
                      Validation
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {csvPreview.rows.map((row) => (
                    <tr key={row.rowNumber} className="border-t align-top">
                      <td className="px-3 py-2">{row.rowNumber}</td>
                      <td className="px-3 py-2 font-mono text-xs">
                        {row.raw["farmerId"]?.trim() || "Assigned on import"}
                      </td>
                      <td className="px-3 py-2">{row.raw["name"] || "—"}</td>
                      <td className="px-3 py-2">{row.raw["email"] || "—"}</td>
                      <td className="px-3 py-2">
                        {[row.raw["location"], row.raw["district"]].filter(Boolean).join(" · ") ||
                          "—"}
                      </td>
                      <td className="px-3 py-2">{row.raw["crops"] || "—"}</td>
                      <td className="px-3 py-2">
                        {row.issues.length ? (
                          <span className="text-destructive">{row.issues.join(" ")}</span>
                        ) : (
                          <span className="text-status-green">Ready</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="mt-3 flex flex-wrap items-center gap-3">
              <p role="status" className="text-sm text-muted-foreground">
                {csvPreview.rows.filter((row) => !row.issues.length).length} of{" "}
                {csvPreview.rows.length} rows ready
              </p>
              <button
                type="button"
                disabled={busy || !canImport}
                onClick={() => void importCsv()}
                className="min-h-10 rounded-lg bg-primary px-4 text-sm font-semibold text-primary-foreground disabled:cursor-not-allowed disabled:opacity-50"
              >
                {busy ? "Importing…" : "Import valid CSV"}
              </button>
              <button
                type="button"
                className="min-h-10 rounded-lg border px-3 text-sm font-medium hover:bg-muted"
                onClick={() => {
                  setCsvPreview(null);
                  setCsvFileName("");
                }}
              >
                Clear preview
              </button>
            </div>
          </div>
        )}
      </section>

      <section className="card-surface overflow-hidden" aria-labelledby="farmer-records-title">
        <div className="flex flex-wrap items-end justify-between gap-3 border-b p-5">
          <div>
            <h2 id="farmer-records-title" className="font-display text-xl font-semibold">
              Farmer records
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              {loading
                ? "Loading records…"
                : `${profiles.length} record${profiles.length === 1 ? "" : "s"}`}
            </p>
          </div>
          <button
            type="button"
            disabled={loading || busy}
            className="min-h-10 rounded-lg border px-3 text-sm font-medium hover:bg-muted disabled:opacity-50"
            onClick={() => void loadProfiles()}
          >
            Refresh
          </button>
        </div>
        {loading ? (
          <p role="status" className="p-5 text-sm text-muted-foreground">
            Loading farmer records…
          </p>
        ) : profiles.length === 0 ? (
          <div className="p-5">
            <p className="font-medium">No farmer records yet</p>
            <p className="mt-1 text-sm text-muted-foreground">
              Add a farmer above or import a CSV to create the stable IDs used by supply records.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[68rem] text-left text-sm">
              <thead className="bg-surface text-xs uppercase tracking-wide text-muted-foreground">
                <tr>
                  <th scope="col" className="px-4 py-3">
                    LocalGrow ID
                  </th>
                  <th scope="col" className="px-4 py-3">
                    Farmer
                  </th>
                  <th scope="col" className="px-4 py-3">
                    Farm details
                  </th>
                  <th scope="col" className="px-4 py-3">
                    Account link
                  </th>
                  <th scope="col" className="px-4 py-3">
                    Status
                  </th>
                  <th scope="col" className="px-4 py-3">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody>
                {profiles.map((profile) => (
                  <tr key={profile.farmerId} className="border-t align-top">
                    <td className="px-4 py-3 font-mono text-xs">{profile.farmerId}</td>
                    <td className="px-4 py-3">
                      <p className="font-medium">{profile.name}</p>
                      <p className="mt-0.5 text-xs text-muted-foreground">
                        {profile.email ?? "No email"}
                      </p>
                    </td>
                    <td className="px-4 py-3 text-xs text-muted-foreground">
                      <p>
                        {[profile.location, profile.district].filter(Boolean).join(" · ") ||
                          "Location not recorded"}
                      </p>
                      <p className="mt-1">{profile.crops.join(", ") || "Crops not recorded"}</p>
                    </td>
                    <td className="px-4 py-3">
                      {profile.linkedUserId ? (
                        <>
                          <p>{profile.linkedUserEmail ?? "Account email unavailable"}</p>
                          <p className="mt-1 text-xs text-status-green">Linked to farmer account</p>
                          {isAdmin && (
                            <button
                              type="button"
                              disabled={busy}
                              className="mt-2 text-xs font-medium text-destructive underline disabled:opacity-50"
                              onClick={() => void unlinkFarmer(profile)}
                            >
                              Unlink account
                            </button>
                          )}
                        </>
                      ) : profile.suggestedUserId && profile.matchingRecordCount === 1 ? (
                        <>
                          <p className="text-xs text-muted-foreground">
                            Verified match: {profile.suggestedUserEmail}
                          </p>
                          {isAdmin && (
                            <button
                              type="button"
                              disabled={busy}
                              className="mt-2 text-xs font-semibold text-primary underline disabled:opacity-50"
                              onClick={() => void linkSuggestedAccount(profile)}
                            >
                              Link this account
                            </button>
                          )}
                        </>
                      ) : profile.matchingRecordCount > 1 ? (
                        <p className="text-xs text-status-amber">
                          Email matches multiple active farmer records; resolve duplicates first.
                        </p>
                      ) : (
                        <p className="text-xs text-muted-foreground">
                          No verified, unlinked account match.
                        </p>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <span className="font-medium capitalize">{profile.status}</span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex flex-wrap gap-x-3 gap-y-2">
                        <button
                          type="button"
                          disabled={busy}
                          className="text-xs font-medium text-primary underline disabled:opacity-50"
                          onClick={() => editProfile(profile)}
                        >
                          Edit
                        </button>
                        {isAdmin && (
                          <button
                            type="button"
                            disabled={busy}
                            className="text-xs font-medium text-primary underline disabled:opacity-50"
                            onClick={() =>
                              void changeStatus(
                                profile,
                                profile.status === "active" ? "archived" : "active",
                              )
                            }
                          >
                            {profile.status === "active" ? "Archive" : "Reactivate"}
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </AppShell>
  );
}
