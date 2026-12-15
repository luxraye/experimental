import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useCallback, useEffect, useState } from "react";
import { AppShell } from "@/components/lg/Shell";
import { WorkspaceEmptyState } from "@/components/lg/WorkspaceEmptyState";
import { getMyFarmerProfile } from "@/lib/farmer-profiles.functions";
import { useSession } from "@/lib/use-session";

export const Route = createFileRoute("/farmer/")({
  head: () => ({
    meta: [{ title: "Farmer workspace — LocalGrow" }, { name: "robots", content: "noindex" }],
  }),
  component: FarmerHome,
});

function FarmerHome() {
  const { userId } = useSession();
  const loadProfile = useServerFn(getMyFarmerProfile);
  const [profile, setProfile] = useState<Awaited<ReturnType<typeof loadProfile>>>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const refreshProfile = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      setProfile(await loadProfile());
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not load your farm profile.");
    } finally {
      setLoading(false);
    }
  }, [loadProfile]);

  useEffect(() => {
    if (userId) void refreshProfile();
  }, [userId, refreshProfile]);

  return (
    <AppShell
      role="farmer"
      title="Farmer workspace"
      subtitle="Your farm information and next steps."
    >
      {error ? (
        <section className="card-surface p-5">
          <p role="alert" className="text-sm text-destructive">
            {error}
          </p>
          <button
            type="button"
            className="mt-3 min-h-10 rounded-lg border px-3 text-sm font-medium hover:bg-muted"
            onClick={() => void refreshProfile()}
          >
            Try again
          </button>
        </section>
      ) : loading ? (
        <p role="status" className="text-sm text-muted-foreground">
          Loading your farm profile…
        </p>
      ) : !profile ? (
        <WorkspaceEmptyState
          title="No farm profile is connected"
          description="Your account is ready, but an administrator has not linked a farmer record yet. Contact LocalGrow support if you believe this is a mistake."
        />
      ) : (
        <section className="card-surface p-5" aria-labelledby="farm-profile-title">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 id="farm-profile-title" className="font-display text-xl font-semibold">
                {profile.name}
              </h2>
              <p className="mt-1 font-mono text-xs text-muted-foreground">
                LocalGrow farmer ID · {profile.farmerId}
              </p>
            </div>
            <span className="rounded-full bg-leaf-soft px-3 py-1 text-xs font-semibold text-secondary-foreground">
              Linked profile
            </span>
          </div>
          <dl className="mt-5 grid gap-x-6 gap-y-4 sm:grid-cols-2 lg:grid-cols-3">
            <ProfileField label="Email" value={profile.email} />
            <ProfileField label="Phone" value={profile.phone} />
            <ProfileField
              label="Location"
              value={[profile.location, profile.district].filter(Boolean).join(" · ")}
            />
            <ProfileField label="Crops" value={profile.crops.join(", ")} />
            <ProfileField label="Programme" value={profile.programme} />
            <ProfileField label="Contact channel" value={profile.channel} />
            <ProfileField label="Plots" value={profile.plots?.toString()} />
            <ProfileField label="Water source" value={profile.waterSource} />
            <ProfileField
              label="Land held"
              value={profile.totalLandHeldHa === null ? null : `${profile.totalLandHeldHa} ha`}
            />
            <ProfileField
              label="Actively cultivated"
              value={
                profile.activelyCultivatedHa === null ? null : `${profile.activelyCultivatedHa} ha`
              }
            />
          </dl>
        </section>
      )}
    </AppShell>
  );
}

function ProfileField({ label, value }: { label: string; value: string | null | undefined }) {
  return (
    <div>
      <dt className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
        {label}
      </dt>
      <dd className="mt-1 text-sm">{value || "Not recorded"}</dd>
    </div>
  );
}
