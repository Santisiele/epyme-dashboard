const http = require('http');
const https = require('https');

const PORT = process.env.PORT || 3001;

const HTML = `<!DOCTYPE html>
<html lang="es">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>ePyme — Comportamiento de Pago</title>
<script src="https://cdnjs.cloudflare.com/ajax/libs/Chart.js/4.4.1/chart.umd.js"></script>
<style>
  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
  body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; background: #f5f5f3; color: #1a1a1a; min-height: 100vh; }

  .topbar { background: #fff; border-bottom: 1px solid #e5e5e3; padding: 14px 24px; display: flex; align-items: center; gap: 12px; }
  .topbar-logo { font-size: 17px; font-weight: 600; color: #1a1a1a; letter-spacing: -0.3px; }
  .topbar-sub { font-size: 13px; color: #888; }

  .main { max-width: 900px; margin: 0 auto; padding: 32px 24px; }

  .search-card { background: #fff; border: 1px solid #e5e5e3; border-radius: 12px; padding: 24px; margin-bottom: 28px; }
  .search-card h2 { font-size: 15px; font-weight: 500; margin-bottom: 14px; color: #444; }
  .search-row { display: flex; gap: 8px; flex-wrap: wrap; }
  .search-row input { flex: 1; min-width: 0; padding: 10px 14px; border: 1px solid #ddd; border-radius: 8px; font-size: 14px; outline: none; transition: border-color 0.15s; }
  .search-row input:focus { border-color: #185FA5; }
  .search-row button { padding: 10px 22px; background: #185FA5; color: #fff; border: none; border-radius: 8px; font-size: 14px; font-weight: 500; cursor: pointer; transition: background 0.15s; white-space: nowrap; }
  @media (max-width: 480px) { .search-row { flex-direction: column; } .search-row button { width: 100%; } }
  .search-row button:hover { background: #0c447c; }
  .search-row button:disabled { background: #aaa; cursor: not-allowed; }

  .error-msg { margin-top: 10px; font-size: 13px; color: #c0392b; display: none; }
  .loading-msg { margin-top: 10px; font-size: 13px; color: #888; display: none; }

  .results { display: none; }

  .company-header { margin-bottom: 24px; }
  .company-header h1 { font-size: 22px; font-weight: 600; color: #1a1a1a; }
  .company-header p { font-size: 13px; color: #888; margin-top: 4px; }

  .metrics { display: grid; grid-template-columns: repeat(auto-fit, minmax(160px, 1fr)); gap: 12px; margin-bottom: 24px; }
  .metric { background: #fff; border: 1px solid #e5e5e3; border-radius: 10px; padding: 16px; }
  .metric-label { font-size: 11px; color: #888; text-transform: uppercase; letter-spacing: 0.5px; margin-bottom: 8px; }
  .metric-value { font-size: 24px; font-weight: 600; color: #1a1a1a; }
  .metric-value.green { color: #0F6E56; }
  .metric-value.red { color: #A32D2D; }

  .chart-card { background: #fff; border: 1px solid #e5e5e3; border-radius: 12px; padding: 20px; margin-bottom: 20px; }
  .chart-card h3 { font-size: 14px; font-weight: 500; color: #444; margin-bottom: 16px; }

  .table-wrap { background: #fff; border: 1px solid #e5e5e3; border-radius: 12px; overflow-x: auto; margin-bottom: 20px; -webkit-overflow-scrolling: touch; }
  .table-wrap table { min-width: 540px; }
  table { width: 100%; border-collapse: collapse; font-size: 13px; }
  th { font-size: 11px; font-weight: 600; color: #888; text-transform: uppercase; letter-spacing: 0.4px; padding: 10px 16px; text-align: left; background: #fafafa; border-bottom: 1px solid #e5e5e3; }
  td { padding: 11px 16px; border-bottom: 1px solid #f0f0ee; color: #1a1a1a; }
  tr:last-child td { border-bottom: none; }
  tr:hover td { background: #fafafa; }

  .badge { display: inline-block; font-size: 11px; font-weight: 500; padding: 3px 9px; border-radius: 99px; }
  .badge-ok { background: #EAF3DE; color: #3B6D11; }
  .badge-warn { background: #FAEEDA; color: #854F0B; }
  .badge-danger { background: #FCEBEB; color: #A32D2D; }

  .compliance-bar-wrap { margin-top: 8px; }
  .compliance-bar { height: 6px; border-radius: 3px; background: #e5e5e3; overflow: hidden; margin-top: 6px; }
  .compliance-fill { height: 100%; border-radius: 3px; background: #0F6E56; transition: width 0.6s ease; }

  footer { text-align: center; font-size: 12px; color: #aaa; margin-top: 32px; }

  .tabs { display: flex; gap: 4px; margin-bottom: 20px; }
  .tab { padding: 8px 18px; border-radius: 8px; font-size: 14px; font-weight: 500; cursor: pointer; border: 1px solid #e5e5e3; background: #fff; color: #888; transition: all 0.15s; }
  .tab.active { background: #185FA5; color: #fff; border-color: #185FA5; }

  .bulk-card { background: #fff; border: 1px solid #e5e5e3; border-radius: 12px; padding: 24px; margin-bottom: 20px; }
  .bulk-card h2 { font-size: 15px; font-weight: 500; margin-bottom: 6px; color: #444; }
  .bulk-card p { font-size: 13px; color: #888; margin-bottom: 14px; }
  .bulk-card textarea { width: 100%; padding: 10px 14px; border: 1px solid #ddd; border-radius: 8px; font-size: 13px; font-family: monospace; resize: vertical; outline: none; min-height: 110px; transition: border-color 0.15s; }
  .bulk-card textarea:focus { border-color: #185FA5; }
  .bulk-actions { display: flex; gap: 8px; margin-top: 10px; flex-wrap: wrap; }
  .btn-primary { padding: 10px 22px; background: #185FA5; color: #fff; border: none; border-radius: 8px; font-size: 14px; font-weight: 500; cursor: pointer; transition: background 0.15s; white-space: nowrap; }
  .btn-primary:hover { background: #0c447c; }
  .btn-primary:disabled { background: #aaa; cursor: not-allowed; }
  .btn-secondary { padding: 10px 18px; background: #fff; color: #444; border: 1px solid #ddd; border-radius: 8px; font-size: 14px; cursor: pointer; transition: all 0.15s; white-space: nowrap; }
  .btn-secondary:hover { border-color: #999; }

  .bulk-progress { margin-top: 12px; display: none; }
  .progress-bar { height: 6px; border-radius: 3px; background: #e5e5e3; overflow: hidden; margin-bottom: 6px; }
  .progress-fill { height: 100%; border-radius: 3px; background: #185FA5; transition: width 0.3s ease; width: 0%; }
  .progress-label { font-size: 12px; color: #888; }

  .bulk-results { display: none; }
  .bulk-results-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 12px; flex-wrap: wrap; gap: 8px; }
  .bulk-results-header h3 { font-size: 15px; font-weight: 500; color: #1a1a1a; }
</style>
</head>
<body>

<div class="topbar">
  <span class="topbar-logo">ePyme</span>
  <span class="topbar-sub">Comportamiento de Pago — Facturas de Crédito Electrónicas MiPyMEs</span>
</div>

<div class="main">
  <div class="tabs">
    <button class="tab active" onclick="switchTab('individual')">Consulta individual</button>
    <button class="tab" onclick="switchTab('masiva')">Consulta masiva</button>
  </div>

  <div id="tabIndividual">
  <div class="search-card">
    <h2>Consultar CUIT</h2>
    <div class="search-row">
      <input type="text" id="cuitInput" placeholder="Ej: 30-68731043-4 o 30687310434" maxlength="13" />
      <button id="btnBuscar" onclick="buscar()">Consultar</button>
    </div>
    <div class="error-msg" id="errorMsg"></div>
    <div class="loading-msg" id="loadingMsg">Consultando...</div>
  </div>

  <div class="results" id="results">
    <div class="company-header">
      <h1 id="companyName"></h1>
      <p id="taxIdDisplay"></p>
    </div>

    <div class="metrics">
      <div class="metric">
        <div class="metric-label">Índice de cumplimiento</div>
        <div class="metric-value green" id="compliance"></div>
        <div class="compliance-bar-wrap">
          <div class="compliance-bar"><div class="compliance-fill" id="complianceFill"></div></div>
        </div>
      </div>
      <div class="metric">
        <div class="metric-label">Períodos registrados</div>
        <div class="metric-value" id="periodos"></div>
      </div>
      <div class="metric">
        <div class="metric-label">Monto último período</div>
        <div class="metric-value" id="ultimoMonto"></div>
      </div>
      <div class="metric">
        <div class="metric-label">Comprobantes último mes</div>
        <div class="metric-value" id="ultimoCount"></div>
      </div>
      <div class="metric">
        <div class="metric-label">Promedio mensual general</div>
        <div class="metric-value" id="avgGeneral"></div>
      </div>
      <div class="metric">
        <div class="metric-label">Promedio último año</div>
        <div class="metric-value" id="avgLastYear"></div>
      </div>
      <div class="metric">
        <div class="metric-label">Promedio últimos 6 meses</div>
        <div class="metric-value" id="avg6m"></div>
      </div>
    </div>

    <div class="chart-card">
      <h3>Monto facturado por período (ARS)</h3>
      <div style="position: relative; width: 100%; height: 240px;">
        <canvas id="montoChart" role="img" aria-label="Monto facturado por período en ARS"></canvas>
      </div>
    </div>

    <div class="chart-card">
      <h3>Días de demora promedio ponderado</h3>
      <div style="position: relative; width: 100%; height: 180px;">
        <canvas id="demoraChart" role="img" aria-label="Días de demora por período"></canvas>
      </div>
    </div>

    <div class="table-wrap">
      <table>
        <thead>
          <tr>
            <th>Período</th>
            <th>Razón social</th>
            <th>Monto ARS</th>
            <th>Comprobantes</th>
            <th>Días demora</th>
            <th>Estado</th>
          </tr>
        </thead>
        <tbody id="tableBody"></tbody>
      </table>
    </div>
  </div>

  </div>

  <div id="tabMasiva" style="display:none;">
    <div class="bulk-card">
      <h2>Consulta masiva de CUITs</h2>
      <p>Ingresá uno o más CUITs, uno por línea (con o sin guiones). Se consultarán en orden.</p>
      <textarea id="bulkInput" placeholder="30-68731043-4&#10;20123456789&#10;27987654321"></textarea>
      <div class="bulk-actions">
        <button class="btn-primary" id="btnBulk" onclick="buscarMasivo()">Consultar todos</button>
        <button class="btn-secondary" onclick="limpiarMasivo()">Limpiar</button>
      </div>
      <div class="bulk-progress" id="bulkProgress">
        <div class="progress-bar"><div class="progress-fill" id="progressFill"></div></div>
        <div class="progress-label" id="progressLabel">Consultando 0 de 0...</div>
      </div>
      <div class="error-msg" id="bulkErrorMsg"></div>
    </div>

    <div class="bulk-results" id="bulkResults">
      <div class="bulk-results-header">
        <h3 id="bulkResultsTitle">Resultados</h3>
        <button class="btn-secondary" onclick="exportarCSV()">Exportar CSV</button>
      </div>
      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Razón social</th>
              <th>CUIT</th>
              <th>Cumplimiento</th>
              <th>Último período</th>
              <th>Monto último mes</th>
              <th>Promedio 6 meses</th>
              <th>Días demora últ.</th>
              <th>Estado</th>
            </tr>
          </thead>
          <tbody id="bulkTableBody"></tbody>
        </table>
      </div>
    </div>
  </div>

  <footer>Datos provistos por Caja de Valores — BYMA ePyme</footer>
</div>

<script>
let montoChartInst = null;
let demoraChartInst = null;

function formatARS(n) {
  if (n >= 1e9) return '$' + (n / 1e9).toFixed(2) + 'B';
  if (n >= 1e6) return '$' + (n / 1e6).toFixed(1) + 'M';
  return '$' + Math.round(n).toLocaleString('es-AR');
}

function cleanCuit(v) {
  return v.replace(/[-\\s]/g, '');
}

async function buscar() {
  const raw = document.getElementById('cuitInput').value.trim();
  const cuit = cleanCuit(raw);
  const errEl = document.getElementById('errorMsg');
  const loadEl = document.getElementById('loadingMsg');
  const btn = document.getElementById('btnBuscar');
  errEl.style.display = 'none';

  if (cuit.length < 10 || cuit.length > 11 || isNaN(cuit)) {
    errEl.textContent = 'Ingresá un CUIT válido (con o sin guiones).';
    errEl.style.display = 'block';
    return;
  }

  document.getElementById('results').style.display = 'none';
  loadEl.style.display = 'block';
  btn.disabled = true;

  try {
    const res = await fetch('/consultar', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ taxId: cuit, instrumentType: 'FC' })
    });
    if (!res.ok) throw new Error('Error ' + res.status);
    const data = await res.json();
    renderData(data);
  } catch(e) {
    errEl.textContent = 'No se pudo conectar al proxy. Asegurate de que proxy.js esté corriendo (node proxy.js).';
    errEl.style.display = 'block';
  } finally {
    loadEl.style.display = 'none';
    btn.disabled = false;
  }
}

function renderData(data) {
  const items = data.goodPayersInfo || [];
  if (!items.length) {
    const errEl = document.getElementById('errorMsg');
    errEl.textContent = 'No se encontraron datos para ese CUIT.';
    errEl.style.display = 'block';
    return;
  }

  const sorted = [...items].sort((a, b) => {
    if (a.year !== b.year) return b.year - a.year;
    return b.month - a.month;
  });

  const last = sorted[0];
  const compliance = parseFloat(data.complianceIndex) || 0;

  document.getElementById('companyName').textContent = last.businessName;
  document.getElementById('taxIdDisplay').textContent = 'CUIT: ' + last.taxId;
  document.getElementById('compliance').textContent = compliance.toFixed(2) + '%';
  document.getElementById('complianceFill').style.width = compliance + '%';
  document.getElementById('periodos').textContent = sorted.length;
  document.getElementById('ultimoMonto').textContent = formatARS(last.amountARS);
  document.getElementById('ultimoCount').textContent = last.count.toLocaleString('es-AR');

  const now = new Date();
  const thisYear = now.getFullYear();
  const lastYearItems = sorted.filter(i => i.year === thisYear || i.year === thisYear - 1).slice(0, 12);
  const last6Items = sorted.slice(0, 6);
  const avgGeneral = sorted.reduce((s, i) => s + i.amountARS, 0) / sorted.length;
  const avgLastYear = lastYearItems.length ? lastYearItems.reduce((s, i) => s + i.amountARS, 0) / lastYearItems.length : 0;
  const avg6m = last6Items.length ? last6Items.reduce((s, i) => s + i.amountARS, 0) / last6Items.length : 0;
  document.getElementById('avgGeneral').textContent = formatARS(avgGeneral);
  document.getElementById('avgLastYear').textContent = formatARS(avgLastYear);
  document.getElementById('avg6m').textContent = formatARS(avg6m);

  const labels = sorted.map(i => i.period).reverse();
  const montos = sorted.map(i => i.amountARS).reverse();
  const demoras = sorted.map(i => parseFloat(parseFloat(i.daysOfDelayARS).toFixed(2)) || 0).reverse();

  if (montoChartInst) montoChartInst.destroy();
  montoChartInst = new Chart(document.getElementById('montoChart'), {
    type: 'bar',
    data: {
      labels,
      datasets: [{ label: 'Monto ARS', data: montos, backgroundColor: '#185FA5', borderRadius: 4, borderSkipped: false }]
    },
    options: {
      responsive: true, maintainAspectRatio: false,
      plugins: { legend: { display: false }, tooltip: { callbacks: { label: ctx => ' ' + formatARS(ctx.raw) } } },
      scales: {
        x: { ticks: { font: { size: 10 }, maxRotation: 45, autoSkip: true, maxTicksLimit: 14 }, grid: { display: false } },
        y: { type: 'logarithmic', ticks: { callback: v => formatARS(v), font: { size: 10 } }, grid: { color: 'rgba(0,0,0,0.05)' } }
      }
    }
  });

  if (demoraChartInst) demoraChartInst.destroy();
  demoraChartInst = new Chart(document.getElementById('demoraChart'), {
    type: 'line',
    data: {
      labels,
      datasets: [{
        label: 'Días demora',
        data: demoras,
        borderColor: '#D85A30',
        backgroundColor: 'rgba(216,90,48,0.08)',
        fill: true, tension: 0.3, pointRadius: 3, pointBackgroundColor: '#D85A30'
      }]
    },
    options: {
      responsive: true, maintainAspectRatio: false,
      plugins: { legend: { display: false } },
      scales: {
        x: { ticks: { font: { size: 10 }, maxRotation: 45, autoSkip: true, maxTicksLimit: 14 }, grid: { display: false } },
        y: { ticks: { callback: v => v.toFixed(2) + 'd', font: { size: 10 } }, grid: { color: 'rgba(0,0,0,0.05)' } }
      }
    }
  });

  const tbody = document.getElementById('tableBody');
  tbody.innerHTML = sorted.map(i => {
    const demora = parseFloat(i.daysOfDelayARS) || 0;
    let badge;
    if (demora === 0) badge = '<span class="badge badge-ok">Sin demora</span>';
    else if (demora < 5) badge = '<span class="badge badge-warn">' + demora.toFixed(2) + 'd demora</span>';
    else badge = '<span class="badge badge-danger">' + demora.toFixed(2) + 'd demora</span>';
    return \`<tr>
      <td><strong>\${i.period}</strong></td>
      <td>\${i.businessName}</td>
      <td>\${formatARS(i.amountARS)}</td>
      <td>\${i.count.toLocaleString('es-AR')}</td>
      <td>\${demora.toFixed(2)}</td>
      <td>\${badge}</td>
    </tr>\`;
  }).join('');

  document.getElementById('results').style.display = 'block';
}

document.getElementById('cuitInput').addEventListener('keydown', e => {
  if (e.key === 'Enter') buscar();
});

function switchTab(tab) {
  document.getElementById('tabIndividual').style.display = tab === 'individual' ? 'block' : 'none';
  document.getElementById('tabMasiva').style.display = tab === 'masiva' ? 'block' : 'none';
  document.querySelectorAll('.tab').forEach((t, i) => {
    t.classList.toggle('active', (i === 0 && tab === 'individual') || (i === 1 && tab === 'masiva'));
  });
}

let bulkData = [];

async function consultarCuit(cuit) {
  const res = await fetch('/consultar', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ taxId: cuit, instrumentType: 'FC' })
  });
  if (!res.ok) throw new Error('Error ' + res.status);
  return res.json();
}

async function buscarMasivo() {
  const raw = document.getElementById('bulkInput').value;
  const lines = [...new Set(raw.split('\\n').map(l => cleanCuit(l.trim())).filter(l => l.length >= 10 && l.length <= 11 && !isNaN(l)))];
  const errEl = document.getElementById('bulkErrorMsg');
  errEl.style.display = 'none';

  if (!lines.length) {
    errEl.textContent = 'No se encontraron CUITs válidos.';
    errEl.style.display = 'block';
    return;
  }

  const btn = document.getElementById('btnBulk');
  const progressEl = document.getElementById('bulkProgress');
  const fillEl = document.getElementById('progressFill');
  const labelEl = document.getElementById('progressLabel');
  btn.disabled = true;
  progressEl.style.display = 'block';
  document.getElementById('bulkResults').style.display = 'none';
  bulkData = [];

  for (let i = 0; i < lines.length; i++) {
    labelEl.textContent = \`Consultando \${i + 1} de \${lines.length}... (\${lines[i]})\`;
    fillEl.style.width = ((i / lines.length) * 100) + '%';
    try {
      const data = await consultarCuit(lines[i]);
      const items = data.goodPayersInfo || [];
      if (items.length) {
        const sorted = [...items].sort((a, b) => a.year !== b.year ? b.year - a.year : b.month - a.month);
        const last = sorted[0];
        const last6 = sorted.slice(0, 6);
        const avg6m = last6.reduce((s, x) => s + x.amountARS, 0) / last6.length;
        bulkData.push({
          businessName: last.businessName,
          taxId: last.taxId,
          compliance: parseFloat(data.complianceIndex) || 0,
          lastPeriod: last.period,
          lastAmount: last.amountARS,
          avg6m,
          lastDelay: parseFloat(parseFloat(last.daysOfDelayARS).toFixed(2)) || 0
        });
      } else {
        bulkData.push({ businessName: '—', taxId: lines[i], compliance: null, lastPeriod: '—', lastAmount: 0, avg6m: 0, lastDelay: 0, notFound: true });
      }
    } catch(e) {
      bulkData.push({ businessName: 'Error', taxId: lines[i], compliance: null, lastPeriod: '—', lastAmount: 0, avg6m: 0, lastDelay: 0, error: true });
    }
    await new Promise(r => setTimeout(r, 300));
  }

  fillEl.style.width = '100%';
  labelEl.textContent = \`Listo. \${bulkData.filter(d => !d.notFound && !d.error).length} de \${lines.length} consultados correctamente.\`;

  renderBulkResults();
  btn.disabled = false;
}

function renderBulkResults() {
  const tbody = document.getElementById('bulkTableBody');
  document.getElementById('bulkResultsTitle').textContent = \`Resultados — \${bulkData.length} empresa\${bulkData.length !== 1 ? 's' : ''}\`;
  tbody.innerHTML = bulkData.map(d => {
    if (d.error) return \`<tr><td colspan="8" style="color:#c0392b;">Error al consultar \${d.taxId}</td></tr>\`;
    if (d.notFound) return \`<tr><td colspan="8" style="color:#888;">Sin datos para \${d.taxId}</td></tr>\`;
    const delay = d.lastDelay;
    let badge;
    if (delay === 0) badge = '<span class="badge badge-ok">Sin demora</span>';
    else if (delay < 5) badge = '<span class="badge badge-warn">' + delay.toFixed(2) + 'd</span>';
    else badge = '<span class="badge badge-danger">' + delay.toFixed(2) + 'd</span>';
    const comp = d.compliance !== null ? d.compliance.toFixed(2) + '%' : '—';
    const compColor = d.compliance >= 99 ? 'color:#0F6E56;font-weight:600' : d.compliance >= 95 ? 'color:#854F0B;font-weight:600' : 'color:#A32D2D;font-weight:600';
    return \`<tr>
      <td><strong>\${d.businessName}</strong></td>
      <td style="font-family:monospace;font-size:12px;">\${d.taxId}</td>
      <td style="\${compColor}">\${comp}</td>
      <td>\${d.lastPeriod}</td>
      <td>\${formatARS(d.lastAmount)}</td>
      <td>\${formatARS(d.avg6m)}</td>
      <td>\${delay.toFixed(2)}</td>
      <td>\${badge}</td>
    </tr>\`;
  }).join('');
  document.getElementById('bulkResults').style.display = 'block';
}

function limpiarMasivo() {
  document.getElementById('bulkInput').value = '';
  document.getElementById('bulkResults').style.display = 'none';
  document.getElementById('bulkProgress').style.display = 'none';
  document.getElementById('bulkErrorMsg').style.display = 'none';
  bulkData = [];
}

function exportarCSV() {
  if (!bulkData.length) return;
  const headers = ['Razon social','CUIT','Cumplimiento %','Ultimo periodo','Monto ultimo mes ARS','Promedio 6 meses ARS','Dias demora'];
  const rows = bulkData.filter(d => !d.error && !d.notFound).map(d => [
    '"' + d.businessName + '"',
    d.taxId,
    d.compliance !== null ? d.compliance.toFixed(2) : '',
    d.lastPeriod,
    Math.round(d.lastAmount),
    Math.round(d.avg6m),
    d.lastDelay.toFixed(2)
  ]);
  const csv = [headers, ...rows].map(r => r.join(',')).join('\\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url; a.download = 'epyme_consulta.csv'; a.click();
  URL.revokeObjectURL(url);
}
</script>
</body>
</html>
`;

const server = http.createServer((req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, GET, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    res.writeHead(204);
    res.end();
    return;
  }

  if (req.method === 'GET' && (req.url === '/' || req.url === '/index.html')) {
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
    res.end(HTML);
    return;
  }

  if (req.method === 'POST' && req.url === '/consultar') {
    let body = '';
    req.on('data', chunk => body += chunk);
    req.on('end', () => {
      const options = {
        hostname: 'epyme.cajadevalores.com.ar',
        path: '/api/good-payer/get-by-taxId-grouped/',
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json, text/plain, */*',
          'Origin': 'https://epyme.cajadevalores.com.ar',
          'Referer': 'https://epyme.cajadevalores.com.ar/comportamientodepago',
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
        }
      };

      const proxyReq = https.request(options, proxyRes => {
        let data = '';
        proxyRes.on('data', chunk => data += chunk);
        proxyRes.on('end', () => {
          res.writeHead(proxyRes.statusCode, { 'Content-Type': 'application/json' });
          res.end(data);
        });
      });

      proxyReq.on('error', err => {
        res.writeHead(500);
        res.end(JSON.stringify({ error: err.message }));
      });

      proxyReq.write(body);
      proxyReq.end();
    });
    return;
  }

  res.writeHead(404);
  res.end('Not found');
});

server.listen(PORT, () => {
  console.log(`Servidor corriendo en http://localhost:${PORT}`);
});
