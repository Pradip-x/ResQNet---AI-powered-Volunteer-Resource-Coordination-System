import { useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import GlassCard from './ui/GlassCard';

const URGENCY_COLORS = { high: '#ef4444', medium: '#eab308', low: '#22c55e' };

export default function MapView({ requests = [] }) {
  const mapRef = useRef(null);
  const mapInstance = useRef(null);
  const markersRef = useRef([]);

  useEffect(() => {
    if (!mapRef.current) return;

    if (!mapInstance.current) {
      mapInstance.current = L.map(mapRef.current, {
        center: [22.5, 78.5],
        zoom: 5,
        zoomControl: false, // cleaner UI
        attributionControl: false,
        preferCanvas: true,
      });

      // 🌑 Dark modern tiles
      L.tileLayer('https://{s}.google.com/vt/lyrs=y&x={x}&y={y}&z={z}', {
       maxZoom: 20,
       subdomains: ['mt0', 'mt1', 'mt2', 'mt3'],
       }).addTo(mapInstance.current);

      // custom zoom control (bottom right)
      L.control.zoom({ position: 'bottomright' }).addTo(mapInstance.current);
    }

    // Clear old markers
    markersRef.current.forEach(m => m.remove());
    markersRef.current = [];

    // Add new markers
    requests.forEach(req => {
      const loc = req.location;
      if (!loc?.lat || !loc?.lng) return;

      const color = URGENCY_COLORS[req.urgency] || '#6366f1';

      const icon = L.divIcon({
        className: 'custom-marker',
        html: `
          <div style="
            width:16px;
            height:16px;
            border-radius:50%;
            background:${color};
            border:2px solid white;
            box-shadow:0 0 12px ${color}, 0 0 24px ${color}80;
            animation: pulse 1.8s infinite;
          "></div>
        `,
        iconSize: [16, 16],
        iconAnchor: [8, 8],
      });

      const marker = L.marker([loc.lat, loc.lng], { icon })
        .bindPopup(`
          <div style="
            font-family: Inter, sans-serif;
            min-width:160px;
            backdrop-filter: blur(10px);
            background: rgba(20,20,20,0.7);
            border: 1px solid rgba(255,255,255,0.1);
            border-radius: 10px;
            padding: 10px;
            color: white;
          ">
            <strong style="font-size:13px;">${req.title || 'Request'}</strong><br/>
            <span style="font-size:11px;color:#bbb;text-transform:capitalize;">
              ${req.type || ''} • ${req.urgency || ''} urgency
            </span><br/>
            <span style="font-size:11px;color:#888;">
              ${req.status || 'pending'}
            </span>
          </div>
        `, { closeButton: false })
        .addTo(mapInstance.current);

      markersRef.current.push(marker);
    });

    // Fit bounds if markers exist
    if (markersRef.current.length > 0) {
      const group = L.featureGroup(markersRef.current);
      mapInstance.current.fitBounds(group.getBounds().pad(0.2));
    }
  }, [requests]);

  useEffect(() => {
    return () => {
      if (mapInstance.current) {
        mapInstance.current.remove();
        mapInstance.current = null;
      }
    };
  }, []);

  return (
    <GlassCard className="p-0 overflow-hidden">
      <div className="p-4 border-b border-white/10 backdrop-blur-md bg-white/5">
        <h3 className="text-lg font-semibold tracking-wide">
          Live Crisis Map
        </h3>

        <div className="flex gap-4 mt-2">
          {Object.entries(URGENCY_COLORS).map(([label, color]) => (
            <div key={label} className="flex items-center gap-1.5 text-xs text-dark-400">
              <div
                className="w-3 h-3 rounded-full shadow-lg"
                style={{ background: color, boxShadow: `0 0 8px ${color}` }}
              />
              <span className="capitalize">{label}</span>
            </div>
          ))}
        </div>
      </div>

      <div
        ref={mapRef}
        style={{
          height: '400px',
          width: '100%',
          filter: 'contrast(1.05) brightness(1.05)',
        }}
      />

      {/* Marker pulse animation */}
      <style>
        {`
          @keyframes pulse {
            0% { transform: scale(1); opacity: 1; }
            70% { transform: scale(1.6); opacity: 0; }
            100% { transform: scale(1); opacity: 0; }
          }
        `}
      </style>
    </GlassCard>
  );
}