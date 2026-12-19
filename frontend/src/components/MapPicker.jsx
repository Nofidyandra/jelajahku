import { useEffect } from 'react';
import { MapContainer, TileLayer, Marker, useMapEvents, useMap } from 'react-leaflet';
import L from 'leaflet';
import markerIcon2x from 'leaflet/dist/images/marker-icon-2x.png';
import markerIcon from 'leaflet/dist/images/marker-icon.png';
import markerShadow from 'leaflet/dist/images/marker-shadow.png';

delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: markerIcon2x,
  iconUrl: markerIcon,
  shadowUrl: markerShadow,
});

function LocationMarker({ position, onSelect }) {
  useMapEvents({
    click(e) {
      onSelect(
        Number(e.latlng.lat.toFixed(6)),
        Number(e.latlng.lng.toFixed(6))
      );
    },
  });

  return position ? <Marker position={position} /> : null;
}

function MapController({ center }) {
  const map = useMap();

  useEffect(() => {
    // Pastikan ukuran peta terhitung benar saat dibuka di dalam Modal
    const timer = setTimeout(() => {
      map.invalidateSize();
    }, 150);
    return () => clearTimeout(timer);
  }, [map]);

  useEffect(() => {
    if (center && !Number.isNaN(center[0]) && !Number.isNaN(center[1])) {
      map.setView(center, map.getZoom());
    }
  }, [center, map]);

  return null;
}

export default function MapPicker({ latitude, longitude, onChange }) {
  const lat = Number(latitude);
  const lng = Number(longitude);
  const hasValidCoords = !Number.isNaN(lat) && !Number.isNaN(lng) && lat !== 0 && lng !== 0;

  // Default ke Bandar Lampung jika koordinat belum valid
  const center = hasValidCoords ? [lat, lng] : [-5.4292, 105.261];

  return (
    <div>
      <p className="mb-1.5 text-xs text-slate-500">
        Klik titik mana saja di peta untuk menentukan koordinat lokasi secara otomatis.
      </p>
      <div className="h-56 w-full overflow-hidden rounded-xl border border-slate-300">
        <MapContainer
          center={center}
          zoom={11}
          scrollWheelZoom={true}
          className="h-full w-full"
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          <MapController center={center} />
          <LocationMarker
            position={hasValidCoords ? [lat, lng] : null}
            onSelect={onChange}
          />
        </MapContainer>
      </div>
    </div>
  );
}