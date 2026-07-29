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
      if (sub === 'captable') { setTimeout(() => { renderCapTable(); renderPreMoneyTable(); }, 10); }
      if (sub === 'investorhistory') setTimeout(initInvestorHistory, 10);
       if (sub === 'allotment') loadAllotmentStatus();
      if (sub === 'investorpivot') loadInvestorPivot();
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

let abcInvestor = { name: 'ABC Investor', ord: 0, classA: 0, ccps: 0, ccd: 0 };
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
const IH_GROUPS = [
  { label: 'Nibhrant Shah & Family', color: '#3ABCA2', data: [0.4, 0.2, 0, 0, 0, 0, 0] },
  { label: 'Other angels',           color: '#5DCAA5', data: [0, 0.85, 1.59, 2.87, 2.65, 2.76, 2.0] },
  { label: '1Crowd Fund & Angels',   color: '#2a78d6', data: [0, 0, 0, 2.73, 1.66, 2.02, 0] },
  { label: 'Mumbai Angels (MAVM)',   color: '#85B7EB', data: [0, 0, 0, 1.46, 0.19, 1.02, 0] },
  { label: 'Desai Brothers',         color: '#FBAE25', data: [0, 0, 0, 0, 1.5, 0, 0] },
  { label: 'Bikaji FO',              color: '#E35C25', data: [0, 0, 0, 0, 0, 4.0, 2.5] },
  { label: 'Existing investors',     color: '#9FE1CB', data: [0, 0, 0, 0, 0, 0, 2.4] },
];
const IH_ROUND_LABELS = ['Pre-seed\n2015','Seed\n2016','Angel 1\n2017','Angel 2\n2018','Angel 3\n2020','Pre-A\n2022','Pre-A\n2023'];

const IH_INVESTORS = [
  { name: 'Nibhrant Shah & Family',  group: 'Early investors',      round: 'Pre-seed', date: 'Mar 2015',    amount: 4000000,  shares: 3125, pps: 1280 },
  { name: 'Nibhrant Shah & Family',  group: 'Early investors',      round: 'Seed',     date: 'Oct 2016',    amount: 2000000,  shares: 146,  pps: 13699 },
  { name: 'Anandbir Singh',          group: 'Early investors',      round: 'Seed',     date: 'Oct 2016',    amount: 316625,   shares: 149,  pps: 2124 },
  { name: 'Dhimaan Shah',            group: 'Early investors',      round: 'Seed',     date: 'Oct 2016',    amount: 295932,   shares: 39,   pps: 7588 },
  { name: 'Darshan Shah',            group: 'Early investors',      round: 'Seed',     date: 'Oct 2016',    amount: 1487248,  shares: 196,  pps: 7588 },
  { name: 'Other early angels',      group: 'Early investors',      round: 'Angel 1',  date: 'Mar 2017',    amount: 15900000, shares: 1109, pps: 14337 },
  { name: '1Crowd Fund',             group: '1Crowd Fund & Angels', round: 'Angel 2',  date: '08 Aug 2018', amount: 12996162, shares: 1266, pps: 10266 },
  { name: '1Crowd Angels',           group: '1Crowd Fund & Angels', round: 'Angel 2',  date: '21 Sep 2018', amount: 14316234, shares: 1046, pps: 13686 },
  { name: 'Akshay Chudasama (MAVM)', group: 'MAVM Angels',          round: 'Angel 2',  date: '11 Jul 2018', amount: 9225786,  shares: 899,  pps: 10262 },
  { name: 'Other MAVM angels',       group: 'MAVM Angels',          round: 'Angel 2',  date: '07 Oct 2018', amount: 5474214,  shares: 561,  pps: 9758  },
  { name: 'Other angels',            group: 'Other angels',         round: 'Angel 2',  date: '07 Oct 2018', amount: 28700000, shares: 2184, pps: 13141 },
  { name: '1Crowd Fund',             group: '1Crowd Fund & Angels', round: 'Angel 3',  date: '09 Dec 2020', amount: 8096652,  shares: 732,  pps: 11060 },
  { name: '1Crowd Angels',           group: '1Crowd Fund & Angels', round: 'Angel 3',  date: '09 Dec 2020', amount: 8603219,  shares: 634,  pps: 13570 },
  { name: 'Desai Brothers Limited',  group: 'Desai Brothers',       round: 'Angel 3',  date: '29 May 2021', amount: 14998716, shares: 1356, pps: 11062 },
  { name: 'JITO Group',              group: 'MAVM Angels',          round: 'Angel 3',  date: '28 Jan 2021', amount: 6070590,  shares: 546,  pps: 11118 },
  { name: 'Other angels',            group: 'Other angels',         round: 'Angel 3',  date: '07 Sep 2020', amount: 26500000, shares: 2400, pps: 11042 },
  { name: 'Deepak Agarwal (Bikaji)', group: 'Bikaji FO',            round: 'Pre-A',    date: '24 Mar 2023', amount: 39987675, shares: 2457, pps: 16275 },
  { name: '1Crowd Fund & Angels',    group: '1Crowd Fund & Angels', round: 'Pre-A',    date: '16 Dec 2021', amount: 20200000, shares: 1242, pps: 16264 },
  { name: 'MAVM Angels',             group: 'MAVM Angels',          round: 'Pre-A',    date: '13 Apr 2022', amount: 10200000, shares: 627,  pps: 16267 },
  { name: 'OIP Group',               group: 'Other angels',         round: 'Pre-A',    date: '05 May 2019', amount: 9996162,  shares: 974,  pps: 10263 },
  { name: 'Other angels',            group: 'Other angels',         round: 'Pre-A',    date: '04 Nov 2022', amount: 17600000, shares: 1082, pps: 16267 },
  { name: 'Deepak Agarwal (Bikaji)', group: 'Bikaji FO',            round: 'Pre-A',    date: '11 Jul 2023', amount: 24998400, shares: 1536, pps: 16275 },
  { name: 'Existing investors',      group: 'Existing investors',   round: 'Pre-A',    date: '22 Jun 2023', amount: 24000000, shares: 1476, pps: 16260 },
  { name: 'New investors (FY23)',    group: 'Other angels',         round: 'Pre-A',    date: '11 Jul 2023', amount: 20000000, shares: 1229, pps: 16274 },
];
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
        x: { stacked: true, grid: { display: false }, ticks: { color: '#9AA4B2', font: { size: 10 }, maxRotation: 0 } },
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

  const rounds = ['All', ...new Set(IH_INVESTORS.map(i => i.round).filter(Boolean))];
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
      document.querySelector('[data-filter="year"][data-val="All"]').classList.add('active');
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

  const years = ['All', ...new Set(IH_INVESTORS.map(i => i.date ? i.date.slice(-4) : null).filter(Boolean))].sort((a,b) => a==='All'?-1:a-b);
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
      document.querySelector('[data-filter="round"]').classList.add('active');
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
  else if (ihActiveYear !== 'All') filtered = filtered.filter(i => i.date && i.date.slice(-4) === ihActiveYear);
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

/* ---- Investor Pivot ---- */
let pivotRawData = [];
let pivotLoaded = false;
let pivotMode = 'group';
let pivotCols = { shares: true, pct: true, investment: false, price: false, date: false };
let pivotExpanded = {};

function loadInvestorPivot() {
  if (pivotLoaded) { renderPivot(); return; }
  document.getElementById('pv-tbody').innerHTML = '<tr><td colspan="8" style="text-align:center;padding:40px;color:var(--text-tertiary);">Loading live data...</td></tr>';
  fetch(APPS_SCRIPT_URL + '?action=getInvestorPivotData')
    .then(r => r.json())
    .then(json => {
      pivotRawData = json.data || [];
      pivotLoaded = true;
      const groups = [...new Set(pivotRawData.map(r => r.group).filter(Boolean))].sort();
      const sel = document.getElementById('pv-filter-group');
      groups.forEach(g => { const o = document.createElement('option'); o.value = g; o.textContent = g; sel.appendChild(o); });
      const uniqueInvestors = new Set(pivotRawData.map(r => r.name)).size;
      const totalShares = pivotRawData.reduce((s, r) => s + r.shares, 0);
      document.getElementById('pv-total-investors').textContent = uniqueInvestors;
      document.getElementById('pv-total-shares').textContent = totalShares.toLocaleString('en-IN');
      document.getElementById('pv-total-groups').textContent = groups.length;
      document.getElementById('pv-limit-val').textContent = uniqueInvestors + ' / 200';
      document.getElementById('pv-limit-bar').style.width = Math.min((uniqueInvestors / 200) * 100, 100) + '%';
      document.getElementById('pv-live-badge').textContent = pivotRawData.length + ' rows · LIVE';
      renderPivot();
    })
    .catch(() => {
      document.getElementById('pv-tbody').innerHTML = '<tr><td colspan="8" style="text-align:center;padding:40px;color:#E35C25;">Failed to load. Check Apps Script deployment.</td></tr>';
    });
}

function setPivotMode(mode, btn) {
  pivotMode = mode;
  pivotExpanded = {};
  document.querySelectorAll('.pv-mode-btn').forEach(b => {
    b.style.background = 'transparent';
    b.style.color = 'var(--text-secondary)';
  });
  btn.style.background = 'var(--bg-3)';
  btn.style.color = 'var(--text-primary)';
  renderPivot();
}

function togglePivotCol(col, btn) {
  pivotCols[col] = !pivotCols[col];
  btn.style.background = pivotCols[col] ? 'rgba(58,188,162,0.15)' : 'transparent';
  btn.style.color = pivotCols[col] ? '#3ABCA2' : 'var(--text-secondary)';
  renderPivot();
}

function resetPivotFilters() {
  document.getElementById('pv-search').value = '';
  document.getElementById('pv-filter-group').value = '';
  document.getElementById('pv-filter-type').value = '';
  document.getElementById('pv-filter-segment').value = '';
  document.getElementById('pv-filter-date').value = '';
  renderPivot();
}

function getFilteredPivotData() {
  const search = (document.getElementById('pv-search')?.value || '').toLowerCase();
  const grp = document.getElementById('pv-filter-group')?.value || '';
  const typ = document.getElementById('pv-filter-type')?.value || '';
  const seg = document.getElementById('pv-filter-segment')?.value || '';
  const dateRange = document.getElementById('pv-filter-date')?.value || '';
  return pivotRawData.filter(r => {
    if (search && !r.name.toLowerCase().includes(search) && !r.group.toLowerCase().includes(search)) return false;
    if (grp && r.group !== grp) return false;
    if (typ && r.type !== typ) return false;
    if (seg && r.segment !== seg) return false;
    if (dateRange && r.date) {
      const yr = parseInt(r.date.slice(-4));
      const [from, to] = dateRange.split('-').map(Number);
      if (yr < from || yr > to) return false;
    }
    return true;
  });
}

function pvTh(label) {
  return `<th style="padding:8px 12px;font-size:11px;color:var(--text-tertiary);font-weight:500;text-transform:uppercase;letter-spacing:.03em;border-bottom:1px solid var(--border);text-align:right;white-space:nowrap;">${label}</th>`;
}
function pvThL(label) {
  return `<th style="padding:8px 12px;font-size:11px;color:var(--text-tertiary);font-weight:500;text-transform:uppercase;letter-spacing:.03em;border-bottom:1px solid var(--border);text-align:left;">${label}</th>`;
}
function pvTd(val, extra) {
  return `<td style="padding:9px 12px;border-bottom:1px solid rgba(255,255,255,0.04);text-align:right;color:var(--text-secondary);font-variant-numeric:tabular-nums;${extra||''}">${val}</td>`;
}
function pvTdL(val, extra) {
  return `<td style="padding:9px 12px;border-bottom:1px solid rgba(255,255,255,0.04);text-align:left;${extra||''}">${val}</td>`;
}

function renderPivot() {
  const data = getFilteredPivotData();
  const thead = document.getElementById('pv-thead');
  const tbody = document.getElementById('pv-tbody');

  let headers = pvThL('Name');
  if (pivotCols.shares) headers += pvTh('Shares');
  if (pivotCols.pct) headers += pvTh('Ownership %');
  if (pivotCols.investment) headers += pvTh('Investment');
  if (pivotCols.price) headers += pvTh('Share price');
  if (pivotCols.date) headers += pvTh('Date');
  thead.innerHTML = `<tr>${headers}</tr>`;

  const colCount = 1 + Object.values(pivotCols).filter(Boolean).length;

  if (!data.length) {
    tbody.innerHTML = `<tr><td colspan="${colCount}" style="text-align:center;padding:40px;color:var(--text-tertiary);">No records match current filters</td></tr>`;
    return;
  }

  let html = '';
  const grandTotalShares = data.reduce((s, r) => s + r.shares, 0);

  if (pivotMode === 'group') {
    const groups = {};
    data.forEach(r => {
      const g = r.group || 'Ungrouped';
      if (!groups[g]) groups[g] = [];
      groups[g].push(r);
    });
    Object.entries(groups).sort((a,b) => {
      const sa = a[1].reduce((s,r) => s+r.shares, 0);
      const sb = b[1].reduce((s,r) => s+r.shares, 0);
      return sb - sa;
    }).forEach(([grp, rows]) => {
      const gShares = rows.reduce((s,r) => s+r.shares, 0);
      const gPct = grandTotalShares > 0 ? (gShares / grandTotalShares * 100).toFixed(2) : '0.00';
      const isExp = pivotExpanded[grp];
      const investors = {};
      rows.forEach(r => { if (!investors[r.name]) investors[r.name] = []; investors[r.name].push(r); });
      const invCount = Object.keys(investors).length;
      html += `<tr class="pv-toggle-row" data-key="${encodeURIComponent(grp)}" style="background:rgba(255,255,255,0.03);cursor:pointer;">`;
      html += pvTdL(`<span style="font-size:11px;margin-right:6px;color:var(--text-tertiary);">${isExp ? '▼' : '▶'}</span><span style="font-weight:600;color:var(--text-primary);">${grp}</span><span style="font-size:10px;font-weight:600;padding:1px 7px;border-radius:999px;background:rgba(58,188,162,0.15);color:#3ABCA2;margin-left:8px;">${invCount}</span>`);
      if (pivotCols.shares) html += pvTd(gShares.toLocaleString('en-IN'), 'color:var(--text-primary);font-weight:600;');
      if (pivotCols.pct) html += pvTd(gPct + '%', 'color:var(--text-primary);font-weight:600;');
      if (pivotCols.investment) html += pvTd('—');
      if (pivotCols.price) html += pvTd('—');
      if (pivotCols.date) html += pvTd('—');
      html += '</tr>';
      if (isExp) {
        Object.entries(investors).sort((a,b) => {
          const sa = a[1].reduce((s,r) => s+r.shares,0);
          const sb = b[1].reduce((s,r) => s+r.shares,0);
          return sb - sa;
        }).forEach(([inv, invRows]) => {
          const iShares = invRows.reduce((s,r) => s+r.shares, 0);
          const iPct = grandTotalShares > 0 ? (iShares / grandTotalShares * 100).toFixed(2) : '0.00';
          const isInvExp = pivotExpanded[grp + '||' + inv];
          html += `<tr class="pv-toggle-row" data-key="${encodeURIComponent(grp+'||'+inv)}" style="cursor:pointer;">`;
          html += pvTdL(`<span style="padding-left:20px;"></span><span style="font-size:10px;margin-right:6px;color:var(--text-tertiary);">${isInvExp ? '▼' : '▶'}</span>${inv}`, 'color:var(--text-primary);');
          if (pivotCols.shares) html += pvTd(iShares.toLocaleString('en-IN'));
          if (pivotCols.pct) html += pvTd(iPct + '%');
          if (pivotCols.investment) html += pvTd('—');
          if (pivotCols.price) html += pvTd('—');
          if (pivotCols.date) html += pvTd('—');
          html += '</tr>';
          if (isInvExp) {
            invRows.sort((a,b) => new Date(a.date) - new Date(b.date)).forEach(r => {
              html += '<tr>';
              html += pvTdL(`<span style="padding-left:40px;color:var(--text-tertiary);font-size:11px;">↳ ${r.type}${r.date ? ' · ' + r.date : ''}</span>`);
              if (pivotCols.shares) html += pvTd(r.shares.toLocaleString('en-IN'), 'font-size:12px;');
              if (pivotCols.pct) html += pvTd((r.pct * 100).toFixed(4) + '%', 'font-size:12px;');
              if (pivotCols.investment) html += pvTd(r.investment || '—', 'font-size:12px;');
              if (pivotCols.price) html += pvTd(r.sharePrice > 0 ? '₹' + r.sharePrice.toLocaleString('en-IN') : '—', 'font-size:12px;');
              if (pivotCols.date) html += pvTd(r.date || '—', 'font-size:12px;');
              html += '</tr>';
            });
          }
        });
      }
    });

  } else if (pivotMode === 'investor') {
    const investors = {};
    data.forEach(r => { if (!investors[r.name]) investors[r.name] = []; investors[r.name].push(r); });
    Object.entries(investors).sort((a,b) => {
      return b[1].reduce((s,r)=>s+r.shares,0) - a[1].reduce((s,r)=>s+r.shares,0);
    }).forEach(([inv, rows]) => {
      const iShares = rows.reduce((s,r) => s+r.shares, 0);
      const iPct = grandTotalShares > 0 ? (iShares / grandTotalShares * 100).toFixed(2) : '0.00';
      const isExp = pivotExpanded['inv||' + inv];
      html += `<tr class="pv-toggle-row" data-key="${encodeURIComponent('inv||'+inv)}" style="cursor:pointer;">`;
      html += pvTdL(`<span style="font-size:11px;margin-right:6px;color:var(--text-tertiary);">${isExp ? '▼' : '▶'}</span><span style="font-weight:600;color:var(--text-primary);">${inv}</span><span style="font-size:10px;padding:1px 7px;border-radius:999px;background:rgba(255,255,255,0.06);color:var(--text-tertiary);margin-left:8px;">${rows[0].group}</span>`);
      if (pivotCols.shares) html += pvTd(iShares.toLocaleString('en-IN'), 'color:var(--text-primary);font-weight:600;');
      if (pivotCols.pct) html += pvTd(iPct + '%', 'color:var(--text-primary);font-weight:600;');
      if (pivotCols.investment) html += pvTd('—');
      if (pivotCols.price) html += pvTd('—');
      if (pivotCols.date) html += pvTd('—');
      html += '</tr>';
      if (isExp) {
        rows.sort((a,b) => new Date(a.date) - new Date(b.date)).forEach(r => {
          html += '<tr>';
          html += pvTdL(`<span style="padding-left:28px;color:var(--text-tertiary);font-size:11px;">↳ ${r.type}${r.date ? ' · ' + r.date : ''}</span>`);
          if (pivotCols.shares) html += pvTd(r.shares.toLocaleString('en-IN'), 'font-size:12px;');
          if (pivotCols.pct) html += pvTd((r.pct * 100).toFixed(4) + '%', 'font-size:12px;');
          if (pivotCols.investment) html += pvTd(r.investment || '—', 'font-size:12px;');
          if (pivotCols.price) html += pvTd(r.sharePrice > 0 ? '₹' + r.sharePrice.toLocaleString('en-IN') : '—', 'font-size:12px;');
          if (pivotCols.date) html += pvTd(r.date || '—', 'font-size:12px;');
          html += '</tr>';
        });
      }
    });

  } else {
    const keys = pivotMode === 'type' ? 'type' : 'segment';
    const buckets = {};
    data.forEach(r => { const k = r[keys] || 'Unknown'; if (!buckets[k]) buckets[k] = []; buckets[k].push(r); });
    Object.entries(buckets).sort((a,b) => b[1].reduce((s,r)=>s+r.shares,0) - a[1].reduce((s,r)=>s+r.shares,0)).forEach(([k, rows]) => {
      const kShares = rows.reduce((s,r) => s+r.shares, 0);
      const kPct = grandTotalShares > 0 ? (kShares / grandTotalShares * 100).toFixed(2) : '0.00';
      const isExp = pivotExpanded['bucket||' + k];
      const invCount = new Set(rows.map(r => r.name)).size;
      html += `<tr class="pv-toggle-row" data-key="${encodeURIComponent('bucket||'+k)}" style="background:rgba(255,255,255,0.03);cursor:pointer;">`;
      html += pvTdL(`<span style="font-size:11px;margin-right:6px;color:var(--text-tertiary);">${isExp ? '▼' : '▶'}</span><span style="font-weight:600;color:var(--text-primary);">${k}</span><span style="font-size:10px;font-weight:600;padding:1px 7px;border-radius:999px;background:rgba(58,188,162,0.15);color:#3ABCA2;margin-left:8px;">${invCount} investors</span>`);
      if (pivotCols.shares) html += pvTd(kShares.toLocaleString('en-IN'), 'color:var(--text-primary);font-weight:600;');
      if (pivotCols.pct) html += pvTd(kPct + '%', 'color:var(--text-primary);font-weight:600;');
      if (pivotCols.investment) html += pvTd('—');
      if (pivotCols.price) html += pvTd('—');
      if (pivotCols.date) html += pvTd('—');
      html += '</tr>';
      if (isExp) {
        const investors = {};
        rows.forEach(r => { if (!investors[r.name]) investors[r.name] = []; investors[r.name].push(r); });
        Object.entries(investors).sort((a,b) => b[1].reduce((s,r)=>s+r.shares,0) - a[1].reduce((s,r)=>s+r.shares,0)).forEach(([inv, invRows]) => {
          const iShares = invRows.reduce((s,r) => s+r.shares, 0);
          const iPct = grandTotalShares > 0 ? (iShares / grandTotalShares * 100).toFixed(2) : '0.00';
          html += '<tr>';
          html += pvTdL(`<span style="padding-left:20px;color:var(--text-primary);">${inv}<span style="color:var(--text-tertiary);font-size:11px;margin-left:6px;">${invRows[0].group}</span></span>`);
          if (pivotCols.shares) html += pvTd(iShares.toLocaleString('en-IN'));
          if (pivotCols.pct) html += pvTd(iPct + '%');
          if (pivotCols.investment) html += pvTd('—');
          if (pivotCols.price) html += pvTd('—');
          if (pivotCols.date) html += pvTd('—');
          html += '</tr>';
        });
      }
    });
  }

  const grandPct = grandTotalShares > 0 ? '100.00%' : '—';
  html += `<tr style="border-top:1px solid var(--border);">`;
  html += pvTdL('<span style="font-weight:700;color:var(--text-primary);">Grand total</span>');
  if (pivotCols.shares) html += pvTd(grandTotalShares.toLocaleString('en-IN'), 'color:var(--text-primary);font-weight:700;');
  if (pivotCols.pct) html += pvTd(grandPct, 'color:var(--text-primary);font-weight:700;');
  if (pivotCols.investment) html += pvTd('—', 'color:var(--text-primary);font-weight:700;');
  if (pivotCols.price) html += pvTd('—', 'color:var(--text-primary);font-weight:700;');
  if (pivotCols.date) html += pvTd('—', 'color:var(--text-primary);font-weight:700;');
  html += '</tr>';

  tbody.innerHTML = html;
   document.querySelectorAll('.pv-toggle-row').forEach(row => {
    row.addEventListener('click', () => togglePivotGroup(decodeURIComponent(row.dataset.key)));
  });
  document.getElementById('pv-footer').textContent = `${data.length} rows · ${new Set(data.map(r=>r.name)).size} investors · live from Investor SFT`;
}

function togglePivotGroup(key) {
  pivotExpanded[key] = !pivotExpanded[key];
  renderPivot();
}

window._pvToggle = function(key) {
  togglePivotGroup(key);
};

function downloadPivotCSV() {
  const data = getFilteredPivotData();
  const headers = ['Name','Group','Type','Segment','Shares','Ownership %','Investment','Share Price','Date'];
  const rows = data.map(r => [r.name, r.group, r.type, r.segment, r.shares, (r.pct*100).toFixed(4)+'%', r.investment, r.sharePrice, r.date]);
  const csv = [headers, ...rows].map(r => r.map(v => '"'+(v||'')+'\"').join(',')).join('\n');
  const a = document.createElement('a'); a.href = 'data:text/csv,' + encodeURIComponent(csv);
  a.download = 'snackible_investor_pivot.csv'; a.click();
}

/* ---- Boot ---- */

document.addEventListener('DOMContentLoaded', () => {
  initTabs();
  setTimeout(() => { renderCapTable(); renderPreMoneyTable(); }, 50);
});
