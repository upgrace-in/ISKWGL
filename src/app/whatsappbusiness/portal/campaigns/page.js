"use client";

import { useState } from "react";

export default function CampaignsPage() {
  const [phoneNumberId, setPhoneNumberId] = useState("");
  const [accessToken, setAccessToken] = useState("");
  const [templateName, setTemplateName] = useState("hello_world");
  const [languageCode, setLanguageCode] = useState("en_US");
  const [variablesRaw, setVariablesRaw] = useState("");
  const [recipientsRaw, setRecipientsRaw] = useState("");
  const [sending, setSending] = useState(false);
  const [results, setResults] = useState([]);
  const [errorMsg, setErrorMsg] = useState("");

  const parseRecipients = (raw) => {
    return raw
      .split(/[\n,;\s]+/)
      .map((num) => num.replace(/\D/g, ""))
      .filter(Boolean);
  };

  const parseVariables = (raw) => {
    if (!raw.trim()) return [];
    return raw
      .split("|")
      .map((v) => v.trim())
      .filter(Boolean);
  };

  const handleBroadcast = async (e) => {
    e.preventDefault();
    setSending(true);
    setErrorMsg("");
    setResults([]);

    const recipients = parseRecipients(recipientsRaw);
    const bodyParams = parseVariables(variablesRaw);

    if (recipients.length === 0) {
      setErrorMsg("Please enter at least one valid phone number with country code.");
      setSending(false);
      return;
    }

    const batchResults = [];

    for (const to of recipients) {
      try {
        const res = await fetch("/api/whatsappbusiness/send-template", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            phoneNumberId: phoneNumberId.trim() || undefined,
            accessToken: accessToken.trim() || undefined,
            to,
            templateName: templateName.trim(),
            languageCode: languageCode.trim(),
            bodyParams,
          }),
        });
        const data = await res.json();
        if (!res.ok) {
          batchResults.push({
            to,
            ok: false,
            info: data.error || "Failed",
          });
        } else {
          batchResults.push({
            to,
            ok: true,
            info: `Queued (ID: ${data.messageId})`,
          });
        }
      } catch (err) {
        batchResults.push({
          to,
          ok: false,
          info: err.message,
        });
      }
    }

    setResults(batchResults);
    setSending(false);
  };

  return (
    <div>
      <div className="wa-page-header">
        <div>
          <h2>Broadcast Campaigns</h2>
          <p>Send approved WhatsApp templates to devotees with dynamic variables.</p>
        </div>
      </div>

      <div className="wa-grid-2">
        <div className="wa-card">
          <h3>Configure Campaign</h3>
          <form onSubmit={handleBroadcast} style={{ marginTop: "14px" }}>
            <div className="wa-form-group">
              <label htmlFor="campPhoneId">Phone Number ID (optional if in .env)</label>
              <input
                id="campPhoneId"
                type="text"
                placeholder="109283746501928"
                value={phoneNumberId}
                onChange={(e) => setPhoneNumberId(e.target.value)}
              />
            </div>

            <div className="wa-form-group">
              <label htmlFor="campToken">Access Token (optional if in .env)</label>
              <input
                id="campToken"
                type="password"
                placeholder="EAABsbCS1iHgBO..."
                value={accessToken}
                onChange={(e) => setAccessToken(e.target.value)}
              />
            </div>

            <div className="wa-form-group">
              <label htmlFor="campTplName">Approved Template Name</label>
              <input
                id="campTplName"
                type="text"
                value={templateName}
                onChange={(e) => setTemplateName(e.target.value)}
                required
              />
            </div>

            <div className="wa-form-group">
              <label htmlFor="campLang">Language Code</label>
              <input
                id="campLang"
                type="text"
                value={languageCode}
                onChange={(e) => setLanguageCode(e.target.value)}
                required
              />
            </div>

            <div className="wa-form-group">
              <label htmlFor="campVars">
                Body Variables (separate multiple variables with <code>|</code>)
              </label>
              <input
                id="campVars"
                type="text"
                placeholder="e.g., Raghavendra | Nirjala Ekadashi | 6:30 PM"
                value={variablesRaw}
                onChange={(e) => setVariablesRaw(e.target.value)}
              />
              <span className="wa-help-text">
                Leave blank for templates with no variables (such as <code>hello_world</code>).
              </span>
            </div>

            <div className="wa-form-group">
              <label htmlFor="campRecipients">
                Recipient Numbers (one per line or comma-separated, with country code)
              </label>
              <textarea
                id="campRecipients"
                rows={5}
                placeholder={"919876543210\n919123456789"}
                value={recipientsRaw}
                onChange={(e) => setRecipientsRaw(e.target.value)}
                required
              />
            </div>

            <button type="submit" className="wa-submit-btn" disabled={sending}>
              {sending ? "Sending Broadcast..." : "Send Template Broadcast"}
            </button>
          </form>

          {errorMsg && <div className="wa-alert error">{errorMsg}</div>}
        </div>

        <div className="wa-card">
          <h3>Broadcast Results ({results.length})</h3>
          <p className="wa-card-desc">
            Live response from Meta Cloud API for each recipient in this batch.
          </p>

          {results.length === 0 ? (
            <p className="wa-help-text">No broadcast run yet in this session.</p>
          ) : (
            <div className="wa-table-wrap">
              <table className="wa-table">
                <thead>
                  <tr>
                    <th>Recipient</th>
                    <th>Status</th>
                    <th>Details</th>
                  </tr>
                </thead>
                <tbody>
                  {results.map((r, idx) => (
                    <tr key={`${r.to}-${idx}`}>
                      <td>{r.to}</td>
                      <td>
                        <span className={`wa-pill ${r.ok ? "green" : "red"}`}>
                          {r.ok ? "Sent" : "Failed"}
                        </span>
                      </td>
                      <td>{r.info}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}