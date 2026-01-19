'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import dynamic from 'next/dynamic';
import { ArrowLeft, MapPin, Search, Navigation, Phone, Clock } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import toast, { Toaster } from 'react-hot-toast';
import { LanguageSwitcher } from '@/components/language-switcher';

const MapContainer = dynamic(() => import('react-leaflet').then(mod => mod.MapContainer), { ssr: false });
const TileLayer = dynamic(() => import('react-leaflet').then(mod => mod.TileLayer), { ssr: false });
const Marker = dynamic(() => import('react-leaflet').then(mod => mod.Marker), { ssr: false });
const Popup = dynamic(() => import('react-leaflet').then(mod => mod.Popup), { ssr: false });

interface RecyclingCenter {
  id: string;
  name: string;
  lat: number;
  lon: number;
  address?: string;
  phone?: string;
  type?: string;
}

export default function LocationsPage() {
  const [userLocation, setUserLocation] = useState<[number, number] | null>(null);
  const [centers, setCenters] = useState<RecyclingCenter[]>([]);
  const [loading, setLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    getUserLocation();
  }, []);

  const getUserLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const coords: [number, number] = [position.coords.latitude, position.coords.longitude];
          setUserLocation(coords);
          searchNearbyRecycling(coords);
        },
        (error) => {
          console.error('Location error:', error);
          toast.error('Location access denied. Using default location.');
          const defaultCoords: [number, number] = [28.6139, 77.2090]; // Delhi default
          setUserLocation(defaultCoords);
          searchNearbyRecycling(defaultCoords);
        }
      );
    }
  };

  const searchNearbyRecycling = async (coords: [number, number], query: string = '') => {
    setLoading(true);
    try {
      const [lat, lon] = coords;
      const radius = 10000; // Expanded to 10km radius for better results
      
      // Enhanced Overpass query with more waste facility types
      const overpassQuery = `
        [out:json][timeout:30];
        (
          node["amenity"="recycling"](around:${radius},${lat},${lon});
          node["amenity"="waste_disposal"](around:${radius},${lat},${lon});
          node["amenity"="waste_transfer_station"](around:${radius},${lat},${lon});
          way["amenity"="recycling"](around:${radius},${lat},${lon});
          way["amenity"="waste_disposal"](around:${radius},${lat},${lon});
          relation["amenity"="recycling"](around:${radius},${lat},${lon});
          node["recycling:*"](around:${radius},${lat},${lon});
          node["shop"="hardware"]["service:repair"="yes"](around:${radius},${lat},${lon});
        );
        out center;
        >;
        out skel qt;
      `;

      const response = await fetch('https://overpass-api.de/api/interpreter', {
        method: 'POST',
        body: overpassQuery,
        headers: {
          'Content-Type': 'text/plain'
        }
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      
      if (!data.elements || data.elements.length === 0) {
        // Fallback: Add mock/example centers if no real data found
        const fallbackCenters: RecyclingCenter[] = [
          {
            id: 'fallback-1',
            name: 'Municipal Waste Collection Center',
            lat: lat + 0.02,
            lon: lon + 0.02,
            address: 'Contact local municipality for exact location',
            phone: 'Check local directory',
            type: 'General waste & recycling'
          },
          {
            id: 'fallback-2',
            name: 'E-Waste Drop-off Point',
            lat: lat - 0.02,
            lon: lon + 0.01,
            address: 'Electronic retailers often accept e-waste',
            type: 'Electronic waste'
          },
          {
            id: 'fallback-3',
            name: 'Hazardous Waste Facility',
            lat: lat + 0.01,
            lon: lon - 0.02,
            address: 'Contact environmental agency for hazardous waste disposal',
            type: 'Hazardous materials'
          }
        ];
        
        setCenters(fallbackCenters);
        toast('Showing general guidance. For exact locations, contact your local waste management authority.', { 
          icon: '📍',
          duration: 5000 
        });
        return;
      }
      
      const recyclingCenters: RecyclingCenter[] = data.elements
        .filter((element: any) => {
          // Handle both nodes and ways with center coordinates
          return (element.lat && element.lon) || (element.center?.lat && element.center?.lon);
        })
        .map((element: any) => {
          const lat = element.lat || element.center?.lat;
          const lon = element.lon || element.center?.lon;
          const tags = element.tags || {};
          
          return {
            id: element.id.toString(),
            name: tags.name || tags.operator || 'Recycling Point',
            lat: lat,
            lon: lon,
            address: tags['addr:full'] || 
                    `${tags['addr:street'] || ''} ${tags['addr:housenumber'] || ''}`.trim() || 
                    'Address not available',
            phone: tags.phone || tags['contact:phone'] || tags['contact:mobile'],
            type: tags.recycling_type || tags.amenity || 'General recycling',
          };
        });

      setCenters(recyclingCenters);
      
      if (recyclingCenters.length === 0) {
        toast('No facilities found in OpenStreetMap data. Showing general guidelines.', { icon: '📍' });
      } else {
        toast.success(`Found ${recyclingCenters.length} recycling facilities nearby!`);
      }
    } catch (error) {
      console.error('Search error:', error);
      toast.error('Could not load map data. Please try again or check your connection.');
      
      // Provide fallback data even on error
      const [lat, lon] = coords;
      const fallbackCenters: RecyclingCenter[] = [
        {
          id: 'fallback-1',
          name: 'Contact Local Municipality',
          lat: lat + 0.01,
          lon: lon + 0.01,
          address: 'Visit your city/town website for recycling centers',
          type: 'General information'
        }
      ];
      setCenters(fallbackCenters);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = () => {
    if (userLocation) {
      searchNearbyRecycling(userLocation, searchQuery);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-gray-50 dark:from-gray-950 dark:via-gray-900 dark:to-gray-950">
      <Toaster position="top-right" />
      
      <motion.header 
        initial={{ y: -100 }}
        animate={{ y: 0 }}
        className="border-b dark:border-gray-800 bg-white/80 dark:bg-gray-900/80 backdrop-blur-md px-4 py-3 sticky top-0 z-50"
      >
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-4">
            <motion.div whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }}>
              <Link href="/" className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors">
                <ArrowLeft className="w-5 h-5 text-gray-600 dark:text-gray-400" />
              </Link>
            </motion.div>
            <div className="flex items-center gap-2">
              <motion.div 
                className="w-8 h-8 bg-gradient-to-br from-blue-500 to-blue-600 rounded-lg flex items-center justify-center shadow-lg"
                animate={{ rotate: [0, 5, -5, 0] }}
                transition={{ duration: 3, repeat: Infinity }}
              >
                <MapPin className="w-5 h-5 text-white" />
              </motion.div>
              <div>
                <h1 className="font-bold bg-gradient-to-r from-gray-900 to-gray-700 dark:from-white dark:to-gray-300 bg-clip-text text-transparent">Recycling Centers Near You</h1>
                <p className="text-xs text-gray-500">Find nearby waste collection points</p>
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <LanguageSwitcher />
            <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
              <Link href="/chat" className="px-4 py-2 bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 text-white rounded-lg transition-all shadow-lg text-sm font-medium">
                Ask Assistant
              </Link>
            </motion.div>
          </div>
        </div>
      </motion.header>

      <main className="max-w-7xl mx-auto px-4 py-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-6"
        >
          <div className="flex gap-2">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
                placeholder="Search for specific recycling center..."
                className="w-full pl-10 pr-4 py-3 border-2 dark:border-gray-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-900 dark:text-white"
              />
            </div>
            <motion.button
              onClick={getUserLocation}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="px-4 py-3 bg-gradient-to-r from-blue-500 to-blue-600 text-white rounded-xl shadow-lg flex items-center gap-2"
              title="Use my location"
            >
              <Navigation className="w-5 h-5" />
            </motion.button>
          </div>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="bg-white dark:bg-gray-900 rounded-2xl border-2 border-gray-100 dark:border-gray-800 overflow-hidden shadow-lg"
              style={{ height: '600px' }}
            >
              {userLocation && typeof window !== 'undefined' && (
                <MapContainer
                  {...{ center: userLocation, zoom: 13 } as any}
                  style={{ height: '100%', width: '100%' }}
                >
                  <TileLayer
                    {...{ url: "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", attribution: '&copy; OpenStreetMap' } as any}
                  />
                  {centers.map((center) => (
                    <Marker key={center.id} {...{ position: [center.lat, center.lon] } as any}>
                      <Popup>
                        <div className="p-2">
                          <h4 className="font-bold text-sm mb-1">{center.name}</h4>
                          <p className="text-xs text-gray-600 mb-1">{center.address}</p>
                          {center.phone && (
                            <p className="text-xs text-blue-600">{center.phone}</p>
                          )}
                        </div>
                      </Popup>
                    </Marker>
                  ))}
                </MapContainer>
              )}
            </motion.div>
          </div>

          <div className="space-y-4 max-h-[600px] overflow-y-auto">
            <h3 className="text-lg font-bold text-gray-900 dark:text-white sticky top-0 bg-gray-50 dark:bg-gray-950 py-2">
              {loading ? 'Searching...' : `${centers.length} Centers Found`}
            </h3>
            
            {centers.map((center, idx) => (
              <motion.div
                key={center.id}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: idx * 0.05 }}
                className="p-4 bg-white dark:bg-gray-900 rounded-xl border-2 border-gray-100 dark:border-gray-800 hover:border-blue-500 transition-all shadow-sm hover:shadow-md"
              >
                <h4 className="font-bold text-gray-900 dark:text-white mb-2">{center.name}</h4>
                <div className="space-y-1 text-sm">
                  <p className="text-gray-600 dark:text-gray-400 flex items-start gap-2">
                    <MapPin className="w-4 h-4 mt-0.5 flex-shrink-0" />
                    <span>{center.address}</span>
                  </p>
                  {center.phone && (
                    <p className="text-gray-600 dark:text-gray-400 flex items-center gap-2">
                      <Phone className="w-4 h-4" />
                      {center.phone}
                    </p>
                  )}
                  <p className="text-xs text-green-600 dark:text-green-400 flex items-center gap-2">
                    <Clock className="w-4 h-4" />
                    {center.type}
                  </p>
                </div>
              </motion.div>
            ))}

            {!loading && centers.length === 0 && (
              <div className="text-center py-12">
                <MapPin className="w-12 h-12 mx-auto mb-4 text-gray-300" />
                <p className="text-gray-500">No recycling centers found nearby.</p>
                <p className="text-sm text-gray-400 mt-2">Try using your current location or search a different area.</p>
              </div>
            )}
          </div>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="mt-6 p-6 bg-gradient-to-r from-blue-50 to-green-50 dark:from-blue-900/20 dark:to-green-900/20 rounded-2xl border-2 border-blue-100 dark:border-blue-800"
        >
          <h3 className="font-bold text-gray-900 dark:text-white mb-2">💡 How to use</h3>
          <ul className="text-sm text-gray-600 dark:text-gray-400 space-y-1">
            <li>• Click the navigation icon to use your current location</li>
            <li>• Markers on the map show recycling centers within 5km</li>
            <li>• Click on markers to see details and contact information</li>
            <li>• Data sourced from OpenStreetMap community</li>
          </ul>
        </motion.div>
      </main>
    </div>
  );
}
