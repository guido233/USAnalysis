const ranges = ["1M", "3M", "6M", "YTD", "1Y", "3Y", "5Y", "10Y", "20Y", "30Y", "MAX"];
const assetCategories = ["all", "index", "stock", "commodity", "fx"];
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
const languageStorageKey = "usanalysis-language";
const translations = {
  en: {
    app: {
      title: "Global Index Trends",
    },
    language: {
      ariaLabel: "Language",
      options: {
        en: "EN",
        zh: "中文",
      },
    },
    actions: {
      refresh: "Refresh",
      run: "Run",
    },
    sections: {
      assets: "Assets",
      range: "Range",
      normalizedPerformance: "Normalized Performance",
      holdReturnSimulation: "Hold Return Simulation",
    },
    categories: {
      all: "All",
      index: "Indices",
      stock: "Stocks",
      commodity: "Commodities",
      fx: "FX",
    },
    aria: {
      workspace: "Market analysis workspace",
      assetControls: "Asset controls",
      assetCategoryFilter: "Asset category filter",
      rangeControls: "Range controls",
      normalizedTrendChart: "Normalized trend chart",
      holdReturnSimulation: "Hold return simulation",
      trendChart: "Normalized global index trend chart",
      simulationHistogram: "Sample return distribution histogram",
    },
    chart: {
      captionInitial: "Base = 100 at first valid close",
      captionRange: ({ span }) => `Base = 100, range ${span}`,
    },
    empty: {
      chart: "No chart data",
      simulation: "No simulation data",
    },
    status: {
      loadingUniverse: "Loading market universe...",
      selectAtLeastOne: "Select at least one asset",
      loadingData: "Loading data...",
      trendsLoaded: ({ seriesCount, pointCount }) => (
        `${seriesCount} series loaded, ${formatInteger(pointCount)} data points`
      ),
      unableLoadAssets: ({ message }) => `Unable to load assets: ${message}`,
      unableLoadTrends: ({ message }) => `Unable to load trends: ${message}`,
    },
    simulation: {
      selectParameters: "Select parameters and run the strategy sample",
      assetLabel: "Asset",
      yearsLabel: "Years",
      samplesLabel: "Samples",
      running: "Running simulation...",
      loaded: ({ indexName, sampleCount, start, end }) => (
        `${indexName}: ${formatInteger(sampleCount)} samples, ${start} to ${end}`
      ),
      error: ({ message }) => `Unable to run simulation: ${message}`,
      returnFormula: "Return = (sell close / buy close - 1) x 100%",
      table: {
        buy: "Buy",
        sell: "Sell",
        buyClose: "Buy Close",
        sellClose: "Sell Close",
        return: "Return",
      },
      metrics: {
        average: "Average",
        median: "Median",
        winRate: "Win Rate",
        worst: "Worst",
        best: "Best",
        samples: "Samples",
      },
      metricNotes: {
        average: "Arithmetic mean of sampled return rates.",
        median: "Middle sampled return after sorting.",
        winRate: "Share of samples with return above 0%.",
        worst: "Lowest sampled return rate.",
        best: "Highest sampled return rate.",
        samples: "Number of simulated buy/sell pairs",
      },
    },
  },
  zh: {
    app: {
      title: "全球市场趋势",
    },
    language: {
      ariaLabel: "语言",
      options: {
        en: "EN",
        zh: "中文",
      },
    },
    actions: {
      refresh: "刷新",
      run: "运行",
    },
    sections: {
      assets: "资产",
      range: "时间范围",
      normalizedPerformance: "归一化表现",
      holdReturnSimulation: "持有收益模拟",
    },
    categories: {
      all: "全部",
      index: "指数",
      stock: "股票",
      commodity: "大宗商品",
      fx: "汇率",
    },
    aria: {
      workspace: "市场分析工作区",
      assetControls: "资产控制",
      assetCategoryFilter: "资产分类筛选",
      rangeControls: "时间范围控制",
      normalizedTrendChart: "归一化趋势图",
      holdReturnSimulation: "持有收益模拟",
      trendChart: "全球市场归一化趋势图",
      simulationHistogram: "样本收益分布直方图",
    },
    chart: {
      captionInitial: "首个有效收盘价归一为 100",
      captionRange: ({ span }) => `基准 = 100，区间 ${span}`,
    },
    empty: {
      chart: "暂无图表数据",
      simulation: "暂无模拟数据",
    },
    status: {
      loadingUniverse: "正在加载市场资产...",
      selectAtLeastOne: "至少选择一个资产",
      loadingData: "正在加载数据...",
      trendsLoaded: ({ seriesCount, pointCount }) => (
        `${seriesCount} 条曲线已加载，${formatInteger(pointCount)} 个数据点`
      ),
      unableLoadAssets: ({ message }) => `无法加载资产：${message}`,
      unableLoadTrends: ({ message }) => `无法加载趋势：${message}`,
    },
    simulation: {
      selectParameters: "选择参数并运行策略采样",
      assetLabel: "标的",
      yearsLabel: "年数",
      samplesLabel: "样本数",
      running: "正在运行模拟...",
      loaded: ({ indexName, sampleCount, start, end }) => (
        `${indexName}：${formatInteger(sampleCount)} 个样本，${start} 至 ${end}`
      ),
      error: ({ message }) => `无法运行模拟：${message}`,
      returnFormula: "收益率 = (卖出收盘价 / 买入收盘价 - 1) x 100%",
      table: {
        buy: "买入",
        sell: "卖出",
        buyClose: "买入收盘价",
        sellClose: "卖出收盘价",
        return: "收益率",
      },
      metrics: {
        average: "平均",
        median: "中位数",
        winRate: "胜率",
        worst: "最差",
        best: "最好",
        samples: "样本数",
      },
      metricNotes: {
        average: "样本收益率的算术平均值。",
        median: "样本收益率排序后的中间值。",
        winRate: "收益率高于 0% 的样本占比。",
        worst: "样本中的最低收益率。",
        best: "样本中的最高收益率。",
        samples: "模拟买入和卖出配对的数量",
      },
    },
  },
};

const state = {
  language: getInitialLanguage(),
  assets: [],
  selectedIds: new Set(),
  selectedCategory: "all",
  span: "MAX",
  lastSeries: null,
  lastWarnings: [],
  lastSimulation: null,
  statusMessage: {
    key: "status.loadingUniverse",
    values: {},
  },
  simulationStatusMessage: {
    key: "simulation.selectParameters",
    values: {},
  },
  simulation: {
    indexId: "",
    holdingYears: 1,
    sampleCount: 500,
  },
};

const elements = {
  indices: document.querySelector("#indices"),
  assetCategoryFilter: document.querySelector("#asset-category-filter"),
  ranges: document.querySelector("#ranges"),
  refresh: document.querySelector("#refresh"),
  status: document.querySelector("#status"),
  chart: document.querySelector("#chart"),
  legend: document.querySelector("#legend"),
  warnings: document.querySelector("#warnings"),
  caption: document.querySelector("#chart-caption"),
  simulationIndex: document.querySelector("#simulation-index"),
  simulationYears: document.querySelector("#simulation-years"),
  simulationSamples: document.querySelector("#simulation-samples"),
  runSimulation: document.querySelector("#run-simulation"),
  simulationStatus: document.querySelector("#simulation-status"),
  simulationSummary: document.querySelector("#simulation-summary"),
  simulationHistogram: document.querySelector("#simulation-histogram"),
  simulationSampleTable: document.querySelector("#simulation-sample-table"),
  languageSwitch: document.querySelector("#language-switch"),
  languageButtons: document.querySelectorAll("[data-language]"),
};

async function initialize() {
  applyTranslations();
  elements.refresh.addEventListener("click", loadTrends);
  elements.runSimulation.addEventListener("click", loadSimulation);
  elements.languageButtons.forEach((button) => {
    button.addEventListener("click", () => {
      setLanguage(button.dataset.language);
    });
  });
  elements.simulationIndex.addEventListener("change", () => {
    state.simulation.indexId = elements.simulationIndex.value;
  });

  try {
    const response = await fetch("/api/assets");
    const payload = await response.json();
    state.assets = payload.assets;
    state.assets
      .filter((asset) => asset.category === "index")
      .slice(0, 4)
      .forEach((asset) => state.selectedIds.add(asset.id));
    state.simulation.indexId = state.assets[0]?.id ?? "";
    renderAssetCategoryFilters();
    renderAssets();
    renderSimulationIndexOptions();
    await loadTrends();
    await loadSimulation();
  } catch (error) {
    setStatus("status.unableLoadAssets", { message: error.message });
  }
}

function setLanguage(language) {
  if (!translations[language] || state.language === language) {
    return;
  }

  state.language = language;
  try {
    localStorage.setItem(languageStorageKey, language);
  } catch (error) {
    console.warn("Unable to persist language preference", error);
  }
  applyTranslations();
}

function applyTranslations() {
  document.documentElement.lang = state.language === "zh" ? "zh-CN" : "en";
  document.title = translate("app.title");
  document.querySelectorAll("[data-i18n]").forEach((node) => {
    node.textContent = translate(node.dataset.i18n);
  });
  document.querySelectorAll("[data-i18n-aria-label]").forEach((node) => {
    node.setAttribute("aria-label", translate(node.dataset.i18nAriaLabel));
  });

  renderLanguageSwitch();
  renderStatusMessages();
  renderRanges();

  if (state.assets.length > 0) {
    renderAssetCategoryFilters();
    renderAssets();
    renderSimulationIndexOptions();
  }
  if (state.lastSeries !== null) {
    drawChart(state.lastSeries);
    renderLegend(state.lastSeries);
    renderWarnings(state.lastWarnings);
  }
  if (state.lastSimulation) {
    renderSimulationSummary(state.lastSimulation.summary);
    drawSimulationHistogram(state.lastSimulation.samples);
    renderSimulationSamples(state.lastSimulation.samples);
  }
}

function renderLanguageSwitch() {
  elements.languageButtons.forEach((button) => {
    const isActive = button.dataset.language === state.language;
    button.textContent = translate(`language.options.${button.dataset.language}`);
    button.classList.toggle("active", isActive);
    button.setAttribute("aria-pressed", String(isActive));
  });
}

function renderAssetCategoryFilters() {
  elements.assetCategoryFilter.replaceChildren();

  assetCategories.forEach((category) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = category === state.selectedCategory
      ? "category-button active"
      : "category-button";
    button.textContent = categoryLabel(category);
    button.addEventListener("click", () => {
      state.selectedCategory = category;
      renderAssetCategoryFilters();
      renderAssets();
    });
    elements.assetCategoryFilter.append(button);
  });
}

function renderAssets() {
  elements.indices.replaceChildren();

  filteredAssets().forEach((asset) => {
    const label = document.createElement("label");
    label.className = "index-option";

    const input = document.createElement("input");
    input.type = "checkbox";
    input.value = asset.id;
    input.checked = state.selectedIds.has(asset.id);
    input.addEventListener("change", () => {
      if (input.checked) {
        state.selectedIds.add(asset.id);
      } else {
        state.selectedIds.delete(asset.id);
      }
      loadTrends();
    });

    const text = document.createElement("span");
    text.innerHTML = `<strong>${escapeHtml(asset.name)}</strong><small>${escapeHtml(formatAssetMeta(asset))}</small>`;

    label.append(input, text);
    elements.indices.append(label);
  });
}

function filteredAssets() {
  if (state.selectedCategory === "all") {
    return state.assets;
  }
  return state.assets.filter((asset) => asset.category === state.selectedCategory);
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

function renderSimulationIndexOptions() {
  elements.simulationIndex.replaceChildren();
  state.assets.forEach((asset) => {
    const option = document.createElement("option");
    option.value = asset.id;
    option.textContent = `${asset.name} (${formatAssetMeta(asset)})`;
    option.selected = asset.id === state.simulation.indexId;
    elements.simulationIndex.append(option);
  });
}

async function loadTrends() {
  const ids = Array.from(state.selectedIds);
  if (ids.length === 0) {
    state.lastSeries = [];
    state.lastWarnings = [];
    drawChart([]);
    elements.legend.replaceChildren();
    elements.warnings.textContent = "";
    setStatus("status.selectAtLeastOne");
    return;
  }

  setStatus("status.loadingData");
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
    state.lastSeries = payload.series;
    state.lastWarnings = payload.warnings;
    drawChart(payload.series);
    renderLegend(payload.series);
    renderWarnings(payload.warnings);
    const pointCount = payload.series.reduce((sum, item) => sum + item.points.length, 0);
    setStatus("status.trendsLoaded", {
      seriesCount: payload.series.length,
      pointCount,
    });
  } catch (error) {
    setStatus("status.unableLoadTrends", { message: error.message });
  }
}

async function loadSimulation() {
  if (state.assets.length === 0) {
    return;
  }

  const indexId = elements.simulationIndex.value || state.simulation.indexId || state.assets[0].id;
  const holdingYears = clampInteger(elements.simulationYears.value, 1, 30, 1);
  const sampleCount = clampInteger(elements.simulationSamples.value, 1, 5000, 500);
  state.simulation = {
    indexId,
    holdingYears,
    sampleCount,
  };
  elements.simulationYears.value = String(holdingYears);
  elements.simulationSamples.value = String(sampleCount);
  setSimulationStatus("simulation.running");

  const query = new URLSearchParams({
    id: indexId,
    sample_count: String(sampleCount),
    holding_years: String(holdingYears),
  });

  try {
    const response = await fetch(`/api/simulations/hold-return?${query.toString()}`);
    if (!response.ok) {
      const payload = await response.json().catch(() => ({}));
      throw new Error(payload.detail || `API returned ${response.status}`);
    }
    const payload = await response.json();
    state.lastSimulation = payload;
    renderSimulationSummary(payload.summary);
    drawSimulationHistogram(payload.samples);
    renderSimulationSamples(payload.samples);
    setSimulationStatus("simulation.loaded", {
      indexName: payload.index.name,
      sampleCount: payload.summary.sample_count,
      start: payload.data_range.start,
      end: payload.data_range.end,
    });
  } catch (error) {
    state.lastSimulation = null;
    elements.simulationSummary.replaceChildren();
    drawSimulationHistogram([]);
    renderSimulationSamples([]);
    setSimulationStatus("simulation.error", { message: error.message });
  }
}

function drawChart(series) {
  elements.chart.replaceChildren();

  if (series.length === 0) {
    const empty = document.createElement("div");
    empty.className = "empty";
    empty.textContent = translate("empty.chart");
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
    "aria-label": translate("aria.trendChart"),
  });
  const seriesData = series.map((item, index) => ({
    ...item,
    color: palette[index % palette.length],
    points: item.points.map((point) => ({
      ...point,
      timestamp: new Date(`${point.date}T00:00:00Z`).getTime(),
    })),
  }));
  const tooltip = document.createElement("div");
  tooltip.className = "chart-tooltip";
  tooltip.hidden = true;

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
    }, formatAxisDate(timestamp, minDate, maxDate)));
  });

  seriesData.forEach((item) => {
    if (item.points.length === 0) {
      return;
    }
    const points = item.points.map((point) => {
      const x = scaleX(point.timestamp, minDate, maxDate, pad.left, innerWidth);
      const y = scaleY(point.normalized, yMin, yMax, pad.top, innerHeight);
      return `${x.toFixed(2)},${y.toFixed(2)}`;
    }).join(" ");

    svg.append(createSvg("polyline", {
      points,
      fill: "none",
      stroke: item.color,
      "stroke-width": "2.5",
      "stroke-linejoin": "round",
      "stroke-linecap": "round",
    }));
  });

  const crosshair = createSvg("g", {
    class: "crosshair",
    visibility: "hidden",
  });
  const crosshairLine = createSvg("line", {
    class: "crosshair-line",
    y1: pad.top,
    y2: pad.top + innerHeight,
  });
  const crosshairPoints = createSvg("g", {
    class: "crosshair-points",
  });
  crosshair.append(crosshairLine, crosshairPoints);
  svg.append(crosshair);

  svg.addEventListener("mousemove", (event) => {
    const rect = svg.getBoundingClientRect();
    const chartRect = elements.chart.getBoundingClientRect();
    const xInSvg = ((event.clientX - rect.left) / rect.width) * width;
    const clampedX = Math.min(Math.max(xInSvg, pad.left), width - pad.right);
    const targetTimestamp = invertScaleX(clampedX, minDate, maxDate, pad.left, innerWidth);
    const nearest = seriesData
      .map((item) => ({
        item,
        point: findNearestPoint(item.points, targetTimestamp),
      }))
      .filter((entry) => entry.point !== null);

    if (nearest.length === 0) {
      return;
    }

    crosshair.setAttribute("visibility", "visible");
    crosshairLine.setAttribute("x1", clampedX);
    crosshairLine.setAttribute("x2", clampedX);
    crosshairPoints.replaceChildren();

    nearest.forEach(({ item, point }) => {
      const x = scaleX(point.timestamp, minDate, maxDate, pad.left, innerWidth);
      const y = scaleY(point.normalized, yMin, yMax, pad.top, innerHeight);
      crosshairPoints.append(createSvg("circle", {
        cx: x,
        cy: y,
        r: 4,
        fill: item.color,
        stroke: "#ffffff",
        "stroke-width": 1.5,
      }));
    });

    tooltip.hidden = false;
    tooltip.innerHTML = renderTooltip(nearest, targetTimestamp);
    tooltip.style.left = `${clamp(event.clientX - chartRect.left + 14, 8, chartRect.width - 290)}px`;
    tooltip.style.top = `${clamp(event.clientY - chartRect.top + 14, 8, chartRect.height - 180)}px`;
  });
  svg.addEventListener("mouseleave", () => {
    crosshair.setAttribute("visibility", "hidden");
    tooltip.hidden = true;
  });

  elements.chart.append(svg, tooltip);
  elements.caption.textContent = translate("chart.captionRange", { span: state.span });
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

function renderSimulationSummary(summary) {
  const returnFormula = translate("simulation.returnFormula");
  const metrics = [
    [translate("simulation.metrics.average"), formatPercent(summary.average_return_percent), `${translate("simulation.metricNotes.average")} ${returnFormula}`],
    [translate("simulation.metrics.median"), formatPercent(summary.median_return_percent), `${translate("simulation.metricNotes.median")} ${returnFormula}`],
    [translate("simulation.metrics.winRate"), formatPercent(summary.win_rate_percent), `${translate("simulation.metricNotes.winRate")} ${returnFormula}`],
    [translate("simulation.metrics.worst"), formatPercent(summary.min_return_percent), `${translate("simulation.metricNotes.worst")} ${returnFormula}`],
    [translate("simulation.metrics.best"), formatPercent(summary.max_return_percent), `${translate("simulation.metricNotes.best")} ${returnFormula}`],
    [translate("simulation.metrics.samples"), formatInteger(summary.sample_count), translate("simulation.metricNotes.samples")],
  ];

  elements.simulationSummary.replaceChildren();
  metrics.forEach(([label, value, note]) => {
    const item = document.createElement("div");
    item.className = "metric";
    item.tabIndex = 0;
    item.innerHTML = `
      <span>${escapeHtml(label)}</span>
      <strong>${escapeHtml(value)}</strong>
      <small class="metric-tooltip" role="tooltip">${escapeHtml(note)}</small>
    `;
    elements.simulationSummary.append(item);
  });
}

function drawSimulationHistogram(samples) {
  elements.simulationHistogram.replaceChildren();

  if (samples.length === 0) {
    const empty = document.createElement("div");
    empty.className = "empty";
    empty.textContent = translate("empty.simulation");
    elements.simulationHistogram.append(empty);
    return;
  }

  const returns = samples.map((sample) => sample.return_percent);
  let minReturn = Math.min(...returns);
  let maxReturn = Math.max(...returns);
  if (minReturn === maxReturn) {
    minReturn -= 1;
    maxReturn += 1;
  }
  minReturn = Math.min(minReturn, 0);
  maxReturn = Math.max(maxReturn, 0);

  const binCount = Math.min(28, Math.max(12, Math.ceil(Math.sqrt(samples.length))));
  const binWidth = (maxReturn - minReturn) / binCount;
  const bins = Array.from({ length: binCount }, (_, index) => ({
    start: minReturn + binWidth * index,
    end: minReturn + binWidth * (index + 1),
    count: 0,
  }));

  returns.forEach((value) => {
    const index = Math.min(
      Math.floor((value - minReturn) / binWidth),
      bins.length - 1,
    );
    bins[Math.max(index, 0)].count += 1;
  });

  const width = 960;
  const height = 300;
  const pad = { top: 20, right: 24, bottom: 42, left: 48 };
  const innerWidth = width - pad.left - pad.right;
  const innerHeight = height - pad.top - pad.bottom;
  const maxCount = Math.max(...bins.map((bin) => bin.count));
  const svg = createSvg("svg", {
    viewBox: `0 0 ${width} ${height}`,
    role: "img",
    "aria-label": translate("aria.simulationHistogram"),
  });

  [0, maxCount].forEach((value) => {
    const y = scaleY(value, 0, maxCount, pad.top, innerHeight);
    svg.append(createSvg("line", {
      x1: pad.left,
      y1: y,
      x2: width - pad.right,
      y2: y,
      class: "gridline",
    }));
    svg.append(createSvg("text", {
      x: 14,
      y: y + 4,
      class: "axis-label",
    }, value.toFixed(0)));
  });

  if (minReturn < 0 && maxReturn > 0) {
    const zeroX = scaleX(0, minReturn, maxReturn, pad.left, innerWidth);
    svg.append(createSvg("line", {
      x1: zeroX,
      y1: pad.top,
      x2: zeroX,
      y2: pad.top + innerHeight,
      class: "zero-line",
    }));
  }

  bins.forEach((bin) => {
    const x = scaleX(bin.start, minReturn, maxReturn, pad.left, innerWidth);
    const nextX = scaleX(bin.end, minReturn, maxReturn, pad.left, innerWidth);
    const barWidth = Math.max(nextX - x - 2, 1);
    const barHeight = maxCount === 0 ? 0 : (bin.count / maxCount) * innerHeight;
    const y = pad.top + innerHeight - barHeight;
    const midpoint = (bin.start + bin.end) / 2;

    svg.append(createSvg("rect", {
      x,
      y,
      width: barWidth,
      height: barHeight,
      class: midpoint >= 0 ? "histogram-bar positive" : "histogram-bar negative",
    }));
  });

  [minReturn, 0, maxReturn].forEach((value) => {
    if (value < minReturn || value > maxReturn) {
      return;
    }
    const x = scaleX(value, minReturn, maxReturn, pad.left, innerWidth);
    svg.append(createSvg("text", {
      x,
      y: height - 14,
      class: "axis-date-label",
      "text-anchor": "middle",
    }, formatPercent(value)));
  });

  elements.simulationHistogram.append(svg);
}

function renderSimulationSamples(samples) {
  elements.simulationSampleTable.replaceChildren();
  samples.slice(0, 12).forEach((sample) => {
    const row = document.createElement("tr");
    row.innerHTML = `
      <td>${escapeHtml(sample.buy_date)}</td>
      <td>${escapeHtml(sample.sell_date)}</td>
      <td>${escapeHtml(formatNumber(sample.buy_close))}</td>
      <td>${escapeHtml(formatNumber(sample.sell_close))}</td>
      <td class="${sample.return_percent >= 0 ? "gain" : "loss"}">${escapeHtml(formatPercent(sample.return_percent))}</td>
    `;
    elements.simulationSampleTable.append(row);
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

function invertScaleX(x, minValue, maxValue, left, width) {
  if (width === 0) {
    return minValue;
  }
  return minValue + ((x - left) / width) * (maxValue - minValue);
}

function getDateTicks(minDate, maxDate) {
  if (minDate === maxDate) {
    return [minDate];
  }

  const years = (maxDate - minDate) / (365 * 24 * 60 * 60 * 1000);
  let count = 7;
  if (years >= 30) {
    count = 11;
  } else if (years >= 10) {
    count = 9;
  } else if (years < 1) {
    count = 6;
  }

  return Array.from({ length: count }, (_, index) => (
    minDate + ((maxDate - minDate) * index) / (count - 1)
  ));
}

function formatAxisDate(timestamp, minDate, maxDate) {
  const years = (maxDate - minDate) / (365 * 24 * 60 * 60 * 1000);
  if (years >= 5) {
    return new Intl.DateTimeFormat(currentLocale(), {
      year: "numeric",
      timeZone: "UTC",
    }).format(new Date(timestamp));
  }
  if (years >= 1) {
    return new Intl.DateTimeFormat(currentLocale(), {
      month: "short",
      year: "2-digit",
      timeZone: "UTC",
    }).format(new Date(timestamp));
  }
  return new Intl.DateTimeFormat(currentLocale(), {
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  }).format(new Date(timestamp));
}

function findNearestPoint(points, targetTimestamp) {
  if (points.length === 0) {
    return null;
  }

  let low = 0;
  let high = points.length - 1;
  while (low < high) {
    const mid = Math.floor((low + high) / 2);
    if (points[mid].timestamp < targetTimestamp) {
      low = mid + 1;
    } else {
      high = mid;
    }
  }

  const current = points[low];
  const previous = points[Math.max(low - 1, 0)];
  return Math.abs(previous.timestamp - targetTimestamp) < Math.abs(current.timestamp - targetTimestamp)
    ? previous
    : current;
}

function renderTooltip(entries, timestamp) {
  const date = new Intl.DateTimeFormat(currentLocale(), {
    year: "numeric",
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  }).format(new Date(timestamp));
  const rows = entries
    .map(({ item, point }) => (
      `<div class="tooltip-row">
        <span><i style="background:${item.color}"></i>${escapeHtml(item.name)}</span>
        <strong>${point.normalized.toFixed(2)}</strong>
        <small>${point.close.toLocaleString(currentLocale(), { maximumFractionDigits: 2 })}</small>
      </div>`
    ))
    .join("");

  return `<div class="tooltip-date">${date}</div>${rows}`;
}

function clamp(value, minValue, maxValue) {
  return Math.min(Math.max(value, minValue), maxValue);
}

function clampInteger(value, minValue, maxValue, fallback) {
  const parsed = Number.parseInt(value, 10);
  if (Number.isNaN(parsed)) {
    return fallback;
  }
  return Math.min(Math.max(parsed, minValue), maxValue);
}

function formatPercent(value) {
  return `${value.toLocaleString(currentLocale(), {
    maximumFractionDigits: 2,
    minimumFractionDigits: 2,
  })}%`;
}

function formatNumber(value) {
  return value.toLocaleString(currentLocale(), {
    maximumFractionDigits: 2,
    minimumFractionDigits: 2,
  });
}

function formatInteger(value) {
  return Number(value).toLocaleString(currentLocale());
}

function formatAssetMeta(asset) {
  const category = categoryLabel(asset.category);
  return `${category} · ${asset.region}`;
}

function categoryLabel(category) {
  return translate(`categories.${category}`, {}, category);
}

function translate(key, values = {}, fallback = key) {
  const entry = key.split(".").reduce((current, part) => (
    current && Object.prototype.hasOwnProperty.call(current, part)
      ? current[part]
      : undefined
  ), translations[state.language]);

  if (typeof entry === "function") {
    return entry(values);
  }
  if (entry !== undefined) {
    return entry;
  }
  return fallback;
}

function currentLocale() {
  return state.language === "zh" ? "zh-CN" : "en-US";
}

function getInitialLanguage() {
  try {
    const stored = localStorage.getItem(languageStorageKey);
    if (translations[stored]) {
      return stored;
    }
  } catch (error) {
    console.warn("Unable to read language preference", error);
  }
  return "en";
}

function createSvg(tag, attrs, text) {
  const node = document.createElementNS("http://www.w3.org/2000/svg", tag);
  Object.entries(attrs).forEach(([key, value]) => node.setAttribute(key, value));
  if (text !== undefined) {
    node.textContent = text;
  }
  return node;
}

function setStatus(key, values = {}) {
  state.statusMessage = { key, values };
  elements.status.textContent = translate(key, values);
}

function setSimulationStatus(key, values = {}) {
  state.simulationStatusMessage = { key, values };
  elements.simulationStatus.textContent = translate(key, values);
}

function renderStatusMessages() {
  setStatus(state.statusMessage.key, state.statusMessage.values);
  setSimulationStatus(
    state.simulationStatusMessage.key,
    state.simulationStatusMessage.values,
  );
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
