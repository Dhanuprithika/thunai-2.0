const API_BASE = import.meta.env.VITE_API_URL || (window.location.port === "3000" ? "/api" : "http://localhost:8000/api");

export async function fetchDashboard() {
  const res = await fetch(`${API_BASE}/dashboard`);
  return res.json();
}

export async function processVoiceCommand(transcript) {
  const res = await fetch(`${API_BASE}/voice/process`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ transcript }),
  });
  return res.json();
}

export async function analyzeScamMessage(message) {
  const res = await fetch(`${API_BASE}/scam/analyze`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ message }),
  });
  return res.json();
}

export async function alertFamilyScam({ message, verdict, risk_score }) {
  const res = await fetch(`${API_BASE}/scam/alert-family`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ message, verdict, risk_score }),
  });
  return res.json();
}

export async function extractDocumentBill(formData) {
  const res = await fetch(`${API_BASE}/document/extract`, {
    method: "POST",
    body: formData,
  });
  return res.json();
}

export async function simulatePayment({ biller, consumer_no, amount, confirmed }) {
  const res = await fetch(`${API_BASE}/payment/simulate`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ biller, consumer_no, amount, confirmed }),
  });
  return res.json();
}

export async function fetchPaymentHistory() {
  const res = await fetch(`${API_BASE}/payment/history`);
  return res.json();
}

export async function fetchReminders() {
  const res = await fetch(`${API_BASE}/reminders`);
  return res.json();
}

export async function createReminder(data) {
  const res = await fetch(`${API_BASE}/reminders`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  return res.json();
}

export async function updateReminder(id, data) {
  const res = await fetch(`${API_BASE}/reminders/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  return res.json();
}

export async function toggleReminder(id) {
  const res = await fetch(`${API_BASE}/reminders/${id}/toggle`, {
    method: "PATCH",
  });
  return res.json();
}

export async function deleteReminder(id) {
  const res = await fetch(`${API_BASE}/reminders/${id}`, {
    method: "DELETE",
  });
  return res.json();
}

export async function fetchLearningQuiz() {
  const res = await fetch(`${API_BASE}/learning/questions`);
  return res.json();
}

export async function saveQuizScore(score, total) {
  const res = await fetch(`${API_BASE}/learning/score`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ score, total }),
  });
  return res.json();
}

export async function fetchLatestScore() {
  const res = await fetch(`${API_BASE}/learning/score`);
  return res.json();
}

export async function fetchContacts() {
  const res = await fetch(`${API_BASE}/contacts`);
  return res.json();
}

export async function createContact(contact) {
  const res = await fetch(`${API_BASE}/contacts`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(contact),
  });
  return res.json();
}

export async function deleteContact(id) {
  const res = await fetch(`${API_BASE}/contacts/${id}`, {
    method: "DELETE",
  });
  return res.json();
}

export async function fetchSettings() {
  const res = await fetch(`${API_BASE}/settings`);
  return res.json();
}

export async function saveSettings(settings) {
  const res = await fetch(`${API_BASE}/settings`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ settings }),
  });
  return res.json();
}

export async function forgetEverything() {
  const res = await fetch(`${API_BASE}/privacy/forget-everything`, {
    method: "POST",
  });
  return res.json();
}

export async function triggerSos() {
  const res = await fetch(`${API_BASE}/sos/trigger`, {
    method: "POST",
  });
  return res.json();
}

export async function fetchAgentActivity() {
  const res = await fetch(`${API_BASE}/agents/activity`);
  return res.json();
}
