"use client";

import { useEffect, useMemo, useRef } from "react";
import L from "leaflet";
import type { PGListing } from "@/data/mockData";
import { averageCoordinates, distanceKm, hasCoordinates, type Coordinates } from "@/lib/location/geo";

type ListingsMapProps = {
  listings: PGListing[];
  searchCenter?: Coordinates | null;
  searchLabel?: string | null;
  radiusKm?: number;
  onViewportChange?: (center: Coordinates, radiusKm: number) => void;
};

const INDIA_CENTER: Coordinates = { latitude: 21.1466, longitude: 79.0882 };
const OSM_TILE_URL = "https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png";
const OSM_ATTRIBUTION =
  '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>';

function priceLabel(price: number): string {
  return `₹${price.toLocaleString("en-IN")}`;
}

function escapeHtml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function listingIcon(listing: PGListing) {
  return L.divIcon({
    className: "staynest-listing-marker",
    html: `<span>${priceLabel(listing.price)}</span>`,
    iconSize: [88, 38],
    iconAnchor: [44, 19],
    popupAnchor: [0, -20],
  });
}

function listingPopupHtml(listing: PGListing): string {
  const nearby = listing.nearbyPlaces
    .slice(0, 3)
    .map(
      (place) =>
        `<p class="text-xs text-muted-foreground">${escapeHtml(place.name)} - ${escapeHtml(
          place.distance,
        )}</p>`,
    )
    .join("");

  return `
    <div class="min-w-48 space-y-2">
      <div>
        <p class="font-semibold text-foreground">${escapeHtml(listing.name)}</p>
        <p class="text-xs text-muted-foreground">${escapeHtml(listing.address)}</p>
      </div>
      <p class="text-sm font-semibold text-primary">Rs ${listing.price.toLocaleString(
        "en-IN",
      )}/mo</p>
      ${nearby ? `<div class="space-y-1">${nearby}</div>` : ""}
      <a href="/pg/${encodeURIComponent(listing.id)}" class="text-xs font-semibold text-teal">
        View details
      </a>
    </div>
  `;
}

export default function ListingsMap({
  listings,
  searchCenter,
  searchLabel,
  radiusKm = 12,
  onViewportChange,
}: ListingsMapProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const resultsLayerRef = useRef<L.LayerGroup | null>(null);
  const radiusKmRef = useRef(radiusKm);
  const searchCenterRef = useRef<Coordinates | null | undefined>(searchCenter);
  const onViewportChangeRef = useRef(onViewportChange);
  const autoFitKeyRef = useRef<string | null>(null);
  const suppressNextAutoFitRef = useRef(false);
  const ignoreRadiusReportingRef = useRef(false);

  const visibleListings = useMemo(() => listings.filter(hasCoordinates), [listings]);
  const fallbackCenter = searchCenter ?? averageCoordinates(visibleListings) ?? INDIA_CENTER;
  const initialCenterRef = useRef(fallbackCenter);

  useEffect(() => {
    radiusKmRef.current = radiusKm;
    searchCenterRef.current = searchCenter;
    onViewportChangeRef.current = onViewportChange;
  }, [onViewportChange, radiusKm, searchCenter]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container || mapRef.current) return;
    const initialCenter = initialCenterRef.current;

    const map = L.map(container, {
      center: [initialCenter.latitude, initialCenter.longitude],
      scrollWheelZoom: true,
      zoom: 12,
      zoomControl: true,
    });

    L.tileLayer(OSM_TILE_URL, {
      attribution: OSM_ATTRIBUTION,
      maxZoom: 19,
    }).addTo(map);

    const resultsLayer = L.layerGroup().addTo(map);
    mapRef.current = map;
    resultsLayerRef.current = resultsLayer;

    let viewportUpdateTimeout: number | undefined;
    const maybeSyncViewport = () => {
      if (ignoreRadiusReportingRef.current) return;

      const onChange = onViewportChangeRef.current;
      if (!onChange) return;

      const center = map.getCenter();
      const nextCenter: Coordinates = {
        latitude: center.lat,
        longitude: center.lng,
      };
      const bounds = map.getBounds();
      const corners: Coordinates[] = [
        { latitude: bounds.getNorth(), longitude: bounds.getEast() },
        { latitude: bounds.getNorth(), longitude: bounds.getWest() },
        { latitude: bounds.getSouth(), longitude: bounds.getEast() },
        { latitude: bounds.getSouth(), longitude: bounds.getWest() },
      ];
      const visibleRadiusKm = Math.ceil(
        Math.max(...corners.map((corner) => distanceKm(nextCenter, corner))),
      );
      const previousCenter = searchCenterRef.current;
      const centerMovedKm = previousCenter ? distanceKm(previousCenter, nextCenter) : Number.POSITIVE_INFINITY;

      if (centerMovedKm >= 0.2 || Math.abs(visibleRadiusKm - radiusKmRef.current) >= 4) {
        window.clearTimeout(viewportUpdateTimeout);
        viewportUpdateTimeout = window.setTimeout(() => {
          suppressNextAutoFitRef.current = true;
          onViewportChangeRef.current?.(nextCenter, visibleRadiusKm);
        }, 250);
      }
    };

    map.on("zoomend moveend", maybeSyncViewport);

    return () => {
      window.clearTimeout(viewportUpdateTimeout);
      map.off("zoomend moveend", maybeSyncViewport);
      resultsLayer.clearLayers();
      map.remove();
      mapRef.current = null;
      resultsLayerRef.current = null;
    };
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    const resultsLayer = resultsLayerRef.current;
    if (!map || !resultsLayer) return;

    resultsLayer.clearLayers();
    const bounds = L.latLngBounds([]);
    const autoFitKey = [
      searchCenter?.latitude ?? "",
      searchCenter?.longitude ?? "",
      searchLabel ?? "",
    ].join(":");
    const shouldAutoFit = autoFitKeyRef.current !== autoFitKey && !suppressNextAutoFitRef.current;

    if (searchCenter) {
      const center: L.LatLngExpression = [searchCenter.latitude, searchCenter.longitude];
      bounds.extend(center);
    }

    visibleListings.forEach((listing) => {
      const position: L.LatLngExpression = [listing.latitude, listing.longitude];
      L.marker(position, { icon: listingIcon(listing) })
        .bindPopup(listingPopupHtml(listing))
        .addTo(resultsLayer);
      bounds.extend(position);
    });

    if (bounds.isValid()) {
      if (shouldAutoFit) {
        ignoreRadiusReportingRef.current = true;
        map.fitBounds(bounds.pad(0.18), { animate: false, maxZoom: 14 });
        window.setTimeout(() => {
          ignoreRadiusReportingRef.current = false;
        }, 400);
        autoFitKeyRef.current = autoFitKey;
      } else {
        autoFitKeyRef.current = autoFitKey;
        suppressNextAutoFitRef.current = false;
      }
    } else {
      ignoreRadiusReportingRef.current = true;
      map.setView([INDIA_CENTER.latitude, INDIA_CENTER.longitude], 5, { animate: false });
      window.setTimeout(() => {
        ignoreRadiusReportingRef.current = false;
      }, 400);
      autoFitKeyRef.current = autoFitKey;
      suppressNextAutoFitRef.current = false;
    }

    window.setTimeout(() => map.invalidateSize(), 0);
  }, [radiusKm, searchCenter, searchLabel, visibleListings]);

  return <div ref={containerRef} className="h-full w-full" />;
}
