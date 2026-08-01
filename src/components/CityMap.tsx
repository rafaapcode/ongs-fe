import L from "leaflet";
import "leaflet/dist/leaflet.css";
import React, { useEffect, useRef, useState } from "react";
import type { Ong } from "../app/data/mockOngs";

interface CityMapProps {
  ongs: Ong[];
  selectedOngId: string | null;
  hoveredOngId: string | null;
  onOngClick: (ong: Ong) => void;
  onOngHover: (ongId: string | null) => void;
}

export const CityMap: React.FC<CityMapProps> = ({
  ongs,
  selectedOngId,
  hoveredOngId,
  onOngClick,
  onOngHover,
}) => {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const [map, setMap] = useState<L.Map | null>(null);
  const markersRef = useRef<{ [id: string]: L.Marker }>({});

  // 1. Map Initialization
  useEffect(() => {
    if (!mapContainerRef.current || map) return;

    // Centered in Bragança Paulista, SP
    const mapInstance = L.map(mapContainerRef.current, {
      zoomControl: false, // Positioned on top-right instead
      attributionControl: true,
    }).setView([-22.9519, -46.5414], 14);

    setMap(mapInstance);

    // Add standard OpenStreetMap tiles (the dark filter styling is applied via index.css classes)
    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution:
        '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
      maxZoom: 18,
    }).addTo(mapInstance);

    // Zoom buttons in top-right to avoid overlap with floating search bar on the left
    L.control.zoom({ position: "topright" }).addTo(mapInstance);

    // Initial trigger to force resize calculation once mounted
    const timerId = setTimeout(() => {
      mapInstance.invalidateSize();
    }, 150);

    return () => {
      clearTimeout(timerId);
      mapInstance.remove();
      setMap(null);
    };
  }, []);

  // 1b. Invalidate size on mount and window resize to make sure it always renders
  useEffect(() => {
    if (!map) return;

    const handleResize = () => {
      map.invalidateSize();
    };

    window.addEventListener("resize", handleResize);
    
    // Multiple delayed invalidations to handle rendering transitions/reflows
    const t1 = setTimeout(() => map.invalidateSize(), 100);
    const t2 = setTimeout(() => map.invalidateSize(), 500);
    const t3 = setTimeout(() => map.invalidateSize(), 1200);

    return () => {
      window.removeEventListener("resize", handleResize);
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
    };
  }, [map]);

  // 2. Markers rendering and updating
  useEffect(() => {
    if (!map) return;

    // Remove old markers
    Object.values(markersRef.current).forEach((marker) => marker.remove());
    markersRef.current = {};

    ongs.forEach((ong) => {
      const isSelected = selectedOngId === ong.id;
      const isHovered = hoveredOngId === ong.id;
      const isActive = isSelected || isHovered;

      // Create a fully responsive, animated pulsing icon using custom HTML templates
      const customIcon = L.divIcon({
        className: "custom-pulse-marker-wrapper",
        html: `
          <div class="custom-pulse-marker ${isActive ? "active" : ""}">
            <div class="marker-pin-pulse"></div>
            <div class="marker-pin-inner"></div>
          </div>
        `,
        iconSize: [32, 32],
        iconAnchor: [16, 16],
      });

      const marker = L.marker([ong.lat, ong.lng], { icon: customIcon })
        .addTo(map)
        .on("click", () => {
          onOngClick(ong);
        })
        .on("mouseover", () => {
          onOngHover(ong.id);
        })
        .on("mouseout", () => {
          onOngHover(null);
        });

      // Simple tooltip with styled popup
      marker.bindPopup(
        `
        <div style="font-family: var(--sans); font-size: 13px; text-align: center; padding: 2px;">
          <strong style="color: #ffffff; display: block; margin-bottom: 4px;">${ong.name}</strong>
          <span style="color: var(--blue-light); font-size: 11px;">${ong.neighborhood}</span>
        </div>
      `,
        {
          closeButton: false,
          offset: L.point(0, -10),
        },
      );

      markersRef.current[ong.id] = marker;
    });
  }, [map, ongs, selectedOngId, hoveredOngId, onOngClick, onOngHover]);

  // 3. Smooth panning animation when selecting an ONG
  useEffect(() => {
    if (!map || !selectedOngId) return;

    const selectedOng = ongs.find((o) => o.id === selectedOngId);
    if (selectedOng) {
      map.flyTo([selectedOng.lat, selectedOng.lng], 16, {
        animate: true,
        duration: 1.5,
      });

      // Open popup automatically for the selected marker
      const marker = markersRef.current[selectedOng.id];
      if (marker) {
        const timeoutId = setTimeout(() => {
          marker.openPopup();
        }, 1200); // Wait for the transition to finish before opening popup
        return () => clearTimeout(timeoutId);
      }
    }
  }, [map, selectedOngId, ongs]);

  return (
    <div
      ref={mapContainerRef}
      style={{
        width: "100%",
        height: "100%",
        position: "absolute",
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        zIndex: 1,
      }}
    />
  );
};
