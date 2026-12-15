import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useCallback, useEffect, useMemo, useState } from "react";
import { FunctionsHttpError } from "@supabase/supabase-js";
import { AppShell } from "@/components/lg/Shell";
import { supabase } from "@/integrations/supabase/client";
import {
  DASHBOARD_ROLE_LABEL,
  DASHBOARD_ROLE_VALUES,
  PROVISIONABLE_ROLE_VALUES,
  type DashboardRole,
  type ProvisionableDashboardRole,
  workspaceRoleForDashboardRole,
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
  const [inviteEmail, setInviteEmail] = useState("");
  const [inviteName, setInviteName] = useState("");
  const [inviteRole, setInviteRole] = useState<ProvisionableDashboardRole>("buyer");
  const [inviting, setInviting] = useState(false);
  const [notice, setNotice] = useState("");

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

  async function inviteAccount(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setInviting(true);
    setError("");
    setNotice("");
    try {
      const { data, error: inviteError } = await supabase.functions.invoke<{
        email: string;
        role: ProvisionableDashboardRole;
      }>("admin-provision-user", {
        body: {
          email: inviteEmail.trim(),
          displayName: inviteName.trim(),
          role: inviteRole,
        },
      });
      if (inviteError) {
        if (inviteError instanceof FunctionsHttpError) {
          let message = inviteError.message;
          try {
            const payload: unknown = await inviteError.context.json();
            if (
              payload &&
              typeof payload === "object" &&
              "error" in payload &&
              typeof payload.error === "string"
            ) {
              message = payload.error;
            }
          } catch {
            // Keep the Functions error when the response is not JSON.
          }
          throw new Error(message);
        }
        throw inviteError;
      }
      if (!data?.email) throw new Error("The invitation service returned no account details.");

      setInviteEmail("");
      setInviteName("");
      setNotice(
        `Invitation sent to ${data.email}. They can set a password from the email, then sign in with email and password.`,
      );
      await loadProfiles();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not send this account invitation.");
    } finally {
      setInviting(false);
    }
  }

  return (
    <AppShell
      role="admin"
      wide
      title="User management"
      subtitle="Invite accounts and assign one workspace role to each."
    >
      <section className="card-surface mb-5 p-5">
        <p className="text-sm leading-relaxed text-muted-foreground">
          Public sign-up creates farmer accounts. Invite other account types here; invitation links
          are for initial password setup, and sign-in remains email and password. Existing Supabase
          Auth accounts are preserved.
        </p>
      </section>

      <section className="card-surface mb-5 p-5" aria-labelledby="invite-account-title">
        <div>
          <h2 id="invite-account-title" className="font-display text-xl font-semibold">
            Invite an account
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            The recipient sets their password from the invitation email. Already-registered users
            can be assigned a role in the account list below.
          </p>
        </div>
        <form
          onSubmit={(event) => void inviteAccount(event)}
          className="mt-4 grid items-end gap-3 md:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)_minmax(10rem,0.8fr)_auto]"
        >
          <label className="min-w-0 text-sm font-medium" htmlFor="invite-email">
            Email address
            <input
              id="invite-email"
              className="field mt-1.5"
              type="email"
              autoComplete="email"
              maxLength={254}
              required
              value={inviteEmail}
              onChange={(event) => setInviteEmail(event.currentTarget.value)}
            />
          </label>
          <label className="min-w-0 text-sm font-medium" htmlFor="invite-name">
            Name <span className="font-normal text-muted-foreground">(optional)</span>
            <input
              id="invite-name"
              className="field mt-1.5"
              type="text"
              autoComplete="name"
              maxLength={120}
              value={inviteName}
              onChange={(event) => setInviteName(event.currentTarget.value)}
            />
          </label>
          <label className="min-w-0 text-sm font-medium" htmlFor="invite-role">
            Workspace role
            <select
              id="invite-role"
              className="field mt-1.5"
              value={inviteRole}
              onChange={(event) => {
                const nextRole = PROVISIONABLE_ROLE_VALUES.find(
                  (role) => role === event.currentTarget.value,
                );
                if (nextRole) setInviteRole(nextRole);
              }}
            >
              {PROVISIONABLE_ROLE_VALUES.map((role) => (
                <option key={role} value={role}>
                  {DASHBOARD_ROLE_LABEL[workspaceRoleForDashboardRole(role)]}
                </option>
              ))}
            </select>
          </label>
          <button
            type="submit"
            disabled={inviting}
            className="min-h-11 rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {inviting ? "Sending…" : "Send invitation"}
          </button>
        </form>
        {notice && (
          <p
            role="status"
            className="mt-4 rounded-lg bg-leaf-soft p-3 text-sm text-secondary-foreground"
          >
            {notice}
          </p>
        )}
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
