// Hearth Ledger — store.js
// One small store holds the household's state, works out every total the
// pages show, and applies the three things a user can change: adding a
// transaction, ticking a bill paid, and putting money into a goal.
// Nothing here talks to the network; the state lives in this page, and a
// copy is kept in localStorage so a refresh keeps the household's edits.

const HearthStore = (function () {
  const STORAGE_KEY = "hearth-ledger-nov-2026";

  function freshState() {
    return JSON.parse(JSON.stringify(HEARTH_DATA));
  }

  function loadSaved() {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return null;
      const saved = JSON.parse(raw);
      if (!saved || !Array.isArray(saved.transactions)) return null;
      return saved;
    } catch (err) {
      return null;
    }
  }

  let state = loadSaved() || freshState();

  function persist() {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (err) {
      // A private window or a full store must never break the site.
    }
  }

  function resetMonth() {
    state = freshState();
    persist();
  }

  // ---- totals ---------------------------------------------------------

  function totalIncome() {
    return state.income.reduce((sum, row) => sum + row.amount, 0);
  }

  function totalSpent() {
    return state.transactions.reduce((sum, row) => sum + Math.abs(row.amount), 0);
  }

  function moneyLeft() {
    return totalIncome() - totalSpent();
  }

  function savingsRate() {
    const income = totalIncome();
    if (income <= 0) return 0;
    return (moneyLeft() / income) * 100;
  }

  function spentByCategory() {
    const out = {};
    for (const category of state.categories) out[category] = 0;
    for (const row of state.transactions) {
      if (out[row.category] === undefined) out[row.category] = 0;
      out[row.category] += Math.abs(row.amount);
    }
    return out;
  }

  function budgetRows() {
    const spent = spentByCategory();
    return state.budgets.map((budget) => {
      const used = spent[budget.category] || 0;
      return {
        category: budget.category,
        limit: budget.limit,
        spent: used,
        left: budget.limit - used,
        pct: budget.limit > 0 ? (used / budget.limit) * 100 : 0,
        over: used > budget.limit,
        note: budget.note,
      };
    });
  }

  function totalBudgeted() {
    return state.budgets.reduce((sum, row) => sum + row.limit, 0);
  }

  function billsDue() {
    return state.bills.filter((bill) => !bill.paid);
  }

  function billsStillToPay() {
    return billsDue().reduce((sum, bill) => sum + bill.amount, 0);
  }

  function billsPaidTotal() {
    return state.bills
      .filter((bill) => bill.paid)
      .reduce((sum, bill) => sum + bill.amount, 0);
  }

  function goalsTotal() {
    return state.goals.reduce(
      (acc, goal) => ({ saved: acc.saved + goal.saved, target: acc.target + goal.target }),
      { saved: 0, target: 0 },
    );
  }

  // ---- the three things a user can change ------------------------------

  function nextTransactionId() {
    let n = state.transactions.length + 1;
    let id = "tx-" + String(n).padStart(2, "0");
    while (state.transactions.some((row) => row.id === id)) {
      n += 1;
      id = "tx-" + String(n).padStart(2, "0");
    }
    return id;
  }

  function addTransaction(fields) {
    const amount = Math.abs(Number(fields.amount));
    if (!fields.payee || !fields.category || !(amount > 0) || !fields.date) return null;
    const row = {
      id: nextTransactionId(),
      date: fields.date,
      payee: fields.payee.trim(),
      category: fields.category,
      amount: -amount,
      note: (fields.note || "").trim(),
    };
    state.transactions.push(row);
    state.transactions.sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0));
    persist();
    return row;
  }

  function removeTransaction(id) {
    const at = state.transactions.findIndex((row) => row.id === id);
    if (at === -1) return false;
    state.transactions.splice(at, 1);
    persist();
    return true;
  }

  function toggleBillPaid(id) {
    const bill = state.bills.find((row) => row.id === id);
    if (!bill) return null;
    bill.paid = !bill.paid;
    persist();
    return bill;
  }

  function addToGoal(id, amount) {
    const goal = state.goals.find((row) => row.id === id);
    const value = Number(amount);
    if (!goal || !(value > 0)) return null;
    goal.saved = Math.round((goal.saved + value) * 100) / 100;
    persist();
    return goal;
  }

  // ---- small formatting helpers ----------------------------------------

  function money(n) {
    const sign = n < 0 ? "-" : "";
    const abs = Math.abs(n);
    return (
      sign +
      "$" +
      abs.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })
    );
  }

  function shortDate(iso) {
    const parts = iso.split("-");
    const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    return months[Number(parts[1]) - 1] + " " + Number(parts[2]);
  }

  function pct(n) {
    return Math.round(n) + "%";
  }

  return {
    state: () => state,
    resetMonth,
    totalIncome,
    totalSpent,
    moneyLeft,
    savingsRate,
    spentByCategory,
    budgetRows,
    totalBudgeted,
    billsDue,
    billsStillToPay,
    billsPaidTotal,
    goalsTotal,
    addTransaction,
    removeTransaction,
    toggleBillPaid,
    addToGoal,
    money,
    shortDate,
    pct,
  };
})();
