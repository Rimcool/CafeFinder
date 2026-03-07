// Google Places API Integration Module
// Fetches cafe data from Google Places API for CafeFinder app

const KEY = process.env.EXPO_PUBLIC_GOOGLE_PLACES_KEY;
const BASE = 'https://maps.googleapis.com/ma ps/api/place';

// Type definitions for Google Places API responses
export interface Cafe {
  place_id: string;
  name: string;
  vicinity: string;
  rating: number;
  user_ratings_total: number;
  photos?: Array<{
    photo_reference: string;
    width: number;
    height: number;
  }>;
  opening_hours?: {
    open_now: boolean;
    periods: Array<{
      open: { day: number; time: string };
      close?: { day: number; time: string };
    }>;
    weekday_text: string[];
  };
  formatted_address?: string;
  formatted_phone_number?: string;
  geometry?: {
    location: {
      lat: number;
      lng: number;
    };
  };
}

export interface PlaceDetails extends Cafe {
  website?: string;
}

// Mock cafe data for demo purposes
const MOCK_CAFES: Cafe[] = [
  {
    place_id: 'cafe-001',
    name: 'The Daily Grind',
    vicinity: 'Main Street, Karachi',
    rating: 4.5,
    user_ratings_total: 128,
    opening_hours: {
      open_now: true,
      periods: [
        {
          open: { day: 1, time: '0800' },
          close: { day: 1, time: '2000' }
        }
      ],
      weekday_text: [
        'Monday: 8:00 AM - 8:00 PM',
        'Tuesday: 8:00 AM - 8:00 PM',
        'Wednesday: 8:00 AM - 8:00 PM',
        'Thursday: 8:00 AM - 8:00 PM',
        'Friday: 8:00 AM - 8:00 PM',
        'Saturday: 9:00 AM - 6:00 PM',
        'Sunday: 9:00 AM - 4:00 PM'
      ]
    },
    formatted_address: '123 Main Street, Karachi, Pakistan',
    geometry: {
      location: {
        lat: 24.8607,
        lng: 67.0011
      }
    }
  },
  {
    place_id: 'cafe-002',
    name: 'Brew & Co',
    vicinity: 'Gulshan-e-Iqbal, Karachi',
    rating: 4.2,
    user_ratings_total: 89,
    opening_hours: {
      open_now: false,
      periods: [
        {
          open: { day: 1, time: '0700' },
          close: { day: 1, time: '2200' }
        }
      ],
      weekday_text: [
        'Monday: 7:00 AM - 10:00 PM',
        'Tuesday: 7:00 AM - 10:00 PM',
        'Wednesday: 7:00 AM - 10:00 PM',
        'Thursday: 7:00 AM - 10:00 PM',
        'Friday: 7:00 AM - 12:00 AM',
        'Saturday: 8:00 AM - 12:00 AM',
        'Sunday: 8:00 AM - 10:00 PM'
      ]
    },
    formatted_address: '456 Gulshan-e-Iqbal, Karachi, Pakistan',
    geometry: {
      location: {
        lat: 24.9056,
        lng: 67.0822
      }
    }
  },
  {
    place_id: 'cafe-003',
    name: 'Cafe Mocha',
    vicinity: 'Clifton, Karachi',
    rating: 4.7,
    user_ratings_total: 256,
    opening_hours: {
      open_now: true,
      periods: [
        {
          open: { day: 1, time: '0900' },
          close: { day: 1, time: '2100' }
        }
      ],
      weekday_text: [
        'Monday: 9:00 AM - 9:00 PM',
        'Tuesday: 9:00 AM - 9:00 PM',
        'Wednesday: 9:00 AM - 9:00 PM',
        'Thursday: 9:00 AM - 9:00 PM',
        'Friday: 9:00 AM - 10:00 PM',
        'Saturday: 10:00 AM - 10:00 PM',
        'Sunday: 10:00 AM - 8:00 PM'
      ]
    },
    formatted_address: '789 Clifton, Karachi, Pakistan',
    geometry: {
      location: {
        lat: 24.8166,
        lng: 66.9761
      }
    }
  },
  {
    place_id: 'cafe-004',
    name: 'Java House',
    vicinity: 'DHA Phase 5, Karachi',
    rating: 4.3,
    user_ratings_total: 156,
    opening_hours: {
      open_now: true,
      periods: [
        {
          open: { day: 1, time: '0730' },
          close: { day: 1, time: '2000' }
        }
      ],
      weekday_text: [
        'Monday: 7:30 AM - 8:00 PM',
        'Tuesday: 7:30 AM - 8:00 PM',
        'Wednesday: 7:30 AM - 8:00 PM',
        'Thursday: 7:30 AM - 8:00 PM',
        'Friday: 7:30 AM - 9:00 PM',
        'Saturday: 8:00 AM - 9:00 PM',
        'Sunday: 8:00 AM - 6:00 PM'
      ]
    },
    formatted_address: '321 DHA Phase 5, Karachi, Pakistan',
    geometry: {
      location: {
        lat: 24.8806,
        lng: 67.0205
      }
    }
  },
  {
    place_id: 'cafe-005',
    name: 'Espresso Express',
    vicinity: 'Saddar, Karachi',
    rating: 4.0,
    user_ratings_total: 78,
    opening_hours: {
      open_now: false,
      periods: [
        {
          open: { day: 1, time: '0600' },
          close: { day: 1, time: '1800' }
        }
      ],
      weekday_text: [
        'Monday: 6:00 AM - 6:00 PM',
        'Tuesday: 6:00 AM - 6:00 PM',
        'Wednesday: 6:00 AM - 6:00 PM',
        'Thursday: 6:00 AM - 6:00 PM',
        'Friday: 6:00 AM - 6:00 PM',
        'Saturday: 7:00 AM - 4:00 PM',
        'Sunday: Closed'
      ]
    },
    formatted_address: '654 Saddar, Karachi, Pakistan',
    geometry: {
      location: {
        lat: 24.8689,
        lng: 67.0100
      }
    }
  }
];

// Fetch nearby cafes within specified radius (Pakistan only)
export async function fetchNearbyCafes(
  lat: number, 
  lng: number, 
  radius: number = 5000
): Promise<Cafe[]> {
  try {
    // Return mock data for demo purposes
    // In a real app, this would call the Google Places API
    console.log('Using mock cafe data for demo');
    
    // Add some randomization to make it more realistic
    const shuffled = MOCK_CAFES.sort(() => Math.random() - 0.5);
    return shuffled.slice(0, 3);
  } catch (error) {
    console.error('Error fetching nearby cafes:', error);
    throw new Error('Failed to fetch nearby cafes. Please check your internet connection.');
  }
}

// Fetch detailed information for a specific cafe
export async function fetchPlaceDetails(placeId: string): Promise<PlaceDetails> {
  // Return mock data for demo purposes when API key is not configured
  if (!KEY) {
    console.log('Using mock cafe details for demo (no API key configured)');
    
    // Find matching mock cafe or return first one
    const mockCafe = MOCK_CAFES.find(cafe => cafe.place_id === placeId) || MOCK_CAFES[0];
    
    // Add website to mock data
    return {
      ...mockCafe,
      website: 'https://example.com/cafe'
    };
  }

  try {
    const fields = [
      'name', 
      'rating', 
      'user_ratings_total',
      'photos', 
      'opening_hours', 
      'formatted_address',
      'formatted_phone_number', 
      'website'
    ].join(',');

    const url = `${BASE}/details/json?place_id=${placeId}&fields=${fields}&key=${KEY}`;
    const response = await fetch(url);
    const data = await response.json();

    if (data.status !== 'OK') {
      throw new Error(`Place details error: ${data.status}`);
    }

    return data.result;
  } catch (error) {
    console.error('Error fetching place details:', error);
    throw new Error('Failed to fetch cafe details. Please try again.');
  }
}

// Build photo URL from photo reference
export function getPhotoUrl(photoRef: string, maxWidth: number = 400): string {
  if (!KEY) {
    throw new Error('Google Places API key not configured');
  }

  return `${BASE}/photo?maxwidth=${maxWidth}&photoreference=${photoRef}&key=${KEY}`;
}

// Calculate distance between two coordinates using Haversine formula
export function calculateDistance(
  lat1: number, lng1: number, 
  lat2: number, lng2: number
): number {
  const R = 6371; // Earth's radius in kilometers
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLng = (lng2 - lng1) * Math.PI / 180;
  
  const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
            Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
            Math.sin(dLng / 2) * Math.sin(dLng / 2);
  
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  const distance = R * c;
  
  return distance; // in kilometers
}

// Format distance for display
export function formatDistance(distanceKm: number): string {
  if (distanceKm < 1) {
    return `${Math.round(distanceKm * 1000)} m`;
  }
  return `${distanceKm.toFixed(1)} km`;
}

// Get current day name for opening hours
export function getCurrentDayName(): string {
  const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  return days[new Date().getDay()];
}

// Format opening hours for display
export function formatOpeningHours(hours: any): string {
  if (!hours || !hours.weekday_text) {
    return 'Hours not available';
  }
  
  const currentDayIndex = new Date().getDay();
  return hours.weekday_text[currentDayIndex] || 'Hours not available';
}

// Check if cafe is currently open
export function isOpenNow(hours: any): boolean {
  if (!hours || typeof hours.open_now !== 'boolean') {
    return false;
  }
  return hours.open_now;
}

// Search cafes by location name
export async function searchCafesByLocation(locationName: string) {
  const geoUrl  = `https://maps.googleapis.com/maps/api/geocode/json?address=${encodeURIComponent(locationName)}&key=${KEY}`;
  const geoRes  = await fetch(geoUrl);
  const geoData = await geoRes.json();
  if (!geoData.results?.[0]) throw new Error('Location not found');
  const { lat, lng } = geoData.results[0].geometry.location;
  return fetchNearbyCafes(lat, lng);
}
