import { useCallback, useEffect, useState } from "react";
import {
  APILoadingStatus,
  APIProvider,
  AdvancedMarker,
  InfoWindow,
  Map as GoogleMap,
  Pin,
  useAdvancedMarkerRef,
  useApiLoadingStatus,
  type MapCameraChangedEvent,
  type MapMouseEvent,
} from "@vis.gl/react-google-maps";
import { MapPin } from "lucide-react";

interface InteractiveLocationMapProps {
  latitude: number | null;
  longitude: number | null;
  readableAddress?: string;
  languageCode?: string;
  onSelectCoordinates?: (lat: number, lng: number) => void;
  readOnly?: boolean;
  heightClassName?: string;
}

const DEFAULT_INDIA_CENTER = { lat: 20.5937, lng: 78.9629 };
const DEFAULT_INDIA_ZOOM = 4.6;
const FOCUSED_ZOOM = 15;

function MapInner({
  latitude,
  longitude,
  readableAddress,
  onSelectCoordinates,
  readOnly = false,
}: Omit<InteractiveLocationMapProps, "languageCode" | "heightClassName">) {
  const status = useApiLoadingStatus();
  const [markerRef, marker] = useAdvancedMarkerRef();
  const [infoOpen, setInfoOpen] = useState(true);

  const hasCoords =
    typeof latitude === "number" &&
    typeof longitude === "number" &&
    Number.isFinite(latitude) &&
    Number.isFinite(longitude);

  const [camera, setCamera] = useState<{
    center: { lat: number; lng: number };
    zoom: number;
  }>(() => ({
    center: hasCoords
      ? { lat: latitude!, lng: longitude! }
      : DEFAULT_INDIA_CENTER,
    zoom: hasCoords ? FOCUSED_ZOOM : DEFAULT_INDIA_ZOOM,
  }));

  useEffect(() => {
    if (hasCoords) {
      setCamera({
        center: { lat: latitude!, lng: longitude! },
        zoom: FOCUSED_ZOOM,
      });
      setInfoOpen(true);
    }
  }, [hasCoords, latitude, longitude]);

  const handleCameraChanged = useCallback((ev: MapCameraChangedEvent) => {
    setCamera({
      center: ev.detail.center,
      zoom: ev.detail.zoom,
    });
  }, []);

  const handleMapClick = useCallback(
    (ev: MapMouseEvent) => {
      if (readOnly || !onSelectCoordinates) return;
      const latLng = ev.detail.latLng;
      if (!latLng) return;
      onSelectCoordinates(
        Number(latLng.lat.toFixed(6)),
        Number(latLng.lng.toFixed(6))
      );
    },
    [onSelectCoordinates, readOnly]
  );

  if (
    status === APILoadingStatus.FAILED ||
    status === APILoadingStatus.AUTH_FAILURE
  ) {
    return (
      <div className="w-full h-full bg-slate-100 flex flex-col items-center justify-center p-4 text-center space-y-1.5">
        <MapPin className="w-6 h-6 text-teal-700" />
        <p className="text-xs font-semibold text-slate-800">
          Interactive map preview unavailable
        </p>
        <p className="text-[11px] text-slate-600 max-w-xs">
          {hasCoords
            ? `Coordinates recorded: ${latitude!.toFixed(5)}, ${longitude!.toFixed(5)}`
            : "Enter or edit your address manually above."}
        </p>
      </div>
    );
  }

  return (
    <GoogleMap
      mapId="DEMO_MAP_ID"
      center={camera.center}
      zoom={camera.zoom}
      onCameraChanged={handleCameraChanged}
      onClick={handleMapClick}
      gestureHandling="greedy"
      streetViewControl={false}
      mapTypeControl={false}
      fullscreenControl={true}
      internalUsageAttributionIds={["gmp_mcp_codeassist_v1_aistudio"]}
      style={{ width: "100%", height: "100%" }}
    >
      {hasCoords && (
        <>
          <AdvancedMarker
            ref={markerRef}
            position={{ lat: latitude!, lng: longitude! }}
            draggable={!readOnly}
            onDragEnd={(ev) => {
              if (readOnly || !onSelectCoordinates) return;
              const pos = ev.latLng;
              if (!pos) return;
              onSelectCoordinates(
                Number(pos.lat().toFixed(6)),
                Number(pos.lng().toFixed(6))
              );
            }}
            onClick={() => setInfoOpen((prev) => !prev)}
            title={readableAddress || "Selected Emergency Location"}
          >
            <Pin
              background="#0F766E"
              borderColor="#134E4A"
              glyphColor="#FFFFFF"
            />
          </AdvancedMarker>

          {infoOpen && marker && (
            <InfoWindow
              anchor={marker}
              maxWidth={240}
              onCloseClick={() => setInfoOpen(false)}
            >
              <div className="space-y-1 text-slate-900 p-0.5">
                <p className="text-xs font-bold text-teal-800">
                  Selected Incident Location
                </p>
                {readableAddress && (
                  <p className="text-[11px] text-slate-700 leading-snug">
                    {readableAddress}
                  </p>
                )}
                <p className="font-mono text-[10px] text-slate-500 tabular-nums">
                  {latitude!.toFixed(5)}, {longitude!.toFixed(5)}
                </p>
              </div>
            </InfoWindow>
          )}
        </>
      )}
    </GoogleMap>
  );
}

export default function InteractiveLocationMap({
  latitude,
  longitude,
  readableAddress,
  languageCode = "en",
  onSelectCoordinates,
  readOnly = false,
  heightClassName = "h-64 sm:h-72",
}: InteractiveLocationMapProps) {
  const apiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY as string | undefined;

  if (!apiKey || apiKey === "MY_GOOGLE_MAPS_API_KEY") {
    return (
      <div
        className={`${heightClassName} w-full rounded-xl overflow-hidden border border-slate-200 bg-slate-100 flex flex-col items-center justify-center p-4 text-center space-y-1.5`}
      >
        <MapPin className="w-6 h-6 text-teal-700" />
        <p className="text-xs font-semibold text-slate-800">
          Map display requires a configured Google Maps API key
        </p>
        {typeof latitude === "number" && typeof longitude === "number" && (
          <p className="font-mono text-[11px] text-teal-700 tabular-nums">
            Coordinates: {latitude.toFixed(5)}, {longitude.toFixed(5)}
          </p>
        )}
      </div>
    );
  }

  return (
    <div
      className={`${heightClassName} w-full rounded-xl overflow-hidden border border-slate-200 bg-slate-100 relative`}
    >
      <APIProvider
        apiKey={apiKey}
        libraries={["marker"]}
        language={languageCode}
        region="IN"
      >
        <MapInner
          latitude={latitude}
          longitude={longitude}
          readableAddress={readableAddress}
          onSelectCoordinates={onSelectCoordinates}
          readOnly={readOnly}
        />
      </APIProvider>
    </div>
  );
}
