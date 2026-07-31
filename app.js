/* ============================================================
   Snackible Investor Dashboard — app.js
   Investor Data only: Cap Table, Funding History, AI Insights
   ============================================================ */
/* ---- Sub-tab switching ---- */
function initTabs() {
  document.querySelectorAll('.sub-tab').forEach(btn => {
    btn.addEventListener('click', () => {
      const sub = btn.dataset.sub;
      document.querySelectorAll('.sub-tab').forEach(b => b.classList.remove('active'));
      document.querySelectorAll('.sub-panel').forEach(p => p.classList.remove('active'));
      btn.classList.add('active');
      const panel = document.getElementById('sub-' + sub);
      if (panel) panel.classList.add('active');
       if (sub === 'captable') { setTimeout(() => { renderPreMoneyTable(); loadPostMoneyCapTable(); }, 10); }
      if (sub === 'investorhistory') setTimeout(() => { initInvestorHistory(); loadFundingHistorySheet(); }, 10);
       if (sub === 'allotment') loadAllotmentStatus();
      if (sub === 'investorpivot') loadInvestorPivot();
      if (sub === 'bridgeround') loadBridgeRound();
    });
  });
}

/* ---- Formatters ---- */
function fmtCurrency(n) {
  if (n === null || n === undefined) return '—';
  const abs = Math.abs(n);
  let str;
  if (abs >= 10000000) str = (n/10000000).toFixed(2)+'Cr';
  else if (abs >= 100000) str = (n/100000).toFixed(2)+'L';
  else if (abs >= 1000) str = (n/1000).toFixed(1)+'K';
  else str = n.toFixed(0);
  return '₹'+str;
}
function fmtFull(n) {
  if (n === null || n === undefined) return '—';
  return '₹'+Math.round(n).toLocaleString('en-IN');
}
function fmtPct(n) {
  if (n === null || n === undefined || isNaN(n)) return '—';
  return n.toFixed(1)+'%';
}
const PRE_MONEY_DATA = [
  { name: 'Promoters',               ord: 13441, classA: 0,    ccps: 0,    ccd: 0   },
  { name: 'ESOP',                    ord: 1403,  classA: 0,    ccps: 0,    ccd: 0   },
  { name: 'Other Early Investors',   ord: 6274,  classA: 262,  ccps: 108,  ccd: 0   },
  { name: 'MA Group',                ord: 93,    classA: 1811, ccps: 568,  ccd: 0   },
  { name: '1Crowd Fund',             ord: 0,     classA: 1998, ccps: 307,  ccd: 0   },
  { name: '1Crowd Angels',           ord: 0,     classA: 2204, ccps: 940,  ccd: 0   },
  { name: 'Zeva CCD',                ord: 0,     classA: 0,    ccps: 0,    ccd: 666 },
  { name: 'OIP Group',               ord: 0,     classA: 974,  ccps: 0,    ccd: 0   },
  { name: 'Jito Group',              ord: 0,     classA: 540,  ccps: 6,    ccd: 0   },
  { name: 'Desai Brothers Ltd',      ord: 0,     classA: 1356, ccps: 447,  ccd: 0   },
  { name: 'Other Investors Group I', ord: 0,     classA: 1215, ccps: 92,   ccd: 0   },
  { name: 'Other Investors Group II',ord: 11,    classA: 2161, ccps: 1026, ccd: 0   },
  { name: 'Deepak Agarwal (Bikaji)', ord: 0,     classA: 0,    ccps: 2457, ccd: 0   },
];
/* ---- Cap Table ---- */
const CAP_TABLE_DATA = [
  { name: 'Promoters',               ord: 13441, classA: 0,    ccps: 0,    ccd: 0   },
  { name: 'ESOP',                    ord: 1403,  classA: 0,    ccps: 0,    ccd: 0   },
  { name: 'Other Early Investors',   ord: 6274,  classA: 262,  ccps: 392,  ccd: 0   },
  { name: 'MA Group',                ord: 93,    classA: 1811, ccps: 1246, ccd: 0   },
  { name: '1Crowd Fund',             ord: 0,     classA: 1998, ccps: 307,  ccd: 0   },
  { name: '1Crowd Angels',           ord: 0,     classA: 2204, ccps: 1190, ccd: 0   },
  { name: 'Zeva CCD',                ord: 0,     classA: 0,    ccps: 0,    ccd: 666 },
  { name: 'OIP Group',               ord: 0,     classA: 974,  ccps: 0,    ccd: 0   },
  { name: 'Jito Group',              ord: 0,     classA: 540,  ccps: 6,    ccd: 0   },
  { name: 'Desai Brothers Ltd',      ord: 0,     classA: 1356, ccps: 447,  ccd: 0   },
  { name: 'Other Investors Group I', ord: 0,     classA: 1215, ccps: 154,  ccd: 0   },
  { name: 'Other Investors Group II',ord: 11,    classA: 2161, ccps: 6139, ccd: 0   },
  { name: 'Deepak Agarwal (Bikaji)', ord: 0,     classA: 0,    ccps: 4261, ccd: 0   },
  { name: 'ABC Investor',            ord: 0,     classA: 0,    ccps: 0,    ccd: 0,  isNew: true },
];

let abcInvestor = { name: 'ABC Investor', ord: 0, classA: 0, ccps: 0, ccd: 0, esop: 0 };
function downloadPreMoneyCSV() {
  const grand = PRE_MONEY_DATA.reduce((s,sh) => s+(sh.ord||0)+(sh.classA||0)+(sh.ccps||0)+(sh.ccd||0), 0);
  const rows = [['Shareholder','Ord. Equity','Class A','CCPS','CCD','Total Shares','Ownership %']];
  PRE_MONEY_DATA.forEach(sh => {
    const tot = (sh.ord||0)+(sh.classA||0)+(sh.ccps||0)+(sh.ccd||0);
    rows.push([sh.name, sh.ord||0, sh.classA||0, sh.ccps||0, sh.ccd||0, tot, (tot/grand*100).toFixed(2)+'%']);
  });
  const totals = ['Total',
    PRE_MONEY_DATA.reduce((s,sh)=>s+(sh.ord||0),0),
    PRE_MONEY_DATA.reduce((s,sh)=>s+(sh.classA||0),0),
    PRE_MONEY_DATA.reduce((s,sh)=>s+(sh.ccps||0),0),
    PRE_MONEY_DATA.reduce((s,sh)=>s+(sh.ccd||0),0),
    grand, '100.00%'];
  rows.push(totals);
  const csv = rows.map(r=>r.map(v=>'"'+v+'"').join(',')).join('\n');
  const blob = new Blob([csv],{type:'text/csv'});
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href=url; a.download='snackible_premoney_cap_table.csv'; a.click();
  URL.revokeObjectURL(url);
}

function renderPreMoneyTable() {
  const grand = PRE_MONEY_DATA.reduce((s,sh) => s+(sh.ord||0)+(sh.classA||0)+(sh.ccps||0)+(sh.ccd||0), 0);
  const tbody = document.getElementById('preMoneyTableBody');
  if (!tbody) return;
  tbody.innerHTML = '';
  PRE_MONEY_DATA.forEach(sh => {
    const tot = (sh.ord||0)+(sh.classA||0)+(sh.ccps||0)+(sh.ccd||0);
    const pct = grand > 0 ? (tot/grand)*100 : 0;
    const barWidth = Math.min(Math.round(pct*2.4), 80);
    const td = (content, extra) => '<td style="padding:9px 12px;border-bottom:1px solid rgba(255,255,255,0.04);'+(extra||'')+'">'+content+'</td>';
    const barHtml = tot > 0
      ? '<div style="display:flex;align-items:center;gap:8px;"><div style="height:4px;border-radius:2px;background:#FBAE25;width:'+barWidth+'px;flex-shrink:0;"></div><span style="min-width:44px;font-size:12px;">'+pct.toFixed(2)+'%</span></div>'
      : '<span style="color:var(--text-tertiary);">—</span>';
    const tr = document.createElement('tr');
    tr.innerHTML = td(sh.name, 'text-align:left;')
      + td(sh.ord > 0 ? sh.ord.toLocaleString() : '—', 'text-align:right;color:var(--text-secondary);')
      + td(sh.classA > 0 ? sh.classA.toLocaleString() : '—', 'text-align:right;color:var(--text-secondary);')
      + td(sh.ccps > 0 ? sh.ccps.toLocaleString() : '—', 'text-align:right;color:var(--text-secondary);')
      + td(sh.ccd > 0 ? sh.ccd.toLocaleString() : '—', 'text-align:right;color:var(--text-secondary);')
      + td(tot.toLocaleString(), 'text-align:right;color:var(--text-secondary);')
      + td(barHtml, 'text-align:left;');
    tbody.appendChild(tr);
  });
  // Totals row
  const totalOrd   = PRE_MONEY_DATA.reduce((s,sh)=>s+(sh.ord||0),0);
  const totalClaA  = PRE_MONEY_DATA.reduce((s,sh)=>s+(sh.classA||0),0);
  const totalCcps  = PRE_MONEY_DATA.reduce((s,sh)=>s+(sh.ccps||0),0);
  const totalCcd   = PRE_MONEY_DATA.reduce((s,sh)=>s+(sh.ccd||0),0);
  const tr = document.createElement('tr');
  tr.className = 'group-total';
  tr.innerHTML = '<td style="padding:9px 12px;text-align:left;">Total</td>'
    + '<td style="padding:9px 12px;text-align:right;">'+totalOrd.toLocaleString()+'</td>'
    + '<td style="padding:9px 12px;text-align:right;">'+totalClaA.toLocaleString()+'</td>'
    + '<td style="padding:9px 12px;text-align:right;">'+totalCcps.toLocaleString()+'</td>'
    + '<td style="padding:9px 12px;text-align:right;">'+totalCcd.toLocaleString()+'</td>'
    + '<td style="padding:9px 12px;text-align:right;">'+grand.toLocaleString()+'</td>'
    + '<td style="padding:9px 12px;text-align:left;"><span style="min-width:44px;display:inline-block;">100.00%</span></td>';
  tbody.appendChild(tr);
}
function downloadCapTableCSV() {
  const fixed = CAP_TABLE_DATA.filter(sh => !sh.isNew);
  const all   = [...fixed, { ...abcInvestor, isNew: true }];
  const grand = all.reduce((s,sh) => s+(sh.ord||0)+(sh.classA||0)+(sh.ccps||0)+(sh.ccd||0), 0);
  const rows  = [['Shareholder','Ord. Equity','Class A','CCPS','CCD','Total Shares','Ownership %']];
  all.forEach(sh => {
    const tot = (sh.ord||0)+(sh.classA||0)+(sh.ccps||0)+(sh.ccd||0);
    const pct = grand > 0 ? (tot/grand*100).toFixed(2) : '0.00';
    rows.push([sh.isNew ? abcInvestor.name : sh.name, sh.ord||0, sh.classA||0, sh.ccps||0, sh.ccd||0, tot, pct+'%']);
  });
  const totOrd    = all.reduce((s,sh)=>s+(sh.ord||0),0);
  const totClassA = all.reduce((s,sh)=>s+(sh.classA||0),0);
  const totCcps   = all.reduce((s,sh)=>s+(sh.ccps||0),0);
  const totCcd    = all.reduce((s,sh)=>s+(sh.ccd||0),0);
  rows.push(['Total', totOrd, totClassA, totCcps, totCcd, grand, '100.00%']);
  const csv  = rows.map(r => r.map(v => '"'+v+'"').join(',')).join('\n');
  const blob = new Blob([csv], { type:'text/csv' });
  const url  = URL.createObjectURL(blob);
  const a    = document.createElement('a');
  a.href = url; a.download = 'snackible_cap_table.csv'; a.click();
  URL.revokeObjectURL(url);
}

function renderCapTable() {
  const grandTotal = CAP_TABLE_DATA.filter(sh => !sh.isNew).reduce((s, sh) => {
    return s + (sh.ord||0) + (sh.classA||0) + sh.ccps + (sh.ccd||0);
  }, 0) + (abcInvestor.ord||0) + (abcInvestor.classA||0) + (abcInvestor.ccps||0) + (abcInvestor.ccd||0);

  const tbody = document.getElementById('capTableBody');
  tbody.innerHTML = '';

  CAP_TABLE_DATA.forEach(sh => {
    const ccps = sh.isNew ? (abcInvestor.ccps||0) : sh.ccps;
    const tot = (sh.ord||0) + (sh.classA||0) + ccps + (sh.ccd||0);
    const pct = grandTotal > 0 ? (tot / grandTotal) * 100 : 0;
    const barWidth = Math.min(Math.round(pct * 2.4), 80);
    const hl = sh.isNew ? 'background:var(--accent-soft);' : '';
    const nameCol = sh.isNew ? 'color:var(--accent);font-weight:600;' : '';

    const editStyle = 'width:68px;padding:4px 6px;font-size:12px;text-align:right;border-radius:var(--radius-sm);border:1px solid var(--accent);background:var(--accent-soft);color:var(--accent);font-family:inherit;';
    const nameCell = sh.isNew
      ? '<input id="abcNameInput" value="'+abcInvestor.name+'" style="width:130px;padding:4px 8px;font-size:13px;border-radius:var(--radius-sm);border:1px solid var(--accent);background:var(--accent-soft);color:var(--accent);font-family:inherit;font-weight:600;">'
      : sh.name;
    const ordCell    = sh.isNew ? '<input id="abcOrdInput"    type="number" min="0" step="1" value="'+(abcInvestor.ord||'')+'"    placeholder="0" style="'+editStyle+'">' : (sh.ord    > 0 ? sh.ord.toLocaleString()    : '—');
    const classACell = sh.isNew ? '<input id="abcClassAInput" type="number" min="0" step="1" value="'+(abcInvestor.classA||'')+'" placeholder="0" style="'+editStyle+'">' : (sh.classA > 0 ? sh.classA.toLocaleString() : '—');
    const ccpsCell   = sh.isNew ? '<input id="abcCcpsInput"   type="number" min="0" step="1" value="'+(abcInvestor.ccps||'')+'"   placeholder="0" style="'+editStyle+'">' : (sh.ccps   > 0 ? sh.ccps.toLocaleString()   : '—');
    const ccdCell    = sh.isNew ? '<input id="abcCcdInput"    type="number" min="0" step="1" value="'+(abcInvestor.ccd||'')+'"    placeholder="0" style="'+editStyle+'">' : (sh.ccd    > 0 ? sh.ccd.toLocaleString()    : '—');
    const barHtml = tot > 0
      ? '<div style="display:flex;align-items:center;gap:8px;"><div style="height:4px;border-radius:2px;background:var(--accent);width:'+barWidth+'px;transition:width 150ms ease;flex-shrink:0;"></div><span style="min-width:44px;">'+pct.toFixed(2)+'%</span></div>'
      : '<span style="color:var(--text-tertiary);">—</span>';

    const td = (content, extra) => '<td style="padding:9px 12px;border-bottom:1px solid rgba(255,255,255,0.04);'+(hl)+(extra||'')+'">' + content + '</td>';

    const tr = document.createElement('tr');
    tr.innerHTML = td(nameCell, 'text-align:left;'+nameCol)
      + td(ordCell,    'text-align:right;color:var(--text-secondary);')
      + td(classACell, 'text-align:right;color:var(--text-secondary);')
      + td(ccpsCell,   'text-align:right;color:var(--text-secondary);')
      + td(ccdCell,    'text-align:right;color:var(--text-secondary);')
      + td(barHtml, 'text-align:left;');
    tbody.appendChild(tr);
  });

  const fixed      = CAP_TABLE_DATA.filter(sh => !sh.isNew);
  const totalCCPS  = fixed.reduce((s,sh) => s+sh.ccps,0) + (abcInvestor.ccps||0);
  const totalOrd   = fixed.reduce((s,sh) => s+(sh.ord||0),0) + (abcInvestor.ord||0);
  const totalClaA  = fixed.reduce((s,sh) => s+(sh.classA||0),0) + (abcInvestor.classA||0);
  const totalCCD   = fixed.reduce((s,sh) => s+(sh.ccd||0),0) + (abcInvestor.ccd||0);
  const totalRow = document.createElement('tr');
  totalRow.className = 'group-total';
  totalRow.innerHTML = '<td style="padding:9px 12px;text-align:left;">Total</td>'
    + '<td style="padding:9px 12px;text-align:right;">'+totalOrd.toLocaleString()+'</td>'
    + '<td style="padding:9px 12px;text-align:right;">'+totalClaA.toLocaleString()+'</td>'
    + '<td style="padding:9px 12px;text-align:right;">'+totalCCPS.toLocaleString()+'</td>'
    + '<td style="padding:9px 12px;text-align:right;">'+totalCCD.toLocaleString()+'</td>'
    + '<td style="padding:9px 12px;text-align:right;">'+grandTotal.toLocaleString()+'</td>'
    + '<td style="padding:9px 12px;text-align:left;"><span style="min-width:44px;display:inline-block;">100.00%</span></td>';
  tbody.appendChild(totalRow);

  function wireInput(id, field, isName) {
    const el = document.getElementById(id);
    if (!el) return;
    el.addEventListener('change', e => {
      if (isName) {
        abcInvestor.name = e.target.value || 'New Investor';
      } else {
        abcInvestor[field] = parseInt(e.target.value) || 0;
        updateAbcRow();
      }
    });
  }

  function updateAbcRow() {
    renderCapTable();
  }

  wireInput('abcNameInput',  'name',   true);
  wireInput('abcOrdInput',   'ord',    false);
  wireInput('abcClassAInput','classA', false);
  wireInput('abcCcpsInput',  'ccps',   false);
  wireInput('abcCcdInput',   'ccd',    false);
}
/* ---- Investor History ---- */
// Live from Apps Script
let IH_INVESTORS = [];
let IH_GROUPS = [];
let IH_ROUND_LABELS = [];
let ihLoaded = false;

const IH_PALETTE = ['#3ABCA2','#FBAE25','#E35C25','#5DCAA5','#2a78d6','#85B7EB','#9FE1CB','#F7C05C','#EC7A47','#4DA6E8','#B0D970','#C77BE0','#7ED9C6','#FFB84D','#A2C9FF','#FF8FA3','#82D8A6','#D4B4F0','#F5A97F','#6BC4B8','#E8A4C9','#9BD8E1'];
let ihActiveRound = 'All';
let ihActiveYear = 'All';
let ihChartInstance = null;

function ihFmt(n) {
  if (n >= 10000000) return '₹' + (n/10000000).toFixed(2) + ' Cr';
  if (n >= 100000)   return '₹' + (n/100000).toFixed(1) + 'L';
  return '₹' + Math.round(n).toLocaleString('en-IN');
}

const dataLabelPlugin = {
  id: 'dataLabelPlugin',
  afterDatasetsDraw(chart, args, opts) {
    if (opts === false) return;
  }
};
Chart.register(dataLabelPlugin);

function initInvestorHistory() {
  if (ihLoaded) { drawInvestorHistory(); return; }
  fetch(APPS_SCRIPT_URL + '?action=getFundingHistoryData')
    .then(r => r.json())
    .then(json => {
      const raw = (json.data || []);
      IH_INVESTORS = raw.map(r => ({
        name: r.name,
        group: r.group,
        round: r.round,
        date: r.date,
        year: r.year ? String(r.year) : '',
        amount: r.investment,
        shares: r.shares,
        pps: r.sharePrice
      }));

      // Rounds sorted by earliest date
      const roundDates = {};
      raw.forEach(r => {
        if (!r.round) return;
        const t = r.date ? new Date(r.date).getTime() : Infinity;
        if (!roundDates[r.round] || t < roundDates[r.round]) roundDates[r.round] = t;
      });
      IH_ROUND_LABELS = Object.keys(roundDates).sort((a,b) => roundDates[a] - roundDates[b]);

      // Groups sorted by total investment desc
      const groupTotals = {};
      raw.forEach(r => { groupTotals[r.group] = (groupTotals[r.group]||0) + r.investment; });
      const sortedGroups = Object.keys(groupTotals).sort((a,b) => groupTotals[b] - groupTotals[a]);
      IH_GROUPS = sortedGroups.map((g, i) => {
        const data = IH_ROUND_LABELS.map(rnd => {
          const sum = raw.filter(r => r.group === g && r.round === rnd).reduce((s,r) => s + r.investment, 0);
          return +(sum / 10000000).toFixed(2);
        });
        return { label: g, color: IH_PALETTE[i % IH_PALETTE.length], data };
      });

      ihLoaded = true;
      drawInvestorHistory();
    })
    .catch(() => {
      const legend = document.getElementById('ihStackLegend');
      if (legend) legend.innerHTML = '<span style="color:#E35C25;font-size:12px;">Failed to load funding history.</span>';
    });
}

function drawInvestorHistory() {
  const legend = document.getElementById('ihStackLegend');
  legend.innerHTML = '';
  IH_GROUPS.forEach(g => {
    const d = document.createElement('div'); d.className = 'ih-legend-item';
    d.innerHTML = '<span class="ih-legend-dot" style="background:' + g.color + '"></span>' + g.label;
    legend.appendChild(d);
  });

  const ctx = document.getElementById('ihStackChart');
  if (!ctx) return;
  if (ihChartInstance) { ihChartInstance.destroy(); ihChartInstance = null; }
  ihChartInstance = new Chart(ctx, {
    type: 'bar',
    data: {
      labels: IH_ROUND_LABELS,
      datasets: IH_GROUPS.map(g => ({
        label: g.label, data: g.data, backgroundColor: g.color, borderRadius: 2, borderSkipped: false
      }))
    },
    options: {
      responsive: true, maintainAspectRatio: false,
      plugins: {
        legend: { display: false },
        tooltip: { callbacks: { label: c => c.raw > 0 ? c.dataset.label + ': ₹' + c.raw + ' Cr' : null, filter: i => i.raw > 0 } },
        dataLabelPlugin: false
      },
      scales: {
        x: { stacked: true, grid: { display: false }, ticks: { color: '#9AA4B2', font: { size: 10 }, maxRotation: 30, minRotation: 0, autoSkip: false } },
        y: { stacked: true, grid: { color: 'rgba(255,255,255,0.06)' }, ticks: { color: '#9AA4B2', callback: v => '₹' + v + 'Cr' } }
      }
    }
  });

  const pillGroup = document.getElementById('ihPillGroup');
  pillGroup.innerHTML = '';

  const roundLabel = document.createElement('p');
  roundLabel.style.cssText = 'font-size:10px;color:var(--text-tertiary);text-transform:uppercase;letter-spacing:0.05em;margin:0 0 8px;font-weight:600;';
  roundLabel.textContent = 'Round';
  pillGroup.appendChild(roundLabel);

  const roundRow = document.createElement('div');
  roundRow.style.cssText = 'display:flex;flex-wrap:wrap;gap:6px;margin-bottom:12px;';
  pillGroup.appendChild(roundRow);

  const rounds = ['All', ...IH_ROUND_LABELS];
  rounds.forEach(r => {
    const btn = document.createElement('button');
    btn.className = 'ih-pill' + (r === 'All' ? ' active' : '');
    btn.dataset.filter = 'round';
    btn.textContent = r;
    btn.onclick = () => {
      ihActiveRound = r;
      ihActiveYear = 'All';
      document.querySelectorAll('[data-filter="round"]').forEach(p => p.classList.remove('active'));
      document.querySelectorAll('[data-filter="year"]').forEach(p => p.classList.remove('active'));
      const allYearBtn = document.querySelector('[data-filter="year"][data-val="All"]');
      if (allYearBtn) allYearBtn.classList.add('active');
      btn.classList.add('active');
      renderIHDrill();
    };
    roundRow.appendChild(btn);
  });

  const divider = document.createElement('div');
  divider.style.cssText = 'height:0.5px;background:var(--border);margin:4px 0 12px;';
  pillGroup.appendChild(divider);

  const yearLabel = document.createElement('p');
  yearLabel.style.cssText = 'font-size:10px;color:var(--text-tertiary);text-transform:uppercase;letter-spacing:0.05em;margin:0 0 8px;font-weight:600;';
  yearLabel.textContent = 'Year';
  pillGroup.appendChild(yearLabel);

  const yearRow = document.createElement('div');
  yearRow.style.cssText = 'display:flex;flex-wrap:wrap;gap:6px;margin-bottom:14px;';
  pillGroup.appendChild(yearRow);

  const years = ['All', ...new Set(IH_INVESTORS.map(i => i.year).filter(Boolean))].sort((a,b) => a==='All' ? -1 : a - b);
  years.forEach(y => {
    const btn = document.createElement('button');
    btn.className = 'ih-pill' + (y === 'All' ? ' active' : '');
    btn.dataset.filter = 'year';
    btn.dataset.val = y;
    btn.textContent = y;
    btn.onclick = () => {
      ihActiveYear = y;
      ihActiveRound = 'All';
      document.querySelectorAll('[data-filter="year"]').forEach(p => p.classList.remove('active'));
      document.querySelectorAll('[data-filter="round"]').forEach(p => p.classList.remove('active'));
      const allRoundBtn = document.querySelector('[data-filter="round"]');
      if (allRoundBtn) allRoundBtn.classList.add('active');
      btn.classList.add('active');
      renderIHDrill();
    };
    yearRow.appendChild(btn);
  });

  renderIHDrill();
}
function renderIHDrill() {
  let filtered = IH_INVESTORS;
  if (ihActiveRound !== 'All') filtered = filtered.filter(i => i.round === ihActiveRound);
  else if (ihActiveYear !== 'All') filtered = filtered.filter(i => i.year === ihActiveYear);
  const totalAmt    = filtered.reduce((s, i) => s + i.amount, 0);
  const totalShares = filtered.reduce((s, i) => s + i.shares, 0);

  document.getElementById('ihDrillTotal').textContent  = ihFmt(totalAmt);
  document.getElementById('ihDrillShares').textContent = totalShares.toLocaleString('en-IN');
  document.getElementById('ihDrillCount').textContent  = filtered.length;

  const tbody = document.getElementById('ihDrillBody');
  tbody.innerHTML = '';
  filtered.forEach(inv => {
    const tr = document.createElement('tr');
    tr.innerHTML = '<td>' + inv.name + '</td>'
      + '<td style="color:var(--text-secondary)">' + inv.group + '</td>'
      + '<td style="color:var(--text-secondary)">' + inv.round + '</td>'
      + '<td style="text-align:right;color:var(--text-secondary)">' + (inv.date||inv.year||'—') + '</td>'
      + '<td style="text-align:right">' + ihFmt(inv.amount) + '</td>'
      + '<td style="text-align:right">' + inv.shares.toLocaleString('en-IN') + '</td>'
      + '<td style="text-align:right">₹' + inv.pps.toLocaleString('en-IN') + '</td>';
    tbody.appendChild(tr);
  });

  const tr = document.createElement('tr');
  tr.className = 'group-total';
  tr.innerHTML = '<td>Total</td><td></td><td></td>'
    + '<td style="text-align:right"></td>'
    + '<td style="text-align:right">' + ihFmt(totalAmt) + '</td>'
    + '<td style="text-align:right">' + totalShares.toLocaleString('en-IN') + '</td>'
    + '<td style="text-align:right">—</td>';
  tbody.appendChild(tr);
}

/* ---- Funding History Summary (sheet-driven) ---- */
let fhSheetLoaded = false;

function loadFundingHistorySheet() {
  if (fhSheetLoaded) return;
  fetch(APPS_SCRIPT_URL + '?action=getFundingHistorySheet')
    .then(r => r.json())
    .then(json => {
      renderFundingHistorySheet(json.data || [], json.currentValuation || '');
      fhSheetLoaded = true;
    })
    .catch(() => {
      const el = document.getElementById('fhRoundsList');
      if (el) el.innerHTML = '<p style="color:#E35C25;font-size:12px;">Failed to load funding history summary.</p>';
    });
}

function renderFundingHistorySheet(rounds, currentVal) {
  document.getElementById('fhCurrentVal').textContent = currentVal || '—';
  const html = rounds.map(r => {
    const amt = r.total != null ? r.total : r.lines.reduce((s,l) => s + l.amount, 0);
    const linesHtml = r.lines.map(l =>
      `<div style="display:flex;justify-content:space-between;padding:5px 26px;font-size:12px;"><span style="color:var(--text-tertiary);">${l.label}</span><span style="color:var(--text-primary);font-variant-numeric:tabular-nums;">₹${l.amount.toFixed(2)} Cr</span></div>`
    ).join('');
    const totalHtml = (r.total != null && r.lines.length > 1)
      ? `<div style="display:flex;justify-content:space-between;padding:8px 26px 5px;font-size:12px;border-top:0.5px dashed rgba(255,255,255,0.08);margin-top:4px;"><span style="color:var(--text-primary);font-weight:500;">Total investment raised</span><span style="color:var(--text-primary);font-variant-numeric:tabular-nums;">₹${r.total.toFixed(2)} Cr</span></div>`
      : '';
    const valHtml = r.valuation != null
      ? `<div style="display:flex;justify-content:space-between;padding:5px 26px;font-size:12px;font-style:italic;"><span style="color:#E35C25;">Valuation</span><span style="color:#E35C25;font-variant-numeric:tabular-nums;">₹${r.valuation.toFixed(2)} Cr</span></div>`
      : '';
    return `
      <div style="margin-bottom:14px;">
        <div style="display:flex;align-items:baseline;gap:10px;padding:8px 10px;background:rgba(58,188,162,0.06);border-radius:6px;margin-bottom:6px;">
          <span style="font-size:11px;color:var(--text-tertiary);font-variant-numeric:tabular-nums;min-width:14px;">${r.srNo}</span>
          <span style="font-size:13px;font-weight:500;flex:1;color:var(--text-primary);">${r.name}</span>
          <span style="font-size:11px;color:var(--text-secondary);background:rgba(255,255,255,0.05);padding:2px 8px;border-radius:4px;">${r.year}</span>
          <span style="font-size:13px;font-weight:500;color:#3ABCA2;font-variant-numeric:tabular-nums;">₹${amt.toFixed(2)} Cr</span>
        </div>
        ${linesHtml}${totalHtml}${valHtml}
      </div>`;
  }).join('');
  document.getElementById('fhRoundsList').innerHTML = html;
}

/* ---- Share Allotment Status ---- */
const APPS_SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbxP1prtt_lMb0Vxe6f-L1gbCNEcqiyRwyD8zcGLJSCt5TvTFwiUnzeZy2ea_KdYndfb/exec';
let allotmentData = [];
let allotmentLoaded = false;

function loadAllotmentStatus() {
  if (allotmentLoaded) return;
  fetch(APPS_SCRIPT_URL + '?action=getShareAllotmentStatus')
    .then(r => r.json())
    .then(json => {
      allotmentData = (json.data || []).filter(r => r.name && r.name.toString().trim() !== '');
      allotmentLoaded = true;
      document.getElementById('allotment-count').textContent = allotmentData.length + ' records · LIVE';
      const types = [...new Set(allotmentData.map(r => r.typeOfSecurity).filter(Boolean))];
      const typeSelect = document.getElementById('allotment-filter-type');
      types.forEach(t => { const o = document.createElement('option'); o.value = t; o.textContent = t; typeSelect.appendChild(o); });
      const statuses = [...new Set(allotmentData.map(r => r.status).filter(Boolean))];
      const statusSelect = document.getElementById('allotment-filter-status');
      statuses.forEach(s => { const o = document.createElement('option'); o.value = s; o.textContent = s; statusSelect.appendChild(o); });
      renderAllotmentTable(allotmentData);
    })
    .catch(() => {
      document.getElementById('allotment-tbody').innerHTML =
        '<tr><td colspan="7" style="text-align:center;padding:40px;color:var(--red);">Failed to load data. Check Apps Script deployment.</td></tr>';
    });
}

function renderAllotmentTable(rows) {
  const tbody = document.getElementById('allotment-tbody');
  if (!rows.length) {
    tbody.innerHTML = '<tr><td colspan="7" style="text-align:center;padding:40px;color:var(--text-tertiary);">No records found</td></tr>';
    return;
  }
  tbody.innerHTML = rows.map(r => {
    const s = (r.status || '').toLowerCase();
    const statusColor = s.includes('credited') ? 'var(--green)' : s.includes('pending') ? 'var(--amber)' : 'var(--text-tertiary)';
    return `<tr>
      <td style="padding:9px 12px;border-bottom:1px solid rgba(255,255,255,0.04);text-align:left;color:var(--text-tertiary);">${r.srNo}</td>
      <td style="padding:9px 12px;border-bottom:1px solid rgba(255,255,255,0.04);text-align:left;color:var(--text-secondary);">${r.dateOfAllotment}</td>
      <td style="padding:9px 12px;border-bottom:1px solid rgba(255,255,255,0.04);text-align:left;"><span style="font-size:11px;padding:2px 8px;border-radius:4px;background:var(--bg-3);color:var(--text-secondary);">${r.typeOfSecurity}</span></td>
      <td style="padding:9px 12px;border-bottom:1px solid rgba(255,255,255,0.04);text-align:left;font-weight:500;color:var(--text-primary);">${r.name}</td>
      <td style="padding:9px 12px;border-bottom:1px solid rgba(255,255,255,0.04);text-align:left;"><span style="font-size:11px;padding:2px 8px;border-radius:4px;background:var(--bg-2);color:var(--text-tertiary);">${r.dp}</span></td>
      <td style="padding:9px 12px;border-bottom:1px solid rgba(255,255,255,0.04);text-align:right;font-variant-numeric:tabular-nums;color:var(--text-secondary);">${Number(r.sharesIssued).toLocaleString('en-IN')}</td>
      <td style="padding:9px 12px;border-bottom:1px solid rgba(255,255,255,0.04);text-align:left;font-size:12px;color:${statusColor};">● ${r.status}</td>
    </tr>`;
  }).join('');
}

function filterAllotmentTable() {
  const dp     = document.getElementById('allotment-filter-dp').value;
  const type   = document.getElementById('allotment-filter-type').value;
  const status = document.getElementById('allotment-filter-status').value;
  renderAllotmentTable(allotmentData.filter(r =>
    (!dp     || r.dp === dp) &&
    (!type   || r.typeOfSecurity === type) &&
    (!status || r.status === status)
  ));
}

function downloadAllotmentCSV() {
  const headers = ['Sr No','Date','Type of Security','Name','DP','Shares Issued','Status'];
  const rows = allotmentData.map(r => [r.srNo, r.dateOfAllotment, r.typeOfSecurity, r.name, r.dp, r.sharesIssued, r.status]);
  const csv = [headers, ...rows].map(r => r.map(v => '"'+v+'"').join(',')).join('\n');
  const a = document.createElement('a'); a.href = 'data:text/csv,' + encodeURIComponent(csv);
  a.download = 'share_allotment_status.csv'; a.click();
}

/* ---- Investor Pivot (Excel-style) ---- */
let pivotRawData = [];
let pivotLoaded = false;

const PV_FIELDS = {
  'group':       {label:'Group',        categorical:true,  numeric:false},
  'name':        {label:'Investor',     categorical:true,  numeric:false},
  'type':        {label:'Type',         categorical:true,  numeric:false},
  'round':       {label:'Round',        categorical:true,  numeric:false},
  'roundStatus': {label:'Round Status', categorical:true,  numeric:false},
  'segment':     {label:'Segment',      categorical:true,  numeric:false},
  'sharePrice': {label:'Share Price',categorical:true,  numeric:true, fmt:v=>'₹'+Math.round(v).toLocaleString('en-IN')},
  'date':       {label:'Date',       categorical:true,  numeric:false},
  'year':       {label:'Year',       categorical:true,  numeric:false},
  'shares':     {label:'Shares',     categorical:false, numeric:true, fmt:v=>Math.round(v).toLocaleString('en-IN')},
  'investment': {label:'Investment', categorical:false, numeric:true, fmt:v=>'₹'+Math.round(v).toLocaleString('en-IN')},
  'pct':        {label:'Ownership %',categorical:false, numeric:true, fmt:v=>(v*100).toFixed(2)+'%'},
};

let pivotState = {
  rows: ['group','name'],
  cols: ['type'],
  vals: [{field:'shares',agg:'sum'},{field:'pct',agg:'sum'}],
 avail: ['segment','round','roundStatus','sharePrice','year','date','investment'],
  expanded: {}
};

function loadInvestorPivot() {
  if (pivotLoaded) { renderPivot(); return; }
  document.getElementById('pv-tbody').innerHTML = '<tr><td style="text-align:center;padding:40px;color:var(--text-tertiary);">Loading live data...</td></tr>';
  fetch(APPS_SCRIPT_URL + '?action=getInvestorPivotData')
    .then(r => r.json())
    .then(json => {
      pivotRawData = (json.data || []).map(r => {
        const invStr = (r.investment || '').toString().replace(/[₹,\s]/g,'');
        const invNum = parseFloat(invStr) || 0;
        const year = r.date ? r.date.slice(-4) : '';
        return {...r, investment: invNum, year};
      });
      pivotLoaded = true;

      const groups = [...new Set(pivotRawData.map(r => r.group).filter(Boolean))].sort();
      const types  = [...new Set(pivotRawData.map(r => r.type).filter(Boolean))].sort();
      const segs   = [...new Set(pivotRawData.map(r => r.segment).filter(Boolean))].sort();
      const gSel = document.getElementById('pv-filter-group'); groups.forEach(g => gSel.appendChild(new Option(g, g)));
      const tSel = document.getElementById('pv-filter-type');  types.forEach(t => tSel.appendChild(new Option(t, t)));
      const sSel = document.getElementById('pv-filter-segment'); segs.forEach(s => sSel.appendChild(new Option(s, s)));
      document.getElementById('pv-filter-group').addEventListener('change', renderPivot);
      document.getElementById('pv-filter-type').addEventListener('change', renderPivot);
      document.getElementById('pv-filter-segment').addEventListener('change', renderPivot);
      document.getElementById('pv-search').addEventListener('input', renderPivot);

      const uniqueInvestors = new Set(pivotRawData.map(r => r.name)).size;
      const totalShares = pivotRawData.reduce((s, r) => s + r.shares, 0);
      document.getElementById('pv-total-investors').textContent = uniqueInvestors;
      document.getElementById('pv-total-shares').textContent = totalShares.toLocaleString('en-IN');
      document.getElementById('pv-total-groups').textContent = groups.length;
      document.getElementById('pv-limit-val').textContent = uniqueInvestors + ' / 200';
      document.getElementById('pv-limit-bar').style.width = Math.min((uniqueInvestors / 200) * 100, 100) + '%';
      document.getElementById('pv-live-badge').textContent = pivotRawData.length + ' rows · LIVE';

      wirePivotZones();
      renderPivotPills();
      renderPivot();
    })
    .catch(() => {
      document.getElementById('pv-tbody').innerHTML = '<tr><td style="text-align:center;padding:40px;color:#E35C25;">Failed to load. Check Apps Script deployment.</td></tr>';
    });
}

function wirePivotZones() {
  document.querySelectorAll('.pv-zone').forEach(z => {
    z.addEventListener('dragover', e => { e.preventDefault(); z.classList.add('drag-over'); });
    z.addEventListener('dragleave', () => z.classList.remove('drag-over'));
    z.addEventListener('drop', e => {
      e.preventDefault();
      z.classList.remove('drag-over');
      const data = JSON.parse(e.dataTransfer.getData('text/plain'));
      const targetZone = z.dataset.zone;
      if (data.zone === targetZone) return;
      if (data.zone === 'vals') pivotState.vals.splice(data.idx, 1);
      else pivotState[data.zone].splice(data.idx, 1);
      if (targetZone === 'vals') {
        const isNum = PV_FIELDS[data.field].numeric && !PV_FIELDS[data.field].categorical;
        pivotState.vals.push({field: data.field, agg: isNum ? 'sum' : 'count'});
      } else if (targetZone === 'avail') pivotState.avail.push(data.field);
      else pivotState[targetZone].push(data.field);
      renderPivotPills();
      renderPivot();
    });
  });
}

function renderPivotPills() {
  ['rows','cols','vals','avail'].forEach(zone => {
    const el = document.getElementById('pv-' + zone + '-zone');
    el.innerHTML = '';
    pivotState[zone].forEach((item, idx) => {
      const isVal = zone === 'vals';
      const field = isVal ? item.field : item;
      const pill = document.createElement('span');
      pill.className = 'pv-pill ' + (zone === 'rows' ? 'row' : zone === 'cols' ? 'col' : zone === 'vals' ? 'val' : 'avail');
      pill.draggable = true;
      let inner = `<span class="drag">⠿</span>${PV_FIELDS[field].label}`;
      if (isVal) inner += `<span class="agg" data-idx="${idx}">${item.agg.toUpperCase()}</span>`;
      if (zone !== 'avail') inner += `<span class="x" data-zone="${zone}" data-idx="${idx}">×</span>`;
      pill.innerHTML = inner;
      pill.addEventListener('dragstart', e => {
        e.dataTransfer.setData('text/plain', JSON.stringify({zone, idx, field}));
        pill.classList.add('dragging');
      });
      pill.addEventListener('dragend', () => pill.classList.remove('dragging'));
      el.appendChild(pill);
    });
  });
  document.querySelectorAll('.pv-pill .x').forEach(x => {
    x.addEventListener('click', e => {
      e.stopPropagation();
      const zone = x.dataset.zone;
      const idx = parseInt(x.dataset.idx);
      const item = pivotState[zone][idx];
      const field = zone === 'vals' ? item.field : item;
      pivotState[zone].splice(idx, 1);
      if (!pivotState.avail.includes(field)) pivotState.avail.push(field);
      renderPivotPills(); renderPivot();
    });
  });
  document.querySelectorAll('.pv-pill .agg').forEach(a => {
    a.addEventListener('click', e => {
      e.stopPropagation();
      const idx = parseInt(a.dataset.idx);
      const cur = pivotState.vals[idx].agg;
      pivotState.vals[idx].agg = cur === 'sum' ? 'count' : cur === 'count' ? 'avg' : cur === 'avg' ? 'min' : cur === 'min' ? 'max' : 'sum';
      renderPivotPills(); renderPivot();
    });
  });
}

function resetPivotFilters() {
  document.getElementById('pv-search').value = '';
  document.getElementById('pv-filter-group').value = '';
  document.getElementById('pv-filter-type').value = '';
  document.getElementById('pv-filter-segment').value = '';
  pivotState = {
    rows: ['group','name'], cols: ['type'],
    vals: [{field:'shares',agg:'sum'},{field:'pct',agg:'sum'}],
    avail: ['segment','round','roundStatus','sharePrice','year','date','investment'], expanded: {}
  };
  renderPivotPills(); renderPivot();
}

function getFilteredPivotData() {
  const s = (document.getElementById('pv-search')?.value || '').toLowerCase();
  const g = document.getElementById('pv-filter-group')?.value || '';
  const t = document.getElementById('pv-filter-type')?.value || '';
  const seg = document.getElementById('pv-filter-segment')?.value || '';
  return pivotRawData.filter(r => {
    if (s && !r.name.toLowerCase().includes(s) && !r.group.toLowerCase().includes(s)) return false;
    if (g && r.group !== g) return false;
    if (t && r.type !== t) return false;
    if (seg && r.segment !== seg) return false;
    return true;
  });
}

function pvAggregate(rows, valSpec) {
  if (!rows.length) return null;
  if (valSpec.agg === 'count') {
    if (valSpec.field === 'sharePrice') {
      const prices = [...new Set(rows.map(r => r.sharePrice).filter(v => v > 0))].sort((a,b) => a-b);
      return prices.length === 1 ? '₹' + prices[0].toLocaleString('en-IN') : prices.length + ' (₹' + prices.map(p => p.toLocaleString('en-IN')).join(' · ₹') + ')';
    }
    return new Set(rows.map(r => r.name)).size;
  }
  const vals = rows.map(r => r[valSpec.field]).filter(v => v != null && !isNaN(v));
  if (!vals.length) return null;
  if (valSpec.agg === 'sum') return vals.reduce((a,b) => a+b, 0);
  if (valSpec.agg === 'avg') return vals.reduce((a,b) => a+b, 0) / vals.length;
  if (valSpec.agg === 'min') return Math.min(...vals);
  if (valSpec.agg === 'max') return Math.max(...vals);
  return null;
}

function pvFmt(v, valSpec) {
  if (v == null) return '—';
  if (valSpec.agg === 'count') return typeof v === 'string' ? v : v.toString();
const f = PV_FIELDS[valSpec.field].fmt;
  return f ? f(v) : v.toString();
}

function renderPivot() {
  const data = getFilteredPivotData();
  const thead = document.getElementById('pv-thead');
  const tbody = document.getElementById('pv-tbody');
  const rows = pivotState.rows, cols = pivotState.cols, vals = pivotState.vals;

  if (!vals.length) {
    thead.innerHTML = '';
    tbody.innerHTML = '<tr><td style="text-align:center;padding:40px;color:var(--text-tertiary);">Drag at least one field into Values</td></tr>';
    return;
  }

  const colCombos = cols.length === 0 ? [[]] : [];
  if (cols.length) {
    const combos = new Set();
    data.forEach(r => combos.add(cols.map(c => r[c] || '—').join('||')));
    [...combos].sort().forEach(c => colCombos.push(c.split('||')));
  }

  let head = '';
  if (cols.length) {
    head += '<tr>';
    head += `<th class="pv-corner" rowspan="2">${rows.map(r => PV_FIELDS[r].label).join(' → ') || '—'}</th>`;
    colCombos.forEach(combo => head += `<th class="pv-colhead" colspan="${vals.length}">${combo.join(' · ')}</th>`);
    head += `<th class="pv-colhead" colspan="${vals.length}" style="background:rgba(58,188,162,0.08);">Total</th>`;
    head += '</tr><tr>';
    colCombos.forEach(() => vals.forEach(v => head += `<th class="pv-colhead sub">${PV_FIELDS[v.field].label}<br><span style="font-size:8px;opacity:.6;">${v.agg}</span></th>`));
    vals.forEach(v => head += `<th class="pv-colhead sub" style="background:rgba(58,188,162,0.08);">${PV_FIELDS[v.field].label}<br><span style="font-size:8px;opacity:.6;">${v.agg}</span></th>`);
    head += '</tr>';
  } else {
    head += '<tr>';
    head += `<th class="pv-corner">${rows.map(r => PV_FIELDS[r].label).join(' → ') || '—'}</th>`;
    vals.forEach(v => head += `<th class="pv-colhead">${PV_FIELDS[v.field].label}<br><span style="font-size:8px;opacity:.6;">${v.agg}</span></th>`);
    head += '</tr>';
  }
  thead.innerHTML = head;

  function groupBy(rowsData, fields, level, keyPrefix) {
    if (!fields.length) return [{key: keyPrefix, data: rowsData, level}];
    const map = {};
    rowsData.forEach(r => { const k = r[fields[0]] || '—'; (map[k] = map[k] || []).push(r); });
    let out = [];
    Object.entries(map).sort((a,b) => {
      const sa = a[1].reduce((s,r) => s + (r.shares||0), 0);
      const sb = b[1].reduce((s,r) => s + (r.shares||0), 0);
      return sb - sa;
    }).forEach(([k, rs]) => {
      const nkey = keyPrefix + '||' + k;
      out.push({key: nkey, label: k, data: rs, level, field: fields[0]});
      if (fields.length > 1 && pivotState.expanded[nkey] !== false) {
        out = out.concat(groupBy(rs, fields.slice(1), level + 1, nkey));
      }
    });
    return out;
  }

  const tree = rows.length ? groupBy(data, rows, 0, '') : [{key: 'all', data, level: 0, label: 'All'}];

  let body = '';
  tree.forEach(node => {
    const cls = node.level === 0 ? 'pv-rowgroup' : node.level === 1 ? 'pv-rowl1' : 'pv-rowl2';
    const isCollapsed = pivotState.expanded[node.key] === false;
    const canExpand = node.level < rows.length - 1;
    const caretHtml = canExpand ? `<span class="pv-caret" data-key="${encodeURIComponent(node.key)}">${isCollapsed ? '▶' : '▼'}</span>` : '';
    body += `<tr class="${cls}"><td>${caretHtml}${node.label || 'All'}</td>`;
    if (cols.length) {
      colCombos.forEach(combo => {
        const subset = node.data.filter(r => cols.every((c,i) => (r[c] || '—') === combo[i]));
        vals.forEach(v => body += `<td>${pvFmt(pvAggregate(subset, v), v)}</td>`);
      });
      vals.forEach(v => body += `<td style="background:rgba(58,188,162,0.04);font-weight:500;">${pvFmt(pvAggregate(node.data, v), v)}</td>`);
    } else {
      vals.forEach(v => body += `<td>${pvFmt(pvAggregate(node.data, v), v)}</td>`);
    }
    body += '</tr>';
  });

  body += '<tr class="pv-grand"><td>Grand total</td>';
  if (cols.length) {
    colCombos.forEach(combo => {
      const subset = data.filter(r => cols.every((c,i) => (r[c] || '—') === combo[i]));
      vals.forEach(v => body += `<td>${pvFmt(pvAggregate(subset, v), v)}</td>`);
    });
    vals.forEach(v => body += `<td style="background:rgba(58,188,162,0.08);">${pvFmt(pvAggregate(data, v), v)}</td>`);
  } else {
    vals.forEach(v => body += `<td>${pvFmt(pvAggregate(data, v), v)}</td>`);
  }
  body += '</tr>';
  tbody.innerHTML = body;

  document.querySelectorAll('.pv-caret').forEach(c => {
    c.addEventListener('click', () => {
      const k = decodeURIComponent(c.dataset.key);
      pivotState.expanded[k] = pivotState.expanded[k] === false ? true : false;
      renderPivot();
    });
  });

  document.getElementById('pv-footer').textContent = `${data.length} rows · ${new Set(data.map(r => r.name)).size} investors · live from Investor SFT`;
}

function downloadPivotCSV() {
  const data = getFilteredPivotData();
  const headers = ['Name','Group','Type','Segment','Share Price','Date','Shares','Investment','Ownership %'];
  const rows = data.map(r => [r.name, r.group, r.type, r.segment, r.sharePrice, r.date, r.shares, r.investment, (r.pct*100).toFixed(4)+'%']);
  const csv = [headers, ...rows].map(r => r.map(v => '"'+(v||'')+'"').join(',')).join('\n');
  const a = document.createElement('a'); a.href = 'data:text/csv,' + encodeURIComponent(csv);
  a.download = 'snackible_investor_pivot.csv'; a.click();
}
/* ---- Bridge Round ---- */
let bridgeData = [];
let bridgeLoaded = false;

function loadBridgeRound() {
  bridgeLoaded = false;
  if (bridgeLoaded) { renderBridgeRound(); return; }
  fetch(APPS_SCRIPT_URL + '?action=getInvestorPivotData')
    .then(r => r.json())
    .then(json => {
      const all = json.data || [];
      bridgeData = all.filter(r => r.roundStatus && r.roundStatus.toLowerCase() === 'ongoing').map(r => ({...r, segment: r.group || 'Other'}));
      bridgeLoaded = true;
      renderBridgeRound();
    })
    .catch(() => {
      document.getElementById('br-tbody').innerHTML = '<tr><td colspan="4" style="text-align:center;padding:40px;color:#E35C25;">Failed to load data.</td></tr>';
    });
}

function brFmt(n) {
  if (!n) return '—';
  if (n >= 10000000) return '₹' + (n/10000000).toFixed(2) + ' Cr';
  if (n >= 100000)   return '₹' + (n/100000).toFixed(1) + 'L';
  return '₹' + Math.round(n).toLocaleString('en-IN');
}

function renderBridgeRound() {
  const data = bridgeData;
  const total = data.reduce((s, r) => s + (parseFloat(String(r.investment).replace(/[₹,]/g,'')) || 0), 0);
  const target = 60000000;

  // Deduplicate by name for unique investor count
  const uniqueNames = [...new Set(data.map(r => r.name))];
  const byInvestor = {};
  data.forEach(r => {
    const inv = parseFloat(String(r.investment).replace(/[₹,]/g,'')) || 0;
    const sh = parseFloat(r.shares) || 0;
    if (!byInvestor[r.name]) byInvestor[r.name] = {name: r.name, segment: r.segment, shares: 0, investment: 0};
    byInvestor[r.name].shares += sh;
    byInvestor[r.name].investment += inv;
  });
  const investors = Object.values(byInvestor).sort((a,b) => b.investment - a.investment);
  const avgCheque = total / investors.length;
  const maxInv = investors[0];

  document.getElementById('br-total').textContent = brFmt(total);
  document.getElementById('br-count').textContent = investors.length;
  document.getElementById('br-avg').textContent = brFmt(avgCheque);
  document.getElementById('br-max').textContent = brFmt(maxInv.investment);
  document.getElementById('br-max-name').textContent = maxInv.name;
  document.getElementById('br-progress-label').textContent = brFmt(total);
  document.getElementById('br-progress-bar').style.width = Math.min((total / target) * 100, 100) + '%';
  document.getElementById('br-progress-sub').textContent = `${((total/target)*100).toFixed(0)}% of ₹6 Cr target · ₹${((total-target)/100000).toFixed(1)}L above target`;

  const bands = [
    {label:'₹0–5L',   min:0,       max:500000},
    {label:'₹5–10L',  min:500000,  max:1000000},
    {label:'₹10–25L', min:1000000, max:2500000},
    {label:'₹25L+',   min:2500000, max:Infinity},
  ];
  const colors = ['#3ABCA2','#3ABCA2','#FBAE25','#E35C25'];
  const maxCount = Math.max(...bands.map(b => investors.filter(i => i.investment >= b.min && i.investment < b.max).length));
  document.getElementById('br-distribution').innerHTML = bands.map((b,i) => {
    const count = investors.filter(inv => inv.investment >= b.min && inv.investment < b.max).length;
    const w = maxCount > 0 ? Math.round((count/maxCount)*100) : 0;
    return `<div style="display:flex;align-items:center;gap:10px;margin-bottom:8px;font-size:11px;">
      <span style="width:60px;color:var(--text-tertiary);flex-shrink:0;">${b.label}</span>
      <div style="flex:1;height:5px;border-radius:3px;background:rgba(255,255,255,0.06);overflow:hidden;">
        <div style="width:${w}%;height:100%;background:${colors[i]};border-radius:3px;"></div>
      </div>
      <span style="color:var(--text-secondary);width:24px;text-align:right;">${count}</span>
    </div>`;
  }).join('');

  const segments = {};
  investors.forEach(inv => {
    const seg = inv.segment || 'Other';
    if (!segments[seg]) segments[seg] = {count:0, investment:0};
    segments[seg].count += 1;
    segments[seg].investment += inv.investment;
  });
  const segColors = ['#3ABCA2','#FBAE25','#E35C25','#5DCAA5','#2a78d6','#85B7EB'];
  const segEntries = Object.entries(segments).sort((a,b) => b[1].investment - a[1].investment);
  const canvas = document.getElementById('br-donut');
  const ctx = canvas.getContext('2d');
  let startAngle = -Math.PI/2;
  
  const cx = 90, cy = 90, r = 75, inner = 50; 
  ctx.clearRect(0,0,180,180);
  
  segEntries.forEach(([seg,vals],i) => {
    const slice = (vals.investment/total) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(cx,cy);
    ctx.arc(cx,cy,r,startAngle,startAngle+slice);
    ctx.closePath();
    ctx.fillStyle = segColors[i % segColors.length];
    ctx.fill();
    startAngle += slice;
  });
  
  ctx.beginPath();
  ctx.arc(cx,cy,inner,0,Math.PI*2);
  ctx.fillStyle = getComputedStyle(document.documentElement).getPropertyValue('--bg-1') || '#111722';
  ctx.fill();
  
  ctx.fillStyle = '#F2F4F7'; // Matches var(--text-primary) used in the legend
  ctx.font = 'bold 18px Inter';
  ctx.textAlign = 'center';
  ctx.fillText(investors.length, cx, cy+4);
  ctx.font = '11px Inter';
  ctx.fillStyle = '#9AA4B2'; // Matches var(--text-secondary) used in the legend
  ctx.fillText('investors', cx, cy+18);

  document.getElementById('br-legend').innerHTML = segEntries.map(([seg,vals],i) => {
    const pct = total > 0 ? ((vals.investment/total)*100).toFixed(0) + '%' : '0%';
    return `<div style="display:flex;align-items:center;gap:10px;font-size:13px;color:var(--text-primary);margin-bottom:10px;font-weight:500;">
      <span style="width:12px;height:12px;border-radius:3px;background:${segColors[i%segColors.length]};flex-shrink:0;display:inline-block;"></span>
      <span style="flex:1;">${seg}</span>
      <span style="color:var(--text-secondary);font-variant-numeric:tabular-nums;width:30px;text-align:right;">${pct}</span>
      <span style="color:#FFFFFF;font-weight:600;font-variant-numeric:tabular-nums;width:70px;text-align:right;">${brFmt(vals.investment)}</span>
    </div>`;
  }).join('');
  const tbody = document.getElementById('br-tbody');
  tbody.innerHTML = investors.map(inv => {
    const pct = total > 0 ? (inv.investment/total*100) : 0;
    const barW = Math.round(pct * 2.5);
    return `<tr>
      <td style="padding:9px 12px;border-bottom:1px solid rgba(255,255,255,0.04);color:var(--text-primary);font-weight:500;">${inv.name}</td>
      <td style="padding:9px 12px;border-bottom:1px solid rgba(255,255,255,0.04);text-align:right;color:var(--text-secondary);font-variant-numeric:tabular-nums;">${Math.round(inv.shares).toLocaleString('en-IN')}</td>
      <td style="padding:9px 12px;border-bottom:1px solid rgba(255,255,255,0.04);text-align:right;color:var(--text-secondary);font-variant-numeric:tabular-nums;">${brFmt(inv.investment)}</td>
      <td style="padding:9px 12px;border-bottom:1px solid rgba(255,255,255,0.04);">
        <div style="display:flex;align-items:center;gap:8px;">
          <div style="height:4px;border-radius:2px;background:#3ABCA2;width:${barW}px;flex-shrink:0;"></div>
          <span style="font-size:12px;color:var(--text-secondary);">${pct.toFixed(1)}%</span>
        </div>
      </td>
    </tr>`;
  }).join('');
}

function downloadBridgeCSV() {
  const byInvestor = {};
  bridgeData.forEach(r => {
    const inv = parseFloat(String(r.investment).replace(/[₹,]/g,'')) || 0;
    if (!byInvestor[r.name]) byInvestor[r.name] = {name:r.name, segment:r.segment||'', shares:0, investment:0};
    byInvestor[r.name].shares += parseFloat(r.shares)||0;
    byInvestor[r.name].investment += inv;
  });
  const rows = Object.values(byInvestor).sort((a,b)=>b.investment-a.investment);
  const total = rows.reduce((s,r)=>s+r.investment,0);
  const headers = ['Investor','Segment','Shares','Investment','% of Round'];
  const csv = [headers, ...rows.map(r=>[r.name,r.segment,Math.round(r.shares),brFmt(r.investment),(r.investment/total*100).toFixed(2)+'%'])].map(r=>r.map(v=>'"'+v+'"').join(',')).join('\n');
  const a=document.createElement('a');a.href='data:text/csv,'+encodeURIComponent(csv);
  a.download='bridge_round_investors.csv';a.click();
}

// REPLACE WITH
/* ---- Post Money Cap Table (Live) ---- */
let postMoneyLoaded = false;
let postMoneyData = [];

function loadPostMoneyCapTable() {
  if (postMoneyLoaded) { renderPostMoneyTable(postMoneyData); return; }
  document.getElementById('capTableBody').innerHTML = '<tr><td colspan="7" style="text-align:center;padding:30px;color:var(--text-tertiary);">Loading live data...</td></tr>';
  fetch(APPS_SCRIPT_URL + '?action=getPostMoneyCapTable')
    .then(r => r.json())
    .then(json => {
      postMoneyData = json.data || [];
      postMoneyLoaded = true;
      renderPostMoneyTable(postMoneyData);
    })
    .catch(() => {
      document.getElementById('capTableBody').innerHTML = '<tr><td colspan="7" style="text-align:center;padding:30px;color:#E35C25;">Failed to load live data.</td></tr>';
    });
}

function renderPostMoneyTable(data) {
  const abcTotal = (abcInvestor.ord||0) + (abcInvestor.classA||0) + (abcInvestor.ccps||0) + (abcInvestor.ccd||0) + (abcInvestor.esop||0);
  const liveTotal = data.reduce((s,r) => s + r.total, 0);
  const grandTotal = liveTotal + abcTotal;
  const tbody = document.getElementById('capTableBody');
  tbody.innerHTML = '';

  data.forEach(sh => {
    const pct = grandTotal > 0 ? (sh.total / grandTotal) * 100 : 0;
    const barWidth = Math.min(Math.round(pct * 2.4), 80);
    const td = (content, extra) => `<td style="padding:9px 12px;border-bottom:1px solid rgba(255,255,255,0.04);${extra||''}">${content}</td>`;
    const barHtml = sh.total > 0
      ? `<div style="display:flex;align-items:center;gap:8px;"><div style="height:4px;border-radius:2px;background:var(--accent);width:${barWidth}px;flex-shrink:0;"></div><span style="min-width:44px;">${pct.toFixed(2)}%</span></div>`
      : '<span style="color:var(--text-tertiary);">—</span>';
    const tr = document.createElement('tr');
    tr.innerHTML = td(sh.name, 'text-align:left;')
      + td(sh.ord > 0 ? sh.ord.toLocaleString() : '—', 'text-align:right;color:var(--text-secondary);')
      + td(sh.classA > 0 ? sh.classA.toLocaleString() : '—', 'text-align:right;color:var(--text-secondary);')
      + td(sh.ccps > 0 ? sh.ccps.toLocaleString() : '—', 'text-align:right;color:var(--text-secondary);')
      + td(sh.ccd > 0 ? sh.ccd.toLocaleString() : '—', 'text-align:right;color:var(--text-secondary);')
      + td(sh.esop > 0 ? sh.esop.toLocaleString() : '—', 'text-align:right;color:var(--text-secondary);')
      + td(sh.total.toLocaleString(), 'text-align:right;color:var(--text-secondary);')
      + td(barHtml, 'text-align:left;');
    tbody.appendChild(tr);
  });

  // ABC Investor editable row
  const abcPct = grandTotal > 0 ? (abcTotal / grandTotal) * 100 : 0;
  const abcBar = Math.min(Math.round(abcPct * 2.4), 80);
  const editStyle = 'width:68px;padding:4px 6px;font-size:12px;text-align:right;border-radius:var(--radius-sm);border:1px solid var(--accent);background:var(--accent-soft);color:var(--accent);font-family:inherit;';
  const abcTr = document.createElement('tr');
  abcTr.style.background = 'var(--accent-soft)';
  abcTr.innerHTML = `<td style="padding:9px 12px;border-bottom:1px solid rgba(255,255,255,0.04);"><input id="abcNameInput" value="${abcInvestor.name}" style="width:130px;padding:4px 8px;font-size:13px;border-radius:var(--radius-sm);border:1px solid var(--accent);background:var(--accent-soft);color:var(--accent);font-family:inherit;font-weight:600;"></td>`
    + `<td style="padding:9px 12px;border-bottom:1px solid rgba(255,255,255,0.04);text-align:right;"><input id="abcOrdInput" type="number" min="0" step="1" value="${abcInvestor.ord||''}" placeholder="0" style="${editStyle}"></td>`
    + `<td style="padding:9px 12px;border-bottom:1px solid rgba(255,255,255,0.04);text-align:right;"><input id="abcClassAInput" type="number" min="0" step="1" value="${abcInvestor.classA||''}" placeholder="0" style="${editStyle}"></td>`
    + `<td style="padding:9px 12px;border-bottom:1px solid rgba(255,255,255,0.04);text-align:right;"><input id="abcCcpsInput" type="number" min="0" step="1" value="${abcInvestor.ccps||''}" placeholder="0" style="${editStyle}"></td>`
     + `<td style="padding:9px 12px;border-bottom:1px solid rgba(255,255,255,0.04);text-align:right;"><input id="abcCcdInput" type="number" min="0" step="1" value="${abcInvestor.ccd||''}" placeholder="0" style="${editStyle}"></td>`
    + `<td style="padding:9px 12px;border-bottom:1px solid rgba(255,255,255,0.04);text-align:right;"><input id="abcEsopInput" type="number" min="0" step="1" value="${abcInvestor.esop||''}" placeholder="0" style="${editStyle}"></td>`
    + `<td style="padding:9px 12px;border-bottom:1px solid rgba(255,255,255,0.04);text-align:right;color:var(--accent);">${abcTotal > 0 ? abcTotal.toLocaleString() : '—'}</td>`   
    + `<td style="padding:9px 12px;border-bottom:1px solid rgba(255,255,255,0.04);">${abcTotal > 0 ? `<div style="display:flex;align-items:center;gap:8px;"><div style="height:4px;border-radius:2px;background:var(--accent);width:${abcBar}px;"></div><span>${abcPct.toFixed(2)}%</span></div>` : '<span style="color:var(--text-tertiary);">—</span>'}</td>`;
  tbody.appendChild(abcTr);

  // Totals row
  const totOrd  = data.reduce((s,r)=>s+(r.ord||0),0)    + (abcInvestor.ord||0);
  const totA    = data.reduce((s,r)=>s+(r.classA||0),0)  + (abcInvestor.classA||0);
  const totC    = data.reduce((s,r)=>s+(r.ccps||0),0)    + (abcInvestor.ccps||0);
  const totCcd  = data.reduce((s,r)=>s+(r.ccd||0),0)     + (abcInvestor.ccd||0);
  const totEsop = data.reduce((s,r)=>s+(r.esop||0),0)    + (abcInvestor.esop||0);
  const totRow = document.createElement('tr');
  totRow.className = 'group-total';
  totRow.innerHTML = '<td style="padding:9px 12px;text-align:left;">Total</td>'
    + `<td style="padding:9px 12px;text-align:right;">${totOrd.toLocaleString()}</td>`
    + `<td style="padding:9px 12px;text-align:right;">${totA.toLocaleString()}</td>`
    + `<td style="padding:9px 12px;text-align:right;">${totC.toLocaleString()}</td>`
    + `<td style="padding:9px 12px;text-align:right;">${totCcd.toLocaleString()}</td>`
    + `<td style="padding:9px 12px;text-align:right;">${totEsop.toLocaleString()}</td>`
    + `<td style="padding:9px 12px;text-align:right;">${grandTotal.toLocaleString()}</td>`
    + '<td style="padding:9px 12px;text-align:left;"><span style="min-width:44px;display:inline-block;">100.00%</span></td>';
  tbody.appendChild(totRow);

  // Wire ABC inputs
  const wireAbc = (id, field, isName) => {
    const el = document.getElementById(id);
    if (!el) return;
    el.addEventListener('change', e => {
      if (isName) abcInvestor.name = e.target.value || 'New Investor';
      else { abcInvestor[field] = parseInt(e.target.value) || 0; renderPostMoneyTable(postMoneyData); }
    });
  };
  wireAbc('abcNameInput','name',true);
  wireAbc('abcOrdInput','ord',false);
  wireAbc('abcClassAInput','classA',false);
  wireAbc('abcCcpsInput','ccps',false);
  wireAbc('abcCcdInput','ccd',false);
  wireAbc('abcEsopInput','esop',false);
}

/* ---- Boot ---- */

document.addEventListener('DOMContentLoaded', () => {
  initTabs();
  setTimeout(() => { renderPreMoneyTable(); loadPostMoneyCapTable(); }, 50);
});
