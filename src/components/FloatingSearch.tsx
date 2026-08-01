import React, { useEffect, useRef, useState } from "react";
import type { Ong } from "../app/data/mockOngs";

interface FloatingSearchProps {
  ongs: Ong[];
  onOngSelect: (ong: Ong) => void;
}

export const FloatingSearch: React.FC<FloatingSearchProps> = ({
  ongs,
  onOngSelect,
}) => {
  const [query, setQuery] = useState("");
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  // Filter ONGs based on typing
  const matches =
    query.trim() === ""
      ? []
      : ongs.filter(
          (ong) =>
            ong.name.toLowerCase().includes(query.toLowerCase()) ||
            ong.neighborhood.toLowerCase().includes(query.toLowerCase()) ||
            ong.category.toLowerCase().includes(query.toLowerCase()),
        );

  // Close suggestions if clicking outside of the search box
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleSelect = (ong: Ong) => {
    onOngSelect(ong);
    setQuery(""); // Clear search input after selecting
    setIsOpen(false);
  };

  return (
    <div
      ref={containerRef}
      style={{
        position: "absolute",
        bottom: "32px",
        left: "50%",
        transform: "translateX(-50%)",
        zIndex: 10,
        width: "460px",
        maxWidth: "calc(100% - 40px)",
        display: "flex",
        flexDirection: "column",
        boxSizing: "border-box",
      }}
    >
      {/* Suggestions Box - Floats UPWARDS (above input) */}
      {isOpen && matches.length > 0 && (
        <div
          className="glass-card"
          style={{
            position: "absolute",
            bottom: "100%",
            left: 0,
            width: "100%",
            marginBottom: "12px",
            maxHeight: "280px",
            overflowY: "auto",
            borderRadius: "12px",
            padding: "8px",
            background: "rgba(5, 8, 22, 0.95)",
            borderColor: "var(--blue-light)",
            boxShadow:
              "0 -10px 30px rgba(0,0,0,0.8), 0 0 15px rgba(56, 189, 248, 0.15)",
            boxSizing: "border-box",
          }}
        >
          <div
            style={{
              fontSize: "11px",
              color: "var(--text-secondary)",
              fontWeight: 700,
              padding: "8px 12px 6px",
              textTransform: "uppercase",
              letterSpacing: "0.5px",
              borderBottom: "1px solid rgba(255,255,255,0.05)",
              marginBottom: "4px",
            }}
          >
            ONGs Encontradas ({matches.length})
          </div>

          {matches.map((ong) => (
            <div
              key={ong.id}
              onClick={() => handleSelect(ong)}
              style={{
                padding: "10px 14px",
                borderRadius: "8px",
                cursor: "pointer",
                transition: "all 0.2s ease",
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                gap: "12px",
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.backgroundColor =
                  "rgba(56, 189, 248, 0.1)";
                e.currentTarget.style.borderColor = "var(--blue-light)";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = "transparent";
              }}
            >
              <div
                style={{ display: "flex", flexDirection: "column", gap: "2px" }}
              >
                <strong style={{ fontSize: "14px", color: "#ffffff" }}>
                  {ong.name}
                </strong>
                <span
                  style={{ fontSize: "11px", color: "var(--text-secondary)" }}
                >
                  {ong.category} • {ong.neighborhood}
                </span>
              </div>
              <span
                style={{
                  fontSize: "12px",
                  color: "var(--blue-light)",
                  fontWeight: 600,
                }}
              >
                📍 Ir para
              </span>
            </div>
          ))}
        </div>
      )}

      {/* Input Search Box */}
      <div
        className="glass-card"
        style={{
          width: "100%",
          display: "flex",
          alignItems: "center",
          borderRadius: "50px", // Beautiful pill-style rounded search bar
          padding: "4px 16px",
          borderColor: isOpen ? "var(--blue-light)" : "var(--border-light)",
          background: "rgba(5, 8, 22, 0.85)",
          boxShadow:
            "0 8px 32px rgba(0, 0, 0, 0.6), 0 0 10px rgba(56, 189, 248, 0.05)",
          boxSizing: "border-box",
          transition: "border-color 0.2s ease",
        }}
      >
        <span
          style={{
            fontSize: "16px",
            color: "var(--blue-light)",
            marginRight: "10px",
            userSelect: "none",
          }}
        >
          🔍
        </span>

        <input
          type="text"
          placeholder="Buscar ONG por nome, bairro ou categoria..."
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setIsOpen(true);
          }}
          onFocus={() => setIsOpen(true)}
          style={{
            flexGrow: 1,
            background: "transparent",
            border: "none",
            color: "#ffffff",
            fontSize: "15px",
            padding: "10px 0",
            boxShadow: "none",
          }}
        />

        {query && (
          <button
            onClick={() => {
              setQuery("");
              setIsOpen(false);
            }}
            style={{
              background: "transparent",
              border: "none",
              color: "var(--text-secondary)",
              padding: "6px",
              cursor: "pointer",
              fontSize: "13px",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            ✕
          </button>
        )}
      </div>
    </div>
  );
};
