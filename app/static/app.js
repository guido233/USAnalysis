const ranges = ["1M", "3M", "6M", "YTD", "1Y", "3Y", "5Y", "MAX"];
const palette = [
  "#2563eb",
  "#dc2626",
  "#16a34a",
  "#9333ea",
  "#ea580c",
  "#0891b2",
  "#4f46e5",
  "#be123c",
  "#15803d",
  "#a16207",
  "#0f766e",
];

const state = {
  indices: [],
  selectedIds: new Set(),
  span: "1Y",
};

const elements = {
  indices: document.querySelector("#indices"),
  ranges: document.querySelector("#ranges"),
  refresh: document.querySelector("#refresh"),
  status: document.querySelector("#status"),
  chart: document.querySelector("#chart"),
  legend: document.querySelector("#legend"),
  warnings: document.querySelector("#warnings"),
  caption: document.querySelector("#chart-caption"),
};

async function initialize() {
  renderRanges();
  elements.refresh.addEventListener("click", loadTrends);

  try {
    const response = await fetch("/api/indices");
    const payload = await response.json();
    state.indices = payload.indices;
    state.indices.slice(0, 4).forEach((index) => state.selectedIds.add(index.id));
    renderIndices();
    await loadTrends();
  } catch (error) {
    setStatus(`Unable to load indices: ${error.message}`);
  }
}

function renderIndices() {
  elements.indices.replaceChildren();

  state.indices.forEach((index) => {
    const label = document.createElement("label");
    label.className = "index-option";

    const input = document.createElement("input");
    input.type = "checkbox";
    input.value = index.id;
    input.checked = state.selectedIds.has(index.id);
    input.addEventListener("change", () => {
      if (input.checked) {
        state.selectedIds.add(index.id);
      } else {
        state.selectedIds.delete(index.id);
      }
      loadTrends();
    });

    const text = document.createElement("span");
    text.innerHTML = `<strong>${escapeHtml(index.name)}</strong><small>${escapeHtml(index.country)}</small>`;

    label.append(input, text);
    elements.indices.append(label);
  });
}

function renderRanges() {
  elements.ranges.replaceChildren();

  ranges.forEach((range) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = range === state.span ? "range active" : "range";
    button.textContent = range;
    button.addEventListener("click", () => {
      state.span = range;
      renderRanges();
      loadTrends();
    });
    elements.ranges.append(button);
  });
}

async function loadTrends() {
  const ids = Array.from(state.selectedIds);
  if (ids.length === 0) {
    drawChart([]);
    elements.legend.replaceChildren();
    elements.warnings.textContent = "";
    setStatus("Select at least one index");
    return;
  }

  setStatus("Loading data...");
  const query = new URLSearchParams({
    ids: ids.join(","),
    span: state.span,
  });

  try {
    const response = await fetch(`/api/trends?${query.toString()}`);
    if (!response.ok) {
      throw new Error(`API returned ${response.status}`);
    }
    const payload = await response.json();
    drawChart(payload.series);
    renderLegend(payload.series);
    renderWarnings(payload.warnings);
    setStatus(`${payload.series.length} series loaded`);
  } catch (error) {
    setStatus(`Unable to load trends: ${error.message}`);
  }
}

function drawChart(series) {
  elements.chart.replaceChildren();

  if (series.length === 0) {
    const empty = document.createElement("div");
    empty.className = "empty";
    empty.textContent = "No chart data";
    elements.chart.append(empty);
    return;
  }

  const allPoints = series.flatMap((item) => item.points);
  const values = allPoints.map((point) => point.normalized);
  const dates = allPoints.map((point) => new Date(`${point.date}T00:00:00Z`).getTime());
  const minValue = Math.min(...values);
  const maxValue = Math.max(...values);
  const minDate = Math.min(...dates);
  const maxDate = Math.max(...dates);
  const yMin = Math.floor((minValue - 2) / 5) * 5;
  const yMax = Math.ceil((maxValue + 2) / 5) * 5;
  const width = 960;
  const height = 440;
  const pad = { top: 24, right: 32, bottom: 58, left: 56 };
  const innerWidth = width - pad.left - pad.right;
  const innerHeight = height - pad.top - pad.bottom;
  const svg = createSvg("svg", {
    viewBox: `0 0 ${width} ${height}`,
    role: "img",
    "aria-label": "Normalized global index trend chart",
  });

  [yMin, 100, yMax].forEach((value) => {
    const y = scaleY(value, yMin, yMax, pad.top, innerHeight);
    svg.append(createSvg("line", {
      x1: pad.left,
      y1: y,
      x2: width - pad.right,
      y2: y,
      class: value === 100 ? "baseline" : "gridline",
    }));
    svg.append(createSvg("text", {
      x: 14,
      y: y + 4,
      class: "axis-label",
    }, value.toFixed(0)));
  });

  svg.append(createSvg("line", {
    x1: pad.left,
    y1: pad.top + innerHeight,
    x2: width - pad.right,
    y2: pad.top + innerHeight,
    class: "axis-line",
  }));

  getDateTicks(minDate, maxDate).forEach((timestamp) => {
    const x = scaleX(timestamp, minDate, maxDate, pad.left, innerWidth);
    svg.append(createSvg("line", {
      x1: x,
      y1: pad.top + innerHeight,
      x2: x,
      y2: pad.top + innerHeight + 6,
      class: "axis-line",
    }));
    svg.append(createSvg("text", {
      x,
      y: pad.top + innerHeight + 24,
      class: "axis-date-label",
      "text-anchor": "middle",
    }, formatAxisDate(timestamp)));
  });

  series.forEach((item, index) => {
    if (item.points.length === 0) {
      return;
    }
    const points = item.points.map((point) => {
      const timestamp = new Date(`${point.date}T00:00:00Z`).getTime();
      const x = scaleX(timestamp, minDate, maxDate, pad.left, innerWidth);
      const y = scaleY(point.normalized, yMin, yMax, pad.top, innerHeight);
      return `${x.toFixed(2)},${y.toFixed(2)}`;
    }).join(" ");

    svg.append(createSvg("polyline", {
      points,
      fill: "none",
      stroke: palette[index % palette.length],
      "stroke-width": "2.5",
      "stroke-linejoin": "round",
      "stroke-linecap": "round",
    }));
  });

  elements.chart.append(svg);
  elements.caption.textContent = `Base = 100, range ${state.span}`;
}

function renderLegend(series) {
  elements.legend.replaceChildren();
  series.forEach((item, index) => {
    const entry = document.createElement("span");
    entry.className = "legend-item";
    entry.innerHTML = `<i style="background:${palette[index % palette.length]}"></i>${escapeHtml(item.name)}`;
    elements.legend.append(entry);
  });
}

function renderWarnings(warnings) {
  elements.warnings.replaceChildren();
  warnings.forEach((warning) => {
    const item = document.createElement("div");
    item.textContent = warning;
    elements.warnings.append(item);
  });
}

function scaleY(value, minValue, maxValue, top, height) {
  if (maxValue === minValue) {
    return top + height / 2;
  }
  return top + (1 - (value - minValue) / (maxValue - minValue)) * height;
}

function scaleX(value, minValue, maxValue, left, width) {
  if (maxValue === minValue) {
    return left + width / 2;
  }
  return left + ((value - minValue) / (maxValue - minValue)) * width;
}

function getDateTicks(minDate, maxDate) {
  if (minDate === maxDate) {
    return [minDate];
  }

  return [
    minDate,
    minDate + (maxDate - minDate) / 2,
    maxDate,
  ];
}

function formatAxisDate(timestamp) {
  return new Intl.DateTimeFormat(undefined, {
    month: "short",
    day: "numeric",
    year: "2-digit",
    timeZone: "UTC",
  }).format(new Date(timestamp));
}

function createSvg(tag, attrs, text) {
  const node = document.createElementNS("http://www.w3.org/2000/svg", tag);
  Object.entries(attrs).forEach(([key, value]) => node.setAttribute(key, value));
  if (text !== undefined) {
    node.textContent = text;
  }
  return node;
}

function setStatus(message) {
  elements.status.textContent = message;
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

initialize();
