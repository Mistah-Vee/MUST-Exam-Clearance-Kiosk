const students = [
  {
    regNo: "CIT/000012/23",
    name: "Amina Wanjiku",
    programme: "BSc. Information Technology",
    semesterFee: 45000,
    amountPaid: 45000,
    balance: 0,
    minClearanceThreshold: 10000,
    canSelfClear: true,
    isCleared: false,
    clearanceRef: null,
    clearedAt: null
  },
  {
    regNo: "CIT/000029/23",
    name: "Brian Kamau",
    programme: "BSc. Information Technology",
    semesterFee: 45000,
    amountPaid: 37000,
    balance: 8000,
    minClearanceThreshold: 10000,
    canSelfClear: true,
    isCleared: false,
    clearanceRef: null,
    clearedAt: null
  },
  {
    regNo: "CIT/000048/23",
    name: "Faith Njeri",
    programme: "BSc. Information Technology",
    semesterFee: 45000,
    amountPaid: 25000,
    balance: 20000,
    minClearanceThreshold: 10000,
    canSelfClear: false,
    isCleared: false,
    clearanceRef: null,
    clearedAt: null
  },
  {
    regNo: "CIT/000074/23",
    name: "Kevin Ochieng",
    programme: "BSc. Information Technology",
    semesterFee: 45000,
    amountPaid: 40000,
    balance: 5000,
    minClearanceThreshold: 10000,
    canSelfClear: true,
    isCleared: true,
    clearanceRef: "MUST-CLR-4092",
    clearedAt: "Today, 09:15 AM"
  }
];

const state = {
  currentScreen: "screen-welcome",
  activeStudent: null,
  fontScale: 1,
  highContrast: false,
  resetTimerId: null,
  secondsLeft: 25,
  timerPaused: false
};

const screens = {
  welcome: document.getElementById("screen-welcome"),
  lookup: document.getElementById("screen-lookup"),
  status: document.getElementById("screen-status"),
  confirm: document.getElementById("screen-confirm")
};

const stepTracker = document.getElementById("step-tracker");
const stepInd2 = document.getElementById("step-ind-2");
const stepInd3 = document.getElementById("step-ind-3");
const stepInd4 = document.getElementById("step-ind-4");

const regInput = document.getElementById("reg-input");
const regError = document.getElementById("reg-error");
const lookupForm = document.getElementById("lookup-form");

const displayName = document.getElementById("display-name");
const displayMeta = document.getElementById("display-meta");
const statusBadge = document.getElementById("status-badge");
const displayTotal = document.getElementById("display-total");
const displayPaid = document.getElementById("display-paid");
const displayBalance = document.getElementById("display-balance");
const thresholdSummary = document.getElementById("threshold-summary");
const thresholdFill = document.getElementById("threshold-fill");
const thresholdHelper = document.getElementById("threshold-helper");
const statusExplanation = document.getElementById("status-explanation");

const confirmBox = document.getElementById("confirm-box");
const btnInitiateClear = document.getElementById("btn-initiate-clear");
const btnConfirmClear = document.getElementById("btn-confirm-clear");
const btnCancelConfirm = document.getElementById("btn-cancel-confirm");

const receiptName = document.getElementById("receipt-name");
const receiptReg = document.getElementById("receipt-reg");
const receiptRef = document.getElementById("receipt-ref");
const receiptTime = document.getElementById("receipt-time");
const privacyTimerEl = document.getElementById("privacy-timer");
const btnToggleTimer = document.getElementById("btn-toggle-timer");

const fontScaleIndicator = document.getElementById("font-scale-indicator");
const contrastLabel = document.getElementById("contrast-label");
const btnContrast = document.getElementById("btn-contrast");
const helpModal = document.getElementById("help-modal");

function formatKES(amount) {
  return `KES ${Number(amount).toLocaleString("en-KE")}`;
}

// Single source of truth: derived directly from student.balance & minClearanceThreshold
function buildStudentNote(student) {
  const balText = formatKES(student.balance);
  const limitText = formatKES(student.minClearanceThreshold);

  if (student.isCleared) {
    if (student.balance > 0) {
      return `You have already completed exam clearance for this semester. You can sit for exams, but please clear your remaining balance of ${balText} before results are released.`;
    }
    return "You have already completed exam clearance for this semester and your fees are fully settled.";
  }

  if (student.canSelfClear && student.balance <= student.minClearanceThreshold) {
    if (student.balance === 0) {
      return "Your fees are fully paid. You are eligible to self-clear and sit for your exams.";
    }
    return `Your current balance (${balText}) is within the allowed ${limitText} exam clearance limit. You are eligible to sit for exams, but please pay your remaining ${balText} balance before results are released so you can get them.`;
  }

  const neededToReachLimit = Math.max(0, student.balance - student.minClearanceThreshold);
  return `Your current balance (${balText}) is above the ${limitText} self-clearance limit. Please pay at least ${formatKES(neededToReachLimit)} to come within the limit, or visit the Bursar office for help.`;
}

function clearPrivacyTimer() {
  if (state.resetTimerId !== null) {
    clearInterval(state.resetTimerId);
    state.resetTimerId = null;
  }
}

function showScreen(screenKey) {
  clearPrivacyTimer();
  state.currentScreen = `screen-${screenKey}`;

  Object.entries(screens).forEach(([key, el]) => {
    el.classList.toggle("hidden", key !== screenKey);
  });

  stepTracker.classList.toggle("hidden", screenKey === "welcome");

  [stepInd2, stepInd3, stepInd4].forEach((step) => {
    step.classList.remove("active", "completed");
  });

  if (screenKey === "lookup") {
    stepInd2.classList.add("active");
    regInput.focus();
  } else if (screenKey === "status") {
    stepInd2.classList.add("completed");
    stepInd3.classList.add("active");
  } else if (screenKey === "confirm") {
    stepInd2.classList.add("completed");
    stepInd3.classList.add("completed");
    stepInd4.classList.add("active");
  }
}

function showError(message) {
  regError.textContent = message;
  regError.classList.remove("hidden");
}

function hideError() {
  regError.textContent = "";
  regError.classList.add("hidden");
}

function isValidRegFormat(value) {
  return /^[A-Z]{2,5}\/\d{6}\/\d{2}$/.test(value);
}

function renderStudentStatus(student) {
  state.activeStudent = student;
  confirmBox.classList.add("hidden");

  const noteText = buildStudentNote(student);
  const limit = student.minClearanceThreshold;
  const ratio = limit > 0 ? Math.min(100, Math.round((student.balance / limit) * 100)) : 100;

  displayName.textContent = student.name;
  displayMeta.textContent = `${student.regNo} • ${student.programme}`;
  displayTotal.textContent = formatKES(student.semesterFee);
  displayPaid.textContent = formatKES(student.amountPaid);
  displayBalance.textContent = formatKES(student.balance);

  thresholdSummary.textContent = `Max balance allowed: ${formatKES(limit)}`;
  thresholdFill.style.width = `${ratio}%`;
  thresholdFill.classList.toggle("over-limit", student.balance > limit);

  if (student.balance <= limit) {
    const bufferLeft = Math.max(0, limit - student.balance);
    thresholdHelper.textContent = `Balance is within the ${formatKES(limit)} limit (${formatKES(bufferLeft)} buffer remaining before the cap).`;
  } else {
    const excess = student.balance - limit;
    thresholdHelper.textContent = `Balance is ${formatKES(excess)} above the ${formatKES(limit)} limit. Pay at least ${formatKES(excess)} to get within the limit.`;
  }

  if (student.isCleared && student.clearanceRef) {
    statusExplanation.innerHTML = `
      <p style="margin:0 0 0.35rem;">${noteText}</p>
      <p style="margin:0;"><strong>Saved Reference:</strong> <code>${student.clearanceRef}</code> (${student.clearedAt || "Recorded"})</p>
    `;
  } else {
    statusExplanation.innerHTML = `<p style="margin:0;">${noteText}</p>`;
  }

  if (student.isCleared) {
    statusBadge.textContent = "Cleared for Exams";
    statusBadge.className = "status-badge badge-eligible";
    btnInitiateClear.classList.add("hidden");
  } else if (student.canSelfClear && student.balance <= limit) {
    statusBadge.textContent = "Eligible to Self-Clear";
    statusBadge.className = "status-badge badge-eligible";
    btnInitiateClear.classList.remove("hidden");
  } else {
    statusBadge.textContent = "Action Needed Before Clearing";
    statusBadge.className = "status-badge badge-blocked";
    btnInitiateClear.classList.add("hidden");
  }

  showScreen("status");
}

function renderTimerText() {
  if (state.timerPaused) {
    privacyTimerEl.innerHTML = `Auto-reset is <strong>paused</strong> so you can note or photograph your reference code.`;
    btnToggleTimer.textContent = "Resume Auto-Reset";
  } else {
    privacyTimerEl.innerHTML = `For your privacy, this screen will automatically reset in <strong>${state.secondsLeft}s</strong>.`;
    btnToggleTimer.textContent = "Pause Auto-Reset";
  }
}

function startPrivacyCountdown() {
  clearPrivacyTimer();
  state.secondsLeft = 25;
  state.timerPaused = false;
  renderTimerText();

  state.resetTimerId = setInterval(() => {
    if (state.timerPaused) return;
    state.secondsLeft -= 1;
    if (state.secondsLeft <= 0) {
      resetKioskToWelcome();
    } else {
      renderTimerText();
    }
  }, 1000);
}

function resetKioskToWelcome() {
  clearPrivacyTimer();
  state.activeStudent = null;
  regInput.value = "";
  regInput.classList.remove("filled-highlight");
  hideError();
  showScreen("welcome");
}

function openReceipt(student) {
  receiptName.textContent = student.name;
  receiptReg.textContent = student.regNo;
  receiptRef.textContent = student.clearanceRef;
  receiptTime.textContent = student.clearedAt;
  showScreen("confirm");
  startPrivacyCountdown();
}

function updateFontIndicator() {
  document.documentElement.style.setProperty("--font-scale", state.fontScale);
  fontScaleIndicator.textContent = `${Math.round(state.fontScale * 100)}%`;
}

function updateContrastUI() {
  document.body.classList.toggle("high-contrast", state.highContrast);
  btnContrast.setAttribute("aria-pressed", String(state.highContrast));
  contrastLabel.textContent = state.highContrast ? "High Contrast: On" : "High Contrast: Off";
}

// Navigation & Lookup Events
document.getElementById("btn-start").addEventListener("click", () => {
  hideError();
  showScreen("lookup");
});

document.getElementById("btn-how-it-works").addEventListener("click", () => {
  helpModal.showModal();
});

// Close modal when clicking outside modal-content (on backdrop)
helpModal.addEventListener("click", (event) => {
  if (event.target === helpModal) {
    helpModal.close();
  }
});

document.getElementById("btn-back-welcome").addEventListener("click", () => {
  hideError();
  showScreen("welcome");
});

document.getElementById("btn-back-lookup").addEventListener("click", () => {
  hideError();
  showScreen("lookup");
});

regInput.addEventListener("input", () => {
  const start = regInput.selectionStart;
  const end = regInput.selectionEnd;
  regInput.value = regInput.value.toUpperCase();
  regInput.setSelectionRange(start, end);
});

lookupForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const cleanedReg = regInput.value.trim().toUpperCase();
  regInput.value = cleanedReg;
  regInput.classList.remove("filled-highlight");

  if (!cleanedReg) {
    showError("Please enter your registration number first (example: CIT/000012/23).");
    regInput.focus();
    return;
  }

  if (!isValidRegFormat(cleanedReg)) {
    showError("That format looks slightly off. Use letters, a 6-digit number, and 2 year digits—like CIT/000012/23.");
    regInput.focus();
    return;
  }

  const found = students.find((s) => s.regNo === cleanedReg);
  if (!found) {
    showError(`We could not find a student record for ${cleanedReg}. Check the number or tap a test ID below.`);
    regInput.focus();
    return;
  }

  hideError();
  renderStudentStatus(found);
});

// Quick Demo Chips: Fill input only so user clicks "Check Fee Status"
document.querySelectorAll(".chip").forEach((chip) => {
  chip.addEventListener("click", () => {
    const reg = chip.getAttribute("data-reg");
    regInput.value = reg;
    hideError();
    regInput.classList.add("filled-highlight");
    regInput.focus();
    setTimeout(() => regInput.classList.remove("filled-highlight"), 1200);
  });
});

// Self-Clearance Confirmation & Undo Flow
btnInitiateClear.addEventListener("click", () => {
  confirmBox.classList.remove("hidden");
  btnConfirmClear.focus();
});

btnCancelConfirm.addEventListener("click", () => {
  confirmBox.classList.add("hidden");
});

btnConfirmClear.addEventListener("click", () => {
  const student = state.activeStudent;
  if (!student) return;

  const randomCode = Math.floor(1000 + Math.random() * 9000);
  student.isCleared = true;
  student.clearanceRef = `MUST-CLR-${randomCode}`;
  student.clearedAt = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

  openReceipt(student);
});

document.getElementById("btn-undo-clear").addEventListener("click", () => {
  const student = state.activeStudent;
  if (!student) return;

  student.isCleared = false;
  student.clearanceRef = null;
  student.clearedAt = null;

  renderStudentStatus(student);
});

btnToggleTimer.addEventListener("click", () => {
  state.timerPaused = !state.timerPaused;
  renderTimerText();
});

document.getElementById("btn-finish").addEventListener("click", () => {
  resetKioskToWelcome();
});

// Accessibility & Help Controls
document.getElementById("btn-font-increase").addEventListener("click", () => {
  state.fontScale = Math.min(1.25, Number((state.fontScale + 0.05).toFixed(2)));
  updateFontIndicator();
});

document.getElementById("btn-font-decrease").addEventListener("click", () => {
  state.fontScale = Math.max(0.9, Number((state.fontScale - 0.05).toFixed(2)));
  updateFontIndicator();
});

btnContrast.addEventListener("click", () => {
  state.highContrast = !state.highContrast;
  updateContrastUI();
});

document.getElementById("btn-help").addEventListener("click", () => {
  helpModal.showModal();
});

document.getElementById("btn-close-help").addEventListener("click", () => {
  helpModal.close();
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && !confirmBox.classList.contains("hidden")) {
    confirmBox.classList.add("hidden");
  }
});

// Initialize indicators
updateFontIndicator();
updateContrastUI();