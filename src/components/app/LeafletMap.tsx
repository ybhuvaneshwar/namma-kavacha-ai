import { useMemo } from "react";
import { MapContainer, TileLayer, CircleMarker, Popup, Tooltip, LayersControl } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import type { CaseRecord } from "@/lib/data-store";

// India bounds
const INDIA_CENTER: [number, number] = [15.3173, 75.7139]; // Karnataka centroid
const INDIA_BOUNDS: L.LatLngBoundsExpression = [
  [6.5, 68.0],
  [35.7, 97.5],
];

const statusColor: Record<string, string> = {
  "Under Investigation": "#fbbf24",
  "Chargesheet Filed": "#60a5fa",
  Closed: "#34d399",
};

interface Props {
  cases: CaseRecord[];
  onSelect?: (c: CaseRecord) => void;
}

export default function LeafletMap({ cases, onSelect }: Props) {
  const points = useMemo(
    () => cases.filter((c) => Number.isFinite(c.latitude) && Number.isFinite(c.longitude)),
    [cases]
  );

  // District aggregation for heat circles
  const districts = useMemo(() => {
    const map = new Map<string, { lat: number; lng: number; count: number; name: string }>();
    for (const c of points) {
      const key = c.district;
      const cur = map.get(key);
      if (cur) {
        cur.lat += c.latitude;
        cur.lng += c.longitude;
        cur.count += 1;
      } else {
        map.set(key, { lat: c.latitude, lng: c.longitude, count: 1, name: c.district });
      }
    }
    return Array.from(map.values()).map((d) => ({
      name: d.name,
      lat: d.lat / d.count,
      lng: d.lng / d.count,
      count: d.count,
    }));
  }, [points]);

  const maxCount = Math.max(1, ...districts.map((d) => d.count));

  return (
    <MapContainer
      center={INDIA_CENTER}
      zoom={5}
      minZoom={4}
      maxZoom={14}
      maxBounds={INDIA_BOUNDS}
      style={{ height: "100%", width: "100%", background: "oklch(0.14 0.03 258)" }}
      scrollWheelZoom
      worldCopyJump={false}
    >
      <LayersControl position="topright">
        <LayersControl.BaseLayer checked name="Dark">
          <TileLayer
            attribution='&copy; <a href="https://carto.com/">CARTO</a> &copy; OSM'
            url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
          />
        </LayersControl.BaseLayer>
        <LayersControl.BaseLayer name="Satellite">
          <TileLayer
            attribution="Tiles &copy; Esri"
            url="https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}"
          />
        </LayersControl.BaseLayer>
        <LayersControl.BaseLayer name="OSM">
          <TileLayer
            attribution="&copy; OpenStreetMap"
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
        </LayersControl.BaseLayer>

        <LayersControl.Overlay checked name="District heat">
          <LeafletDistrictLayer districts={districts} maxCount={maxCount} />
        </LayersControl.Overlay>
        <LayersControl.Overlay checked name="Incidents">
          <LeafletIncidentLayer points={points} onSelect={onSelect} />
        </LayersControl.Overlay>
      </LayersControl>
    </MapContainer>
  );
}

function LeafletDistrictLayer({
  districts,
  maxCount,
}: {
  districts: { name: string; lat: number; lng: number; count: number }[];
  maxCount: number;
}) {
  return (
    <>
      {districts.map((d) => {
        const intensity = d.count / maxCount;
        const radius = 10 + intensity * 34;
        return (
          <CircleMarker
            key={d.name}
            center={[d.lat, d.lng]}
            radius={radius}
            pathOptions={{
              color: "#22d3ee",
              weight: 1,
              fillColor: "#0ea5e9",
              fillOpacity: 0.15 + intensity * 0.35,
            }}
          >
            <Tooltip direction="top" opacity={0.9}>
              <span className="text-xs font-medium">{d.name}</span> · {d.count} FIRs
            </Tooltip>
          </CircleMarker>
        );
      })}
    </>
  );
}

function LeafletIncidentLayer({
  points,
  onSelect,
}: {
  points: CaseRecord[];
  onSelect?: (c: CaseRecord) => void;
}) {
  const capped = points.slice(0, 1500);
  return (
    <>
      {capped.map((c) => (
        <CircleMarker
          key={c.id}
          center={[c.latitude, c.longitude]}
          radius={4}
          pathOptions={{
            color: statusColor[c.status] ?? "#fbbf24",
            weight: 1,
            fillColor: statusColor[c.status] ?? "#fbbf24",
            fillOpacity: 0.85,
          }}
          eventHandlers={{ click: () => onSelect?.(c) }}
        >
          <Popup>
            <div className="text-xs space-y-1 min-w-[200px]">
              <div className="font-mono font-semibold">{c.firNo || c.crimeNo}</div>
              <div>{c.crimeCategory} · {c.crimeSubType}</div>
              <div className="text-muted-foreground">{c.policeStation}, {c.district}</div>
              <div className="pt-1 border-t">{c.status}</div>
              <div className="line-clamp-3">{c.briefFacts}</div>
            </div>
          </Popup>
        </CircleMarker>
      ))}
    </>
  );
}
