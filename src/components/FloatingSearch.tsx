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
      className="absolute bottom-6 sm:bottom-8 left-1/2 -translate-x-1/2 z-[10] w-[460px] max-w-[calc(100%-32px)] flex flex-col box-border"
    >
      {/* Suggestions Box - Floats UPWARDS (above input) */}
      {isOpen && matches.length > 0 && (
        <div
          className="glass-card absolute bottom-full left-0 w-full mb-3 max-h-[240px] sm:max-h-[280px] overflow-y-auto rounded-xl p-2 bg-[#050816]/95 border-sky-400/35 shadow-[0_-10px_30px_rgba(0,0,0,0.8),_0_0_15px_rgba(56,189,248,0.15)] box-border"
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
        className={`glass-card w-full flex items-center rounded-full px-4 py-1 sm:py-1.5 bg-[#050816]/85 shadow-[0_8px_32px_rgba(0,0,0,0.6),_0_0_10px_rgba(56,189,248,0.05)] box-border transition-colors duration-200 ${
          isOpen ? "border-sky-400" : "border-sky-400/15"
        }`}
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
          placeholder="Buscar por nome, bairro, categoria..."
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
            fontSize: "14px",
            padding: "8px 0",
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
