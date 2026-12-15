import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useCallback, useEffect, useMemo, useState } from "react";
import { AppShell } from "@/components/lg/Shell";
import {
  DASHBOARD_ROLE_LABEL,
  DASHBOARD_ROLE_VALUES,
  type DashboardRole,
} from "@/lib/dashboard-roles";
import {
  listUserProfiles,
  setUserDashboardRole,
  type UserProfile,
} from "@/lib/user-profiles.functions";
import { useSession } from "@/lib/use-session";

export const Route = createFileRoute("/admin")({
  head: () => ({
    meta: [
      { title: "User management — LocalGrow admin" },
      { name: "description", content: "Manage LocalGrow accounts and assigned workspace roles." },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: Admin,
});

function Admin() {
  const listProfiles = useServerFn(listUserProfiles);
  const updateRole = useServerFn(setUserDashboardRole);
  const { userId } = useSession();
  const [profiles, setProfiles] = useState<UserProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [savingId, setSavingId] = useState("");
  const [filter, setFilter] = useState("");
  const [error, setError] = useState("");

  const loadProfiles = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      setProfiles(await listProfiles());
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not load user accounts.");
    } finally {
      setLoading(false);
    }
  }, [listProfiles]);

  useEffect(() => {
    void loadProfiles();
  }, [loadProfiles]);

  const visibleProfiles = useMemo(() => {
    const query = filter.trim().toLowerCase();
    if (!query) return profiles;
    return profiles.filter(
      (profile) =>
        profile.email?.toLowerCase().includes(query) ||
        profile.display_name?.toLowerCase().includes(query),
    );
  }, [filter, profiles]);

  async function changeRole(profile: UserProfile, value: string) {
    const role = DASHBOARD_ROLE_VALUES.find((candidate) => candidate === value);
    if (!role) return;
    setSavingId(profile.user_id);
    setError("");
    try {
      await updateRole({ data: { userId: profile.user_id, role } });
      await loadProfiles();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not update this account's role.");
    } finally {
      setSavingId("");
    }
  }

  return (
    <AppShell
      role="admin"
      wide
      title="User management"
      subtitle="Review existing accounts and assign one workspace role to each."
    >
      <section className="card-surface mb-5 p-5">
        <p className="text-sm leading-relaxed text-muted-foreground">
          Existing Supabase Auth accounts are preserved. Accounts without a role are assigned to the
          farmer workspace; administrators can change roles here.
        </p>
      </section>

      {error && (
        <p role="alert" className="mb-5 rounded-lg bg-destructive/10 p-4 text-sm text-destructive">
          {error}
        </p>
      )}

      <section className="card-surface overflow-hidden" aria-labelledby="user-list-title">
        <div className="flex flex-wrap items-end justify-between gap-4 border-b p-5">
          <div>
            <h2 id="user-list-title" className="font-display text-xl font-semibold">
              Accounts
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              {loading
                ? "Loading accounts…"
                : `${profiles.length} account${profiles.length === 1 ? "" : "s"}`}
            </p>
          </div>
          <label className="w-full max-w-sm text-sm font-medium">
            Filter accounts
            <input
              className="field mt-1.5"
              type="search"
              autoComplete="off"
              placeholder="Name or email"
              value={filter}
              onChange={(event) => setFilter(event.target.value)}
            />
          </label>
        </div>

        {loading ? (
          <p role="status" className="p-5 text-sm text-muted-foreground">
            Loading accounts from Supabase…
          </p>
        ) : profiles.length === 0 ? (
          <p className="p-5 text-sm text-muted-foreground">
            No account profiles are available yet. New sign-ups will appear here.
          </p>
        ) : visibleProfiles.length === 0 ? (
          <p className="p-5 text-sm text-muted-foreground">
            No accounts match that search. Try another name or email.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[42rem] text-left text-sm">
              <thead className="bg-surface text-xs uppercase tracking-wide text-muted-foreground">
                <tr>
                  <th scope="col" className="px-5 py-3 font-semibold">
                    Account
                  </th>
                  <th scope="col" className="px-5 py-3 font-semibold">
                    Workspace role
                  </th>
                  <th scope="col" className="px-5 py-3 font-semibold">
                    Created
                  </th>
                </tr>
              </thead>
              <tbody>
                {visibleProfiles.map((profile) => (
                  <tr key={profile.user_id} className="border-t">
                    <td className="px-5 py-3">
                      <p className="font-medium">{profile.display_name || "Name not provided"}</p>
                      <p className="mt-0.5 text-xs text-muted-foreground">
                        {profile.email || "Email unavailable"}
                      </p>
                    </td>
                    <td className="px-5 py-3">
                      <label className="sr-only" htmlFor={`role-${profile.user_id}`}>
                        Workspace role for {profile.email || profile.user_id}
                      </label>
                      <select
                        id={`role-${profile.user_id}`}
                        className="field max-w-64"
                        value={profile.dashboard_role}
                        disabled={savingId === profile.user_id || profile.user_id === userId}
                        onChange={(event) => void changeRole(profile, event.currentTarget.value)}
                      >
                        {DASHBOARD_ROLE_VALUES.map((role: DashboardRole) => (
                          <option key={role} value={role}>
                            {DASHBOARD_ROLE_LABEL[role === "operator" ? "switchboard" : role]}
                          </option>
                        ))}
                      </select>
                      {profile.user_id === userId && (
                        <p className="mt-1 text-xs text-muted-foreground">
                          Your administrator role is protected.
                        </p>
                      )}
                    </td>
                    <td className="px-5 py-3 text-muted-foreground">
                      {new Date(profile.created_at).toLocaleDateString()}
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
