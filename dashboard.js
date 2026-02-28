const dashboardData = {
  kpis: [
    { label: "Portfolio Risk Index", value: 68.4, unit: "/100", delta: "+5.2% QoQ", tone: "critical" },
    { label: "Control Effectiveness", value: 74.1, unit: "%", delta: "+2.8 pts", tone: "positive" },
    { label: "Risks Beyond Appetite", value: 11, unit: "", delta: "+3 this month", tone: "warning" },
    { label: "Mitigation Cycle Time", value: 26, unit: "days", delta: "-4.1 days", tone: "positive" },
    { label: "Interdependency Load", value: 59, unit: "/100", delta: "+7% across critical path", tone: "warning" }
  ],
  exposureMonthly: [42, 45, 47, 49, 51, 53, 55, 58, 60, 62, 65, 68],
  confidenceBand: [4, 5, 6, 6, 7, 6, 7, 8, 7, 8, 9, 10],
  heatmap: [
    [1, 2, 3, 5, 7],
    [1, 2, 5, 7, 9],
    [2, 4, 6, 8, 12],
    [2, 5, 8, 11, 13],
    [3, 6, 10, 13, 16]
  ],
  isoAlignment: [
    { principle: "Integrated", maturity: 82 },
    { principle: "Structured & Comprehensive", maturity: 76 },
    { principle: "Customized", maturity: 71 },
    { principle: "Inclusive", maturity: 68 },
    { principle: "Dynamic", maturity: 63 },
    { principle: "Best Available Information", maturity: 79 },
    { principle: "Human & Cultural Factors", maturity: 66 },
    { principle: "Continual Improvement", maturity: 74 }
  ],
  emergingRisks: [
    { event: "Third-party cyber concentration", trend: "up", velocity: "Fast", residual: 87, eta: "21 days" },
    { event: "Regulatory interpretation drift", trend: "up", velocity: "Medium", residual: 80, eta: "34 days" },
    { event: "Critical supplier insolvency", trend: "stable", velocity: "Medium", residual: 73, eta: "47 days" },
    { event: "Data quality degradation in AI pipeline", trend: "up", velocity: "Fast", residual: 78, eta: "29 days" },
    { event: "Attrition in control assurance team", trend: "down", velocity: "Slow", residual: 59, eta: "90+ days" }
  ]
};

function renderKpis() {
  const kpiGrid = document.getElementById("kpiGrid");
  kpiGrid.innerHTML = "";

  dashboardData.kpis.forEach((kpi) => {
    const card = document.createElement("article");
    card.className = "kpi";
    card.innerHTML = `
      <h3>${kpi.label}</h3>
      <div class="value">${kpi.value}${kpi.unit}</div>
      <div class="delta ${kpi.tone}">${kpi.delta}</div>
    `;
    kpiGrid.appendChild(card);
  });
}

function drawExposureChart() {
  const canvas = document.getElementById("exposureChart");
  const ctx = canvas.getContext("2d");
  const { exposureMonthly, confidenceBand } = dashboardData;
  const w = canvas.width;
  const h = canvas.height;
  const pad = 40;

  ctx.clearRect(0, 0, w, h);

  ctx.strokeStyle = "#2b3a4a";
  ctx.lineWidth = 1;
  for (let i = 0; i < 5; i++) {
    const y = pad + ((h - pad * 2) / 4) * i;
    ctx.beginPath();
    ctx.moveTo(pad, y);
    ctx.lineTo(w - pad, y);
    ctx.stroke();
  }

  const min = 35;
  const max = 80;
  const xStep = (w - pad * 2) / (exposureMonthly.length - 1);
  const yScale = (h - pad * 2) / (max - min);

  ctx.beginPath();
  exposureMonthly.forEach((v, i) => {
    const x = pad + i * xStep;
    const y = h - pad - (v - min) * yScale;
    i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
  });
  ctx.strokeStyle = "#38bdf8";
  ctx.lineWidth = 3;
  ctx.stroke();

  ctx.beginPath();
  exposureMonthly.forEach((v, i) => {
    const band = confidenceBand[i];
    const x = pad + i * xStep;
    const y = h - pad - (v + band - min) * yScale;
    i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
  });

  for (let i = exposureMonthly.length - 1; i >= 0; i--) {
    const v = exposureMonthly[i];
    const band = confidenceBand[i];
    const x = pad + i * xStep;
    const y = h - pad - (v - band - min) * yScale;
    ctx.lineTo(x, y);
  }

  ctx.closePath();
  ctx.fillStyle = "rgba(56, 189, 248, 0.18)";
  ctx.fill();

  ctx.fillStyle = "#9ca3af";
  ctx.font = "12px sans-serif";
  ["Jan", "Mar", "May", "Jul", "Sep", "Nov"].forEach((month, i) => {
    const x = pad + i * xStep * 2;
    ctx.fillText(month, x - 10, h - 12);
  });
}

function renderHeatmap() {
  const heatmap = document.getElementById("heatmap");
  heatmap.innerHTML = "";

  dashboardData.heatmap.flat().forEach((value, index) => {
    const cell = document.createElement("div");
    cell.className = "heat-cell";
    const intensity = Math.min(value / 16, 1);
    const color = `rgba(239, 68, 68, ${0.15 + intensity * 0.75})`;
    cell.style.background = color;
    const likelihood = Math.floor(index / 5) + 1;
    const impact = (index % 5) + 1;
    cell.innerHTML = `L${likelihood} × I${impact}<br><strong>${value}</strong> risks`;
    heatmap.appendChild(cell);
  });
}

function renderIsoAlignment() {
  const box = document.getElementById("isoAlignment");
  box.innerHTML = "";

  dashboardData.isoAlignment.forEach((row) => {
    const item = document.createElement("div");
    item.className = "iso-item";
    item.innerHTML = `
      <div>${row.principle} <strong style="float:right;">${row.maturity}%</strong></div>
      <div class="bar-wrap"><div class="bar" style="width:${row.maturity}%"></div></div>
    `;
    box.appendChild(item);
  });
}

function renderRiskTable() {
  const tbody = document.getElementById("riskTable");
  tbody.innerHTML = "";

  dashboardData.emergingRisks.forEach((risk) => {
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td>${risk.event}</td>
      <td><span class="badge ${risk.trend}">${risk.trend.toUpperCase()}</span></td>
      <td>${risk.velocity}</td>
      <td>${risk.residual}</td>
      <td>${risk.eta}</td>
    `;
    tbody.appendChild(tr);
  });
}

function renderInsights() {
  const insightList = document.getElementById("insightList");
  const values = dashboardData.exposureMonthly;
  const trendSlope = values[values.length - 1] - values[0];
  const highResidualCount = dashboardData.emergingRisks.filter((r) => r.residual >= 80).length;
  const avgIso = Math.round(dashboardData.isoAlignment.reduce((sum, item) => sum + item.maturity, 0) / dashboardData.isoAlignment.length);
  const latestConfidence = dashboardData.confidenceBand.at(-1);

  const insights = [
    {
      tone: "critical",
      text: `Portfolio exposure climbed by ${trendSlope} points over 12 months, indicating sustained pressure beyond the board-approved risk appetite threshold in Q4.`
    },
    {
      tone: highResidualCount >= 2 ? "warning" : "positive",
      text: `${highResidualCount} emerging risk events are above residual score 80, with cyber concentration and regulatory drift requiring immediate cross-functional treatment plans.`
    },
    {
      tone: avgIso >= 75 ? "positive" : "warning",
      text: `ISO 31000 principle maturity averages ${avgIso}%, with strongest performance in integration and evidence quality; dynamic response remains the primary capability gap.`
    },
    {
      tone: latestConfidence >= 9 ? "warning" : "positive",
      text: `Forecast uncertainty widened to ±${latestConfidence} points, suggesting increased scenario volatility and a need for stress-testing assumptions tied to third-party dependencies.`
    }
  ];

  insightList.innerHTML = "";
  insights.forEach((insight) => {
    const li = document.createElement("li");
    li.className = insight.tone;
    li.textContent = insight.text;
    insightList.appendChild(li);
  });
}

function renderReportDate() {
  const now = new Date();
  document.getElementById("reportDate").textContent = `Snapshot: ${now.toLocaleString()}`;
}

function renderDashboard() {
  renderReportDate();
  renderKpis();
  drawExposureChart();
  renderHeatmap();
  renderIsoAlignment();
  renderRiskTable();
  renderInsights();
}

document.getElementById("refreshBtn").addEventListener("click", renderDashboard);
window.addEventListener("load", renderDashboard);
