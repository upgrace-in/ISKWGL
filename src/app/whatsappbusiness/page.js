"use client";

import { useState } from "react";
import Link from "next/link";
import "./whatsapp.css";

export default function WhatsAppLandingPage() {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [consent, setConsent] = useState(true);
  const [submitted, setSubmitted] = useState(false);

  const handleSubscribe = async (e) => {
    e.preventDefault();
    if (!phone.trim() || !consent) return;

    await fetch("/api/whatsapp/opt-in", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, phone, consent }),
    }).catch(() => {});

    setSubmitted(true);
  };

  return (
    <div className="wa-scope wa-landing">
      <header className="wa-topbar">
        <div className="wa-brand">
          <span className="wa-brand-title">ISKCON Warangal</span>
          <span className="wa-brand-sub">Official WhatsApp Communication Portal</span>
        </div>
        <Link href="/whatsappbusiness/portal" className="wa-admin-btn">
          Coordinator Portal →
        </Link>
      </header>

      <section className="wa-hero">
        <div>
          <span className="wa-badge">iskconwarangal.in • Verified Messaging</span>
          <h1>Stay Connected with Temple Festivals &amp; Seva Updates</h1>
          <p>
            Receive timely WhatsApp notifications for Ekadashi reminders, Sri Krishna
            Janmashtami, Gaura Purnima, Sunday Love Feast timings, and seva receipts
            directly from ISKCON Warangal.
          </p>
          <ul className="wa-features">
            <li>
              <span className="wa-feature-dot" />
              <span>Ekadashi fasting &amp; Parana timing alerts</span>
            </li>
            <li>
              <span className="wa-feature-dot" />
              <span>Major festival invitations &amp; live Darshan links</span>
            </li>
            <li>
              <span className="wa-feature-dot" />
              <span>Instant donation &amp; Prasadam seva confirmations</span>
            </li>
            <li>
              <span className="wa-feature-dot" />
              <span>Reply STOP anytime to opt out immediately</span>
            </li>
          </ul>
        </div>

        <div className="wa-optin-card">
          <h3>Subscribe to WhatsApp Updates</h3>
          <p className="wa-card-desc">
            Enter your WhatsApp number to receive official announcements.
          </p>

          {submitted ? (
            <div className="wa-success-box">
              Hare Krishna, <strong>{name || "Devotee"}</strong>! Your number{" "}
              <strong>{phone}</strong> has been registered for ISKCON Warangal WhatsApp
              updates.
            </div>
          ) : (
            <form onSubmit={handleSubscribe}>
              <div className="wa-form-group">
                <label htmlFor="wa-devotee-name">Full Name</label>
                <input
                  id="wa-devotee-name"
                  type="text"
                  placeholder="e.g., Raghavendra Das"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
              </div>

              <div className="wa-form-group">
                <label htmlFor="wa-devotee-phone">WhatsApp Number (with country code)</label>
                <input
                  id="wa-devotee-phone"
                  type="tel"
                  placeholder="+91 98765 43210"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  required
                />
              </div>

              <label className="wa-checkbox-row">
                <input
                  type="checkbox"
                  checked={consent}
                  onChange={(e) => setConsent(e.target.checked)}
                  required
                />
                <span>
                  I agree to receive festival alerts, Ekadashi reminders, and temple
                  updates via WhatsApp from ISKCON Warangal (iskconwarangal.in).
                </span>
              </label>

              <button type="submit" className="wa-submit-btn">
                Join WhatsApp Updates
              </button>
            </form>
          )}
        </div>
      </section>
    </div>
  );
}