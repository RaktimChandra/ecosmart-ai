'use client';

import { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { MapPin, Search, Filter, Navigation, Phone, Clock, Star } from 'lucide-react';
import { Loader } from '@googlemaps/js-api-loader';
import toast from 'react-hot-toast';

interface RecyclingCenter {
  id: string;
  name: string;
  address: string;
  lat: number;
  lng: number;
  phone?: string;
  hours?: string;
  acceptedTypes: string[];
  rating?: number;
  distance?: number;
}

const WASTE_CATEGORIES = [
  'All Types',
  'Plastic',
  'Paper',
  'Glass',
  'Metal',
  'E-Waste',
  'Hazardous',
  'Organic',
  'Textile'
];

export default function RecyclingMap() {
  const [map, setMap] = useState<google.maps.Map | null>(null);
  const [userLocation, setUserLocation] = useState<{ lat: number; lng: number } | null>(null);
  const [selectedCategory, setSelectedCategory] = useState('All Types');
  const [centers, setCenters] = useState<RecyclingCenter[]>([]);
  const [selectedCenter, setSelectedCenter] = useState<RecyclingCenter | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const mapRef = useRef<HTMLDivElement>(null);
  const markersRef = useRef<google.maps.Marker[]>([]);

  useEffect(() => {
    initMap();
    getUserLocation();
  }, []);

  useEffect(() => {
    if (map && userLocation) {
      searchNearbyCenters();
    }
  }, [map, userLocation, selectedCategory]);

  const initMap = async () => {
    try {
      const loader = new Loader({
        apiKey: process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY || 'YOUR_API_KEY_HERE',
        version: 'weekly',
        libraries: ['places']
      });

      await loader.load();
      
      if (mapRef.current) {
        const mapInstance = new google.maps.Map(mapRef.current, {
          center: { lat: 40.7128, lng: -74.0060 }, // Default to NYC
          zoom: 12,
          mapTypeControl: false,
          streetViewControl: false,
          fullscreenControl: true,
        });
        
        setMap(mapInstance);
      }
    } catch (error) {
      console.error('Error loading map:', error);
      toast.error('Failed to load map. Please check your API key.');
      setIsLoading(false);
    }
  };

  const getUserLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const location = {
            lat: position.coords.latitude,
            lng: position.coords.longitude
          };
          setUserLocation(location);
          
          if (map) {
            map.setCenter(location);
            new google.maps.Marker({
              position: location,
              map: map,
              icon: {
                path: google.maps.SymbolPath.CIRCLE,
                scale: 8,
                fillColor: '#4F46E5',
                fillOpacity: 1,
                strokeColor: '#fff',
                strokeWeight: 2
              },
              title: 'Your Location'
            });
          }
          
          setIsLoading(false);
        },
        (error) => {
          console.error('Error getting location:', error);
          toast.error('Could not get your location. Using default location.');
          setIsLoading(false);
        }
      );
    } else {
      toast.error('Geolocation not supported by your browser');
      setIsLoading(false);
    }
  };

  const searchNearbyCenters = async () => {
    if (!map || !userLocation) return;

    clearMarkers();

    const service = new google.maps.places.PlacesService(map);
    
    const keywords = selectedCategory === 'All Types' 
      ? ['recycling center', 'waste management', 'scrap yard']
      : [`${selectedCategory.toLowerCase()} recycling`];

    const searchPromises = keywords.map(keyword => 
      new Promise<google.maps.places.PlaceResult[]>((resolve) => {
        service.nearbySearch(
          {
            location: userLocation,
            radius: 5000,
            keyword: keyword,
          },
          (results, status) => {
            if (status === google.maps.places.PlacesServiceStatus.OK && results) {
              resolve(results);
            } else {
              resolve([]);
            }
          }
        );
      })
    );

    const resultsArrays = await Promise.all(searchPromises);
    const allResults = resultsArrays.flat();
    
    const uniqueResults = Array.from(
      new Map(allResults.map(item => [item.place_id, item])).values()
    );

    const centersData: RecyclingCenter[] = uniqueResults.map((place, index) => ({
      id: place.place_id || `center-${index}`,
      name: place.name || 'Recycling Center',
      address: place.vicinity || 'Address not available',
      lat: place.geometry?.location?.lat() || 0,
      lng: place.geometry?.location?.lng() || 0,
      phone: place.formatted_phone_number,
      hours: place.opening_hours?.weekday_text?.join(', '),
      acceptedTypes: [selectedCategory],
      rating: place.rating,
      distance: calculateDistance(
        userLocation.lat,
        userLocation.lng,
        place.geometry?.location?.lat() || 0,
        place.geometry?.location?.lng() || 0
      )
    }));

    centersData.sort((a, b) => (a.distance || 0) - (b.distance || 0));
    setCenters(centersData);

    centersData.forEach((center) => {
      const marker = new google.maps.Marker({
        position: { lat: center.lat, lng: center.lng },
        map: map,
        title: center.name,
        icon: {
          url: 'https://maps.google.com/mapfiles/ms/icons/green-dot.png'
        }
      });

      marker.addListener('click', () => {
        setSelectedCenter(center);
        map.panTo({ lat: center.lat, lng: center.lng });
      });

      markersRef.current.push(marker);
    });

    if (centersData.length > 0) {
      toast.success(`Found ${centersData.length} recycling centers nearby!`);
    } else {
      toast.error('No recycling centers found. Try a different category.');
    }
  };

  const clearMarkers = () => {
    markersRef.current.forEach(marker => marker.setMap(null));
    markersRef.current = [];
  };

  const calculateDistance = (lat1: number, lon1: number, lat2: number, lon2: number): number => {
    const R = 6371;
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLon = (lon2 - lon1) * Math.PI / 180;
    const a = 
      Math.sin(dLat/2) * Math.sin(dLat/2) +
      Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
      Math.sin(dLon/2) * Math.sin(dLon/2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
    return R * c;
  };

  const getDirections = (center: RecyclingCenter) => {
    const url = `https://www.google.com/maps/dir/?api=1&destination=${center.lat},${center.lng}`;
    window.open(url, '_blank');
  };

  const filteredCenters = centers.filter(center =>
    center.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    center.address.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-white to-blue-50 dark:from-gray-950 dark:via-gray-900 dark:to-gray-950">
      <div className="flex flex-col lg:flex-row h-screen">
        <div className="lg:w-1/3 bg-white dark:bg-gray-900 p-6 overflow-y-auto">
          <div className="mb-6">
            <h1 className="text-3xl font-bold bg-gradient-to-r from-green-600 to-blue-600 bg-clip-text text-transparent mb-2">
              Nearby Recycling Centers
            </h1>
            <p className="text-gray-600 dark:text-gray-400 text-sm">
              Find the nearest facilities to dispose of your waste responsibly
            </p>
          </div>

          <div className="relative mb-4">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              placeholder="Search centers..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-3 bg-gray-100 dark:bg-gray-800 rounded-xl focus:ring-2 focus:ring-green-500 outline-none"
            />
          </div>

          <div className="mb-6">
            <div className="flex items-center gap-2 mb-3">
              <Filter className="w-4 h-4 text-gray-600 dark:text-gray-400" />
              <span className="text-sm font-semibold text-gray-700 dark:text-gray-300">Filter by type:</span>
            </div>
            <div className="flex flex-wrap gap-2">
              {WASTE_CATEGORIES.map((category) => (
                <button
                  key={category}
                  onClick={() => setSelectedCategory(category)}
                  className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-all ${
                    selectedCategory === category
                      ? 'bg-gradient-to-r from-green-500 to-green-600 text-white shadow-lg'
                      : 'bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700'
                  }`}
                >
                  {category}
                </button>
              ))}
            </div>
          </div>

          {isLoading ? (
            <div className="text-center py-12">
              <div className="animate-spin rounded-full h-12 w-12 border-4 border-green-500 border-t-transparent mx-auto"></div>
              <p className="mt-4 text-gray-600 dark:text-gray-400">Loading nearby centers...</p>
            </div>
          ) : (
            <div className="space-y-3">
              {filteredCenters.length > 0 ? (
                filteredCenters.map((center) => (
                  <motion.div
                    key={center.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    whileHover={{ scale: 1.02 }}
                    onClick={() => {
                      setSelectedCenter(center);
                      map?.panTo({ lat: center.lat, lng: center.lng });
                    }}
                    className={`p-4 rounded-xl border-2 cursor-pointer transition-all ${
                      selectedCenter?.id === center.id
                        ? 'bg-green-50 dark:bg-green-900/20 border-green-500'
                        : 'bg-gray-50 dark:bg-gray-800 border-gray-200 dark:border-gray-700 hover:border-green-500'
                    }`}
                  >
                    <div className="flex items-start justify-between mb-2">
                      <div className="flex-1">
                        <h3 className="font-semibold text-gray-900 dark:text-white mb-1">{center.name}</h3>
                        <p className="text-sm text-gray-600 dark:text-gray-400 flex items-start gap-1">
                          <MapPin className="w-4 h-4 flex-shrink-0 mt-0.5" />
                          {center.address}
                        </p>
                      </div>
                      {center.rating && (
                        <div className="flex items-center gap-1 text-yellow-500">
                          <Star className="w-4 h-4 fill-current" />
                          <span className="text-sm font-semibold">{center.rating}</span>
                        </div>
                      )}
                    </div>
                    
                    {center.distance && (
                      <p className="text-xs text-gray-500 dark:text-gray-400 mb-2">
                        📍 {center.distance.toFixed(1)} km away
                      </p>
                    )}

                    <div className="flex gap-2">
                      {center.phone && (
                        <a
                          href={`tel:${center.phone}`}
                          className="flex items-center gap-1 px-3 py-1.5 bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 rounded-lg text-xs font-medium hover:bg-blue-200 dark:hover:bg-blue-900/50 transition-all"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <Phone className="w-3 h-3" />
                          Call
                        </a>
                      )}
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          getDirections(center);
                        }}
                        className="flex items-center gap-1 px-3 py-1.5 bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400 rounded-lg text-xs font-medium hover:bg-green-200 dark:hover:bg-green-900/50 transition-all"
                      >
                        <Navigation className="w-3 h-3" />
                        Directions
                      </button>
                    </div>
                  </motion.div>
                ))
              ) : (
                <div className="text-center py-12">
                  <MapPin className="w-12 h-12 text-gray-400 mx-auto mb-3" />
                  <p className="text-gray-600 dark:text-gray-400">No centers found</p>
                  <p className="text-sm text-gray-500 mt-1">Try a different category or search term</p>
                </div>
              )}
            </div>
          )}
        </div>

        <div className="lg:w-2/3 relative">
          <div 
            ref={mapRef} 
            className="w-full h-[400px] lg:h-full rounded-lg lg:rounded-none"
          />
          
          {selectedCenter && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="absolute bottom-6 left-1/2 -translate-x-1/2 bg-white dark:bg-gray-900 rounded-2xl p-6 shadow-2xl max-w-md w-[90%] border-2 border-gray-200 dark:border-gray-700"
            >
              <button
                onClick={() => setSelectedCenter(null)}
                className="absolute top-3 right-3 w-8 h-8 bg-gray-100 dark:bg-gray-800 rounded-full flex items-center justify-center hover:bg-gray-200 dark:hover:bg-gray-700 transition-all"
              >
                ✕
              </button>
              
              <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-3">{selectedCenter.name}</h3>
              
              <div className="space-y-2 text-sm">
                <p className="flex items-start gap-2 text-gray-600 dark:text-gray-400">
                  <MapPin className="w-4 h-4 flex-shrink-0 mt-0.5" />
                  {selectedCenter.address}
                </p>
                
                {selectedCenter.phone && (
                  <p className="flex items-center gap-2 text-gray-600 dark:text-gray-400">
                    <Phone className="w-4 h-4" />
                    {selectedCenter.phone}
                  </p>
                )}
                
                {selectedCenter.distance && (
                  <p className="text-green-600 dark:text-green-400 font-semibold">
                    📍 {selectedCenter.distance.toFixed(1)} km away
                  </p>
                )}
              </div>
              
              <button
                onClick={() => getDirections(selectedCenter)}
                className="w-full mt-4 px-4 py-3 bg-gradient-to-r from-green-500 to-green-600 text-white rounded-xl font-semibold hover:shadow-lg transition-all flex items-center justify-center gap-2"
              >
                <Navigation className="w-5 h-5" />
                Get Directions
              </button>
            </motion.div>
          )}
        </div>
      </div>
    </div>
  );
}
