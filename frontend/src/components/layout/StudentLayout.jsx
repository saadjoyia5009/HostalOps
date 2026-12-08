import { AppShell } from "./AppShell";
import { studentNav } from "../../lib/navConfig";
export function StudentLayout({ children }) {
  return <AppShell nav={studentNav}>{children}</AppShell>;
}
