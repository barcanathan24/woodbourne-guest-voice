const RESORT_WHATSAPP = "917021204469";
const RESORT_EMAIL = "ferraoserena@gmail.com";

let mode = "complaint";
let selectedCategory = "Housekeeping";
let selectedDept = "Housekeeping";
let basePriority = "Normal";
let selectedFeedbackType = "Positive feedback";
let rating = 0;

// Elements
const tabs = document.querySelectorAll(".tab");
const complaintSection = document.getElementById("complaintSection");
const feedbackSection = document.getElementById("feedbackSection");
const messageLabel = document.getElementById("messageLabel");
const messageEl = document.getElementById("message");
const charCountEl = document.getElementById("charCount");
const urgentCheck = document.getElementById("urgentCheck");
const deptPreview = document.getElementById("deptPreview");
const priorityPreview = document.getElementById("priorityPreview");
const errorBox = document.getElementById("errorBox");
const confirmBox = document.getElementById("confirmBox");
const refOutput = document.getElementById("refOutput");
const confirmText = document.getElementById("confirmText");

// Tab switch
tabs.forEach((tab) => {
  tab.addEventListener("click", () => {
    tabs.forEach((t) => {
      t.classList.remove("active");
      t.setAttribute("aria-selected", "false");
    });
    tab.classList.add("active");
    tab.setAttribute("aria-selected", "true");
    mode = tab.dataset.mode;

    if (mode === "complaint") {
      complaintSection.classList.remove("hidden");
      feedbackSection.classList.add("hidden");
      messageLabel.innerHTML = 'What happened? <span class="req">*</span>';
    } else {
      complaintSection.classList.add("hidden");
      feedbackSection.classList.remove("hidden");
      messageLabel.innerHTML = 'Your feedback <span class="req">*</span>';
    }
    hideMessages();
  });
});

// Category pills
document.querySelectorAll("#categoryGrid .pill").forEach((pill) => {
  pill.addEventListener("click", () => {
    document.querySelectorAll("#categoryGrid .pill").forEach((p) => p.classList.remove("active"));
    pill.classList.add("active");
    selectedCategory = pill.dataset.value;
    selectedDept = pill.dataset.dept;
    basePriority = pill.dataset.priority;
    updateMetaPreview();
  });
});

urgentCheck.addEventListener("change", updateMetaPreview);

function getPriority() {
  if (mode === "feedback") return "Not applicable";
  if (urgentCheck.checked || selectedCategory === "Security") return "Urgent";
  return basePriority;
}

function updateMetaPreview() {
  deptPreview.textContent = selectedDept;
  priorityPreview.textContent = getPriority();
}

// Feedback type pills
document.querySelectorAll("#feedbackTypeGrid .pill").forEach((pill) => {
  pill.addEventListener("click", () => {
    document.querySelectorAll("#feedbackTypeGrid .pill").forEach((p) => p.classList.remove("active"));
    pill.classList.add("active");
    selectedFeedbackType = pill.dataset.value;
  });
});

// Star rating
document.querySelectorAll("#starRating button").forEach((btn) => {
  btn.addEventListener("click", () => {
    rating = Number(btn.dataset.star);
    document.querySelectorAll("#starRating button").forEach((b) => {
      b.classList.toggle("active", Number(b.dataset.star) <= rating);
    });
  });
});

// Character counter
messageEl.addEventListener("input", () => {
  charCountEl.textContent = messageEl.value.length;
});

function hideMessages() {
  errorBox.classList.add("hidden");
  confirmBox.classList.add("hidden");
}

function showError(msg) {
  errorBox.textContent = msg;
  errorBox.classList.remove("hidden");
}

function makeReference() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  const code = Math.random().toString(36).substring(2, 6).toUpperCase();
  return `GV-${y}${m}${d}-${code}`;
}

function getISTTimestamp() {
  return new Intl.DateTimeFormat("en-IN", {
    timeZone: "Asia/Kolkata",
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date()) + " IST";
}

function buildPayload() {
  const guestName = document.getElementById("guestName").value.trim();
  const roomNumber = document.getElementById("roomNumber").value.trim();
  const contactNumber = document.getElementById("contactNumber").value.trim();
  const consent = document.getElementById("consentCheck").checked;
  const description = messageEl.value.trim();

  if (!guestName) {
    showError("Please enter your name.");
    return null;
  }
  if (!roomNumber) {
    showError("Please enter your room number.");
    return null;
  }
  if (!description) {
    showError("Please enter a short message.");
    return null;
  }

  const ref = makeReference();
  const timestamp = getISTTimestamp();
  const priority = getPriority();
  const urgentTag = priority === "Urgent" ? "URGENT: " : "";

  const lines = [
    `${urgentTag}Woodbourne Resort Guest Feedback Alert`,
    `Reference: ${ref}`,
    `Date/Time: ${timestamp}`,
    `Type: ${mode === "complaint" ? "Complaint" : selectedFeedbackType}`,
    `Guest Name: ${guestName}`,
    `Room Number: ${roomNumber}`,
    `Contact: ${contactNumber || "Not provided"}${contactNumber ? (consent ? " (Consent given)" : " (No consent)") : ""}`,
  ];

  if (mode === "complaint") {
    lines.push(`Category: ${selectedCategory}`);
    lines.push(`Department: ${selectedDept}`);
    lines.push(`Priority: ${priority}`);
  } else {
    lines.push(`Priority: Not applicable`);
    if (rating > 0) lines.push(`Rating: ${rating}/5 stars`);
  }

  lines.push("");
  lines.push(`Message: ${description}`);

  return {
    ref,
    subject: `${urgentTag}Woodbourne Guest Voice [${ref}] - Room ${roomNumber}`,
    body: lines.join("\n"),
  };
}

document.getElementById("whatsappBtn").addEventListener("click", () => {
  hideMessages();
  const payload = buildPayload();
  if (!payload) return;

  refOutput.textContent = payload.ref;
  confirmText.textContent = "Opening WhatsApp with your prefilled message to Woodbourne Resort...";
  confirmBox.classList.remove("hidden");

  const url = `https://wa.me/${RESORT_WHATSAPP}?text=${encodeURIComponent(payload.body)}`;
  window.open(url, "_blank", "noopener,noreferrer");
});

document.getElementById("emailBtn").addEventListener("click", () => {
  hideMessages();
  const payload = buildPayload();
  if (!payload) return;

  refOutput.textContent = payload.ref;
  confirmText.textContent = "Opening your email app with your prefilled message to Woodbourne Resort...";
  confirmBox.classList.remove("hidden");

  const url = `mailto:${RESORT_EMAIL}?subject=${encodeURIComponent(payload.subject)}&body=${encodeURIComponent(payload.body)}`;
  window.location.href = url;
});