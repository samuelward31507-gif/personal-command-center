"use client";

import { useState } from "react";
import Dashboard from "./dashboard";
import { Today } from "./today";

/** Today: the list of who needs Sam. The day report (calls, goals, tasks) is one click away. */
export default function TodayPage() {
  const [report, setReport] = useState(false);
  if (!report) return <Today onReport={() => setReport(true)} />;
  return <><div className="phd is-page"><button type="button" className="pbt" onClick={() => setReport(false)}>Back to today</button></div><Dashboard /></>;
}
