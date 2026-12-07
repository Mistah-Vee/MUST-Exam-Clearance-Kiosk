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
    clearedAt: null,
    note: "Your fees are fully paid. You are eligible to self-clear for your exams right now."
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
    clearedAt: null,
    note: "Your balance (KES 8,000) is within the allowed KES 10,000 exam clearance limit. You can self-clear now."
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
    clearedAt: null,
    note: "Your balance (KES 20,000) is above the KES 10,000 self-clearance limit. Please pay at least KES 10,000 or visit the Bursar office for assistance."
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
    clearedAt: "Today, 09:15 AM",
    note: "You have already completed exam clearance for this semester."
  }
];

const state = {
  currentScreen: "screen-welcome",
  activeStudent: null,
  fontScale: 1,
  highContrast: false,
  resetTimerId: null,
  secondsLeft: 25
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

const helpModal = document.getElementById("help-modal");

function formatKES(amount) {
  return `KES ${Number(amount).toLocaleString("en-KE")}`;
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

  displayName.textContent = student.name;
  displayMeta.textContent = `${student.regNo} • ${student.programme}`;
  displayTotal.textContent = formatKES(student.semesterFee);
  displayPaid.textContent = formatKES(student.amountPaid);
  displayBalance.textContent = formatKES(student.balance);
  statusExplanation.innerHTML = `<p style="margin:0;">${student.note}</p>`;

  if (student.isCleared) {
    statusBadge.textContent = "Cleared for Exams";
    statusBadge.className = "status-badge badge-eligible";
    btnInitiateClear.classList.add("hidden");
  } else if (student.canSelfClear) {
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

function startPrivacyCountdown() {
  clearPrivacyTimer();
  state.secondsLeft = 25;
  privacyTimerEl.innerHTML = `For your privacy, this screen will automatically reset in <strong>${state.secondsLeft}s</strong>.`;

  state.resetTimerId = setInterval(() => {
    state.secondsLeft -= 1;
    if (state.secondsLeft <= 0) {
      resetKioskToWelcome();
    } else {
      privacyTimerEl.innerHTML = `For your privacy, this screen will automatically reset in <strong>${state.secondsLeft}s</strong>.`;
    }
  }, 1000);
}

function resetKioskToWelcome() {
  clearPrivacyTimer();
  state.activeStudent = null;
  regInput.value = "";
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

// Navigation & Lookup Events
document.getElementById("btn-start").addEventListener("click", () => {
  hideError();
  showScreen("lookup");
});

document.getElementById("btn-how-it-works").addEventListener("click", () => {
  helpModal.showModal();
});

document.getElementById("btn-back-welcome").addEventListener("click", () => {
  hideError();
  showScreen("welcome");
});

document.getElementById("btn-back-lookup").addEventListener("click", () => {
  hideError();
  showScreen("lookup");
});

lookupForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const cleanedReg = regInput.value.trim().toUpperCase();
  regInput.value = cleanedReg;

  if (!cleanedReg) {
    showError("Please enter your registration number first (example: CIT/000012/23).");
    regInput.focus();
    return;
  }

  if (!isValidRegFormat(cleanedReg)) {
    showError("That format looks slightly off. Use 3 letters, a 6-digit number, and 2 year digits—like CIT/000012/23.");
    regInput.focus();
    return;
  }

  const found = students.find((s) => s.regNo === cleanedReg);
  if (!found) {
    showError(`We could not find a student record for ${cleanedReg}. Check the number or try one of the test IDs below.`);
    regInput.focus();
    return;
  }

  hideError();
  renderStudentStatus(found);
});

// Quick Demo Chips
document.querySelectorAll(".chip").forEach((chip) => {
  chip.addEventListener("click", () => {
    const reg = chip.getAttribute("data-reg");
    regInput.value = reg;
    hideError();
    const found = students.find((s) => s.regNo === reg);
    if (found) {
      renderStudentStatus(found);
    }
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
  student.note = "You have completed exam self-clearance for this semester.";

  openReceipt(student);
});

document.getElementById("btn-undo-clear").addEventListener("click", () => {
  const student = state.activeStudent;
  if (!student) return;

  student.isCleared = false;
  student.clearanceRef = null;
  student.clearedAt = null;
  student.note = "Previous clearance action was undone. Review your status and confirm again whenever you are ready.";

  renderStudentStatus(student);
});

document.getElementById("btn-finish").addEventListener("click", () => {
  resetKioskToWelcome();
});

// Accessibility & Help Controls
document.getElementById("btn-font-increase").addEventListener("click", () => {
  state.fontScale = Math.min(1.25, Number((state.fontScale + 0.05).toFixed(2)));
  document.documentElement.style.setProperty("--font-scale", state.fontScale);
});

document.getElementById("btn-font-decrease").addEventListener("click", () => {
  state.fontScale = Math.max(0.9, Number((state.fontScale - 0.05).toFixed(2)));
  document.documentElement.style.setProperty("--font-scale", state.fontScale);
});

const btnContrast = document.getElementById("btn-contrast");
btnContrast.addEventListener("click", () => {
  state.highContrast = !state.highContrast;
  document.body.classList.toggle("high-contrast", state.highContrast);
  btnContrast.setAttribute("aria-pressed", String(state.highContrast));
});

document.getElementById("btn-help").addEventListener("click", () => {
  helpModal.showModal();
});

document.getElementById("btn-close-help").addEventListener("click", () => {
  helpModal.close();
});