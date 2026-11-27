// Hearth Ledger — main.js
// The router and the event wiring. Routes live after the hash, so every
// page is a link and the back button works: #/ is the dashboard, then
// #/transactions, #/budgets, #/goals, #/bills and #/reports. After each
// render the page's own controls are wired up: the add-transaction form,
// the category filter chips, the bill toggles and the goal top-ups.

(function () {
  "use strict";

  const ROUTES = {
    "": HearthViews.dashboard,
    transactions: HearthViews.transactions,
    budgets: HearthViews.budgets,
    goals: HearthViews.goals,
    bills: HearthViews.bills,
    reports: HearthViews.reports,
  };

  const TITLES = {
    "": "Dashboard",
    transactions: "Transactions",
    budgets: "Budgets",
    goals: "Goals",
    bills: "Bills",
    reports: "Reports",
  };

  const app = document.getElementById("app");

  function currentRoute() {
    const hash = window.location.hash || "#/";
    const name = hash.replace(/^#\/?/, "").split("/")[0];
    return ROUTES[name] ? name : "";
  }

  function markActiveNav(route) {
    const links = document.querySelectorAll(".nav a");
    for (const link of links) {
      const target = link.getAttribute("href").replace(/^#\/?/, "");
      if (target === route) link.setAttribute("aria-current", "page");
      else link.removeAttribute("aria-current");
    }
  }

  function render() {
    const route = currentRoute();
    app.innerHTML = ROUTES[route]();
    markActiveNav(route);
    document.title = "Hearth Ledger — " + TITLES[route];
    wirePage(route);
    window.scrollTo(0, 0);
  }

  function wirePage(route) {
    if (route === "transactions") wireTransactions();
    if (route === "bills") wireBills();
    if (route === "goals") wireGoals();
  }

  function wireTransactions() {
    const form = document.getElementById("add-tx");
    if (form) {
      form.addEventListener("submit", (event) => {
        event.preventDefault();
        const data = new FormData(form);
        const added = HearthStore.addTransaction({
          date: String(data.get("date") || ""),
          payee: String(data.get("payee") || ""),
          category: String(data.get("category") || ""),
          amount: String(data.get("amount") || ""),
          note: String(data.get("note") || ""),
        });
        const msg = document.getElementById("add-tx-msg");
        if (added) {
          if (msg) msg.textContent = "Added: " + added.payee + " — " + HearthStore.money(added.amount) + ".";
          form.reset();
          const dateInput = form.querySelector('input[name="date"]');
          if (dateInput) dateInput.value = "2026-11-26";
          render();
          const after = document.getElementById("add-tx-msg");
          if (after) after.textContent = "Added: " + added.payee + " — " + HearthStore.money(added.amount) + ".";
        } else if (msg) {
          msg.textContent = "Please fill in the date, what it was, a category and an amount.";
        }
      });
    }

    for (const chip of document.querySelectorAll("[data-filter]")) {
      chip.addEventListener("click", () => {
        HearthViews.setFilter(chip.getAttribute("data-filter") || "All");
        render();
      });
    }

    const search = document.getElementById("tx-search");
    if (search) {
      search.addEventListener("input", () => {
        HearthViews.setSearch(search.value);
        render();
        // Re-rendering rebuilds the input, so put the caret back where
        // the typing left it instead of losing focus after one letter.
        const again = document.getElementById("tx-search");
        if (again) {
          again.focus();
          again.setSelectionRange(again.value.length, again.value.length);
        }
      });
    }

    const sort = document.getElementById("tx-sort");
    if (sort) {
      sort.addEventListener("change", () => {
        HearthViews.setSort(sort.value);
        render();
      });
    }

    const exporter = document.getElementById("tx-export");
    if (exporter) {
      exporter.addEventListener("click", () => {
        const rows = HearthViews.shownTransactions();
        const cell = (value) => '"' + String(value).replace(/"/g, '""') + '"';
        const csv =
          "date,payee,category,amount,note\n" +
          rows
            .map((row) => [row.date, row.payee, row.category, row.amount.toFixed(2), row.note].map(cell).join(","))
            .join("\n") +
          "\n";
        const link = document.createElement("a");
        link.href = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
        link.download = "hearth-ledger-november-2026.csv";
        link.click();
        URL.revokeObjectURL(link.href);
      });
    }

    for (const button of document.querySelectorAll("[data-delete-tx]")) {
      button.addEventListener("click", () => {
        if (window.confirm("Remove this transaction?")) {
          HearthStore.removeTransaction(button.getAttribute("data-delete-tx") || "");
          render();
        }
      });
    }
  }

  function wireBills() {
    for (const button of document.querySelectorAll("[data-toggle-bill]")) {
      button.addEventListener("click", () => {
        HearthStore.toggleBillPaid(button.getAttribute("data-toggle-bill") || "");
        render();
      });
    }
  }

  function wireGoals() {
    for (const form of document.querySelectorAll(".add-funds")) {
      form.addEventListener("submit", (event) => {
        event.preventDefault();
        const input = form.querySelector("input");
        const goal = HearthStore.addToGoal(
          form.getAttribute("data-goal") || "",
          input ? input.value : "",
        );
        if (goal) render();
      });
    }
  }

  window.addEventListener("hashchange", render);
  render();
})();
