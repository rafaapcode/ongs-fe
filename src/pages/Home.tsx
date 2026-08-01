import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { AlertCircle, Loader2 } from 'lucide-react';
import { api } from '../app/services/api';
import { type Ong } from '../app/data/mockOngs';
import { CityMap } from '../components/CityMap';
import { OngModal } from '../components/OngModal';
import { FloatingSearch } from '../components/FloatingSearch';

export const Home: React.FC = () => {
  const navigate = useNavigate();
  const [ongs, setOngs] = useState<Ong[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  // Interaction States
  const [selectedOng, setSelectedOng] = useState<Ong | null>(null);
  const [hoveredOngId, setHoveredOngId] = useState<string | null>(null);

  // Auth Status for Navbar
  const [isLoggedIn, setIsLoggedIn] = useState<boolean>(false);
  const [loggedInName, setLoggedInName] = useState<string>('');

  useEffect(() => {
    const token = localStorage.getItem('token');
    const name = localStorage.getItem('ongName');
    if (token && name) {
      setIsLoggedIn(true);
      setLoggedInName(name);
    }

    const fetchOngs = async () => {
      try {
        setLoading(true);
        setError(null);
        const response = await api.get<Ong[]>('/ongs');
        setOngs(response.data);
      } catch (err: any) {
        console.error('Could not connect to backend API:', err);
        setError('Não foi possível conectar ao servidor. Certifique-se de que o backend está online.');
        setOngs([]);
      } finally {
        setLoading(false);
      }
    };

    fetchOngs();
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('ongId');
    localStorage.removeItem('ongName');
    setIsLoggedIn(false);
    setLoggedInName('');
    navigate('/');
  };

  return (
    <div className="flex flex-col h-screen bg-[#070a13] text-gray-100">
      {/* Dynamic Header / Navbar */}
      <header className="sticky top-0 z-[100] flex justify-between items-center px-4 sm:px-6 py-3.5 sm:py-4 bg-black/90 backdrop-blur-md border-b border-sky-400/15">
        <div 
          onClick={() => navigate('/')}
          className="flex items-center gap-2 cursor-pointer select-none"
        >
          <svg 
            width="28" 
            height="28" 
            viewBox="0 0 24 24" 
            fill="none" 
            stroke="currentColor" 
            strokeWidth="2.5" 
            strokeLinecap="round" 
            strokeLinejoin="round" 
            className="text-sky-400 sm:w-8 sm:h-8"
          >
            <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
            <path d="M12 8v8" />
            <path d="M8 12h8" />
          </svg>
          <span className="text-lg sm:text-xl font-extrabold tracking-tight bg-gradient-to-r from-white to-sky-400 bg-clip-text text-transparent">
            ConectaONGs
          </span>
        </div>

        <div className="flex items-center gap-2 sm:gap-4">
          {isLoggedIn ? (
            <>
              <span className="hidden md:inline text-sm text-gray-400 pr-4 border-r border-sky-400/15">
                Logado como: <strong className="text-sky-400">{loggedInName}</strong>
              </span>
              <button 
                onClick={() => navigate('/admin')} 
                className="btn-accent px-2.5 sm:px-3.5 py-1.5 sm:py-2 text-xs flex items-center gap-1.5"
              >
                <span className="hidden sm:inline">Painel Admin</span>
                <span className="inline sm:hidden">Painel</span>
              </button>
              <button 
                onClick={handleLogout} 
                className="btn-secondary px-2.5 sm:px-3.5 py-1.5 sm:py-2 text-xs text-red-400 border-red-500/40 hover:bg-red-500/10 hover:border-red-500 hover:shadow-red-500/20"
              >
                Sair
              </button>
            </>
          ) : (
            <button 
              onClick={() => navigate('/login')} 
              className="btn-secondary px-3 sm:px-4 py-1.5 sm:py-2 text-xs sm:text-sm shadow-md shadow-sky-400/5"
            >
              Sou uma ONG
            </button>
          )}
        </div>
      </header>

      {/* Main Container - Full Screen Map */}
      <main className="flex-1 relative overflow-hidden w-full">
        
        {/* MAP: Interactive Leaflet Map */}
        <section className="w-full h-full relative">
          <div className="absolute inset-0 bg-[#040711]">
            <CityMap
              ongs={ongs}
              selectedOngId={selectedOng?.id || null}
              hoveredOngId={hoveredOngId}
              onOngClick={(ong) => setSelectedOng(ong)}
              onOngHover={setHoveredOngId}
            />
            <FloatingSearch
              ongs={ongs}
              onOngSelect={(ong) => setSelectedOng(ong)}
            />

            {/* Non-blocking Floating Loading Badge */}
            {loading && (
              <div className="absolute top-4 left-1/2 -translate-x-1/2 z-[1000] flex items-center gap-2 px-4 py-2 rounded-full bg-black/85 backdrop-blur-md border border-sky-400/20 shadow-lg pointer-events-none">
                <Loader2 className="animate-spin text-sky-400" size={16} />
                <span className="text-xs text-gray-300 font-medium animate-pulse">Buscando ONGs parceiras...</span>
              </div>
            )}

            {/* Non-blocking Floating Error Toast */}
            {error && !loading && (
              <div className="absolute top-4 left-1/2 -translate-x-1/2 z-[1000] flex items-center gap-2.5 px-4 py-2.5 rounded-xl bg-red-950/90 backdrop-blur-md border border-red-500/30 shadow-lg max-w-sm">
                <AlertCircle className="text-red-400 shrink-0" size={18} />
                <div className="flex flex-col">
                  <span className="text-xs text-red-200 font-semibold leading-tight">Servidor indisponível</span>
                  <span className="text-[10px] text-gray-400 mt-0.5 leading-tight">Exibindo mapa offline.</span>
                </div>
              </div>
            )}
          </div>
        </section>
      </main>

      {/* Details Dialog/Modal Component */}
      {selectedOng && (
        <OngModal ong={selectedOng} onClose={() => setSelectedOng(null)} />
      )}
    </div>
  );
};
