"use client";

import { useState } from "react";

export default function MetaConnectPage() {
  const [config, setConfig] = useState({
    wabaId: "",
    phoneNumberId: "",
    accessToken: "",
    verifyToken: "iskcon_warangal_verify_2026",
  });
  const [testPhone, setTestPhone] = useState("");
  const [connectedInfo, setConnectedInfo] = useState(null);
  const [loading, setLoading] = useState(false);
  const [feedback, setFeedback] = useState(null);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setConfig((prev) => ({ ...prev, [name]: value }));
  };

  const handleVerify = async (e) => {
    e.preventDefault();
    setLoading(true);
    setFeedback(null);

    try {
      const res = await fetch("/api/whatsappbusiness/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(config),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Verification failed");

      setConnectedInfo(data);
      setFeedback({
        type: "success",
        message: `Verified! Display Name: ${data.verified_name || "N/A"} | Number: ${data.display_phone_number || "N/A"}`,
      });
    } catch (err) {
      setFeedback({ type: "error", message: err.message });
    } finally {
      setLoading(false);
    }
  };

  const handleSendTest = async (e) => {
    e.preventDefault();
    if (!testPhone.trim()) return;
    setLoading(true);
    setFeedback(null);

    try {
      const res = await fetch("/api/whatsappbusiness/send-template", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          phoneNumberId: config.phoneNumberId,
          accessToken: config.accessToken,
          to: testPhone.replace(/\D/g, ""),
          templateName: "hello_world",
          languageCode: "en_US",
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to send test message");

      setFeedback({
        type: "success",
        message: `Test message sent! Meta Message ID: ${data.messageId}`,
      });
    } catch (err) {
      setFeedback({ type: "error", message: err.message });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <div className="wa-page-header">
        <div>
          <h2>Meta WABA &amp; Cloud API Setup</h2>
          <p>Verify your Meta Graph API credentials and send a test template.</p>
        </div>
        <span className={`wa-pill ${connectedInfo ? "green" : "red"}`}>
          {connectedInfo ? "Connected" : "Not Connected"}
        </span>
      </div>

      <div className="wa-grid-2">
        <div className="wa-card">
          <h3>Cloud API Credentials</h3>
          <p className="wa-card-desc">Copy these values from Meta for Developers → WhatsApp → API Setup.</p>

          <form onSubmit={handleVerify}>
            <div className="wa-form-group">
              <label htmlFor="wabaId">WhatsApp Business Account (WABA) ID</label>
              <input
                id="wabaId"
                name="wabaId"
                type="text"
                placeholder="e.g., 104829301928374"
                value={config.wabaId}
                onChange={handleChange}
                required
              />
            </div>

            <div className="wa-form-group">
              <label htmlFor="phoneNumberId">Phone Number ID</label>
              <input
                id="phoneNumberId"
                name="phoneNumberId"
                type="text"
                placeholder="e.g., 109283746501928"
                value={config.phoneNumberId}
                onChange={handleChange}
                required
              />
            </div>

            <div className="wa-form-group">
              <label htmlFor="accessToken">Access Token</label>
              <input
                id="accessToken"
                name="accessToken"
                type="password"
                placeholder="EAABsbCS1iHgBO..."
                value={config.accessToken}
                onChange={handleChange}
                required
              />
            </div>

            <div className="wa-form-group">
              <label htmlFor="verifyToken">Webhook Verify Token</label>
              <input
                id="verifyToken"
                name="verifyToken"
                type="text"
                value={config.verifyToken}
                onChange={handleChange}
                required
              />
              <span className="wa-help-text">
                Callback URL: <code>https://iskconwarangal.in/api/whatsappbusiness/webhook</code>
              </span>
            </div>

            <button type="submit" className="wa-submit-btn" disabled={loading}>
              {loading ? "Checking Meta API..." : "Verify Connection"}
            </button>
          </form>
        </div>

        <div className="wa-card">
          <h3>Send Sandbox Test (`hello_world`)</h3>
          <p className="wa-card-desc">
            Enter your credentials on the left first, then test delivery to your number.
          </p>

          <form onSubmit={handleSendTest}>
            <div className="wa-form-group">
              <label htmlFor="testPhone">Recipient WhatsApp Number</label>
              <input
                id="testPhone"
                type="tel"
                placeholder="919876543210"
                value={testPhone}
                onChange={(e) => setTestPhone(e.target.value)}
                required
              />
              <span className="wa-help-text">Include country code without + (e.g., 919876543210).</span>
            </div>

            <button type="submit" className="wa-btn-secondary" disabled={loading}>
              Send Test Message
            </button>
          </form>

          {feedback && (
            <div className={`wa-alert ${feedback.type}`}>{feedback.message}</div>
          )}
        </div>
      </div>
    </div>
  );
}