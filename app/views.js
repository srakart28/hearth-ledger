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

  function billBadge(bill) {
    const status = HearthStore.billStatus(bill);
    return '<span class="badge badge-' + status.key + '">' + status.label + "</span>";
  }

  function dashboard() {
    const income = HearthStore.totalIncome();
    const spent = HearthStore.totalSpent();
    const left = HearthStore.moneyLeft();
    const afterBills = HearthStore.leftAfterBills();
    const daysLeft = HearthStore.daysLeftInMonth();
    const spentBy = HearthStore.spentByCategory();
    const bars = HearthStore.state().categories
      .map((category) => ({ label: category, value: spentBy[category] || 0, colour: colourFor(category) }))
      .filter((row) => row.value > 0)
      .sort((a, b) => b.value - a.value);
    const recent = HearthStore.state().transactions.slice(-5).reverse();
    const due = HearthStore.billsDue().slice().sort((a, b) => (a.due < b.due ? -1 : 1));
    const overdue = HearthStore.overdueBills();
    const budgetRows = HearthStore.budgetRows();
    const over = budgetRows.filter((row) => row.over);
    const nearest = budgetRows.filter((row) => !row.over && row.pct < 100).sort((a, b) => b.pct - a.pct)[0];
    const goalRows = HearthStore.state().goals.map((goal) => ({
      goal,
      pctValue: goal.target > 0 ? (goal.saved / goal.target) * 100 : 0,
    }));
    const lookahead = HearthStore.state().lookahead;

    return (
      '<section class="hero">' +
      "<p class=\"eyebrow\">November 2026 · The Alvarez Household</p>" +
      "<h1>November is on track.</h1>" +
      '<p class="lede">Two salaries in, ' + money(spent) + " spent so far, and " + money(afterBills) +
      " left once the bills still to pay are spoken for — " + money(HearthStore.safeToSpendPerDay()) +
      " a day for the last " + daysLeft + " days. " +
      (over.length
        ? "One budget is over its limit: <strong>" + esc(over.map((row) => row.category).join(", ")) + "</strong>. "
        : nearest
          ? "No budget is over its limit; <strong>" + esc(nearest.category) + "</strong> is closest at " +
            HearthStore.pct(nearest.pct) + " used. "
          : "") +
      (overdue.length
        ? "<strong>" + overdue.length + (overdue.length === 1 ? " bill is" : " bills are") +
          " overdue</strong> — settle " + (overdue.length === 1 ? "it" : "them") + " on the Bills page."
        : "No bill is overdue.") +
      "</p>" +
      "</section>" +

      '<section class="stats" aria-label="Month at a glance">' +
      statCard("Money in", money(income), "Maya $3,900 · Jordan $2,950") +
      statCard("Money out", money(spent), HearthStore.state().transactions.length + " transactions so far", "warn") +
      statCard("Left after bills", money(afterBills), money(left) + " in the pot − " + money(HearthStore.billsStillToPay()) + " of bills", "good") +
      statCard("Safe to spend", money(HearthStore.safeToSpendPerDay()) + '<span class="per">/day</span>', "for the last " + daysLeft + " days of November", "good") +
      "</section>" +

      '<div class="grid-2">' +
      '<section class="card"><h2>Where November\'s money went</h2>' +
      HearthCharts.barRows(bars.slice(0, 7), money) +
      '<p class="card-link"><a href="#/reports">See the full breakdown →</a></p>' +
      "</section>" +

      '<section class="card"><h2>Spending pace</h2>' +
      HearthCharts.paceChart(HearthStore.dailyCumulative(), money) +
      '<p class="muted">Spending is running under the plan pace — at this rate November ends about ' +
      money(HearthStore.totalBudgeted() - spent - HearthStore.billsStillToPay()) + " inside the month's plan.</p>" +
      '<p class="card-link"><a href="#/reports">How the months compare →</a></p>' +
      "</section>" +
      "</div>" +

      '<div class="grid-2">' +
      '<section class="card"><h2>Recent spending</h2>' +
      '<table class="table"><thead><tr><th>Date</th><th>What</th><th>Category</th><th class="num">Amount</th></tr></thead><tbody>' +
      recent.map((row) => transactionRow(row, false)).join("") +
      "</tbody></table>" +
      '<p class="card-link"><a href="#/transactions">All transactions →</a></p>' +
      "</section>" +

      '<section class="card"><h2>Goals snapshot</h2>' +
      goalRows.map((row) =>
        '<div class="goal-mini"><span class="goal-mini-head"><strong>' + esc(row.goal.name) + "</strong>" +
        '<span class="muted">' + money(row.goal.saved) + " of " + money(row.goal.target) + "</span></span>" +
        progressBar(row.pctValue, "good") +
        "</div>",
      ).join("") +
      '<p class="card-link"><a href="#/goals">Add to a goal →</a></p>' +
      "</section>" +
      "</div>" +

      '<div class="grid-2">' +
      '<section class="card"><h2>Bills still to pay</h2>' +
      (due.length
        ? '<ul class="bill-list">' +
          due.map((bill) =>
            "<li><span><strong>" + esc(bill.name) + "</strong> " + billBadge(bill) + "<br><span class=\"muted\">Due " +
            HearthStore.shortDate(bill.due) + " · " + esc(bill.payee) + "</span></span>" +
            '<strong class="num">' + money(bill.amount) + "</strong></li>",
          ).join("") +
          "</ul>"
        : "<p>Every bill is paid. Nice work.</p>") +
      '<p class="card-link"><a href="#/bills">All bills →</a></p>' +
      "</section>" +

      '<section class="card"><h2>Coming up in December</h2>' +
      '<ul class="bill-list">' +
      lookahead.map((item) =>
        "<li><span><strong>" + esc(item.label) + "</strong><br><span class=\"muted\">" +
        HearthStore.shortDate(item.date) + " · " + esc(item.detail) + "</span></span>" +
        '<strong class="num ' + (item.income ? "income" : "expense") + '">' +
        (item.income ? "+" : "−") + money(item.amount).slice(0) + "</strong></li>",
      ).join("") +
      "</ul>" +
      '<p class="muted">Rent is covered by what is already left after November\'s bills — no scramble on the 1st.</p>' +
      "</section>" +
      "</div>"
    );
  }

  // ---- Transactions ---------------------------------------------------

  let activeFilter = "All";
  let searchText = "";
  let sortMode = "newest";

  const SORT_LABELS = {
    newest: "Newest first",
    oldest: "Oldest first",
    largest: "Largest first",
    smallest: "Smallest first",
  };

  function sortTransactions(rows) {
    const out = rows.slice();
    if (sortMode === "oldest") out.reverse();
    if (sortMode === "largest") out.sort((a, b) => Math.abs(b.amount) - Math.abs(a.amount));
    if (sortMode === "smallest") out.sort((a, b) => Math.abs(a.amount) - Math.abs(b.amount));
    return out;
  }

  function transactions() {
    const found = HearthStore.searchTransactions(searchText);
    const filtered = activeFilter === "All" ? found : found.filter((row) => row.category === activeFilter);
    const shown = sortTransactions(filtered);
    const spentShown = shown.reduce((sum, row) => sum + Math.abs(row.amount), 0);
    const chips = ["All"].concat(HearthStore.state().categories).map((category) => {
      const active = category === activeFilter ? " active" : "";
      return '<button class="chip-btn' + active + '" data-filter="' + esc(category) + '">' + esc(category) + "</button>";
    }).join("");
    const options = HearthStore.state().categories
      .map((category) => '<option value="' + esc(category) + '">' + esc(category) + "</option>")
      .join("");

    const sortOptions = Object.keys(SORT_LABELS)
      .map((key) => '<option value="' + key + '"' + (key === sortMode ? " selected" : "") + ">" + SORT_LABELS[key] + "</option>")
      .join("");

    return (
      "<h1>Transactions</h1>" +
      '<p class="lede">Every dollar the household spent in November. Search it, sort it, add a purchase below — the totals everywhere update at once.</p>' +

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
      '<div class="tools-row">' +
      '<label class="tool-search">Search<input type="search" id="tx-search" placeholder="Try “pharmacy”, “fuel”, “Whole Foods”…" value="' + esc(searchText) + '"></label>' +
      '<label class="tool-sort">Sort<select id="tx-sort">' + sortOptions + "</select></label>" +
      '<button class="btn small" id="tx-export" type="button">Download CSV</button>' +
      "</div>" +
      '<div class="chips" role="group" aria-label="Filter by category">' + chips + "</div>" +
      '<table class="table"><thead><tr><th>Date</th><th>What</th><th>Category</th><th class="num">Amount</th><th></th></tr></thead><tbody>' +
      (shown.length ? shown.map((row) => transactionRow(row, true)).join("") : '<tr><td colspan="5" class="muted">Nothing matches — try a different search or category.</td></tr>') +
      "</tbody></table></section>"
    );
  }

  // ---- Budgets --------------------------------------------------------

  function budgets() {
    const rows = HearthStore.budgetRows();
    const totalLimit = HearthStore.totalBudgeted();
    const totalSpent = rows.reduce((sum, row) => sum + row.spent, 0);
    const totalPct = totalLimit > 0 ? (totalSpent / totalLimit) * 100 : 0;
    const daysLeft = HearthStore.daysLeftInMonth();
    const dayOfMonth = Number(HearthStore.todayIso().split("-")[2]);
    const spentPerDay = totalSpent / Math.max(1, dayOfMonth);
    const planPerDay = totalLimit / HearthStore.state().household.daysInMonth;
    const cards = rows.map((row) => {
      const tone = row.over ? "over" : row.pct > 85 ? "near" : "good";
      const status = row.over
        ? "<strong class=\"over-text\">" + money(-row.left) + " over budget</strong>"
        : money(row.left) + " left";
      const count = HearthStore.state().transactions.filter((tx) => tx.category === row.category).length;
      const biggest = HearthStore.largestTransaction(row.category);
      return (
        '<article class="card budget-card">' +
        "<h2>" + esc(row.category) + "</h2>" +
        '<p class="big-number">' + money(row.spent) + ' <span class="muted">of ' + money(row.limit) + "</span></p>" +
        progressBar(row.pct, tone) +
        '<p class="budget-meta"><span>' + HearthStore.pct(row.pct) + " used</span><span>" + status + "</span></p>" +
        '<p class="muted">' + esc(row.note) + "</p>" +
        '<p class="budget-facts">' + count + (count === 1 ? " purchase" : " purchases") +
        (biggest ? " · biggest: " + esc(biggest.payee.split(" — ")[0]) + " " + money(Math.abs(biggest.amount)) : "") +
        "</p>" +
        "</article>"
      );
    }).join("");

    return (
      "<h1>Budgets</h1>" +
      '<p class="lede">Limits the family agreed on 1 November. A bar turns amber past 85% and red when the limit is passed.</p>' +
      '<section class="card summary-strip"><h2>All budgets together</h2>' +
      '<p class="big-number">' + money(totalSpent) + ' <span class="muted">of ' + money(totalLimit) + " planned</span></p>" +
      progressBar(totalPct, totalPct > 100 ? "over" : "good") +
      '<p class="muted">' + HearthStore.pct(totalPct) + " of the month's plan used, with " + daysLeft + " days left. " +
      money(totalLimit - totalSpent) + " of planned spending is still unspent. The family is spending " +
      money(spentPerDay) + " a day against a planned " + money(planPerDay) + " a day — under the plan, with room for the bills still to come.</p></section>" +
      '<div class="budget-grid">' + cards + "</div>"
    );
  }

  // ---- Goals ----------------------------------------------------------

  function goals() {
    const totals = HearthStore.goalsTotal();
    const overall = totals.target > 0 ? (totals.saved / totals.target) * 100 : 0;
    const monthlyTotal = HearthStore.state().goals.reduce((sum, goal) => sum + (goal.monthly || 0), 0);
    const cards = HearthStore.state().goals.map((goal) => {
      const pctValue = goal.target > 0 ? (goal.saved / goal.target) * 100 : 0;
      const remaining = Math.max(0, goal.target - goal.saved);
      const projection = HearthStore.goalProjection(goal);
      const projectionLine = remaining <= 0
        ? "Reached — well done!"
        : projection.months
          ? "At " + money(goal.monthly) + " a month from payday, this pot fills in " +
            projection.months + (projection.months === 1 ? " month" : " months") + " — " + projection.when + "."
          : projection.when;
      return (
        '<article class="card goal-card">' +
        "<h2>" + esc(goal.name) + "</h2>" +
        '<p class="big-number">' + money(goal.saved) + ' <span class="muted">of ' + money(goal.target) + "</span></p>" +
        progressBar(pctValue, "good") +
        '<p class="budget-meta"><span>' + HearthStore.pct(pctValue) + " saved</span><span>" +
        (remaining > 0 ? money(remaining) + " to go" : "Reached — well done!") +
        "</span></p>" +
        '<p class="muted">' + esc(goal.note) + "</p>" +
        '<p class="projection">' + esc(projectionLine) + "</p>" +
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
      '<p class="muted">' + HearthStore.pct(overall) + " of the way there, across " + HearthStore.state().goals.length +
      " goals. On payday the family puts " + money(monthlyTotal) + " a month into these pots before anything else is spent — pay yourself first, in practice.</p></section>" +
      '<div class="grid-2">' + cards + "</div>"
    );
  }

  // ---- Bills ----------------------------------------------------------

  function bills() {
    const unpaid = HearthStore.billsDue();
    const overdue = HearthStore.overdueBills();
    const ordered = HearthStore.state().bills.slice().sort((a, b) => (a.due < b.due ? -1 : 1));
    const rows = ordered.map((bill) => {
      return (
        "<tr>" +
        "<td><strong>" + esc(bill.name) + "</strong><br><span class=\"muted\">" + esc(bill.payee) + " · " + esc(bill.recurring) + "</span></td>" +
        '<td class="num">' + money(bill.amount) + "</td>" +
        "<td>" + HearthStore.shortDate(bill.due) + "</td>" +
        "<td>" + billBadge(bill) + "</td>" +
        '<td class="num"><button class="btn small" data-toggle-bill="' + bill.id + '">' +
        (bill.paid ? "Mark unpaid" : "Mark paid") +
        "</button></td>" +
        "</tr>"
      );
    }).join("");

    return (
      "<h1>Bills</h1>" +
      '<p class="lede">The regular bills, with what is paid and what is still to come. Ticking one paid updates the "still to pay" total at once.' +
      (overdue.length
        ? " <strong>" + overdue.length + (overdue.length === 1 ? " bill is" : " bills are") + " past its due date</strong> — they are marked Overdue below."
        : "") +
      "</p>" +
      '<section class="stats stats-3">' +
      statCard("Still to pay", money(HearthStore.billsStillToPay()), unpaid.length + " bills left this month", unpaid.length ? "warn" : "good") +
      statCard("Overdue", money(overdue.reduce((sum, bill) => sum + bill.amount, 0)), overdue.length ? overdue.map((bill) => esc(bill.payee)).join(", ") : "Nothing overdue", overdue.length ? "warn" : "good") +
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
    const spent = HearthStore.totalSpent();
    // November's row is filled in from the live transactions rather
    // than stored, so the table can never disagree with the other pages.
    const history = HearthStore.state().history.map((row) => ({ ...row }));
    history[2].spent = spent;
    history[2].saved = HearthStore.totalIncome() - spent;
    const columns = history.map((row) => ({
      label: row.month.replace(" 2026", ""),
      value: row.spent,
      colour: row.month.indexOf("November") === 0 ? "#c96f3f" : "#2f5d3a",
    }));
    const comparison = HearthStore.categoryComparison();
    const topCategory = bars[0];
    const over = HearthStore.budgetRows().filter((row) => row.over);
    const grocery = spentBy.Groceries || 0;
    const groceryPct = spent > 0 ? Math.round((grocery / spent) * 100) : 0;
    const closest = HearthStore.budgetRows()
      .filter((row) => !row.over)
      .sort((a, b) => a.left - b.left)[0];
    const faller = comparison.filter((row) => row.category !== "Housing").sort((a, b) => a.delta - b.delta)[0];
    const riser = comparison.slice().sort((a, b) => b.delta - a.delta)[0];
    const downCount = comparison.filter((row) => row.delta < 0).length;

    return (
      "<h1>Reports</h1>" +
      '<p class="lede">The month in pictures: where the money went, how the spending built up day by day, how November compares with October category by category, and what to watch next.</p>' +

      '<div class="grid-2">' +
      '<section class="card"><h2>Spending by category</h2>' +
      HearthCharts.ringChart(bars, money) +
      "</section>" +
      '<section class="card"><h2>Spending pace, day by day</h2>' +
      HearthCharts.paceChart(HearthStore.dailyCumulative(), money) +
      '<p class="muted">The line stays under the plan pace all month — the mid-month Costco shop is the one visible step, and it flattens out again within days.</p>' +
      "</section>" +
      "</div>" +

      '<section class="card"><h2>November vs October, category by category</h2>' +
      '<p class="muted">Coloured bar: November so far. Grey bar: the whole of October. Spending is down in ' +
      downCount + " of " + comparison.length + " categories.</p>" +
      HearthCharts.compareBars(comparison, money) +
      "</section>" +

      '<div class="grid-2">' +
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

      '<section class="card"><h2>What November is saying</h2><ul class="insights">' +
      "<li><strong>" + esc(topCategory.label) + " is the biggest spend</strong> at " + money(topCategory.value) +
      " — rent is fixed, so the number to watch is the next one down, groceries.</li>" +
      "<li><strong>Groceries are " + groceryPct + "% of all spending.</strong> The biggest single improvement on October is " +
      esc(faller.category) + ", " + money(-faller.delta) + " lower — no school-start costs this month. The Costco run on 20 November stocked the pantry; the last week should be light.</li>" +
      "<li><strong>" + (over.length ? over.map((row) => esc(row.category)).join(", ") + " is over budget." : "No budget is over its limit.") +
      "</strong> " + (over.length ? "Move a little from a budget with room, or hold off until December." :
      (closest ? esc(closest.category) + " is closest to the line — " + money(closest.left) + " of headroom left." : "")) +
      (riser.delta > 0 ? " The one category up on October is " + esc(riser.category) + ", by " + money(riser.delta) + " — winter coats for two growing kids, a one-off." : "") + "</li>" +
      "<li><strong>Kept back so far: " + money(HearthStore.moneyLeft()) + " (" + HearthStore.pct(HearthStore.savingsRate()) +
      "% of income).</strong> On this pace November will be the family's best saving month of the autumn.</li>" +
      "</ul></section>" +
      "</div>"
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
    setSearch(text) { searchText = text; },
    getSearch() { return searchText; },
    setSort(mode) { sortMode = SORT_LABELS[mode] ? mode : "newest"; },
    getSort() { return sortMode; },
    shownTransactions() {
      const found = HearthStore.searchTransactions(searchText);
      const filtered = activeFilter === "All" ? found : found.filter((row) => row.category === activeFilter);
      return sortTransactions(filtered);
    },
  };
})();
