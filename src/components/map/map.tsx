import {memo, useEffect, useRef} from 'react';
import {icon, map, marker, tileLayer} from 'leaflet';
import type {Marker} from 'leaflet';
import type {Offer} from '../../types/offer';
import 'leaflet/dist/leaflet.css';

type MapProps = {
  center: Offer['location'];
  zoom: number;
  offers: readonly Pick<Offer, 'id' | 'location' | 'title'>[];
  variant?: 'cities' | 'offer';
  activeOfferId?: Offer['id'];
};

const offerIcon = icon({
  iconUrl: '/img/pin.svg',
  iconSize: [27, 39],
  iconAnchor: [13, 39],
});

const activeOfferIcon = icon({
  iconUrl: '/img/pin-active.svg',
  iconSize: [27, 39],
  iconAnchor: [13, 39],
});

const Map = memo(({center, zoom, offers, variant = 'cities', activeOfferId}: MapProps): JSX.Element => {
  const containerRef = useRef<HTMLElement>(null);

  const activeMarkerRef = useRef<Marker>();
  const markersRef = useRef(new globalThis.Map<Offer['id'], Marker>());

  useEffect(() => {
    if (!containerRef.current) {
      return;
    }

    const leafletMap = map(containerRef.current, {
      center: [center.latitude, center.longitude],
      zoom,
    });

    tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
      maxZoom: 19,
    }).addTo(leafletMap);

    const markers = markersRef.current;

    for (const {id, location, title} of offers) {
      const offerMarker = marker([location.latitude, location.longitude], {
        icon: offerIcon,
        alt: title,
        title,
        interactive: false,
        keyboard: false,
      }).addTo(leafletMap);
      markers.set(id, offerMarker);
    }

    return () => {
      leafletMap.remove();
      markers.clear();
      activeMarkerRef.current = undefined;
    };
  }, [center, offers, zoom]);

  useEffect(() => {
    const previousMarker = activeMarkerRef.current;
    const activeMarker = activeOfferId === undefined ? undefined : markersRef.current.get(activeOfferId);

    if (previousMarker === activeMarker) {
      return;
    }

    previousMarker?.setIcon(offerIcon).setZIndexOffset(0);
    activeMarker?.setIcon(activeOfferIcon).setZIndexOffset(1000);
    activeMarkerRef.current = activeMarker;
  }, [activeOfferId, center, offers, zoom]);

  return <section className={`${variant}__map map`} aria-label="Map of rental offers" ref={containerRef} />;
});

Map.displayName = 'Map';

export default Map;
