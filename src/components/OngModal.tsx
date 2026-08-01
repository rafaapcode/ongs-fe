import React from "react";
import type { Ong } from "../app/data/mockOngs";

interface OngModalProps {
  ong: Ong | null;
  onClose: () => void;
}

export const OngModal: React.FC<OngModalProps> = ({ ong, onClose }) => {
  if (!ong) return null;

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 bg-black/85 backdrop-blur-md flex justify-center items-center z-[200] p-4 sm:p-5 box-border"
    >
      <div
        onClick={(e) => e.stopPropagation()} // Prevent closing when clicking modal content
        className="glass-card w-full max-w-[650px] max-h-[90vh] overflow-y-auto p-5 sm:p-8 relative border-sky-400/35"
      >
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 sm:top-5 sm:right-5 bg-white/5 border border-sky-400/15 text-gray-400 hover:text-white hover:bg-red-500/20 hover:border-red-500 rounded-full w-9 h-9 flex justify-center items-center p-0 text-lg transition-all duration-200 cursor-pointer"
        >
          ✕
        </button>

        {/* Modal Header */}
        <div style={{ marginBottom: "24px" }}>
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
              display: "inline-block",
              marginBottom: "12px",
            }}
          >
            {ong.category}
          </span>
          <h2 className="m-0 mb-2 text-xl sm:text-2xl md:text-3xl text-white font-extrabold tracking-tight">
            {ong.name}
          </h2>
          <div className="flex flex-wrap items-center gap-1.5 sm:gap-2.5 text-xs sm:text-sm text-gray-400">
            <span>📍 {ong.neighborhood}</span>
            <span className="hidden sm:inline text-sky-400/30">•</span>
            <span>🏢 {ong.address}</span>
          </div>
        </div>

        {/* Description */}
        <div style={{ marginBottom: "28px" }}>
          <h4
            style={{
              margin: "0 0 8px 0",
              fontSize: "14px",
              textTransform: "uppercase",
              color: "var(--blue-light)",
              letterSpacing: "0.5px",
            }}
          >
            Sobre a ONG
          </h4>
          <p
            className="text-sm sm:text-base text-gray-200 leading-relaxed m-0"
          >
            {ong.description}
          </p>
        </div>

        {/* Necessities Section */}
        <div style={{ marginBottom: "28px" }}>
          <h4
            style={{
              margin: "0 0 12px 0",
              fontSize: "14px",
              textTransform: "uppercase",
              color: "var(--blue-light)",
              letterSpacing: "0.5px",
            }}
          >
            📋 Lista de Necessidades Necessárias ({ong.necessities.length})
          </h4>

          {ong.necessities.length === 0 ? (
            <div
              style={{
                padding: "24px",
                textAlign: "center",
                background: "rgba(255,255,255,0.02)",
                borderRadius: "8px",
                border: "1px dashed var(--border-light)",
                color: "var(--text-secondary)",
              }}
            >
              Nenhuma necessidade cadastrada no momento. A ONG agradece seu
              apoio!
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
              {ong.necessities.map((item) => {
                let urgencyColor = "#38bdf8"; // low/default
                let urgencyBg = "rgba(56, 189, 248, 0.1)";
                let urgencyBorder = "rgba(56, 189, 248, 0.2)";

                if (item.urgency === "Alta") {
                  urgencyColor = "#f87171"; // red
                  urgencyBg = "rgba(239, 68, 68, 0.15)";
                  urgencyBorder = "rgba(239, 68, 68, 0.3)";
                } else if (item.urgency === "Média") {
                  urgencyColor = "#fbbf24"; // amber/orange
                  urgencyBg = "rgba(251, 191, 36, 0.1)";
                  urgencyBorder = "rgba(251, 191, 36, 0.2)";
                }

                return (
                  <div
                    key={item.id}
                    style={{
                      background: "rgba(255,255,255,0.02)",
                      border: "1px solid rgba(255,255,255,0.05)",
                      borderRadius: "8px",
                      padding: "12px 16px",
                      display: "flex",
                      flexDirection: "column",
                      justifyContent: "space-between",
                      gap: "8px",
                    }}
                  >
                    <div>
                      <div
                        style={{
                          display: "flex",
                          justifyContent: "space-between",
                          alignItems: "center",
                          marginBottom: "4px",
                        }}
                      >
                        <span
                          style={{
                            fontSize: "11px",
                            color: "var(--text-secondary)",
                          }}
                        >
                          {item.category}
                        </span>
                        <span
                          style={{
                            fontSize: "10px",
                            fontWeight: 700,
                            color: urgencyColor,
                            backgroundColor: urgencyBg,
                            border: `1px solid ${urgencyBorder}`,
                            padding: "2px 6px",
                            borderRadius: "10px",
                          }}
                        >
                          {item.urgency}
                        </span>
                      </div>
                      <strong style={{ fontSize: "14px", color: "#ffffff" }}>
                        {item.item}
                      </strong>
                    </div>

                    <div
                      style={{
                        fontSize: "12px",
                        color: "var(--text-secondary)",
                      }}
                    >
                      Quantidade:{" "}
                      <strong style={{ color: "var(--blue-light)" }}>
                        {item.quantityNeeded}
                      </strong>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Call to action & Contact */}
        <div
          style={{
            background: "rgba(56, 189, 248, 0.04)",
            border: "1px solid rgba(56, 189, 248, 0.15)",
            borderRadius: "8px",
            padding: "20px",
          }}
        >
          <h5
            style={{
              margin: "0 0 8px 0",
              fontSize: "14px",
              color: "#ffffff",
              fontWeight: 700,
            }}
          >
            🤝 Como doar ou ajudar?
          </h5>
          <p
            className="text-xs sm:text-sm text-gray-400 leading-relaxed mb-4"
          >
            Entre em contato diretamente com a equipe da ONG por telefone ou
            e-mail abaixo para agendar sua entrega de doação ou entender outras
            formas de colaborar.
          </p>

          <div
            className="flex flex-col sm:flex-row flex-wrap gap-3 sm:gap-5 border-t border-white/5 pt-3 text-xs sm:text-sm"
          >
            <div>
              📞{" "}
              <span style={{ color: "var(--text-secondary)" }}>Telefone:</span>{" "}
              <strong style={{ color: "var(--blue-light)" }}>
                {ong.contactPhone}
              </strong>
            </div>
            <div>
              ✉️ <span style={{ color: "var(--text-secondary)" }}>E-mail:</span>{" "}
              <strong style={{ color: "var(--blue-light)" }}>
                {ong.contactEmail}
              </strong>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
