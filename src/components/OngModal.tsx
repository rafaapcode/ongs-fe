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
      style={{
        position: "fixed",
        top: 0,
        left: 0,
        width: "100%",
        height: "100%",
        backgroundColor: "rgba(0, 0, 0, 0.85)",
        backdropFilter: "blur(8px)",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        zIndex: 200,
        padding: "20px",
        boxSizing: "border-box",
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()} // Prevent closing when clicking modal content
        className="glass-card"
        style={{
          width: "100%",
          maxWidth: "650px",
          maxHeight: "90vh",
          overflowY: "auto",
          padding: "32px",
          position: "relative",
          borderColor: "var(--blue-light)",
        }}
      >
        {/* Close Button */}
        <button
          onClick={onClose}
          style={{
            position: "absolute",
            top: "20px",
            right: "20px",
            background: "rgba(255, 255, 255, 0.05)",
            border: "1px solid var(--border-light)",
            color: "var(--text-secondary)",
            borderRadius: "50%",
            width: "36px",
            height: "36px",
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            padding: 0,
            fontSize: "18px",
            transition: "all 0.2s ease",
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.color = "#ffffff";
            e.currentTarget.style.backgroundColor = "rgba(239, 68, 68, 0.2)";
            e.currentTarget.style.borderColor = "#ef4444";
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.color = "var(--text-secondary)";
            e.currentTarget.style.backgroundColor = "rgba(255, 255, 255, 0.05)";
            e.currentTarget.style.borderColor = "var(--border-light)";
          }}
        >
          ✕
        </button>

        {/* Modal Header */}
        <div style={{ marginBottom: "24px" }}>
          <span
            style={{
              fontSize: "12px",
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
          <h2
            style={{
              margin: "0 0 8px 0",
              fontSize: "28px",
              color: "#ffffff",
              fontWeight: 800,
            }}
          >
            {ong.name}
          </h2>
          <div
            style={{
              display: "flex",
              gap: "12px",
              fontSize: "14px",
              color: "var(--text-secondary)",
            }}
          >
            <span>📍 {ong.neighborhood}</span>
            <span>•</span>
            <span>🏢 {ong.address}</span>
          </div>
        </div>

        {/* Description */}
        <div style={{ marginBottom: "28px" }}>
          <h4
            style={{
              margin: "0 0 8px 0",
              fontSize: "15px",
              textTransform: "uppercase",
              color: "var(--blue-light)",
              letterSpacing: "0.5px",
            }}
          >
            Sobre a ONG
          </h4>
          <p
            style={{
              fontSize: "15px",
              color: "var(--text-primary)",
              lineHeight: "1.6",
              margin: 0,
            }}
          >
            {ong.description}
          </p>
        </div>

        {/* Necessities Section */}
        <div style={{ marginBottom: "28px" }}>
          <h4
            style={{
              margin: "0 0 12px 0",
              fontSize: "15px",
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
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "1fr 1fr",
                gap: "12px",
              }}
            >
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
            style={{
              fontSize: "13px",
              color: "var(--text-secondary)",
              lineHeight: "1.5",
              marginBottom: "16px",
            }}
          >
            Entre em contato diretamente com a equipe da ONG por telefone ou
            e-mail abaixo para agendar sua entrega de doação ou entender outras
            formas de colaborar.
          </p>

          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              gap: "20px",
              borderTop: "1px solid rgba(255, 255, 255, 0.05)",
              paddingTop: "12px",
            }}
          >
            <div style={{ fontSize: "13px" }}>
              📞{" "}
              <span style={{ color: "var(--text-secondary)" }}>Telefone:</span>{" "}
              <strong style={{ color: "var(--blue-light)" }}>
                {ong.contactPhone}
              </strong>
            </div>
            <div style={{ fontSize: "13px" }}>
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
