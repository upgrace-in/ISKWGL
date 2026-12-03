"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Link2,
  FileText,
  Send,
  ScrollText,
  ArrowLeft,
} from "lucide-react";
import "../whatsapp.css";

const portalLinks = [
  { href: "/whatsappbusiness/portal", label: "Overview", icon: LayoutDashboard },
  { href: "/whatsappbusiness/portal/connect", label: "Meta Setup", icon: Link2 },
  { href: "/whatsappbusiness/portal/templates", label: "Templates", icon: FileText },
  { href: "/whatsappbusiness/portal/campaigns", label: "Campaigns", icon: Send },
  { href: "/whatsappbusiness/portal/logs", label: "Delivery Logs", icon: ScrollText },
];

export default function WhatsAppPortalLayout({ children }) {
  const pathname = usePathname();

  return (
    <div className="wa-scope">
      <div className="wa-portal-shell">
        <aside className="wa-portal-sidebar">
          <div className="wa-portal-brand">ISKCON Warangal • WA</div>
          <nav className="wa-portal-nav">
            {portalLinks.map(({ href, label, icon: Icon }) => {
              const isActive = pathname === href;
              return (
                <Link
                  key={href}
                  href={href}
                  className={`wa-portal-link ${isActive ? "active" : ""}`}
                >
                  <Icon size={17} />
                  <span>{label}</span>
                </Link>
              );
            })}
            <Link href="/whatsappbusiness" className="wa-portal-link">
              <ArrowLeft size={17} />
              <span>Opt-In Page</span>
            </Link>
          </nav>
        </aside>

        <main className="wa-portal-main">{children}</main>
      </div>
    </div>
  );
}