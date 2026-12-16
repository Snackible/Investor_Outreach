// Shared types, formatters and fixed data for the Analysis page (cap table, funding, allotment, pivot, bridge round).

export type Share = { name: string; ord: number; classA: number; ccps: number; ccd: number; esop?: number; total?: number };

export type FundingRow = { name: string; group: string; round: string; date?: string; year?: string | number; investment: number; shares: number; sharePrice: number };
export type FundingRound = { srNo: number | string; name: string; year: string | number; total: number | null; valuation: number | null; lines: { label: string; amount: number }[] };
export type AllotmentRow = { srNo: string | number; dateOfAllotment: string; typeOfSecurity: string; name: string; dp: string; sharesIssued: number; status: string };
export type PivotRow = { name: string; group: string; type: string; segment: string; sharePrice: number; date: string; shares: number; investment: number | string; pct: number; round: string; roundStatus: string };

export const PRE_MONEY: Share[] = [
  { name: "Promoters", ord: 13441, classA: 0, ccps: 0, ccd: 0 },
  { name: "ESOP", ord: 1403, classA: 0, ccps: 0, ccd: 0 },
  { name: "Other Early Investors", ord: 6274, classA: 262, ccps: 108, ccd: 0 },
  { name: "MA Group", ord: 93, classA: 1811, ccps: 568, ccd: 0 },
  { name: "1Crowd Fund", ord: 0, classA: 1998, ccps: 307, ccd: 0 },
  { name: "1Crowd Angels", ord: 0, classA: 2204, ccps: 940, ccd: 0 },
  { name: "Zeva CCD", ord: 0, classA: 0, ccps: 0, ccd: 666 },
  { name: "OIP Group", ord: 0, classA: 974, ccps: 0, ccd: 0 },
  { name: "Jito Group", ord: 0, classA: 540, ccps: 6, ccd: 0 },
  { name: "Desai Brothers Ltd", ord: 0, classA: 1356, ccps: 447, ccd: 0 },
  { name: "Other Investors Group I", ord: 0, classA: 1215, ccps: 92, ccd: 0 },
  { name: "Other Investors Group II", ord: 11, classA: 2161, ccps: 1026, ccd: 0 },
  { name: "Deepak Agarwal (Bikaji)", ord: 0, classA: 0, ccps: 2457, ccd: 0 },
];

export const sumShares = (s: Share) => (s.ord || 0) + (s.classA || 0) + (s.ccps || 0) + (s.ccd || 0) + (s.esop || 0);

export const fmtCr = (n: number) => (n >= 1e7 ? `₹${(n / 1e7).toFixed(2)} Cr` : n >= 1e5 ? `₹${(n / 1e5).toFixed(1)}L` : `₹${Math.round(n).toLocaleString("en-IN")}`);
export const fmtInr = (n: number) => `₹${Math.round(n).toLocaleString("en-IN")}`;
export const fmtNum = (n: number) => Math.round(n).toLocaleString("en-IN");
export const dash = (n: number) => (n > 0 ? n.toLocaleString("en-IN") : "–");
export const toNumber = (v: unknown) => parseFloat(String(v ?? "").replace(/[₹,\s]/g, "")) || 0;

export const PALETTE = ["#3ABCA2", "#FBAE25", "#E35C25", "#5DCAA5", "#2a78d6", "#85B7EB", "#9FE1CB", "#F7C05C", "#EC7A47", "#4DA6E8", "#B0D970", "#C77BE0", "#7ED9C6", "#FFB84D", "#A2C9FF", "#FF8FA3", "#82D8A6", "#D4B4F0", "#F5A97F", "#6BC4B8", "#E8A4C9", "#9BD8E1"];

export function downloadCsv(filename: string, rows: (string | number)[][]) {
  const csv = rows.map((r) => r.map((v) => `"${String(v ?? "").replace(/"/g, '""')}"`).join(",")).join("\n");
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
  a.download = filename;
  a.click();
  URL.revokeObjectURL(a.href);
}
