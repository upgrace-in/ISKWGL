import { useState, useEffect } from "react";
import "../whatsapp.css";

export default function MetaConnect() {
  const [config, setConfig] = useState({
    wabaId: "",
    phoneNumberId: "",
    accessToken: "",
    verifyToken: "iskcon_warangal_verify_2026",
  });

  const [status, setStatus] = useState({
    connected: false,
    displayPhone: "",
    verifiedName: "",
  });

  const [testPhone, setTestPhone] = useState("");
  const [loading, setLoading] = useState(false);
  const [feedback, setFeedback] = useState(null);

  useEffect(() => {
    fetch("/api/whatsapp/config")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.wabaId) {
          setConfig((prev) => ({
            ...prev,
            wabaId: data.wabaId || "",
            phoneNumberId: data.phoneNumberId || "",
            verifyToken: data.verifyToken || prev.verifyToken,
          }));
          setStatus({
            connected: Boolean(data.connected),
            displayPhone: data.displayPhone || "",
            verifiedName: data.verifiedName || "",
          });
        }
      })
      .catch(() => {});
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setConfig((prev) => ({ ...prev, [name]: value }));
  };

  const handleSaveConfig = async (e) => {
    e.preventDefault();
    setLoading(true);
    setFeedback(null);

    try {
      const res = await fetch("/api/whatsapp/config", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(config),
      });
      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Failed to verify Meta credentials.");
      }

      setStatus({
        connected: true,
        displayPhone: data.displayPhone || "",
        verifiedName: data.verifiedName || "ISKCON Warangal",
      });
      setFeedback({
        type: "success",
        message: `Connected to Meta Cloud API (${data.verifiedName || data.displayPhone}).`,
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
      const res = await fetch("/api/whatsapp/send-test", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ to: testPhone.replace(/\D/g, "") }),
      });
      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Test send failed.");
      }

      setFeedback({
        type: "success",
        message: `Test template sent! Message ID: ${data.messageId}`,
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
        <h2>Meta WABA &amp; Cloud API Setup</h2>
        <p>
          Connect your WhatsApp Business Account credentials and verify webhook delivery
          for iskconwarangal.in.
        </p>
      </div>

      <div className="wa-grid-2">
        {/* Left Card: Credentials Form */}
        <div className="wa-card">
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "14px" }}>
            <h3>API Credentials</h3>
            <span className={`wa-status-pill ${status.connected ? "connected" : "disconnected"}`}>
              {status.connected
                ? `Connected${status.displayPhone ? ` (${status.displayPhone})` : ""}`
                : "Not Verified"}
            </span>
          </div>

          <form onSubmit={handleSaveConfig}>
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
              <label htmlFor="accessToken">Meta System User Access Token</label>
              <input
                id="accessToken"
                name="accessToken"
                type="password"
                placeholder="EAABsbCS1iHgBO..."
                value={config.accessToken}
                onChange={handleChange}
                required
              />
              <span className="wa-help-text">
                Stored encrypted on the backend; never exposed to browser clients.
              </span>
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
                Webhook Callback URL: <code>https://iskconwarangal.in/api/whatsapp/webhook</code>
              </span>
            </div>

            <button type="submit" className="wa-submit-btn" disabled={loading}>
              {loading ? "Verifying..." : "Save & Verify Connection"}
            </button>
          </form>
        </div>

        {/* Right Card: Sandbox / Live Test Send */}
        <div className="wa-card">
          <h3>Send Test Template</h3>
          <p className="wa-card-desc">
            Verify outbound delivery using Meta&apos;s pre-approved <code>hello_world</code>{" "}
            template.
          </p>

          <form onSubmit={handleSendTest}>
            <div className="wa-form-group">
              <label htmlFor="testPhone">Recipient WhatsApp Number</label>
              <input
                id="testPhone"
                type="tel"
                placeholder="919876543210 (include country code)"
                value={testPhone}
                onChange={(e) => setTestPhone(e.target.value)}
                required
              />
              <span className="wa-help-text">
                If using a Meta sandbox number, add this recipient in Meta Developer Portal first.
              </span>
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