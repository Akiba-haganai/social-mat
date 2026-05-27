import { useEffect, useRef } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/map")({
  head: () => ({
    meta: [
      { title: "Map — CBU Corner" },
      { name: "description", content: "Find shops near you on the Copperbelt campus map." },
    ],
  }),
  component: MapPage,
});

function MapPage() {
  const { data: shops } = useQuery({
    queryKey: ["shops", "map"],
    queryFn: async () => {
      const { data } = await supabase.from("shops").select("id,name,slug,lat,lng,tagline").not("lat", "is", null).not("lng", "is", null);
      return data ?? [];
    },
  });

  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!ref.current || typeof window === "undefined") return;
    let map: any;
    let cleanup = () => {};
    (async () => {
      const L = (await import("leaflet")).default;
      await import("leaflet/dist/leaflet.css");
      // CBU Kitwe ~ -12.8094, 28.2484
      map = L.map(ref.current!).setView([-12.8094, 28.2484], 14);
      L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        attribution: "&copy; OpenStreetMap contributors",
        maxZoom: 19,
      }).addTo(map);

      (shops ?? []).forEach((s: any) => {
        if (s.lat && s.lng) {
          L.marker([s.lat, s.lng])
            .addTo(map)
            .bindPopup(`<a href="/shops/${s.slug}" style="color:#0f5132;font-weight:600">${s.name}</a><br/>${s.tagline ?? ""}`);
        }
      });

      cleanup = () => map.remove();
    })();
    return () => cleanup();
  }, [shops]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 md:px-6 md:py-10">
      <h1 className="font-display text-3xl font-bold">Shops Map</h1>
      <p className="mt-1 text-sm text-muted-foreground">Nearby sellers around Copperbelt University.</p>
      <div ref={ref} className="mt-4 h-[60vh] w-full overflow-hidden rounded-2xl border border-border shadow-card" />
    </div>
  );
}
