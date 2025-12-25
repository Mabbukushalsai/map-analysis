import { useEffect, useRef } from "react";
import { MapContainer, TileLayer, Marker, useMap } from "react-leaflet";
import L from "leaflet";
import { Coordinates } from "@/types/analysis";
import "leaflet/dist/leaflet.css";

// Fix default marker icon
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png",
  iconUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png",
  shadowUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png",
});

interface MapUpdaterProps {
  coordinates: Coordinates;
}

const MapUpdater = ({ coordinates }: MapUpdaterProps) => {
  const map = useMap();
  
  useEffect(() => {
    map.setView([coordinates.latitude, coordinates.longitude], 14);
  }, [map, coordinates]);

  return null;
};

interface MapPreviewProps {
  coordinates: Coordinates;
  className?: string;
}

export const MapPreview = ({ coordinates, className }: MapPreviewProps) => {
  return (
    <div className={className}>
      <MapContainer
        center={[coordinates.latitude, coordinates.longitude]}
        zoom={14}
        style={{ height: "100%", width: "100%", borderRadius: "0.75rem" }}
        scrollWheelZoom={false}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <Marker position={[coordinates.latitude, coordinates.longitude]} />
        <MapUpdater coordinates={coordinates} />
      </MapContainer>
    </div>
  );
};
