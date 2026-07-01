import React from "react";

function StatCard({ title, value, icon, color = "primary", columnSpan = 1 }) {
  let cardClass = "metric-card";
  if (color === "success") cardClass += " success";
  else if (color === "warning") cardClass += " warning";
  else if (color === "danger") cardClass += " danger";

  return (
    <div className={cardClass} style={columnSpan > 1 ? { gridColumn: `span ${columnSpan}` } : {}}>
      <div className="metric-info">
        <span className="metric-title">{title}</span>
        <span className="metric-value">{value}</span>
      </div>
      <div className="metric-icon">
        {icon}
      </div>
    </div>
  );
}

export default StatCard;
