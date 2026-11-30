import { getSession } from "@/lib/session";
import { getAdminProfile } from "@/lib/profile";
import AdminShell from "@/components/admin/AdminShell";

export const dynamic = "force-dynamic";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const s = await getSession();
  const saved = s ? await getAdminProfile(s.email) : null;
  return (
    <AdminShell
      name={saved?.name || s?.name || "User"}
      image={saved?.image ?? null}
      role={s?.role ?? "EMPLOYEE"}
    >
      {children}
    </AdminShell>
  );
}
