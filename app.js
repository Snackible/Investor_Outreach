/* ============================================================
   Snackible Investor Dashboard — app.js
   Investor Data only: Cap Table, Funding History, AI Insights
   ============================================================ */

const MIS_API_URL = 'https://script.google.com/macros/s/AKfycbysu-p9q8isl7jszRgTrX7_DEbJskwO87nFhRugZLrGLBiJ_X7EaA9pTM49zpj9UwETOg/exec';

const ALL_FY_DATA = {};
let currentFY = 'FY26';

/* ---- Boot: fetch FY data silently to power AI Insights ---- */
function fetchAllData() {
  fetch(MIS_API_URL + '?fy=ALL')
    .then(res => { if (!res.ok) throw new Error('HTTP ' + res.status); return res.json(); })
    .then(data => {
      if (data.error) throw new Error(data.error);
      Object.keys(data).forEach(fy => { ALL_FY_DATA[fy] = data[fy]; });
      // Also fetch FY27 for AI insights
      return fetch(MIS_API_URL + '?fy=FY27');
    })
    .then(res => res.json())
    .catch(() => null)
    .then(data27 => {
      if (data27 && !data27.error && data27.months && data27.rows) {
        data27.months = data27.months.filter(m =>
          data27.rows.some(r => r.values && r.values[m] != null)
        );
        ALL_FY_DATA['FY27'] = data27;
      }
    });
}

/* ---- Stubs needed by buildInsightsPayload ---- */
let TOTALS_BY_LABEL = {};
let RAW = null;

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
      if (sub === 'captable') { setTimeout(renderCapTable, 10); setTimeout(renderPreMoneyTable, 10); }
      if (sub === 'investorhistory') setTimeout(initInvestorHistory, 10);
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
    const grandTotal = CAP_TABLE_DATA.filter(sh => !sh.isNew).reduce((s, sh) => {
      return s + (sh.ord||0) + (sh.classA||0) + sh.ccps + (sh.ccd||0);
    }, 0) + (abcInvestor.ord||0) + (abcInvestor.classA||0) + (abcInvestor.ccps||0) + (abcInvestor.ccd||0);
    const tot = (abcInvestor.ord||0) + (abcInvestor.classA||0) + (abcInvestor.ccps||0) + (abcInvestor.ccd||0);
    const pct = grandTotal > 0 ? (tot / grandTotal) * 100 : 0;
    const barWidth = Math.min(Math.round(pct * 2.4), 80);
    const barCell = document.getElementById('abcOwnershipCell');
    if (barCell) {
      barCell.innerHTML = tot > 0
        ? '<div style="display:flex;align-items:center;gap:8px;"><div style="height:4px;border-radius:2px;background:var(--accent);width:'+barWidth+'px;flex-shrink:0;"></div><span style="min-width:44px;">'+pct.toFixed(2)+'%</span></div>'
        : '<span style="color:var(--text-tertiary);">—</span>';
    }
    // Also update total row
    renderCapTable();
  }

  wireInput('abcNameInput',  'name',   true);
  wireInput('abcOrdInput',   'ord',    false);
  wireInput('abcClassAInput','classA', false);
  wireInput('abcCcpsInput',  'ccps',   false);
  wireInput('abcCcdInput',   'ccd',    false);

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
  const years = ['All', ...new Set(IH_INVESTORS.map(i => i.date ? i.date.slice(-4) : null).filter(Boolean)).values()].sort((a,b) => a==='All'?-1:a-b);
  years.forEach(y => {
    const btn = document.createElement('button');
    btn.className = 'ih-pill'+(y==='All'?' active':'');
    btn.textContent = y;
    btn.onclick = () => {
      ihActiveRound = y;
      document.querySelectorAll('.ih-pill').forEach(p => p.classList.remove('active'));
      btn.classList.add('active');
      renderIHDrill();
    };
    pillGroup.appendChild(btn);
  });

  renderIHDrill();
}

function renderIHDrill() {
  const filtered = ihActiveRound === 'All' ? IH_INVESTORS : IH_INVESTORS.filter(i => i.date && i.date.slice(-4) === ihActiveRound);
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

/* ---- AI Insights ---- */
const YOY_DATA = {
  rev25:  [9.26,12.51,12.41,14.34,15.63,22.55,24.27,12.93,13.85,17.38,17.34,14.10],
  rev26:  [19.66,18.88,19.83,24.54,21.92,26.64,26.95,33.12,31.10,22.59,22.11,23.55],
  gm25:   [47.8,49.8,44.6,47.6,46.7,50.7,47.8,47.1,49.9,51.4,47.8,47.3],
  gm26:   [47.1,38.6,46.8,48.9,50.7,49.6,57.7,37.9,44.2,52.8,52.7,50.6],
  cm125:  [25.8,32.6,30.2,31.5,29.7,36.5,32.9,32.6,33.9,36.8,33.9,32.7],
  cm126:  [36.8,24.1,34.6,36.9,38.0,37.5,43.9,29.6,34.0,40.9,39.8,38.2],
  eb25:   [-18.1,-12.1,-14.9,-18.7,-21.4,23.5,4.0,-15.3,-15.4,0.5,-7.0,-19.1],
  eb26:   [-13.3,-50.5,-25.5,-4.5,-14.5,5.3,-1.3,-5.6,5.1,-9.0,-7.1,-15.0],
};

function buildInsightsPayload() {
  const fy26 = ALL_FY_DATA['FY26'];
  const fy27 = ALL_FY_DATA['FY27'];
  const months26 = fy26 ? fy26.months : [];
  const months27 = fy27 ? fy27.months : [];

  function momDeltas(rows, months) {
    const result = {};
    rows.forEach(row => {
      const deltas = {};
      months.forEach((m, i) => {
        if (i === 0) return;
        const curr = row.values[m];
        const prev = row.values[months[i - 1]];
        if (curr != null && prev != null && prev !== 0) {
          deltas[m] = ((curr - prev) / Math.abs(prev)) * 100;
        }
      });
      result[row.label] = deltas;
    });
    return result;
  }

  function trailingAvg(rows, months, window) {
    const result = {};
    rows.forEach(row => {
      const avgs = {};
      months.forEach((m, i) => {
        if (i < window) return;
        let sum = 0, count = 0;
        for (let j = i - window; j < i; j++) {
          const v = row.values[months[j]];
          if (v != null) { sum += v; count++; }
        }
        if (count > 0) avgs[m] = sum / count;
      });
      result[row.label] = avgs;
    });
    return result;
  }

  function evaSnapshot(fy27rows, months) {
    const snap = {};
    (fy27rows || []).forEach(row => {
      if (!row.estimates) return;
      const monthData = {};
      months.forEach(m => {
        const est = row.estimates[m];
        const act = row.values?.[m];
        if (est != null && act != null) {
          monthData[m] = { est, act, varPct: ((act - est) / Math.abs(est)) * 100 };
        }
      });
      if (Object.keys(monthData).length) snap[row.label] = monthData;
    });
    return snap;
  }

  const SUMMARY_LABELS = [
    'Total Net Revenue','Total cost of goods','Gross margin',
    'Total Labour Expense','Total Delivery Expense','Total CM1',
    'Total Marketing Expenses','Total CM2','Total Indirect Expenses','EBITDA'
  ];

  function filterRows(rows) {
    return rows
      .filter(r => SUMMARY_LABELS.includes(r.label))
      .map(r => ({ label: r.label, values: r.values }));
  }

  const fy26rows = fy26 ? filterRows(fy26.rows) : [];
  const fy27rows = fy27 ? filterRows(fy27.rows) : [];

  return {
    fy: currentFY,
    context: 'Snackible D2C millet snack brand, India. Channels: Q-commerce (Blinkit/Zepto/Instamart), B2B, Own website, General Trade, Modern Trade.',
    fy26: fy26 ? {
      months: months26,
      rows: fy26rows,
      momDeltas: momDeltas(fy26rows, months26),
      trailingAvg3M: trailingAvg(fy26rows, months26, 3),
    } : null,
    fy27: fy27 ? {
      months: months27,
      rows: fy27rows,
      evaSnapshot: evaSnapshot(fy27.rows, months27),
      hasEstimates: fy27.hasEstimates || false,
    } : null,
    yoy: {
      months: ['Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec','Jan','Feb','Mar'],
      rev25: YOY_DATA.rev25, rev26: YOY_DATA.rev26,
      gm25: YOY_DATA.gm25,   gm26: YOY_DATA.gm26,
      cm125: YOY_DATA.cm125, cm126: YOY_DATA.cm126,
      eb25: YOY_DATA.eb25,   eb26: YOY_DATA.eb26,
    }
  };
}

async function generateInsights() {
  const btn         = document.getElementById('insightsBtn');
  const ceoCard     = document.getElementById('insightsCeo');
  const analystCard = document.getElementById('insightsAnalyst');
  const ts          = document.getElementById('insightsTimestamp');

  btn.disabled = true;
  btn.textContent = 'Analysing…';
  ceoCard.innerHTML     = '<div class="insights-loading">Crunching the numbers…</div>';
  analystCard.innerHTML = '<div class="insights-loading">Building deep analysis…</div>';

  try {
    const payload    = buildInsightsPayload();
    const controller = new AbortController();
    const timeout    = setTimeout(() => controller.abort(), 110000);
    const res = await fetch('/api/insights', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ payload }),
      signal: controller.signal
    });
    clearTimeout(timeout);

    if (!res.ok) {
      const errBody = await res.json().catch(() => ({}));
      throw new Error(errBody.error || ('API error ' + res.status));
    }
    const data = await res.json();
    if (data.error) throw new Error(data.error);

    const ceo = data.ceo || {};
    ceoCard.innerHTML = '<div class="insights-section-label">CEO View</div>'
      + (ceo.headline ? '<div style="font-size:15px;font-weight:600;color:var(--text-primary);margin-bottom:14px;line-height:1.4;">' + ceo.headline + '</div>' : '')
      + (ceo.performance ? '<div style="font-size:12.5px;color:var(--text-secondary);line-height:1.6;margin-bottom:14px;padding-bottom:14px;border-bottom:1px solid rgba(255,255,255,0.06);">' + ceo.performance + '</div>' : '')
      + (ceo.risks && ceo.risks.length ? '<div style="font-size:10px;text-transform:uppercase;letter-spacing:.06em;color:var(--red);margin-bottom:8px;font-weight:600;">Risks</div>'
          + ceo.risks.map(r => '<div class="insights-bullet"><span class="insights-dot" style="background:var(--red)"></span><p>' + r + '</p></div>').join('') : '')
      + (ceo.opportunities && ceo.opportunities.length ? '<div style="font-size:10px;text-transform:uppercase;letter-spacing:.06em;color:var(--accent);margin-bottom:8px;margin-top:10px;font-weight:600;">Opportunities</div>'
          + ceo.opportunities.map(o => '<div class="insights-bullet"><span class="insights-dot"></span><p>' + o + '</p></div>').join('') : '')
      + (ceo.action ? '<div style="margin-top:14px;padding:10px 14px;background:rgba(58,188,162,0.08);border-radius:8px;border-left:3px solid var(--accent);font-size:12.5px;color:var(--text-primary);line-height:1.5;"><span style="font-size:10px;font-weight:600;text-transform:uppercase;letter-spacing:.06em;color:var(--accent);display:block;margin-bottom:4px;">30-day action</span>' + ceo.action + '</div>' : '');

    const analystSections = [
      { key: 'margin_drainers', label: 'Margin Drainers' },
      { key: 'anomalies',       label: 'Variance Anomalies' },
      { key: 'est_vs_actual',   label: 'Est vs Actual Pattern' },
      { key: 'hypotheses',      label: 'Hypotheses' },
    ];
    analystCard.innerHTML = '<div class="insights-section-label">Analyst View</div>'
      + analystSections.map(s =>
          '<div class="insights-analyst-block">'
          + '<div class="insights-analyst-title">' + s.label + '</div>'
          + '<div class="insights-analyst-body">' + (data.analyst?.[s.key] || '—') + '</div>'
          + '</div>'
        ).join('');

    ts.textContent = 'Last generated: ' + new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });
  } catch (err) {
    ceoCard.innerHTML     = '<div class="insights-error">⚠️ ' + err.message + '</div>';
    analystCard.innerHTML = '';
  } finally {
    btn.disabled = false;
    btn.textContent = 'Generate Insights';
  }
}

/* ---- Boot ---- */
document.addEventListener('DOMContentLoaded', () => {
  initTabs();
  renderCapTable();
  renderPreMoneyTable();
  fetchAllData(); // silent — powers AI Insights
});
