import React from 'react';

interface NavbarProps {
  isAdminLoggedIn: boolean;
  loggedInOngName?: string;
  onSouUmaOngClick: () => void;
  onLogoutClick: () => void;
  onLogoClick: () => void;
  onPanelClick: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  isAdminLoggedIn,
  loggedInOngName,
  onSouUmaOngClick,
  onLogoutClick,
  onLogoClick,
  onPanelClick,
}) => {
  return (
    <header style={{
      background: 'var(--bg-pure)',
      borderBottom: '1px solid var(--border-light)',
      padding: '16px 24px',
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      position: 'sticky',
      top: 0,
      zIndex: 100,
      backdropFilter: 'blur(10px)',
    }}>
      {/* Logo Area */}
      <div 
        onClick={onLogoClick}
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '10px',
          cursor: 'pointer',
          userSelect: 'none',
        }}
      >
        <svg 
          width="32" 
          height="32" 
          viewBox="0 0 24 24" 
          fill="none" 
          stroke="currentColor" 
          strokeWidth="2.5" 
          strokeLinecap="round" 
          strokeLinejoin="round" 
          style={{ color: 'var(--blue-light)' }}
        >
          <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
          <path d="M12 8v8" />
          <path d="M8 12h8" />
        </svg>
        <span style={{
          fontSize: '20px',
          fontWeight: 800,
          letterSpacing: '-0.5px',
          background: 'linear-gradient(90deg, #ffffff 0%, var(--blue-light) 100%)',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
        }}>
          ConectaONGs
        </span>
      </div>

      {/* Action Buttons */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
        {isAdminLoggedIn ? (
          <>
            <span style={{
              fontSize: '14px',
              color: 'var(--text-secondary)',
              borderRight: '1px solid var(--border-light)',
              paddingRight: '16px',
            }}>
              Logado como: <strong style={{ color: 'var(--blue-light)' }}>{loggedInOngName}</strong>
            </span>
            <button 
              onClick={onPanelClick} 
              className="btn-accent"
              style={{ padding: '8px 14px', fontSize: '13px' }}
            >
              Painel
            </button>
            <button 
              onClick={onLogoutClick} 
              className="btn-secondary"
              style={{
                padding: '8px 14px',
                fontSize: '13px',
                borderColor: 'rgba(239, 68, 68, 0.4)',
                color: '#f87171'
              }}
            >
              Sair
            </button>
          </>
        ) : (
          <button 
            onClick={onSouUmaOngClick} 
            className="btn-secondary"
            style={{
              padding: '8px 16px',
              fontSize: '14px',
              fontWeight: 600,
              boxShadow: '0 0 10px rgba(56, 189, 248, 0.1)',
            }}
          >
            Sou uma ONG
          </button>
        )}
      </div>
    </header>
  );
};
