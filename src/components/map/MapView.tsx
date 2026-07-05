import L from 'leaflet';
import { useEffect, useMemo } from 'react';
import { MapContainer, Marker, Polyline, Popup, TileLayer, useMap } from 'react-leaflet';
import { renderToStaticMarkup } from 'react-dom/server';
import { BedDouble, Landmark, MapPin, Sparkles, UtensilsCrossed } from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';
import type { PlaceType } from '../../lib/types';
import { PLACE_TYPE_META } from '../../data/places';
import { cn } from '../../lib/utils';

export interface MapMarker {
  id: string;
  lat: number;
  lng: number;
  label: string;
  sublabel?: string;
  type?: PlaceType;
  color?: string;
  number?: number;
  onClick?: () => void;
}

interface Props {
  markers: MapMarker[];
  center?: [number, number];
  zoom?: number;
  className?: string;
  route?: boolean;
  interactive?: boolean;
  fitPadding?: number;
}

const TYPE_ICONS: Record<PlaceType, React.ReactNode> = {
  hotel: <BedDouble size={13} color="white" strokeWidth={2.5} />,
  restaurant: <UtensilsCrossed size={13} color="white" strokeWidth={2.5} />,
  attraction: <Landmark size={13} color="white" strokeWidth={2.5} />,
  experience: <Sparkles size={13} color="white" strokeWidth={2.5} />,
};

function pinIcon(m: MapMarker) {
  const color = m.color ?? (m.type ? PLACE_TYPE_META[m.type].color : '#14b8a6');
  const inner =
    m.number !== undefined
      ? `<span style="color:#fff;font-size:11px;font-weight:700;font-family:Inter,sans-serif">${m.number}</span>`
      : renderToStaticMarkup(<>{m.type ? TYPE_ICONS[m.type] : <MapPin size={13} color="white" strokeWidth={2.5} />}</>);
  return L.divIcon({
    className: 'atlas-pin',
    html: `<div class="pin-dot" style="background:${color}">${inner}</div>`,
    iconSize: [30, 30],
    iconAnchor: [15, 28],
    popupAnchor: [0, -26],
  });
}

function FitBounds({ markers, fitPadding }: { markers: MapMarker[]; fitPadding: number }) {
  const map = useMap();
  useEffect(() => {
    if (markers.length === 0) return;
    if (markers.length === 1) {
      map.setView([markers[0]!.lat, markers[0]!.lng], 14, { animate: true });
      return;
    }
    const bounds = L.latLngBounds(markers.map((m) => [m.lat, m.lng] as [number, number]));
    map.fitBounds(bounds, { padding: [fitPadding, fitPadding], maxZoom: 15, animate: true });
  }, [map, markers, fitPadding]);
  return null;
}

function InvalidateOnMount() {
  const map = useMap();
  useEffect(() => {
    const t = setTimeout(() => map.invalidateSize(), 60);
    return () => clearTimeout(t);
  }, [map]);
  return null;
}

export function MapView({
  markers,
  center = [30, 10],
  zoom = 2,
  className,
  route = false,
  interactive = true,
  fitPadding = 46,
}: Props) {
  const theme = useAppStore((s) => s.theme);
  const mapboxToken = import.meta.env.VITE_MAPBOX_TOKEN as string | undefined;
  // Mapbox styles when a token is configured; free CARTO/OSM tiles otherwise.
  const tileUrl = mapboxToken
    ? `https://api.mapbox.com/styles/v1/mapbox/${theme === 'dark' ? 'dark-v11' : 'light-v11'}/tiles/512/{z}/{x}/{y}@2x?access_token=${mapboxToken}`
    : theme === 'dark'
      ? 'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png'
      : 'https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png';
  const attribution = mapboxToken
    ? '&copy; <a href="https://www.mapbox.com/about/maps/">Mapbox</a> &copy; <a href="https://www.openstreetmap.org/copyright">OSM</a>'
    : '&copy; <a href="https://www.openstreetmap.org/copyright">OSM</a> &copy; <a href="https://carto.com/">CARTO</a>';

  const routePoints = useMemo(
    () => (route ? markers.map((m) => [m.lat, m.lng] as [number, number]) : []),
    [route, markers],
  );

  return (
    <div className={cn('relative overflow-hidden', className)}>
      <MapContainer
        center={center}
        zoom={zoom}
        scrollWheelZoom={interactive}
        dragging={interactive}
        zoomControl={interactive}
        attributionControl={false}
        className="z-0"
      >
        <TileLayer
          key={theme}
          url={tileUrl}
          attribution={attribution}
          {...(mapboxToken ? { tileSize: 512, zoomOffset: -1 } : {})}
        />
        <InvalidateOnMount />
        <FitBounds markers={markers} fitPadding={fitPadding} />
        {route && routePoints.length > 1 && (
          <Polyline
            positions={routePoints}
            pathOptions={{ color: '#14b8a6', weight: 3, dashArray: '6 8', opacity: 0.8 }}
          />
        )}
        {markers.map((m) => (
          <Marker
            key={m.id}
            position={[m.lat, m.lng]}
            icon={pinIcon(m)}
            eventHandlers={m.onClick ? { click: m.onClick } : undefined}
          >
            <Popup>
              <div className="min-w-[140px]">
                <p className="text-[13px] font-bold leading-snug">{m.label}</p>
                {m.sublabel && <p className="mt-0.5 text-[11px] text-ink-500 dark:text-ink-400">{m.sublabel}</p>}
              </div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>
    </div>
  );
}
