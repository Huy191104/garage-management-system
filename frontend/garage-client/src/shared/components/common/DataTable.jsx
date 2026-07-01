import React from "react";

function DataTable({ columns, data, loading, actions, keyField = "id", emptyMessage = "No records found" }) {
  if (loading) {
    return (
      <div className="table-wrap">
        <table className="data-table">
          <thead>
            <tr>
              {columns.map((col, idx) => (
                <th key={idx}>{col.header}</th>
              ))}
              {actions && <th style={{ textAlign: "right" }}>Actions</th>}
            </tr>
          </thead>
          <tbody>
            {[...Array(5)].map((_, i) => (
              <tr key={i} className="skeleton-row">
                {columns.map((_, j) => (
                  <td key={j}>
                    <div
                      className="skeleton-cell"
                      style={{ width: j === 0 ? "60px" : `${70 + Math.random() * 30}%` }}
                    />
                  </td>
                ))}
                {actions && (
                  <td>
                    <div style={{ display: "flex", justifyContent: "flex-end", gap: "6px" }}>
                      <div className="skeleton-cell" style={{ width: 52, height: 26, borderRadius: "6px" }} />
                      <div className="skeleton-cell" style={{ width: 44, height: 26, borderRadius: "6px" }} />
                      <div className="skeleton-cell" style={{ width: 56, height: 26, borderRadius: "6px" }} />
                    </div>
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  }

  if (data.length === 0) {
    return (
      <div className="table-wrap">
        <table className="data-table">
          <thead>
            <tr>
              {columns.map((col, idx) => (
                <th key={idx} style={{ width: col.width || "auto", textAlign: col.align || "left" }}>
                  {col.header}
                </th>
              ))}
              {actions && <th style={{ textAlign: "right" }}>Actions</th>}
            </tr>
          </thead>
        </table>
        <div className="empty-state">
          <div className="empty-state-icon">
            <svg viewBox="0 0 24 24" width="28" height="28" stroke="currentColor" strokeWidth="1.5" fill="none" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="11" cy="11" r="8" />
              <line x1="21" y1="21" x2="16.65" y2="16.65" />
              <line x1="11" y1="8" x2="11" y2="14" />
              <line x1="8" y1="11" x2="14" y2="11" />
            </svg>
          </div>
          <p className="empty-state-title">No records found</p>
          <p className="empty-state-desc">{emptyMessage}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="table-wrap">
      <table className="data-table">
        <thead>
          <tr>
            {columns.map((col, idx) => (
              <th key={idx} style={{ width: col.width || "auto", textAlign: col.align || "left" }}>
                {col.header}
              </th>
            ))}
            {actions && <th style={{ textAlign: "right" }}>Actions</th>}
          </tr>
        </thead>
        <tbody>
          {data.map((row) => (
            <tr key={row[keyField]}>
              {columns.map((col, idx) => (
                <td key={idx} style={{ textAlign: col.align || "left" }}>
                  {col.render ? col.render(row) : row[col.field]}
                </td>
              ))}
              {actions && (
                <td style={{ textAlign: "right" }}>
                  <div style={{ display: "flex", justifyContent: "flex-end", gap: "6px", flexWrap: "nowrap" }}>
                    {actions(row)}
                  </div>
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default DataTable;
