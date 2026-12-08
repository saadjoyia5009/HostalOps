import { AppShell } from "./AppShell";
import { adminNav } from "../../lib/navConfig";
export function AdminLayout({ children }) {
  return (
    <AppShell nav={adminNav} admin>
      {children}
    </AppShell>
  );
}
