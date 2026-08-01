import { zodResolver } from "@hookform/resolvers/zod";
import axios from "axios";
import L from "leaflet";
import {
  AlertCircle,
  CheckCircle2,
  ClipboardList,
  Globe,
  Home,
  Loader2,
  LogOut,
  Mail,
  Map as MapIcon,
  MapPin,
  Phone,
  Plus,
  Save,
  Search,
  Trash2,
  User,
} from "lucide-react";
import React, { useEffect, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { useNavigate } from "react-router-dom";
import { z } from "zod";
import { type Necessity, type Ong } from "../app/data/mockOngs";
import { api } from "../app/services/api";
import { fetchAddressByCep } from "../app/services/cep.service";

// 1. Zod Validation Schemas
const profileSchema = z.object({
  name: z.string().min(1, "O nome da ONG é obrigatório."),
  description: z
    .string()
    .min(10, "A descrição deve ter pelo menos 10 caracteres."),
  contactPhone: z.string().min(1, "O telefone de contato é obrigatório."),
  contactEmail: z
    .string()
    .min(1, "O e-mail é obrigatório.")
    .email("Insira um e-mail em formato válido."),
  cep: z
    .string()
    .min(1, "O CEP é obrigatório.")
    .regex(/^\d{5}-?\d{3}$/, "Formato de CEP inválido (12900-000)."),
  number: z.string().min(1, "O número é obrigatório."),
});

const necessitySchema = z.object({
  item: z.string().min(1, "O nome do item é obrigatório."),
  category: z.enum(["Alimentos", "Roupas", "Higiene", "Financeiro", "Outros"]),
  quantityNeeded: z.string().min(1, "A quantidade é obrigatória."),
  urgency: z.enum(["Alta", "Média", "Baixa"]),
});

type ProfileInput = z.infer<typeof profileSchema>;
type NecessityInput = z.infer<typeof necessitySchema>;

export const AdminDashboard: React.FC = () => {
  const navigate = useNavigate();
  const [ong, setOng] = useState<Ong | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Address and Coordinates states
  const [address, setAddress] = useState("");
  const [neighborhood, setNeighborhood] = useState("");
  const [lat, setLat] = useState(-22.9525);
  const [lng, setLng] = useState(-46.541);

  const [isLoadingCep, setIsLoadingCep] = useState(false);
  const [cepError, setCepError] = useState("");

  const [activeTab, setActiveTab] = useState<"perfil" | "necessidades">(
    "necessidades",
  );
  const [toast, setToast] = useState<{
    message: string;
    type: "success" | "error";
  } | null>(null);
  const [isDeletingId, setIsDeletingId] = useState<string | null>(null);

  // Mini-map leaflet elements
  const miniMapContainerRef = useRef<HTMLDivElement>(null);
  const miniMapRef = useRef<L.Map | null>(null);
  const miniMarkerRef = useRef<L.Marker | null>(null);

  const ongId = localStorage.getItem("ongId");

  // 2. React Hook Form for Profile
  const {
    register: registerProfile,
    handleSubmit: handleProfileSubmitForm,
    watch: watchProfile,
    setValue: setProfileValue,
    formState: {
      errors: profileErrors,
      isValid: isProfileFormValid,
      isSubmitting: isSavingProfile,
    },
  } = useForm<ProfileInput>({
    resolver: zodResolver(profileSchema),
    mode: "onChange",
  });

  // 3. React Hook Form for Necessities
  const {
    register: registerNecessity,
    handleSubmit: handleNecessitySubmitForm,
    reset: resetNecessity,
    formState: { errors: necessityErrors, isSubmitting: isAddingNecessity },
  } = useForm<NecessityInput>({
    resolver: zodResolver(necessitySchema),
    defaultValues: {
      category: "Alimentos",
      urgency: "Média",
    },
  });

  // Fetch profiles on load
  useEffect(() => {
    if (!ongId) {
      navigate("/login");
      return;
    }

    const loadOngData = async () => {
      try {
        setLoading(true);
        setError(null);

        // 1. Fetch from real backend
        const response = await api.get<Ong>(`/ongs/${ongId}`);
        setOng(response.data);
        syncOngStates(response.data);
      } catch (err: any) {
        console.error("API error loading profile:", err);
        setError(
          "Não foi possível carregar os dados de sua organização. Verifique se o servidor está online.",
        );
      } finally {
        setLoading(false);
      }
    };

    loadOngData();
  }, [ongId, navigate]);

  const syncOngStates = (data: Ong) => {
    setAddress(data.address);
    setNeighborhood(data.neighborhood);
    setLat(data.lat);
    setLng(data.lng);

    // Populate react-hook-form
    setProfileValue("name", data.name, { shouldValidate: true });
    setProfileValue("description", data.description, { shouldValidate: true });
    setProfileValue("contactPhone", data.contactPhone, {
      shouldValidate: true,
    });
    setProfileValue("contactEmail", data.contactEmail, {
      shouldValidate: true,
    });
    setProfileValue("cep", data.cep || "", { shouldValidate: true });
    setProfileValue("number", data.number || "", { shouldValidate: true });
  };

  // 4. Reactive CEP Listener
  const watchedCep = watchProfile("cep");
  const watchedNumber = watchProfile("number");

  useEffect(() => {
    const cleanCep = (watchedCep || "").replace(/\D/g, "");
    if (cleanCep.length === 8) {
      handleCepSearch(cleanCep);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [watchedCep]);

  useEffect(() => {
    if (address && watchedNumber) {
      const parts = address.split(",");
      if (parts.length > 0) {
        const street = parts[0].trim();
        const resolvedAddress = `${street}, ${watchedNumber} - ${neighborhood}, Bragança Paulista - SP`;
        setAddress(resolvedAddress);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [watchedNumber]);

  // CEP Lookup
  const handleCepSearch = async (cleanCep: string) => {
    setIsLoadingCep(true);
    setCepError("");

    try {
      const result = await fetchAddressByCep(cleanCep);
      if (result) {
        const isBraganca =
          result.localidade.toLowerCase().trim() === "bragança paulista" &&
          result.uf.toUpperCase() === "SP";

        if (!isBraganca) {
          setCepError(
            `Este aplicativo é exclusivo para Bragança Paulista. CEP de ${result.localidade} - ${result.uf}.`,
          );
          return;
        }

        const street = result.logradouro || "";
        const b = result.bairro || "Centro";

        const resolvedAddress = `${street}, ${watchedNumber || "S/N"} - ${b}, Bragança Paulista - SP`;
        setAddress(resolvedAddress);
        setNeighborhood(b);

        // OSM Geocoding lookup
        await triggerGeocoding(street, b);
      } else {
        setCepError("CEP não encontrado no ViaCEP.");
      }
    } catch {
      setCepError("Erro ao consultar CEP.");
    } finally {
      setIsLoadingCep(false);
    }
  };

  const triggerGeocoding = async (street: string, b: string) => {
    if (!street) return;
    try {
      const query = `${street}, ${b}, Bragança Paulista, SP, Brazil`;
      const response = await axios.get(
        "https://nominatim.openstreetmap.org/search",
        {
          params: { q: query, format: "json", limit: 1 },
          headers: { "User-Agent": "ConectaONGs-Braganca" },
        },
      );

      if (response.data && response.data.length > 0) {
        const item = response.data[0];
        const newLat = parseFloat(item.lat);
        const newLng = parseFloat(item.lon);

        setLat(newLat);
        setLng(newLng);
        showToast(
          "Coordenadas geocodificadas automaticamente com base no CEP!",
          "success",
        );
      }
    } catch (err) {
      console.error("Geocoding error:", err);
    }
  };

  // 5. Leaflet Mini-map Initialization & Update Loop
  useEffect(() => {
    if (activeTab !== "perfil" || !miniMapContainerRef.current || !ong) return;

    // Wait slightly to ensure rendering/sizing in tab transitions is completed
    const initTimer = setTimeout(() => {
      if (miniMapRef.current) return;

      const map = L.map(miniMapContainerRef.current!, {
        zoomControl: true,
        attributionControl: false,
      }).setView([lat, lng], 15);

      miniMapRef.current = map;

      L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        maxZoom: 18,
      }).addTo(map);

      // Create a draggable pin
      const marker = L.marker([lat, lng], {
        draggable: true,
        icon: L.divIcon({
          className: "custom-pulse-marker-wrapper",
          html: `
            <div class="custom-pulse-marker active">
              <div class="marker-pin-pulse"></div>
              <div class="marker-pin-inner" style="background-color: #f43f5e; box-shadow: 0 0 10px #f43f5e;"></div>
            </div>
          `,
          iconSize: [32, 32],
          iconAnchor: [16, 16],
        }),
      }).addTo(map);

      miniMarkerRef.current = marker;

      // Handle dragging the pin
      marker.on("dragend", () => {
        const pos = marker.getLatLng();
        setLat(pos.lat);
        setLng(pos.lng);
      });

      // Handle clicking anywhere on map
      map.on("click", (e) => {
        const pos = e.latlng;
        marker.setLatLng(pos);
        setLat(pos.lat);
        setLng(pos.lng);
      });
    }, 150);

    return () => {
      clearTimeout(initTimer);
      if (miniMapRef.current) {
        miniMapRef.current.remove();
        miniMapRef.current = null;
        miniMarkerRef.current = null;
      }
    };
  }, [activeTab, ong]);

  // Sync state coordinates to Leaflet marker
  useEffect(() => {
    if (miniMarkerRef.current) {
      miniMarkerRef.current.setLatLng([lat, lng]);
    }
    if (miniMapRef.current) {
      miniMapRef.current.panTo([lat, lng]);
    }
  }, [lat, lng]);

  const showToast = (
    message: string,
    type: "success" | "error" = "success",
  ) => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  // Submit Profile Changes
  const onProfileSave = async (data: ProfileInput) => {
    if (!ong) return;

    const updatedPayload = {
      name: data.name,
      description: data.description,
      contactPhone: data.contactPhone,
      contactEmail: data.contactEmail,
      address,
      neighborhood,
      cep: data.cep,
      number: data.number,
      lat,
      lng,
    };

    try {
      // 1. Send PUT request to backend
      const response = await api.put<any>("/ongs/profile", updatedPayload);
      const savedData = response.data?.ong || response.data || updatedPayload;

      setOng({
        ...ong,
        ...savedData,
      });
      showToast("Perfil atualizado com sucesso no servidor!", "success");
    } catch (err: any) {
      console.error("Backend update failed:", err);
      showToast(
        err.response?.data?.message || "Erro ao atualizar perfil no servidor.",
        "error",
      );
    }
  };

  // Add Necessity Item
  const onAddNecessity = async (data: NecessityInput) => {
    if (!ong) return;

    const newPayload = {
      item: data.item,
      category: data.category,
      quantityNeeded: data.quantityNeeded,
      urgency: data.urgency,
    };

    try {
      // 1. POST request to backend
      const response = await api.post<Necessity>(
        "/ongs/necessities",
        newPayload,
      );
      const createdItem = response.data;

      const updatedOng = {
        ...ong,
        necessities: [createdItem, ...ong.necessities],
      };

      setOng(updatedOng);
      showToast("Necessidade adicionada com sucesso no servidor!", "success");
      resetFormAndFields();
    } catch (err: any) {
      console.error("Failed to post necessity to API:", err);
      showToast(
        err.response?.data?.message ||
          "Erro ao adicionar necessidade no servidor.",
        "error",
      );
    }
  };

  const resetFormAndFields = () => {
    resetNecessity({
      item: "",
      category: "Alimentos",
      quantityNeeded: "",
      urgency: "Média",
    });
  };

  // Remove Necessity Item
  const handleRemoveNecessity = async (id: string) => {
    if (!ong) return;
    setIsDeletingId(id);

    try {
      // 1. DELETE request to backend
      await api.delete(`/ongs/necessities/${id}`);

      const updatedOng = {
        ...ong,
        necessities: ong.necessities.filter((n) => n.id !== id),
      };

      setOng(updatedOng);
      showToast("Item excluído com sucesso do servidor!", "success");
    } catch (err: any) {
      console.error("Backend delete failed:", err);
      showToast(
        err.response?.data?.message || "Erro ao remover item no servidor.",
        "error",
      );
    } finally {
      setIsDeletingId(null);
    }
  };

  // Log out Admin session
  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("ongId");
    localStorage.removeItem("ongName");
    showToast("Sessão encerrada com sucesso!", "success");
    navigate("/");
  };

  const isSaveDisabled = !isProfileFormValid || !!cepError || isLoadingCep;

  if (loading) {
    return (
      <div className="min-h-screen bg-[#070a13] text-gray-100 flex flex-col justify-center items-center gap-4">
        <Loader2 className="animate-spin text-sky-400" size={48} />
        <h3 className="text-lg font-semibold text-gray-300">
          Carregando painel de controle...
        </h3>
      </div>
    );
  }

  if (error || !ong) {
    return (
      <div className="min-h-screen bg-[#070a13] text-gray-100 flex flex-col justify-center items-center gap-4 p-6">
        <AlertCircle className="text-red-400" size={48} />
        <h3 className="text-lg font-bold text-white">
          Falha ao carregar os dados do painel
        </h3>
        <p className="text-sm text-gray-400 text-center max-w-md">
          Não conseguimos obter os dados da sua organização. Certifique-se de
          estar logado.
        </p>
        <button
          onClick={() => navigate("/login")}
          className="btn-primary flex items-center gap-2"
        >
          Ir para Login <User size={16} />
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#070a13] text-gray-100 flex flex-col">
      {/* Toast Notification */}
      {toast && (
        <div
          className={`fixed bottom-6 right-6 z-[1000] flex items-center gap-3 px-5 py-4 rounded-xl shadow-2xl border transition-all animate-bounce ${
            toast.type === "success"
              ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-400"
              : "bg-rose-500/10 border-rose-500/30 text-rose-400"
          }`}
        >
          {toast.type === "success" ? (
            <CheckCircle2 size={20} />
          ) : (
            <AlertCircle size={20} />
          )}
          <span className="text-sm font-semibold">{toast.message}</span>
        </div>
      )}

      {/* Admin Navbar Header */}
      <header className="sticky top-0 z-50 flex justify-between items-center px-4 sm:px-6 py-3.5 sm:py-4 bg-black/90 backdrop-blur-md border-b border-sky-400/15">
        <div
          onClick={() => navigate("/")}
          className="flex items-center gap-2 cursor-pointer select-none"
        >
          <svg
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
            className="text-sky-400 sm:w-7 sm:h-7"
          >
            <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
            <path d="M12 8v8" />
            <path d="M8 12h8" />
          </svg>
          <span className="text-base sm:text-lg font-extrabold tracking-tight bg-gradient-to-r from-white to-sky-400 bg-clip-text text-transparent">
            ConectaONGs <span className="hidden sm:inline">Admin</span>
          </span>
        </div>

        <div className="flex items-center gap-2 sm:gap-3">
          <button
            onClick={() => navigate("/")}
            className="btn-secondary px-2.5 sm:px-3.5 py-1.5 text-xs flex items-center gap-1.5"
          >
            <Home size={14} /> <span className="hidden sm:inline">Voltar ao Mapa</span>
          </button>
          <button
            onClick={handleLogout}
            className="btn-secondary px-2.5 sm:px-3.5 py-1.5 text-xs text-rose-400 border-rose-500/35 hover:bg-rose-500/10 hover:border-rose-500 flex items-center gap-1.5"
          >
            <LogOut size={14} /> <span className="hidden sm:inline">Sair</span>
          </button>
        </div>
      </header>

      {/* Layout Content Container */}
      <main className="flex-1 max-w-6xl w-full mx-auto p-4 md:p-8 grid grid-cols-1 lg:grid-cols-4 gap-8">
        {/* SIDEBAR: Profile Card and Tab triggers */}
        <aside className="lg:col-span-1 space-y-6">
          {/* Card Info */}
          <div className="p-6 glass-card border-sky-400/15 bg-black/50 text-center relative overflow-hidden">
            <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-sky-500 to-indigo-600" />
            <div className="mx-auto w-16 h-16 rounded-full bg-sky-500/10 border border-sky-400/20 flex items-center justify-center text-sky-400 mb-4 font-bold text-2xl">
              {ong.name.charAt(0).toUpperCase()}
            </div>
            <h3 className="text-lg font-bold text-white mb-1 line-clamp-1">
              {ong.name}
            </h3>
            <p className="text-xs text-sky-400 font-semibold mb-3 uppercase tracking-wider">
              {ong.category}
            </p>
            <div className="pt-3 border-t border-sky-400/10 text-left space-y-2 text-xs text-gray-400">
              <p className="flex items-center gap-2">
                <MapPin size={12} className="text-sky-400 shrink-0" />{" "}
                {ong.neighborhood}
              </p>
              <p className="flex items-center gap-2">
                <Phone size={12} className="text-sky-400 shrink-0" />{" "}
                {ong.contactPhone}
              </p>
              <p className="flex items-center gap-2" title={ong.contactEmail}>
                <Mail size={12} className="text-sky-400 shrink-0" />{" "}
                <span className="truncate">{ong.contactEmail}</span>
              </p>
            </div>
          </div>

          {/* Navigation Menu Tab Buttons */}
          <div className="flex flex-row lg:flex-col gap-2 bg-black/40 p-1.5 rounded-xl border border-sky-400/10">
            <button
              onClick={() => setActiveTab("necessidades")}
              className={`flex-1 flex items-center justify-center lg:justify-start gap-2 px-3 sm:px-4 py-3 rounded-lg text-xs font-bold transition-all ${
                activeTab === "necessidades"
                  ? "bg-blue-600 text-white shadow-lg shadow-blue-600/15"
                  : "text-gray-400 hover:text-white hover:bg-white/5"
              }`}
            >
              <ClipboardList size={15} />{" "}
              <span className="hidden sm:inline">Necessidades</span>
              <span className="inline sm:hidden">Itens</span>
            </button>
            <button
              onClick={() => setActiveTab("perfil")}
              className={`flex-1 flex items-center justify-center lg:justify-start gap-2 px-3 sm:px-4 py-3 rounded-lg text-xs font-bold transition-all ${
                activeTab === "perfil"
                  ? "bg-blue-600 text-white shadow-lg shadow-blue-600/15"
                  : "text-gray-400 hover:text-white hover:bg-white/5"
              }`}
            >
              <User size={15} />{" "}
              <span className="hidden sm:inline">Configurar Perfil</span>
              <span className="inline sm:hidden">Perfil</span>
            </button>
          </div>
        </aside>

        {/* WORK AREA: Active Tab Contents */}
        <section className="lg:col-span-3 space-y-6">
          {/* TAB 1: NECESSITIES MANAGEMENT */}
          {activeTab === "necessidades" && (
            <div className="space-y-6">
              {/* Form Add Box */}
              <div className="glass-card p-6 bg-black/55 border-sky-400/15">
                <h2 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
                  <Plus size={18} className="text-sky-400" /> Nova Necessidade
                  de Doação
                </h2>

                <form
                  onSubmit={handleNecessitySubmitForm(onAddNecessity)}
                  className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-4 items-end"
                >
                  {/* Name */}
                  <div className="lg:col-span-4 flex flex-col gap-1.5">
                    <label className="text-xs font-semibold uppercase tracking-wider text-sky-400">
                      Item Necessitado
                    </label>
                    <input
                      type="text"
                      placeholder="Ex: Cesta Básica"
                      {...registerNecessity("item")}
                      className="w-full bg-[#0e1626] border border-sky-400/15 rounded-lg px-3.5 py-2.5 text-xs text-white focus:border-sky-400 placeholder-gray-600"
                    />
                    {necessityErrors.item && (
                      <span className="text-[10px] text-red-400 font-medium">
                        {necessityErrors.item.message}
                      </span>
                    )}
                  </div>

                  {/* Category */}
                  <div className="lg:col-span-2 flex flex-col gap-1.5">
                    <label className="text-xs font-semibold uppercase tracking-wider text-sky-400">
                      Categoria
                    </label>
                    <select
                      {...registerNecessity("category")}
                      className="w-full bg-[#0e1626] border border-sky-400/15 rounded-lg px-3 py-2.5 text-xs text-white focus:border-sky-400"
                    >
                      <option value="Alimentos">Alimentos</option>
                      <option value="Roupas">Roupas</option>
                      <option value="Higiene">Higiene</option>
                      <option value="Financeiro">Financeiro</option>
                      <option value="Outros">Outros</option>
                    </select>
                  </div>

                  {/* Quantity */}
                  <div className="lg:col-span-3 flex flex-col gap-1.5">
                    <label className="text-xs font-semibold uppercase tracking-wider text-sky-400">
                      Quantidade
                    </label>
                    <input
                      type="text"
                      placeholder="Ex: 50 fardos / R$ 800"
                      {...registerNecessity("quantityNeeded")}
                      className="w-full bg-[#0e1626] border border-sky-400/15 rounded-lg px-3.5 py-2.5 text-xs text-white focus:border-sky-400 placeholder-gray-600"
                    />
                    {necessityErrors.quantityNeeded && (
                      <span className="text-[10px] text-red-400 font-medium">
                        {necessityErrors.quantityNeeded.message}
                      </span>
                    )}
                  </div>

                  {/* Urgency */}
                  <div className="lg:col-span-2 flex flex-col gap-1.5">
                    <label className="text-xs font-semibold uppercase tracking-wider text-sky-400">
                      Urgência
                    </label>
                    <select
                      {...registerNecessity("urgency")}
                      className="w-full bg-[#0e1626] border border-sky-400/15 rounded-lg px-3 py-2.5 text-xs text-white focus:border-sky-400"
                    >
                      <option value="Alta">Alta</option>
                      <option value="Média">Média</option>
                      <option value="Baixa">Baixa</option>
                    </select>
                  </div>

                  {/* Button */}
                  <div className="lg:col-span-1">
                    <button
                      type="submit"
                      disabled={isAddingNecessity}
                      className="w-full h-[41px] bg-blue-600 hover:bg-blue-700 disabled:bg-blue-600/40 text-white rounded-lg font-bold text-xs flex items-center justify-center cursor-pointer shadow-md shadow-blue-600/10"
                    >
                      {isAddingNecessity ? (
                        <Loader2 className="animate-spin" size={16} />
                      ) : (
                        "Salvar"
                      )}
                    </button>
                  </div>
                </form>
              </div>

              {/* Grid List Box */}
              <div className="glass-card p-6 bg-black/40 border-sky-400/10">
                <h2 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
                  <ClipboardList size={18} className="text-sky-400" />{" "}
                  Necessidades Ativas ({ong.necessities.length})
                </h2>

                {ong.necessities.length === 0 ? (
                  <div className="text-center py-12 px-4 border border-dashed border-sky-400/10 rounded-xl bg-black/10">
                    <AlertCircle
                      className="mx-auto text-sky-400/40 mb-3"
                      size={32}
                    />
                    <p className="text-sm text-gray-300 font-semibold">
                      Nenhuma necessidade ativa registrada
                    </p>
                    <p className="text-xs text-gray-500 mt-1">
                      Crie itens no formulário acima para os doadores
                      visualizarem.
                    </p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {ong.necessities.map((item) => {
                      let urgencyColor =
                        "text-sky-400 border-sky-500/20 bg-sky-500/5";
                      if (item.urgency === "Alta")
                        urgencyColor =
                          "text-rose-400 border-rose-500/25 bg-rose-500/10";
                      else if (item.urgency === "Média")
                        urgencyColor =
                          "text-amber-400 border-amber-500/20 bg-amber-500/5";

                      return (
                        <div
                          key={item.id}
                          className="p-4 bg-black/40 border border-sky-400/10 rounded-xl hover:border-sky-400/20 transition-all flex flex-col justify-between gap-4"
                        >
                          <div className="flex justify-between items-start">
                            <div>
                              <span className="text-[10px] uppercase font-bold tracking-wider text-sky-400/60 bg-sky-500/5 px-2 py-0.5 rounded border border-sky-400/10">
                                {item.category}
                              </span>
                              <h4 className="text-sm font-bold text-white mt-2">
                                {item.item}
                              </h4>
                            </div>
                            <span
                              className={`text-[10px] font-bold px-2 py-0.5 rounded border ${urgencyColor}`}
                            >
                              Urgência: {item.urgency}
                            </span>
                          </div>

                          <div className="flex justify-between items-center pt-2.5 border-t border-sky-400/5">
                            <span className="text-xs text-gray-400">
                              Necessita de:{" "}
                              <strong className="text-sky-400">
                                {item.quantityNeeded}
                              </strong>
                            </span>
                            <button
                              onClick={() => handleRemoveNecessity(item.id)}
                              disabled={isDeletingId === item.id}
                              className="px-2.5 py-1.5 rounded-lg border border-red-500/20 hover:border-red-500/50 text-red-400 hover:bg-red-500/10 text-xs flex items-center gap-1 cursor-pointer transition-all disabled:opacity-50"
                            >
                              {isDeletingId === item.id ? (
                                <Loader2 className="animate-spin" size={13} />
                              ) : (
                                <>
                                  <Trash2 size={13} /> Excluir
                                </>
                              )}
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB 2: PROFILE CONFIGURATION */}
          {activeTab === "perfil" && (
            <div className="glass-card p-6 md:p-8 bg-black/55 border-sky-400/15">
              <h2 className="text-lg font-bold text-white mb-6 flex items-center gap-2">
                <User size={18} className="text-sky-400" /> Configuração do
                Perfil Institucional
              </h2>

              <form
                onSubmit={handleProfileSubmitForm(onProfileSave)}
                className="space-y-6"
              >
                {/* Name */}
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-bold uppercase tracking-wider text-sky-400">
                    Nome da Organização
                  </label>
                  <input
                    type="text"
                    {...registerProfile("name")}
                    className="w-full bg-[#0e1626] border border-sky-400/15 rounded-lg px-4 py-2.5 text-sm focus:border-sky-400 focus:ring-2 focus:ring-sky-400/10 text-white"
                  />
                  {profileErrors.name && (
                    <span className="text-xs text-red-400 mt-0.5">
                      {profileErrors.name.message}
                    </span>
                  )}
                </div>

                {/* Description */}
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-bold uppercase tracking-wider text-sky-400">
                    Descrição Detalhada de Atuação
                  </label>
                  <textarea
                    rows={4}
                    {...registerProfile("description")}
                    className="w-full bg-[#0e1626] border border-sky-400/15 rounded-lg px-4 py-2.5 text-sm focus:border-sky-400 focus:ring-2 focus:ring-sky-400/10 text-white resize-vertical"
                  />
                  {profileErrors.description && (
                    <span className="text-xs text-red-400 mt-0.5">
                      {profileErrors.description.message}
                    </span>
                  )}
                </div>

                {/* Contact phone & email */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-bold uppercase tracking-wider text-sky-400">
                      Telefone de Contato
                    </label>
                    <input
                      type="text"
                      placeholder="(11) 99999-9999"
                      {...registerProfile("contactPhone")}
                      className="w-full bg-[#0e1626] border border-sky-400/15 rounded-lg px-4 py-2.5 text-sm focus:border-sky-400 text-white"
                    />
                    {profileErrors.contactPhone && (
                      <span className="text-xs text-red-400 mt-0.5">
                        {profileErrors.contactPhone.message}
                      </span>
                    )}
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-bold uppercase tracking-wider text-sky-400">
                      E-mail Institucional
                    </label>
                    <input
                      type="text"
                      {...registerProfile("contactEmail")}
                      className="w-full bg-[#0e1626] border border-sky-400/15 rounded-lg px-4 py-2.5 text-sm focus:border-sky-400 text-white"
                    />
                    {profileErrors.contactEmail && (
                      <span className="text-xs text-red-400 mt-0.5">
                        {profileErrors.contactEmail.message}
                      </span>
                    )}
                  </div>
                </div>

                {/* CEP and Building Number Row */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-end">
                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-bold uppercase tracking-wider text-sky-400">
                      CEP (Localização)
                    </label>
                    <input
                      type="text"
                      maxLength={9}
                      placeholder="12900-000"
                      {...registerProfile("cep")}
                      className="w-full bg-[#0e1626] border border-sky-400/15 rounded-lg px-4 py-2.5 text-sm focus:border-sky-400 text-white"
                    />
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-bold uppercase tracking-wider text-sky-400">
                      Número do Imóvel
                    </label>
                    <input
                      type="text"
                      placeholder="Ex: 450"
                      {...registerProfile("number")}
                      className="w-full bg-[#0e1626] border border-sky-400/15 rounded-lg px-4 py-2.5 text-sm focus:border-sky-400 text-white"
                    />
                  </div>

                  <div>
                    <button
                      type="button"
                      onClick={() => handleCepSearch(watchedCep)}
                      disabled={isLoadingCep}
                      className="w-full h-[43px] btn-accent text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
                    >
                      {isLoadingCep ? (
                        <>
                          <Loader2 className="animate-spin" size={14} />{" "}
                          Buscando...
                        </>
                      ) : (
                        <>
                          <Search size={14} /> Consultar CEP
                        </>
                      )}
                    </button>
                  </div>
                </div>

                {profileErrors.cep && (
                  <p className="text-xs text-red-400 font-medium">
                    ⚠️ CEP: {profileErrors.cep.message}
                  </p>
                )}
                {profileErrors.number && (
                  <p className="text-xs text-red-400 font-medium">
                    ⚠️ Número: {profileErrors.number.message}
                  </p>
                )}
                {cepError && (
                  <p className="text-xs text-red-400 font-medium">
                    ⚠️ CEP: {cepError}
                  </p>
                )}

                {/* Address Resolved Box */}
                <div className="p-4 bg-[#0e1626] border border-sky-400/15 rounded-xl text-xs space-y-1.5">
                  <p className="text-gray-400 flex items-center gap-1.5">
                    <span className="font-bold text-sky-400">
                      🏠 Endereço Completo Resolvido:
                    </span>{" "}
                    {address || "Aguardando digitação de CEP..."}
                  </p>
                  <p className="text-sky-400/80 font-medium flex items-center gap-1.5">
                    <Globe size={13} /> Coordenadas de GPS:{" "}
                    <strong className="text-white">
                      lat: {lat.toFixed(5)} • lng: {lng.toFixed(5)}
                    </strong>
                  </p>
                </div>

                {/* GEOLOCATION LEAFLET MINI-MAP CONTAINER */}
                <div className="space-y-2">
                  <div className="flex justify-between items-center">
                    <label className="text-xs font-bold uppercase tracking-wider text-sky-400 flex items-center gap-1">
                      <MapIcon size={14} /> Geolocalização no Mapa
                    </label>
                    <span className="hidden sm:inline text-[11px] text-gray-500">
                      Arraste o pin ou clique no mapa para ajustar seu local de
                      atuação
                    </span>
                  </div>
                  <div
                    ref={miniMapContainerRef}
                    className="w-full h-[200px] sm:h-[250px] rounded-xl border border-sky-400/15 bg-black/45 overflow-hidden relative z-10 shadow-inner"
                  />
                </div>

                {/* Save Button */}
                <button
                  type="submit"
                  disabled={isSaveDisabled || isSavingProfile}
                  className="px-6 py-3 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-600/40 text-white rounded-lg font-bold text-sm flex items-center gap-2 cursor-pointer transition-all shadow-lg shadow-blue-600/10 disabled:cursor-not-allowed"
                >
                  {isSavingProfile ? (
                    <>
                      <Loader2 className="animate-spin" size={16} /> Salvando...
                    </>
                  ) : (
                    <>
                      <Save size={16} /> Salvar Alterações
                    </>
                  )}
                </button>
              </form>
            </div>
          )}
        </section>
      </main>
    </div>
  );
};
