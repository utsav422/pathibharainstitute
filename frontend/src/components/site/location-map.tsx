"use client";

import { Crosshair, Loader2, LocateFixed, MapPin, Navigation } from "lucide-react";
import type { Map as LeafletMap, Marker, Polyline } from "leaflet";
import { useCallback, useEffect, useRef, useState } from "react";
import { buttonClasses } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type Leaflet = typeof import("leaflet");
type Origin = "kathmandu" | "current";

const INSTITUTE = { lat: 26.660608, lng: 87.699698 };
const KATHMANDU = { lat: 27.7172, lng: 85.324 };
const NEPAL_BOUNDS = { south: 26.2, north: 30.5, west: 80.0, east: 88.3 };

function isInNepal(lat: number, lng: number) {
  return lat >= NEPAL_BOUNDS.south && lat <= NEPAL_BOUNDS.north && lng >= NEPAL_BOUNDS.west && lng <= NEPAL_BOUNDS.east;
}

function insideIcon(L: Leaflet) {
  return L.divIcon({
    className: "",
    html: '<div style="display:flex;height:40px;width:40px;align-items:center;justify-content:center;border-radius:999px;background:#1B3A8C;color:#fff;border:3px solid #fff;box-shadow:0 10px 28px -8px rgba(20,41,95,.65)"><svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="3"/></svg></div>',
    iconSize: [40, 40],
    iconAnchor: [20, 20],
    popupAnchor: [0, -18],
  });
}

function userIcon(L: Leaflet) {
  return L.divIcon({
    className: "",
    html: '<div style="display:flex;height:34px;width:34px;align-items:center;justify-content:center;border-radius:999px;background:#F26B21;color:#fff;border:3px solid #fff;box-shadow:0 10px 24px -8px rgba(20,41,95,.55)"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3"/></svg></div>',
    iconSize: [34, 34],
    iconAnchor: [17, 17],
        popupAnchor: [0, -15],
  });
}

export function LocationMap({ className }: { className?: string }) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<LeafletMap | null>(null);
  const routeRef = useRef<Polyline | null>(null);
  const originMarkerRef = useRef<Marker | null>(null);
  const [origin, setOrigin] = useState<Origin>("kathmandu");
  const [locating, setLocating] = useState(false);
  const [routing, setRouting] = useState(false);
  const [status, setStatus] = useState("Showing the route from Kathmandu to the institute.");

  const drawRoute = useCallback(async (L: Leaflet, from: { lat: number; lng: number }, label: string) => {
    const map = mapRef.current;
    if (!map) return;
    setRouting(true);
    setStatus(`Finding the best route from ${label}...`);
    routeRef.current?.remove();
    try {
      const response = await fetch(
        `https://router.project-osrm.org/route/v1/driving/${from.lng},${from.lat};${INSTITUTE.lng},${INSTITUTE.lat}?overview=full&geometries=geojson`
      );
      if (!response.ok) throw new Error("Route service unavailable");
      const data = (await response.json()) as {
        routes?: { distance: number; duration: number; geometry: { coordinates: [number, number][] } }[];
      };
      const route = data.routes?.[0];
      if (!route) throw new Error("No route found");

      const points = route.geometry.coordinates.map(([lng, lat]) => [lat, lng] as [number, number]);
      routeRef.current = L.polyline(points, {
        color: "#F26B21",
        weight: 5,
        opacity: 0.92,
        lineCap: "round",
        lineJoin: "round",
      }).addTo(map);
      map.fitBounds(routeRef.current.getBounds(), { padding: [36, 36] });

      const km = (route.distance / 1000).toFixed(1);
      const minutes = Math.max(1, Math.round(route.duration / 60));
      const hours = Math.floor(minutes / 60);
      const remaining = minutes % 60;
      const duration = hours ? `${hours} hr ${remaining} min` : `${minutes} min`;
      setStatus(`Driving route from ${label}: ${km} km, about ${duration}.`);
    } catch {
      routeRef.current = L.polyline(
        [
          [from.lat, from.lng],
          [INSTITUTE.lat, INSTITUTE.lng],
        ],
        { color: "#D99A2B", weight: 4, dashArray: "7 9", opacity: 0.9 }
      ).addTo(map);
      map.fitBounds(routeRef.current.getBounds(), { padding: [36, 36] });
      setStatus(`Showing a direct guide from ${label}. Live route details are temporarily unavailable.`);
    } finally {
      setRouting(false);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    let map: LeafletMap | null = null;

    (async () => {
      const L = await import("leaflet");
      if (cancelled || !containerRef.current) return;

      map = L.map(containerRef.current, {
        scrollWheelZoom: false,
        zoomControl: true,
      }).setView([INSTITUTE.lat, INSTITUTE.lng], 14);
      mapRef.current = map;

      L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
        maxZoom: 19,
      }).addTo(map);

      L.marker([INSTITUTE.lat, INSTITUTE.lng], { icon: insideIcon(L), title: "Pathibhara Institute of Training and Skills" })
        .addTo(map)
        .bindPopup(
          '<strong>Pathibhara Institute of Training and Skills</strong><br/>Thana Road, Damak-6, Jhapa, Nepal'
        );

      await drawRoute(L, KATHMANDU, "Kathmandu");
    })();

    return () => {
      cancelled = true;
      routeRef.current = null;
      originMarkerRef.current = null;
      mapRef.current = null;
      map?.remove();
    };
  }, [drawRoute]);

  const routeFromKathmandu = useCallback(async () => {
    const L = await import("leaflet");
    setOrigin("kathmandu");
    originMarkerRef.current?.remove();
    originMarkerRef.current = null;
    await drawRoute(L, KATHMANDU, "Kathmandu");
  }, [drawRoute]);

  const useCurrentLocation = useCallback(() => {
    if (!("geolocation" in navigator)) {
      setStatus("Location access is not available in this browser. Showing the route from Kathmandu.");
      return;
    }
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude } = position.coords;
        setLocating(false);
        const L = await import("leaflet");
        if (!isInNepal(latitude, longitude)) {
          originMarkerRef.current?.remove();
          originMarkerRef.current = null;
          setOrigin("kathmandu");
          await drawRoute(L, KATHMANDU, "Kathmandu");
          setStatus("Your location is outside Nepal, so the route from Kathmandu is shown instead.");
          return;
        }
        const map = mapRef.current;
        if (!map) return;
        setOrigin("current");
        originMarkerRef.current?.remove();
        originMarkerRef.current = L.marker([latitude, longitude], { icon: userIcon(L), title: "Your location" })
          .addTo(map)
          .bindPopup("Your current location");
        await drawRoute(L, { lat: latitude, lng: longitude }, "your location");
      },
      (error) => {
        setLocating(false);
        setStatus(
          error.code === error.PERMISSION_DENIED
            ? "Location permission was denied. Showing the route from Kathmandu."
            : "We could not get your location. Showing the route from Kathmandu."
        );
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 60000 }
    );
  }, [drawRoute]);

  return (
    <div className={cn("overflow-hidden rounded-[var(--radius-xl)] border border-line bg-surface shadow-[var(--shadow-card)]", className)}>
      <div className="flex flex-col gap-4 border-b border-line p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
        <div>
          <span className="eyebrow">Find us</span>
          <h2 className="mt-2 font-display text-xl font-semibold text-ink">Visit the institute in Damak</h2>
          <p className="mt-1 flex items-center gap-1.5 text-sm text-muted">
            <MapPin size={14} className="text-primary" />
            Thana Road, Damak-6, Jhapa, Nepal
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={routeFromKathmandu}
            disabled={routing}
            className={cn(buttonClasses("secondary", "sm"), origin === "kathmandu" && "border-primary bg-primary text-white hover:bg-primary-dark")}
          >
            <Navigation size={14} /> From Kathmandu
          </button>
          <button type="button" onClick={useCurrentLocation} disabled={locating || routing} className={buttonClasses("primary", "sm")}>
            {locating ? <Loader2 size={14} className="animate-spin" /> : <LocateFixed size={14} />}
            {locating ? "Locating..." : "Use my location"}
          </button>
        </div>
      </div>

      <div ref={containerRef} className="h-[360px] w-full sm:h-[420px]" role="application" aria-label="Leaflet map showing Pathibhara Institute and driving directions" />

      <div className="flex flex-col gap-2 border-t border-line px-5 py-3 text-xs text-muted sm:flex-row sm:items-center sm:justify-between">
        <p className="flex items-center gap-2">
          {routing ? <Loader2 size={13} className="animate-spin text-primary" /> : <Crosshair size={13} className="text-primary" />}
          {status}
        </p>
        <p className="text-[0.68rem]">Current-location directions are available for visitors in Nepal.</p>
      </div>
    </div>
  );
}
