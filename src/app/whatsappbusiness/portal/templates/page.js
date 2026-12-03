"use client";

import { useState } from "react";

function extractBodyText(components = []) {
  const bodyComp = components.find((c) => c.type === "BODY");
  return bodyComp?.text || "";
}

function statusBadgeClass(status = "") {
  switch (status.toUpperCase()) {
    case "APPROVED":
      return "green";
    case "PENDING":
      return "yellow";
    default:
      return "red";
  }
}

export default function TemplatesPage() {
  const [wabaId, setWabaId] = useState("");
  const [accessToken, setAccessToken] = useState("");
  const [templates, setTemplates] = useState([
    {
      id: "default-hello-world",
      name: "hello_world",
      language: "en_US",
      category: "UTILITY",
      status: "APPROVED",
      components: [{ type: "BODY", text: "Hello World" }],
    },
  ]);

  const [newTpl, setNewTpl] = useState({
    name: "",
    category: "UTILITY",
    language: "en_US",
    bodyText:
      "Hare Krishna {{1}}, reminder for {{2}} at ISKCON Warangal. Darshan starts at {{3}}.",
    footerText: "ISKCON Warangal • iskconwarangal.in",
  });

  const [loading, setLoading] = useState(false);
  const [feedback, setFeedback] = useState(null);

  const handleSyncTemplates = async (e) => {
    e.preventDefault();
    setLoading(true);
    setFeedback(null);

    try {
      const query = wabaId ? `?wabaId=${encodeURIComponent(wabaId.trim())}` : "";
      const res = await fetch(`/api/whatsappbusiness/templates${query}`, {
        headers: accessToken ? { "x-meta-token": accessToken.trim() } : {},
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Sync failed");

      setTemplates(data.templates || []);
      setFeedback({
        type: "success",
        message: `Synced ${data.templates?.length || 0} templates from Meta.`,
      });
    } catch (err) {
      setFeedback({ type: "error", message: err.message });
    } finally {
      setLoading(false);
    }
  };

  const handleCreateTemplate = async (e) => {
    e.preventDefault();
    setLoading(true);
    setFeedback(null);

    try {
      const res = await fetch("/api/whatsappbusiness/templates", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          wabaId,
          accessToken,
          ...newTpl,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Template creation failed");

      setFeedback({
        type: "success",
        message: `Template submitted with status: ${data.status || "PENDING"} (ID: ${data.id}).`,
      });
      setNewTpl((prev) => ({ ...prev, name: "" }));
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
          <h2>Message Templates</h2>
          <p>Sync templates from Meta or submit new Utility / Marketing templates.</p>
        </div>
      </div>

      {/* Sync Bar */}
      <div className="wa-card" style={{ marginBottom: "24px" }}>
        <h3>Sync Templates from Meta</h3>
        <form onSubmit={handleSyncTemplates} className="wa-grid-2" style={{ marginTop: "12px" }}>
          <div className="wa-form-group" style={{ marginBottom: 0 }}>
            <label htmlFor="tplWabaId">WABA ID (optional if set in .env)</label>
            <input
              id="tplWabaId"
              type="text"
              placeholder="e.g., 104829301928374"
              value={wabaId}
              onChange={(e) => setWabaId(e.target.value)}
            />
          </div>
          <div className="wa-form-group" style={{ marginBottom: 0 }}>
            <label htmlFor="tplToken">Access Token (optional if set in .env)</label>
            <input
              id="tplToken"
              type="password"
              placeholder="EAABsbCS1iHgBO..."
              value={accessToken}
              onChange={(e) => setAccessToken(e.target.value)}
            />
          </div>
          <div>
            <button type="submit" className="wa-btn-secondary" disabled={loading}>
              {loading ? "Syncing..." : "Sync Templates"}
            </button>
          </div>
        </form>

        {feedback && (
          <div className={`wa-alert ${feedback.type}`}>{feedback.message}</div>
        )}
      </div>

      <div className="wa-grid-2">
        {/* Templates List */}
        <div className="wa-card">
          <h3>Synced Templates ({templates.length})</h3>
          <p className="wa-card-desc">Only APPROVED templates can be used in live campaigns.</p>

          <div className="wa-table-wrap">
            <table className="wa-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Category</th>
                  <th>Lang</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {templates.map((tpl) => (
                  <tr key={tpl.id || `${tpl.name}-${tpl.language}`}>
                    <td>
                      <strong>{tpl.name}</strong>
                      <div className="wa-help-text">{extractBodyText(tpl.components)}</div>
                    </td>
                    <td>{tpl.category}</td>
                    <td>{tpl.language}</td>
                    <td>
                      <span className={`wa-pill ${statusBadgeClass(tpl.status)}`}>
                        {tpl.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Create New Template Form */}
        <div className="wa-card">
          <h3>Create New Template</h3>
          <p className="wa-card-desc">
            Use lowercase letters, numbers, and underscores for the template name.
          </p>

          <form onSubmit={handleCreateTemplate}>
            <div className="wa-form-group">
              <label htmlFor="tplName">Template Name</label>
              <input
                id="tplName"
                type="text"
                placeholder="e.g., ekadashi_reminder_v1"
                value={newTpl.name}
                onChange={(e) => setNewTpl((p) => ({ ...p, name: e.target.value }))}
                required
              />
            </div>

            <div className="wa-form-group">
              <label htmlFor="tplCategory">Category</label>
              <select
                id="tplCategory"
                value={newTpl.category}
                onChange={(e) => setNewTpl((p) => ({ ...p, category: e.target.value }))}
              >
                <option value="UTILITY">UTILITY</option>
                <option value="MARKETING">MARKETING</option>
                <option value="AUTHENTICATION">AUTHENTICATION</option>
              </select>
            </div>

            <div className="wa-form-group">
              <label htmlFor="tplLang">Language Code</label>
              <select
                id="tplLang"
                value={newTpl.language}
                onChange={(e) => setNewTpl((p) => ({ ...p, language: e.target.value }))}
              >
                <option value="en_US">English (en_US)</option>
                <option value="en">English (en)</option>
                <option value="hi">Hindi (hi)</option>
                <option value="te">Telugu (te)</option>
              </select>
            </div>

            <div className="wa-form-group">
              <label htmlFor="tplBody">Body Text (use {"{{1}}"}, {"{{2}}"} for variables)</label>
              <textarea
                id="tplBody"
                rows={4}
                value={newTpl.bodyText}
                onChange={(e) => setNewTpl((p) => ({ ...p, bodyText: e.target.value }))}
                required
              />
            </div>

            <div className="wa-form-group">
              <label htmlFor="tplFooter">Footer (optional)</label>
              <input
                id="tplFooter"
                type="text"
                value={newTpl.footerText}
                onChange={(e) => setNewTpl((p) => ({ ...p, footerText: e.target.value }))}
              />
            </div>

            <button type="submit" className="wa-submit-btn" disabled={loading}>
              {loading ? "Submitting..." : "Submit to Meta"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}