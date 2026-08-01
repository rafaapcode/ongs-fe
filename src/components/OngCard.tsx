import React from "react";
import type { Ong } from "../app/data/mockOngs";

interface OngCardProps {
  ong: Ong;
  isSelected: boolean;
  isHovered: boolean;
  onClick: () => void;
  onMouseEnter: () => void;
  onMouseLeave: () => void;
}

export const OngCard: React.FC<OngCardProps> = ({
  ong,
  isSelected,
  isHovered,
  onClick,
  onMouseEnter,
  onMouseLeave,
}) => {
  const highUrgencyCount = ong.necessities.filter(
    (n) => n.urgency === "Alta",
  ).length;

  return (
    <div
      onClick={onClick}
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
      className="glass-card"
      style={{
        padding: "20px",
        marginBottom: "16px",
        cursor: "pointer",
        textAlign: "left",
        borderColor: isSelected
          ? "var(--blue-primary)"
          : isHovered
            ? "var(--blue-light)"
            : "var(--border-light)",
        boxShadow: isSelected
          ? "0 0 15px rgba(37, 99, 235, 0.25)"
          : isHovered
            ? "0 0 15px rgba(56, 189, 248, 0.12)"
            : "none",
        transform: isHovered ? "translateY(-2px)" : "none",
      }}
    >
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "flex-start",
          marginBottom: "8px",
        }}
      >
        <span
          style={{
            fontSize: "11px",
            fontWeight: 700,
            background: "rgba(56, 189, 248, 0.1)",
            color: "var(--blue-light)",
            padding: "4px 8px",
            borderRadius: "4px",
            textTransform: "uppercase",
            letterSpacing: "0.5px",
          }}
        >
          {ong.category}
        </span>
        <span
          style={{
            fontSize: "12px",
            color: "var(--text-secondary)",
            fontWeight: 500,
          }}
        >
          📍 {ong.neighborhood}
        </span>
      </div>

      <h3
        style={{
          margin: "0 0 8px 0",
          fontSize: "18px",
          fontWeight: 700,
          color: "#ffffff",
        }}
      >
        {ong.name}
      </h3>

      <p
        style={{
          fontSize: "14px",
          color: "var(--text-secondary)",
          lineHeight: "1.4",
          margin: "0 0 16px 0",
          display: "-webkit-box",
          WebkitLineClamp: 2,
          WebkitBoxOrient: "vertical",
          overflow: "hidden",
          textOverflow: "ellipsis",
        }}
      >
        {ong.description}
      </p>

      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          borderTop: "1px solid rgba(255, 255, 255, 0.05)",
          paddingTop: "14px",
        }}
      >
        <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
          <span
            style={{
              fontSize: "12px",
              color: "var(--text-primary)",
            }}
          >
            <strong style={{ color: "#ffffff" }}>
              {ong.necessities.length}
            </strong>{" "}
            necessidades
          </span>
          {highUrgencyCount > 0 && (
            <span
              style={{
                fontSize: "10px",
                fontWeight: 700,
                backgroundColor: "rgba(239, 68, 68, 0.15)",
                color: "#f87171",
                padding: "2px 6px",
                borderRadius: "12px",
                border: "1px solid rgba(239, 68, 68, 0.25)",
              }}
            >
              {highUrgencyCount} URGENTES
            </span>
          )}
        </div>

        <span
          style={{
            fontSize: "13px",
            fontWeight: 600,
            color: "var(--blue-light)",
            display: "flex",
            alignItems: "center",
            gap: "4px",
          }}
        >
          Ver Detalhes
          <svg
            width="14"
            height="14"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <line x1="5" y1="12" x2="19" y2="12"></line>
            <polyline points="12 5 19 12 12 19"></polyline>
          </svg>
        </span>
      </div>
    </div>
  );
};
