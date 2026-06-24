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
      run: "Start",
    },
    sections: {
      assets: "Assets",
      range: "Range",
      normalizedPerformance: "Normalized Trend",
      holdReturnSimulation: "Strategy Backtest",
    },
    assets: {
      searchAriaLabel: "Search assets",
      searchPlaceholder: "Search name, symbol, region...",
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
      selectParameters: "Select parameters and start the strategy backtest",
      assetLabel: "Asset",
      assetSearchAriaLabel: "Search simulation asset",
      assetSearchPlaceholder: "Search asset or symbol...",
      assetResultsAriaLabel: "Asset search results",
      noAssetResults: "No matching assets",
      yearsLabel: "Holding Years",
      takeProfitLabel: "Take Profit %",
      stopLossLabel: "Stop Loss %",
      maxHoldingYearsLabel: "Max Holding Years",
      samplesLabel: "Samples",
      mode: {
        ariaLabel: "Simulation mode",
        holdReturn: "Fixed Holding Period",
        thresholdExit: "Take Profit / Stop Loss",
      },
      running: "Running backtest...",
      loaded: ({ indexName, sampleCount, start, end }) => (
        `${indexName}: ${formatInteger(sampleCount)} samples, ${start} to ${end}`
      ),
      thresholdLoaded: ({ indexName, sampleCount, start, end }) => (
        `${indexName}: ${formatInteger(sampleCount)} threshold-exit samples, ${start} to ${end}`
      ),
      error: ({ message }) => `Unable to run simulation: ${message}`,
      returnFormula: "Return = (sell close / buy close - 1) x 100%",
      thresholdFormula: "Exit checks close-to-close return against take-profit and stop-loss thresholds until max holding date.",
      table: {
        buy: "Buy",
        sell: "Sell",
        buyClose: "Buy Close",
        sellClose: "Sell Close",
        return: "Return",
        holdingDays: "Holding Days",
        exitReason: "Exit Reason",
      },
      exitReasons: {
        take_profit: "Take Profit",
        stop_loss: "Stop Loss",
        max_holding: "Max Holding",
      },
      metrics: {
        average: "Average",
        median: "Median",
        winRate: "Win Rate",
        worst: "Worst",
        best: "Best",
        samples: "Samples",
        takeProfitRate: "Take Profit Rate",
        stopLossRate: "Stop Loss Rate",
        maxHoldingRate: "Max Holding Rate",
        averageHoldingDays: "Avg Hold Days",
      },
      metricNotes: {
        average: "Arithmetic mean of sampled return rates.",
        median: "Middle sampled return after sorting.",
        winRate: "Share of samples with return above 0%.",
        worst: "Lowest sampled return rate.",
        best: "Highest sampled return rate.",
        samples: "Number of simulated buy/sell pairs",
        takeProfitRate: "Share of samples sold after reaching the take-profit threshold.",
        stopLossRate: "Share of samples sold after reaching the stop-loss threshold.",
        maxHoldingRate: "Share of samples force-sold at the maximum holding period.",
        averageHoldingDays: "Average calendar days between sampled buy and sell dates.",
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
      refresh: "刷新数据",
      run: "开始模拟",
    },
    sections: {
      assets: "资产列表",
      range: "时间区间",
      normalizedPerformance: "归一化走势",
      holdReturnSimulation: "策略回测",
    },
    assets: {
      searchAriaLabel: "搜索资产",
      searchPlaceholder: "搜索名称、代码、地区...",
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
      selectParameters: "选择参数并开始策略回测",
      assetLabel: "资产",
      assetSearchAriaLabel: "搜索回测资产",
      assetSearchPlaceholder: "搜索资产名称或代码...",
      assetResultsAriaLabel: "资产搜索结果",
      noAssetResults: "没有匹配的资产",
      yearsLabel: "持有年限",
      takeProfitLabel: "止盈 %",
      stopLossLabel: "止损 %",
      maxHoldingYearsLabel: "最长持有年限",
      samplesLabel: "样本数",
      mode: {
        ariaLabel: "模拟模式",
        holdReturn: "持有固定期限",
        thresholdExit: "止盈止损",
      },
      running: "正在回测...",
      loaded: ({ indexName, sampleCount, start, end }) => (
        `${indexName}：${formatInteger(sampleCount)} 个回测样本，${start} 至 ${end}`
      ),
      thresholdLoaded: ({ indexName, sampleCount, start, end }) => (
        `${indexName}：${formatInteger(sampleCount)} 个止盈止损样本，${start} 至 ${end}`
      ),
      error: ({ message }) => `无法运行模拟：${message}`,
      returnFormula: "收益率 = (卖出收盘价 / 买入收盘价 - 1) x 100%",
      thresholdFormula: "按每日收盘价检查止盈和止损阈值，直到最长持有日期。",
      table: {
        buy: "买入",
        sell: "卖出",
        buyClose: "买入收盘价",
        sellClose: "卖出收盘价",
        return: "收益率",
        holdingDays: "持有天数",
        exitReason: "卖出原因",
      },
      exitReasons: {
        take_profit: "止盈",
        stop_loss: "止损",
        max_holding: "到期卖出",
      },
      metrics: {
        average: "平均",
        median: "中位数",
        winRate: "胜率",
        worst: "最差",
        best: "最好",
        samples: "样本数",
        takeProfitRate: "止盈占比",
        stopLossRate: "止损占比",
        maxHoldingRate: "到期卖出占比",
        averageHoldingDays: "平均持有天数",
      },
      metricNotes: {
        average: "样本收益率的算术平均值。",
        median: "样本收益率排序后的中间值。",
        winRate: "收益率高于 0% 的样本占比。",
        worst: "样本中的最低收益率。",
        best: "样本中的最高收益率。",
        samples: "模拟买入和卖出配对的数量",
        takeProfitRate: "达到止盈阈值后卖出的样本占比。",
        stopLossRate: "达到止损阈值后卖出的样本占比。",
        maxHoldingRate: "到最大持有期才强制卖出的样本占比。",
        averageHoldingDays: "样本买入日至卖出日之间的平均自然日天数。",
      },
    },
  },
};

const state = {
  language: getInitialLanguage(),
  assets: [],
  selectedIds: new Set(),
  selectedCategory: "all",
  assetSearchQuery: "",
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
    mode: "hold-return",
    indexId: "",
    simulationAssetQuery: "",
    holdingYears: 1,
    takeProfitPercent: 10,
    stopLossPercent: 10,
    maxHoldingYears: 1,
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
  assetSearch: document.querySelector("#asset-search"),
  simulationModeButtons: document.querySelectorAll("[data-simulation-mode]"),
  holdReturnFields: document.querySelectorAll(".hold-return-field"),
  thresholdExitFields: document.querySelectorAll(".threshold-exit-field"),
  simulationIndex: document.querySelector("#simulation-index"),
  simulationAssetSearch: document.querySelector("#simulation-asset-search"),
  simulationSelectedAsset: document.querySelector("#simulation-selected-asset"),
  simulationAssetResults: document.querySelector("#simulation-asset-results"),
  simulationYears: document.querySelector("#simulation-years"),
  simulationTakeProfit: document.querySelector("#simulation-take-profit"),
  simulationStopLoss: document.querySelector("#simulation-stop-loss"),
  simulationMaxHoldingYears: document.querySelector("#simulation-max-holding-years"),
  simulationSamples: document.querySelector("#simulation-samples"),
  runSimulation: document.querySelector("#run-simulation"),
  simulationStatus: document.querySelector("#simulation-status"),
  simulationSummary: document.querySelector("#simulation-summary"),
  simulationHistogram: document.querySelector("#simulation-histogram"),
  simulationSampleHead: document.querySelector("#simulation-sample-head"),
  simulationSampleTable: document.querySelector("#simulation-sample-table"),
  languageSwitch: document.querySelector("#language-switch"),
  languageButtons: document.querySelectorAll("[data-language]"),
};

async function initialize() {
  applyTranslations();
  elements.refresh.addEventListener("click", loadTrends);
  elements.runSimulation.addEventListener("click", loadSimulation);
  elements.assetSearch.addEventListener("input", () => {
    state.assetSearchQuery = elements.assetSearch.value;
    renderAssets();
  });
  elements.simulationAssetSearch.addEventListener("input", () => {
    state.simulation.simulationAssetQuery = elements.simulationAssetSearch.value;
    renderSimulationAssetResults(true);
  });
  elements.simulationAssetSearch.addEventListener("focus", () => {
    renderSimulationAssetResults(true);
  });
  elements.languageButtons.forEach((button) => {
    button.addEventListener("click", () => {
      setLanguage(button.dataset.language);
    });
  });
  elements.simulationModeButtons.forEach((button) => {
    button.addEventListener("click", () => {
      setSimulationMode(button.dataset.simulationMode);
      loadSimulation();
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
  document.querySelectorAll("[data-i18n-placeholder]").forEach((node) => {
    node.setAttribute("placeholder", translate(node.dataset.i18nPlaceholder));
  });

  renderLanguageSwitch();
  renderStatusMessages();
  renderRanges();
  renderSimulationMode();
  renderSimulationFields();
  renderSimulationSampleHeaders();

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

function setSimulationMode(mode) {
  if (!["hold-return", "threshold-exit"].includes(mode) || state.simulation.mode === mode) {
    return;
  }

  state.simulation.mode = mode;
  state.lastSimulation = null;
  renderSimulationMode();
  renderSimulationFields();
  renderSimulationSampleHeaders();
}

function renderSimulationMode() {
  elements.simulationModeButtons.forEach((button) => {
    const isActive = button.dataset.simulationMode === state.simulation.mode;
    button.classList.toggle("active", isActive);
    button.setAttribute("aria-pressed", String(isActive));
  });
}

function renderSimulationFields() {
  const thresholdMode = state.simulation.mode === "threshold-exit";
  elements.holdReturnFields.forEach((field) => {
    field.hidden = thresholdMode;
  });
  elements.thresholdExitFields.forEach((field) => {
    field.hidden = !thresholdMode;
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

  const assets = filteredAssets();
  if (assets.length === 0) {
    const empty = document.createElement("div");
    empty.className = "empty compact-empty";
    empty.textContent = translate("simulation.noAssetResults");
    elements.indices.append(empty);
    return;
  }

  assets.forEach((asset) => {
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
  return state.assets.filter((asset) => {
    const categoryMatch = state.selectedCategory === "all"
      || asset.category === state.selectedCategory;
    return categoryMatch && matchAssetSearch(asset, state.assetSearchQuery);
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

function renderSimulationIndexOptions() {
  elements.simulationIndex.replaceChildren();
  state.assets.forEach((asset) => {
    const option = document.createElement("option");
    option.value = asset.id;
    option.textContent = `${asset.name} (${formatAssetMeta(asset)})`;
    option.selected = asset.id === state.simulation.indexId;
    elements.simulationIndex.append(option);
  });
  renderSelectedSimulationAsset();
  renderSimulationAssetResults(false);
}

function renderSelectedSimulationAsset() {
  const asset = findAssetById(state.simulation.indexId) || state.assets[0];
  if (!asset) {
    elements.simulationSelectedAsset.textContent = "";
    return;
  }

  elements.simulationSelectedAsset.innerHTML = `
    <strong>${escapeHtml(asset.name)}</strong>
    <small>${escapeHtml(asset.symbol)} · ${escapeHtml(formatAssetMeta(asset))}</small>
  `;
}

function renderSimulationAssetResults(showResults = false) {
  elements.simulationAssetResults.replaceChildren();
  elements.simulationAssetResults.hidden = !showResults;
  const matches = state.assets
    .filter((asset) => matchAssetSearch(asset, state.simulation.simulationAssetQuery))
    .slice(0, 20);

  if (matches.length === 0) {
    const empty = document.createElement("div");
    empty.className = "asset-result empty-result";
    empty.textContent = translate("simulation.noAssetResults");
    elements.simulationAssetResults.append(empty);
    return;
  }

  matches.forEach((asset) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = asset.id === state.simulation.indexId
      ? "asset-result active"
      : "asset-result";
    button.setAttribute("role", "option");
    button.setAttribute("aria-selected", String(asset.id === state.simulation.indexId));
    button.innerHTML = `
      <span>
        <strong>${escapeHtml(asset.name)}</strong>
        <small>${escapeHtml(asset.symbol)} · ${escapeHtml(formatAssetMeta(asset))}</small>
      </span>
    `;
    button.addEventListener("click", () => {
      selectSimulationAsset(asset.id);
    });
    elements.simulationAssetResults.append(button);
  });
}

function selectSimulationAsset(assetId) {
  state.simulation.indexId = assetId;
  elements.simulationIndex.value = assetId;
  state.simulation.simulationAssetQuery = "";
  elements.simulationAssetSearch.value = "";
  renderSelectedSimulationAsset();
  renderSimulationAssetResults(false);
}

function findAssetById(assetId) {
  return state.assets.find((asset) => asset.id === assetId);
}

function matchAssetSearch(asset, query) {
  const normalizedQuery = normalizeSearchText(query);
  if (normalizedQuery === "") {
    return true;
  }

  return normalizeSearchText([
    asset.name,
    asset.symbol,
    asset.category,
    asset.region,
    categoryLabel(asset.category),
  ].join(" ")).includes(normalizedQuery);
}

function normalizeSearchText(value) {
  return String(value || "").trim().toLowerCase();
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

  if (state.simulation.mode === "threshold-exit") {
    await loadThresholdExitSimulation();
    return;
  }

  await loadHoldReturnSimulation();
}

async function loadHoldReturnSimulation() {
  const indexId = elements.simulationIndex.value || state.simulation.indexId || state.assets[0].id;
  const holdingYears = clampInteger(elements.simulationYears.value, 1, 30, 1);
  const sampleCount = clampInteger(elements.simulationSamples.value, 1, 5000, 500);
  state.simulation.indexId = indexId;
  state.simulation.holdingYears = holdingYears;
  state.simulation.sampleCount = sampleCount;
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

async function loadThresholdExitSimulation() {
  const indexId = elements.simulationIndex.value || state.simulation.indexId || state.assets[0].id;
  const takeProfitPercent = clampNumber(elements.simulationTakeProfit.value, 0.1, 500, 10);
  const stopLossPercent = clampNumber(elements.simulationStopLoss.value, 0.1, 100, 10);
  const maxHoldingYears = clampInteger(elements.simulationMaxHoldingYears.value, 1, 30, 1);
  const sampleCount = clampInteger(elements.simulationSamples.value, 1, 5000, 500);
  state.simulation.indexId = indexId;
  state.simulation.takeProfitPercent = takeProfitPercent;
  state.simulation.stopLossPercent = stopLossPercent;
  state.simulation.maxHoldingYears = maxHoldingYears;
  state.simulation.sampleCount = sampleCount;
  elements.simulationTakeProfit.value = formatInputNumber(takeProfitPercent);
  elements.simulationStopLoss.value = formatInputNumber(stopLossPercent);
  elements.simulationMaxHoldingYears.value = String(maxHoldingYears);
  elements.simulationSamples.value = String(sampleCount);
  setSimulationStatus("simulation.running");

  const query = new URLSearchParams({
    id: indexId,
    sample_count: String(sampleCount),
    take_profit_percent: String(takeProfitPercent),
    stop_loss_percent: String(stopLossPercent),
    max_holding_years: String(maxHoldingYears),
  });

  try {
    const response = await fetch(`/api/simulations/threshold-exit?${query.toString()}`);
    if (!response.ok) {
      const payload = await response.json().catch(() => ({}));
      throw new Error(payload.detail || `API returned ${response.status}`);
    }
    const payload = await response.json();
    state.lastSimulation = payload;
    renderSimulationSummary(payload.summary);
    drawSimulationHistogram(payload.samples);
    renderSimulationSamples(payload.samples);
    setSimulationStatus("simulation.thresholdLoaded", {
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
  const thresholdFormula = translate("simulation.thresholdFormula");
  const metrics = [
    [translate("simulation.metrics.average"), formatPercent(summary.average_return_percent), `${translate("simulation.metricNotes.average")} ${returnFormula}`],
    [translate("simulation.metrics.median"), formatPercent(summary.median_return_percent), `${translate("simulation.metricNotes.median")} ${returnFormula}`],
    [translate("simulation.metrics.winRate"), formatPercent(summary.win_rate_percent), `${translate("simulation.metricNotes.winRate")} ${returnFormula}`],
    [translate("simulation.metrics.worst"), formatPercent(summary.min_return_percent), `${translate("simulation.metricNotes.worst")} ${returnFormula}`],
    [translate("simulation.metrics.best"), formatPercent(summary.max_return_percent), `${translate("simulation.metricNotes.best")} ${returnFormula}`],
    [translate("simulation.metrics.samples"), formatInteger(summary.sample_count), translate("simulation.metricNotes.samples")],
  ];

  if (summary.take_profit_rate_percent !== undefined) {
    metrics.push(
      [translate("simulation.metrics.takeProfitRate"), formatPercent(summary.take_profit_rate_percent), `${translate("simulation.metricNotes.takeProfitRate")} ${thresholdFormula}`],
      [translate("simulation.metrics.stopLossRate"), formatPercent(summary.stop_loss_rate_percent), `${translate("simulation.metricNotes.stopLossRate")} ${thresholdFormula}`],
      [translate("simulation.metrics.maxHoldingRate"), formatPercent(summary.max_holding_rate_percent), `${translate("simulation.metricNotes.maxHoldingRate")} ${thresholdFormula}`],
      [translate("simulation.metrics.averageHoldingDays"), formatNumber(summary.average_holding_days), translate("simulation.metricNotes.averageHoldingDays")],
    );
  }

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

function renderSimulationSampleHeaders() {
  const headers = [
    translate("simulation.table.buy"),
    translate("simulation.table.sell"),
    translate("simulation.table.buyClose"),
    translate("simulation.table.sellClose"),
    translate("simulation.table.return"),
  ];

  if (state.simulation.mode === "threshold-exit") {
    headers.push(
      translate("simulation.table.holdingDays"),
      translate("simulation.table.exitReason"),
    );
  }

  elements.simulationSampleHead.replaceChildren();
  headers.forEach((header) => {
    const cell = document.createElement("th");
    cell.textContent = header;
    elements.simulationSampleHead.append(cell);
  });
}

function renderSimulationSamples(samples) {
  renderSimulationSampleHeaders();
  elements.simulationSampleTable.replaceChildren();
  samples.slice(0, 12).forEach((sample) => {
    const row = document.createElement("tr");
    const cells = [
      `<td>${escapeHtml(sample.buy_date)}</td>`,
      `<td>${escapeHtml(sample.sell_date)}</td>`,
      `<td>${escapeHtml(formatNumber(sample.buy_close))}</td>`,
      `<td>${escapeHtml(formatNumber(sample.sell_close))}</td>`,
      `<td class="${sample.return_percent >= 0 ? "gain" : "loss"}">${escapeHtml(formatPercent(sample.return_percent))}</td>`,
    ];

    if (sample.exit_reason !== undefined) {
      cells.push(
        `<td>${escapeHtml(formatInteger(sample.holding_days))}</td>`,
        `<td>${escapeHtml(exitReasonLabel(sample.exit_reason))}</td>`,
      );
    }

    row.innerHTML = cells.join("");
    elements.simulationSampleTable.append(row);
  });
}

function exitReasonLabel(reason) {
  return translate(`simulation.exitReasons.${reason}`, {}, reason);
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

function clampNumber(value, minValue, maxValue, fallback) {
  const parsed = Number.parseFloat(value);
  if (Number.isNaN(parsed)) {
    return fallback;
  }
  return Math.min(Math.max(parsed, minValue), maxValue);
}

function formatInputNumber(value) {
  return Number(value).toFixed(4).replace(/\.?0+$/, "");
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
