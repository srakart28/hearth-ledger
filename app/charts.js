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

  // A hand-drawn SVG line chart of cumulative spending against the
  // plan pace, from the store's dailyCumulative() points. The actual
  // line is terracotta, the pace a dashed green; both end values are
  // labelled so the picture reads without hovering.
  function paceChart(points, money) {
    if (!points.length) return '<p class="muted">No spending yet.</p>';
    const width = 560;
    const height = 190;
    const padL = 22;
    const padR = 64;
    const padT = 14;
    const padB = 22;
    const lastDay = points[points.length - 1].day;
    const top = Math.max.apply(
      null,
      points.map((point) => Math.max(point.spent, point.pace)).concat([1]),
    );
    const x = (day) => padL + ((day - 1) / Math.max(1, lastDay - 1)) * (width - padL - padR);
    const y = (value) => padT + (1 - value / top) * (height - padT - padB);
    const line = (key) =>
      points.map((point) => x(point.day).toFixed(1) + "," + y(point[key]).toFixed(1)).join(" ");
    const last = points[points.length - 1];
    const area =
      "M" + x(1).toFixed(1) + "," + y(0).toFixed(1) + " L" +
      points.map((point) => x(point.day).toFixed(1) + "," + y(point.spent).toFixed(1)).join(" L") +
      " L" + x(lastDay).toFixed(1) + "," + y(0).toFixed(1) + " Z";
    const ticks = [1, 8, 15, 22, lastDay]
      .filter((day, at, all) => day <= lastDay && all.indexOf(day) === at)
      .map(
        (day) =>
          '<text x="' + x(day).toFixed(1) + '" y="' + (height - 6) + '" class="chart-tick">Nov ' + day + "</text>",
      )
      .join("");
    return (
      '<svg class="pace-chart" viewBox="0 0 ' + width + " " + height + '" role="img" ' +
      'aria-label="Cumulative spending this month against the plan pace">' +
      '<path d="' + area + '" fill="rgba(201,111,63,0.13)"></path>' +
      '<polyline points="' + line("pace") + '" fill="none" stroke="#2f5d3a" stroke-width="2" stroke-dasharray="5 4"></polyline>' +
      '<polyline points="' + line("spent") + '" fill="none" stroke="#c96f3f" stroke-width="2.5"></polyline>' +
      '<circle cx="' + x(lastDay).toFixed(1) + '" cy="' + y(last.spent).toFixed(1) + '" r="3.5" fill="#c96f3f"></circle>' +
      '<text x="' + (x(lastDay) + 8).toFixed(1) + '" y="' + (y(last.spent) + 4).toFixed(1) + '" class="chart-end chart-end-spent">' + money(last.spent) + "</text>" +
      '<text x="' + (x(lastDay) + 8).toFixed(1) + '" y="' + (y(last.pace) + 4).toFixed(1) + '" class="chart-end chart-end-pace">' + money(last.pace) + "</text>" +
      ticks +
      "</svg>" +
      '<p class="chart-legend"><span class="dot" style="background:#c96f3f"></span>Spent so far' +
      ' <span class="dot" style="background:#2f5d3a"></span>Plan pace — the month\'s budgets spent evenly</p>'
    );
  }

  // Two slim bars per category, this month against last, with the
  // change written out — the Reports page's month comparison.
  function compareBars(rows, money) {
    const top = Math.max.apply(
      null,
      rows.map((row) => Math.max(row.november, row.october)).concat([1]),
    );
    return rows
      .map((row) => {
        const pctOf = (value) => ((value / top) * 100).toFixed(1);
        const delta =
          row.delta === 0
            ? '<span class="delta flat">the same</span>'
            : row.delta < 0
              ? '<span class="delta down">' + money(-row.delta) + " less</span>"
              : '<span class="delta up">' + money(row.delta) + " more</span>";
        return (
          '<div class="compare-row">' +
          '<span class="compare-label">' + escapeHtml(row.category) + "</span>" +
          '<span class="compare-bars">' +
          '<span class="compare-track"><span class="compare-fill now" style="width:' + pctOf(row.november) + "%;background:" + colourFor(row.category) + '"></span></span>' +
          '<span class="compare-track"><span class="compare-fill then" style="width:' + pctOf(row.october) + '%"></span></span>' +
          "</span>" +
          '<span class="compare-values"><strong>' + money(row.november) + '</strong> <span class="muted">vs ' + money(row.october) + "</span><br>" + delta + "</span>" +
          "</div>"
        );
      })
      .join("");
  }

  return { colourFor, escapeHtml, barRows, ringChart, columnChart, paceChart, compareBars };
})();
