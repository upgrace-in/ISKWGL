"use client";

import Link from "next/link";

export default function WhatsAppPortalOverview() {
  return (
    <div>
      <div className="wa-page-header">
        <div>
          <h2>ISKCON Warangal • WhatsApp Overview</h2>
          <p>Monitor your Meta Cloud API status, templates, and devotee broadcasts.</p>
        </div>
        <Link href="/whatsappbusiness/portal/campaigns" className="wa-admin-btn">
          + New Broadcast
        </Link>
      </div>

      <div className="wa-stats-grid">
        <div className="wa-stat-card">
          <div className="wa-stat-label">Opted-In Devotees</div>
          <div className="wa-stat-value">0</div>
        </div>
        <div className="wa-stat-card">
          <div className="wa-stat-label">Approved Templates</div>
          <div className="wa-stat-value">1</div>
        </div>
        <div className="wa-stat-card">
          <div className="wa-stat-label">Messages Sent (30d)</div>
          <div className="wa-stat-value">0</div>
        </div>
        <div className="wa-stat-card">
          <div className="wa-stat-label">Delivery Rate</div>
          <div className="wa-stat-value">—</div>
        </div>
      </div>

      <div className="wa-card">
        <h3>Quick Setup Checklist</h3>
        <p className="wa-card-desc">Complete these steps to start broadcasting from iskconwarangal.in:</p>
        <ul className="wa-features">
          <li>
            <span className="wa-feature-dot" />
            <span>
              <strong>Step 1:</strong> Add your WABA ID, Phone Number ID, and System User Token in{" "}
              <Link href="/whatsappbusiness/portal/connect">Meta Setup</Link>.
            </span>
          </li>
          <li>
            <span className="wa-feature-dot" />
            <span>
              <strong>Step 2:</strong> Sync or create approved templates in{" "}
              <Link href="/whatsappbusiness/portal/templates">Templates</Link>.
            </span>
          </li>
          <li>
            <span className="wa-feature-dot" />
            <span>
              <strong>Step 3:</strong> Send a single or batch broadcast in{" "}
              <Link href="/whatsappbusiness/portal/campaigns">Campaigns</Link>.
            </span>
          </li>
        </ul>
      </div>
    </div>
  );
}