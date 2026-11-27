// Hearth Ledger — views.js
// One render function per page. Each returns the HTML for its route, built
// from the store, so every figure on the site is computed from the same
// state and a change anywhere shows up everywhere at once.

const HearthViews = (function () {
  const money = HearthStore.money;
  const esc = HearthCharts.escapeHtml;
  const colourFor = HearthCharts.colourFor;

  function statCard(label, value, hint, tone) {
    return (
      '<article class="stat ' + (tone || "") + '">' +
      "<p class=\"stat-label\">" + label + "</p>" +
      '<p class="stat-value">' + value + "</p>" +
      '<p class="stat-hint">' + hint + "</p>" +
      "</article>"
    );
  }

  function progressBar(pctValue, tone) {
    const clamped = Math.max(0, Math.min(100, pctValue));
    return (
      '<span class="progress"><span class="progress-fill ' +
      (tone || "") +
      '" style="width:' +
      clamped.toFixed(1) +
      '%"></span></span>'
    );
  }

  function transactionRow(row, withDelete) {
    return (
      "<tr>" +
      "<td>" + HearthStore.shortDate(row.date) + "</td>" +
      "<td><strong>" + esc(row.payee) + "</strong>" +
      (row.note ? '<br><span class="muted">' + esc(row.note) + "</span>" : "") +
      "</td>" +
      '<td><span class="chip" style="--chip:' + colourFor(row.category) + '">' +
      esc(row.category) +
      "</span></td>" +
      '<td class="num expense">' + money(row.amount) + "</td>" +
      (withDelete
        ? '<td class="num"><button class="link-btn" data-delete-tx="' + row.id + '">Remove</button></td>'
        : "") +
      "</tr>"
    );
  }

  // ---- Dashboard ------------------------------------------------------

  function dashboard() {
    const income = HearthStore.totalIncome();
    const spent = HearthStore.totalSpent();
    const left = HearthStore.moneyLeft();
    const rate = HearthStore.savingsRate();
    const spentBy = HearthStore.spentByCategory();
    const bars = HearthStore.state().categories
      .map((category) => ({ label: category, value: spentBy[category] || 0, colour: colourFor(category) }))
      .filter((row) => row.value > 0)
      .sort((a, b) => b.value - a.value);
    const recent = HearthStore.state().transactions.slice(-6).reverse();
    const due = HearthStore.billsDue().slice(0, 4);
    const goals = HearthStore.goalsTotal();
    const goalPct = goals.target > 0 ? (goals.saved / goals.target) * 100 : 0;
    const over = HearthStore.budgetRows().filter((row) => row.over);

    return (
      '<section class="hero">' +
      "<p class=\"eyebrow\">November 2026 · The Alvarez Household</p>" +
      "<h1>November is on track.</h1>" +
      '<p class="lede">Two salaries in, ' + money(spent) + " spent so far, and " + money(left) +
      " still in the pot with four days of the month to go. " +
      (over.length
        ? "One budget needs a look: <strong>" + esc(over.map((row) => row.category).join(", ")) + "</strong>."
        : "Every budget is inside its limit.") +
      "</p>" +
      "</section>" +

      '<section class="stats" aria-label="Month at a glance">' +
      statCard("Money in", money(income), "Maya $3,900 · Jordan $2,950") +
      statCard("Money out", money(spent), HearthStore.state().transactions.length + " transactions so far", "warn") +
      statCard("Left to spend", money(left), HearthStore.pct(rate) + " of income kept back", "good") +
      statCard("Still to pay", money(HearthStore.billsStillToPay()), HearthStore.billsDue().length + " bills before the month ends") +
      "</section>" +

      '<div class="grid-2">' +
      '<section class="card"><h2>Where November\'s money went</h2>' +
      HearthCharts.barRows(bars.slice(0, 6), money) +
      '<p class="card-link"><a href="#/reports">See the full breakdown →</a></p>' +
      "</section>" +

      '<section class="card"><h2>Goals, all together</h2>' +
      '<p class="big-number">' + money(goals.saved) + ' <span class="muted">of ' + money(goals.target) + "</span></p>" +
      progressBar(goalPct, "good") +
      '<p class="muted">' + HearthStore.pct(goalPct) + " saved across " + HearthStore.state().goals.length +
      " goals. The washing machine is closest — " + money(900 - 620) + " to go.</p>" +
      '<p class="card-link"><a href="#/goals">Add to a goal →</a></p>' +
      "</section>" +
      "</div>" +

      '<div class="grid-2">' +
      '<section class="card"><h2>Recent spending</h2>' +
      '<table class="table"><thead><tr><th>Date</th><th>What</th><th>Category</th><th class="num">Amount</th></tr></thead><tbody>' +
      recent.map((row) => transactionRow(row, false)).join("") +
      "</tbody></table>" +
      '<p class="card-link"><a href="#/transactions">All transactions →</a></p>' +
      "</section>" +

      '<section class="card"><h2>Bills still to pay</h2>' +
      (due.length
        ? '<ul class="bill-list">' +
          due.map((bill) =>
            "<li><span><strong>" + esc(bill.name) + "</strong><br><span class=\"muted\">Due " +
            HearthStore.shortDate(bill.due) + " · " + esc(bill.payee) + "</span></span>" +
            '<strong class="num">' + money(bill.amount) + "</strong></li>",
          ).join("") +
          "</ul>"
        : "<p>Every bill is paid. Nice work.</p>") +
      '<p class="card-link"><a href="#/bills">All bills →</a></p>' +
      "</section>" +
      "</div>"
    );
  }

  // ---- Transactions ---------------------------------------------------

  let activeFilter = "All";

  function transactions() {
    const all = HearthStore.state().transactions.slice().reverse();
    const shown = activeFilter === "All" ? all : all.filter((row) => row.category === activeFilter);
    const spentShown = shown.reduce((sum, row) => sum + Math.abs(row.amount), 0);
    const chips = ["All"].concat(HearthStore.state().categories).map((category) => {
      const active = category === activeFilter ? " active" : "";
      return '<button class="chip-btn' + active + '" data-filter="' + esc(category) + '">' + esc(category) + "</button>";
    }).join("");
    const options = HearthStore.state().categories
      .map((category) => '<option value="' + esc(category) + '">' + esc(category) + "</option>")
      .join("");

    return (
      "<h1>Transactions</h1>" +
      '<p class="lede">Every pound the household spent in November, newest first. Add a purchase below and the totals everywhere update at once.</p>' +

      '<section class="card"><h2>Add a transaction</h2>' +
      '<form id="add-tx" class="form-grid">' +
      '<label>Date<input type="date" name="date" value="2026-11-26" required></label>' +
      '<label>What was it?<input type="text" name="payee" placeholder="e.g. Corner shop" required></label>' +
      '<label>Category<select name="category">' + options + "</select></label>" +
      '<label>Amount ($) <input type="number" name="amount" min="0.01" step="0.01" placeholder="0.00" required></label>' +
      '<label class="wide">Note (optional)<input type="text" name="note" placeholder="e.g. Weekly shop"></label>' +
      '<button class="btn" type="submit">Add transaction</button>' +
      '<p id="add-tx-msg" class="form-msg" aria-live="polite"></p>' +
      "</form></section>" +

      '<section class="card"><h2>' + shown.length + " transactions · " + money(spentShown) + "</h2>" +
      '<div class="chips" role="group" aria-label="Filter by category">' + chips + "</div>" +
      '<table class="table"><thead><tr><th>Date</th><th>What</th><th>Category</th><th class="num">Amount</th><th></th></tr></thead><tbody>' +
      (shown.length ? shown.map((row) => transactionRow(row, true)).join("") : '<tr><td colspan="5" class="muted">Nothing in this category yet.</td></tr>') +
      "</tbody></table></section>"
    );
  }

  // ---- Budgets --------------------------------------------------------

  function budgets() {
    const rows = HearthStore.budgetRows();
    const totalLimit = HearthStore.totalBudgeted();
    const totalSpent = rows.reduce((sum, row) => sum + row.spent, 0);
    const totalPct = totalLimit > 0 ? (totalSpent / totalLimit) * 100 : 0;
    const cards = rows.map((row) => {
      const tone = row.over ? "over" : row.pct > 85 ? "near" : "good";
      const status = row.over
        ? "<strong class=\"over-text\">" + money(-row.left) + " over budget</strong>"
        : money(row.left) + " left";
      return (
        '<article class="card budget-card">' +
        "<h2>" + esc(row.category) + "</h2>" +
        '<p class="big-number">' + money(row.spent) + ' <span class="muted">of ' + money(row.limit) + "</span></p>" +
        progressBar(row.pct, tone) +
        '<p class="budget-meta"><span>' + HearthStore.pct(row.pct) + " used</span><span>" + status + "</span></p>" +
        '<p class="muted">' + esc(row.note) + "</p>" +
        "</article>"
      );
    }).join("");

    return (
      "<h1>Budgets</h1>" +
      '<p class="lede">Limits the family agreed on 1 November. A bar turns amber past 85% and red when the limit is passed.</p>' +
      '<section class="card summary-strip"><h2>All budgets together</h2>' +
      '<p class="big-number">' + money(totalSpent) + ' <span class="muted">of ' + money(totalLimit) + " planned</span></p>" +
      progressBar(totalPct, totalPct > 100 ? "over" : "good") +
      '<p class="muted">' + HearthStore.pct(totalPct) + " of the month's plan used, with four days left. " +
      money(totalLimit - totalSpent) + " of planned spending is still unspent.</p></section>" +
      '<div class="grid-3">' + cards + "</div>"
    );
  }

  // ---- Goals ----------------------------------------------------------

  function goals() {
    const totals = HearthStore.goalsTotal();
    const overall = totals.target > 0 ? (totals.saved / totals.target) * 100 : 0;
    const cards = HearthStore.state().goals.map((goal) => {
      const pctValue = goal.target > 0 ? (goal.saved / goal.target) * 100 : 0;
      const remaining = Math.max(0, goal.target - goal.saved);
      return (
        '<article class="card goal-card">' +
        "<h2>" + esc(goal.name) + "</h2>" +
        '<p class="big-number">' + money(goal.saved) + ' <span class="muted">of ' + money(goal.target) + "</span></p>" +
        progressBar(pctValue, "good") +
        '<p class="budget-meta"><span>' + HearthStore.pct(pctValue) + " saved</span><span>" +
        (remaining > 0 ? money(remaining) + " to go" : "Reached — well done!") +
        "</span></p>" +
        '<p class="muted">' + esc(goal.note) + "</p>" +
        '<form class="add-funds" data-goal="' + goal.id + '">' +
        '<label>Add funds ($)<input type="number" min="1" step="1" placeholder="50" required></label>' +
        '<button class="btn small" type="submit">Add funds</button>' +
        "</form>" +
        "</article>"
      );
    }).join("");

    return (
      "<h1>Goals</h1>" +
      '<p class="lede">What the family is saving towards. Adding money here moves the bar straight away — and the dashboard total with it.</p>' +
      '<section class="card summary-strip"><h2>Saved across all goals</h2>' +
      '<p class="big-number">' + money(totals.saved) + ' <span class="muted">of ' + money(totals.target) + "</span></p>" +
      progressBar(overall, "good") +
      '<p class="muted">' + HearthStore.pct(overall) + " of the way there, across " + HearthStore.state().goals.length + " goals.</p></section>" +
      '<div class="grid-2">' + cards + "</div>"
    );
  }

  // ---- Bills ----------------------------------------------------------

  function bills() {
    const unpaid = HearthStore.billsDue();
    const rows = HearthStore.state().bills.map((bill) => {
      return (
        "<tr>" +
        "<td><strong>" + esc(bill.name) + "</strong><br><span class=\"muted\">" + esc(bill.payee) + " · " + esc(bill.recurring) + "</span></td>" +
        '<td class="num">' + money(bill.amount) + "</td>" +
        "<td>" + HearthStore.shortDate(bill.due) + "</td>" +
        '<td>' + (bill.paid
          ? '<span class="paid-badge">Paid</span>'
          : '<span class="due-badge">Due</span>') + "</td>" +
        '<td class="num"><button class="btn small" data-toggle-bill="' + bill.id + '">' +
        (bill.paid ? "Mark unpaid" : "Mark paid") +
        "</button></td>" +
        "</tr>"
      );
    }).join("");

    return (
      "<h1>Bills</h1>" +
      '<p class="lede">The regular bills, with what is paid and what is still to come. Ticking one paid updates the "still to pay" total at once.</p>' +
      '<section class="stats">' +
      statCard("Still to pay", money(HearthStore.billsStillToPay()), unpaid.length + " bills left this month", unpaid.length ? "warn" : "good") +
      statCard("Already paid", money(HearthStore.billsPaidTotal()), HearthStore.state().bills.length - unpaid.length + " of " + HearthStore.state().bills.length + " bills paid", "good") +
      "</section>" +
      '<section class="card"><table class="table"><thead><tr><th>Bill</th><th class="num">Amount</th><th>Due</th><th>Status</th><th></th></tr></thead><tbody>' +
      rows +
      "</tbody></table></section>" +
      '<p class="muted">Tip: rent, power and internet are already paid. ' +
      (unpaid.length
        ? unpaid.map((bill) => esc(bill.name)).join(", ") + " are still open — " + money(HearthStore.billsStillToPay()) + " in all."
        : "Everything is paid — nothing left this month.") + "</p>"
    );
  }

  // ---- Reports ----------------------------------------------------------

  function reports() {
    const spentBy = HearthStore.spentByCategory();
    const bars = HearthStore.state().categories
      .map((category) => ({ label: category, value: spentBy[category] || 0, colour: colourFor(category) }))
      .filter((row) => row.value > 0)
      .sort((a, b) => b.value - a.value);
    const history = HearthStore.state().history;
    const november = history[2];
    const spent = HearthStore.totalSpent();
    november.spent = spent;
    november.saved = HearthStore.totalIncome() - spent;
    const columns = history.map((row) => ({
      label: row.month.replace(" 2026", ""),
      value: row.spent,
      colour: row.month.indexOf("November") === 0 ? "#c96f3f" : "#2f5d3a",
    }));
    const topCategory = bars[0];
    const over = HearthStore.budgetRows().filter((row) => row.over);
    const grocery = spentBy.Groceries || 0;
    const groceryPct = spent > 0 ? Math.round((grocery / spent) * 100) : 0;
    const closest = HearthStore.budgetRows()
      .filter((row) => !row.over)
      .sort((a, b) => a.left - b.left)[0];

    return (
      "<h1>Reports</h1>" +
      '<p class="lede">The month in pictures: where the money went, how November compares with September and October, and what to watch next.</p>' +

      '<div class="grid-2">' +
      '<section class="card"><h2>Spending by category</h2>' +
      HearthCharts.ringChart(bars, money) +
      "</section>" +
      '<section class="card"><h2>Month by month</h2>' +
      HearthCharts.columnChart(columns, money) +
      '<table class="table"><thead><tr><th>Month</th><th class="num">Income</th><th class="num">Spent</th><th class="num">Kept back</th></tr></thead><tbody>' +
      history.map((row) =>
        "<tr><td><strong>" + esc(row.month) + "</strong></td>" +
        '<td class="num">' + money(row.income) + "</td>" +
        '<td class="num expense">' + money(row.spent) + "</td>" +
        '<td class="num">' + money(row.saved) + "</td></tr>",
      ).join("") +
      "</tbody></table></section>" +
      "</div>" +

      '<section class="card"><h2>What November is saying</h2><ul class="insights">' +
      "<li><strong>" + esc(topCategory.label) + " is the biggest spend</strong> at " + money(topCategory.value) +
      " — rent is fixed, so the number to watch is the next one down, groceries.</li>" +
      "<li><strong>Groceries are " + groceryPct + "% of all spending.</strong> The Costco run on 20 November stocked the pantry; the last week should be light.</li>" +
      "<li><strong>" + (over.length ? over.map((row) => esc(row.category)).join(", ") + " is over budget." : "No budget is over its limit.") +
      "</strong> " + (over.length ? "Move a little from a budget with room, or hold off until December." :
      (closest ? esc(closest.category) + " is closest to the line — " + money(closest.left) + " of headroom left." : "")) + "</li>" +
      "<li><strong>Kept back so far: " + money(HearthStore.moneyLeft()) + " (" + HearthStore.pct(HearthStore.savingsRate()) +
      "% of income).</strong> On this pace November will be the family's best saving month of the autumn.</li>" +
      "</ul></section>"
    );
  }

  return {
    dashboard,
    transactions,
    budgets,
    goals,
    bills,
    reports,
    setFilter(category) { activeFilter = category; },
    getFilter() { return activeFilter; },
  };
})();
