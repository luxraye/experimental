import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { getCurrentDashboardRole } from "@/lib/user-profiles.functions";

export function dashboardRoleQueryKey(userId: string | null) {
  return ["dashboard-role", userId] as const;
}

export function useDashboardRole(userId: string | null) {
  const getRole = useServerFn(getCurrentDashboardRole);
  return useQuery({
    queryKey: dashboardRoleQueryKey(userId),
    queryFn: () => getRole(),
    enabled: Boolean(userId),
    staleTime: 60_000,
    gcTime: 30 * 60_000,
    refetchOnWindowFocus: "always",
    retry: false,
  });
}
