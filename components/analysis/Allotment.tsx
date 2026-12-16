"use client";

import { useState } from "react";
import { downloadCsv, fmtNum, type AllotmentRow } from "@/lib/analysis";
import { useSheet } from "./useSheet";
import { Status } from "./Status";

export function Allotment() {
  const { data, error, loading } = useSheet<{ data: AllotmentRow[] }>("getShareAllotmentStatus");
  const [dp, setDp] = useState("");
  const [type, setType] = useState("");
  const [status, setStatus] = useState("");
  const all = (data?.data ?? []).filter((r) => r.name && String(r.name).trim());
  const types = [...new Set(all.map((r) => r.typeOfSecurity).filter(Boolean))];
  const statuses = [...new Set(all.map((r) => r.status).filter(Boolean))];
  const shown = all.filter((r) => (!dp || r.dp === dp) && (!type || r.typeOfSecurity === type) && (!status || r.status === status));
  const tone = (s: string) => (/credited/i.test(s) ? "ok" : /pending/i.test(s) ? "warn" : "muted");

  const csv = () =>
    downloadCsv("share_allotment_status.csv", [
      ["Sr No", "Date", "Type of Security", "Name", "DP", "Shares Issued", "Status"],
      ...shown.map((r) => [r.srNo, r.dateOfAllotment, r.typeOfSecurity, r.name, r.dp, r.sharesIssued, r.status]),
    ]);

  return (
    <section className="panel">
      <div className="panel-head">
        <h2>Share Allotment Status <span className="badge">{all.length ? `${shown.length} records · Live` : "Live"}</span></h2>
        <div className="filters tight">
        <select className="inline" aria-label="Depository" value={dp} onChange={(e) => setDp(e.target.value)}>
          <option value="">All DPs</option>
          <option value="NSDL">NSDL</option>
          <option value="CDSL">CDSL</option>
        </select>
        <select className="inline" aria-label="Security type" value={type} onChange={(e) => setType(e.target.value)}>
          <option value="">All security types</option>
          {types.map((t) => <option key={t}>{t}</option>)}
        </select>
        <select className="inline" aria-label="Status" value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="">All statuses</option>
          {statuses.map((s) => <option key={s}>{s}</option>)}
        </select>
        <button type="button" className="btn btn-line" onClick={csv} disabled={!shown.length}>Download CSV</button>
        </div>
      </div>
      <Status loading={loading} error={error} empty={!loading && !error && shown.length === 0} />
      {shown.length > 0 && (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Sr. No.</th>
                <th>Date</th>
                <th>Type</th>
                <th>Investor Name</th>
                <th>DP</th>
                <th className="num">Shares Issued</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {shown.map((r, i) => (
                <tr key={i}>
                  <td className="muted">{r.srNo}</td>
                  <td className="muted">{r.dateOfAllotment}</td>
                  <td><span className="tag">{r.typeOfSecurity}</span></td>
                  <td><b>{r.name}</b></td>
                  <td><span className="tag dim">{r.dp}</span></td>
                  <td className="num">{fmtNum(Number(r.sharesIssued))}</td>
                  <td className={`status ${tone(r.status)}`}>● {r.status}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
