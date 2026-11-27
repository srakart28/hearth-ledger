// Hearth Ledger — charts.js
// Two tiny chart builders, drawn with plain HTML and CSS so they need no
// library and no canvas: horizontal bars for spending by category, and a
// ring (a conic-gradient disc with a hole) for the budget share.

const HearthCharts = (function () {
  // A palette that stays readable on the cream cards, one colour per
  // category, reused by the bars, the ring and the category dots.
  const CATEGORY_COLOURS = {
    Housing: "#2f5d3a",
    Groceries: "#7a9b4e",
    Dining: "#c96f3f",
    Transport: "#4a7fa5",
    Utilities: "#8a6fb8",
    Kids: "#d9a441",
    Health: "#4fa08a",
    Fun: "#c95f7e",
    Home: "#8c6a4f",
    Clothing: "#5f7a8c",
  };

  function colourFor(category) {
    return CATEGORY_COLOURS[category] || "#6b6558";
  }

  function escapeHtml(text) {
    return String(text)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  // Horizontal bars: [{label, value, colour}] plus the money formatter.
  // The longest bar is always full width; the rest scale against it.
  function barRows(rows, money) {
    const top = Math.max.apply(
      null,
      rows.map((row) => row.value).concat([0]),
    );
    return rows
      .map((row) => {
        const width = top > 0 ? (row.value / top) * 100 : 0;
        return (
          '<div class="bar-row">' +
          '<span class="bar-label">' + escapeHtml(row.label) + "</span>" +
          '<span class="bar-track"><span class="bar-fill" style="width:' +
          width.toFixed(1) +
          "%;background:" +
          (row.colour || colourFor(row.label)) +
          '"></span></span>' +
          '<span class="bar-value">' + money(row.value) + "</span>" +
          "</div>"
        );
      })
      .join("");
  }

  // A ring showing each slice's share of a whole, with a legend beneath.
  // Slices under 2% are folded into "Other" so the ring stays readable.
  function ringChart(rows, money) {
    const total = rows.reduce((sum, row) => sum + row.value, 0);
    if (total <= 0) return '<p class="muted">Nothing spent yet.</p>';
    const kept = [];
    let other = 0;
    for (const row of rows) {
      if (row.value / total < 0.02) other += row.value;
      else kept.push(row);
    }
    if (other > 0) kept.push({ label: "Other", value: other, colour: "#b9b2a4" });

    let at = 0;
    const stops = kept.map((row) => {
      const from = (at / total) * 360;
      at += row.value;
      const to = (at / total) * 360;
      return row.colour + " " + from.toFixed(1) + "deg " + to.toFixed(1) + "deg";
    });
    const ring =
      '<div class="ring" style="background:conic-gradient(' +
      stops.join(",") +
      ')" role="img" aria-label="Spending by category"><span class="ring-centre">' +
      money(total) +
      '<small>spent in November</small></span></div>';
    const legend = kept
      .map(
        (row) =>
          '<li><span class="dot" style="background:' +
          row.colour +
          '"></span>' +
          escapeHtml(row.label) +
          " — <strong>" +
          money(row.value) +
          "</strong> (" +
          Math.round((row.value / total) * 100) +
          "%)</li>",
      )
      .join("");
    return ring + '<ul class="legend">' + legend + "</ul>";
  }

  // A vertical column chart for comparing months, drawn with divs.
  function columnChart(bars, money) {
    const top = Math.max.apply(
      null,
      bars.map((bar) => bar.value).concat([0]),
    );
    return (
      '<div class="columns">' +
      bars
        .map((bar) => {
          const height = top > 0 ? (bar.value / top) * 100 : 0;
          return (
            '<div class="column">' +
            '<span class="column-value">' + money(bar.value) + "</span>" +
            '<span class="column-bar" style="height:' +
            height.toFixed(1) +
            "%;background:" +
            (bar.colour || "#2f5d3a") +
            '"></span>' +
            '<span class="column-label">' + escapeHtml(bar.label) + "</span>" +
            "</div>"
          );
        })
        .join("") +
      "</div>"
    );
  }

  return { colourFor, escapeHtml, barRows, ringChart, columnChart };
})();
