import Dashboard from "./dashboard";
import { Stack } from "./stack";

/** Today: one job at a time up top, then the rest of the day underneath. */
export default function DashboardPage() {
  return <><Stack /><Dashboard /></>;
}
