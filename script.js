import { db, auth } from "./firebase.js";
import {
  collection,
  addDoc,
  getDocs,
  deleteDoc,
  doc,
  query,
  where
} from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";

let income = 0;
let savingGoal = 0;
let expenses = [];
let chart;
let currentUser;

/* ---------- AUTH CHECK ---------- */
auth.onAuthStateChanged(user => {
  if (!user) {
    window.location.href = "login.html";
  } else {
    currentUser = user;
    loadExpenses();
  }
});

/* ---------- LOGOUT ---------- */
window.logout = function () {
  auth.signOut();
};

/* ---------- INCOME ---------- */
window.setIncome = function () {
  income = Number(document.getElementById("income").value);
  document.getElementById("showIncome").innerText = income;
  updateSummary();
};

/* ---------- SAVING GOAL ---------- */
window.setSavingGoal = function () {
  savingGoal = Number(document.getElementById("savingGoal").value);
  updateSummary();
};

/* ---------- ADD EXPENSE ---------- */
window.addExpense = async function () {
  const title = document.getElementById("title").value;
  const amount = Number(document.getElementById("amount").value);
  const category = document.getElementById("category").value;

  if (!title || amount <= 0) {
    alert("Enter valid expense");
    return;
  }

  await addDoc(collection(db, "expenses"), {
    title,
    amount,
    category,
    uid: currentUser.uid,
    createdAt: new Date()
  });

  document.getElementById("title").value = "";
  document.getElementById("amount").value = "";

  loadExpenses();
};

/* ---------- LOAD ---------- */
async function loadExpenses() {
  expenses = [];

  const q = query(
    collection(db, "expenses"),
    where("uid", "==", currentUser.uid)
  );

  const snap = await getDocs(q);
  snap.forEach(d => expenses.push({ id: d.id, ...d.data() }));

  displayExpenses();
  updateSummary();
  drawChart();
}

/* ---------- DISPLAY ---------- */
function displayExpenses() {
  const list = document.getElementById("expenseList");
  list.innerHTML = "";

  expenses.forEach(e => {
    const li = document.createElement("li");
    li.innerHTML = `
      ${e.title} - ₹${e.amount}
      <button onclick="deleteExpense('${e.id}')">❌</button>
    `;
    list.appendChild(li);
  });
}

/* ---------- DELETE ---------- */
window.deleteExpense = async function (id) {
  await deleteDoc(doc(db, "expenses", id));
  loadExpenses();
};

/* ---------- SUMMARY ---------- */
function updateSummary() {
  const total = expenses.reduce((s, e) => s + e.amount, 0);
  const remaining = income - total;

  document.getElementById("totalExpense").innerText = total;
  document.getElementById("remaining").innerText = remaining;

  if (savingGoal > 0) {
    const saved = remaining > 0 ? remaining : 0;
    document.getElementById("savedAmount").innerText = saved;
    document.getElementById("savingProgress").value =
      Math.min((saved / savingGoal) * 100, 100);
  }

  if (income > 0 && total >= income * 0.8) {
    alert("⚠️ 80% income used!");
  }
}

/* ---------- CHART ---------- */
function drawChart() {
  const data = {};
  expenses.forEach(e => {
    data[e.category] = (data[e.category] || 0) + e.amount;
  });

  const ctx = document.getElementById("expenseChart");
  if (!ctx) return;

  if (chart) chart.destroy();

  chart = new Chart(ctx, {
    type: "pie",
    data: {
      labels: Object.keys(data),
      datasets: [{ data: Object.values(data) }]
    }
  });
}

/* ---------- DARK MODE ---------- */
window.toggleDark = function () {
  document.body.classList.toggle("dark");
};