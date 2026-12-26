"use client";

import { Printer } from "lucide-react";

export default function PrintButton() {
  return <button type="button" className="btn ghost" onClick={() => window.print()}><Printer aria-hidden /> Print</button>;
}
