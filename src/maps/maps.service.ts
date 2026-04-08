import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import axios from 'axios';

@Injectable()
export class MapsService {
  private readonly apiKey: string;
  private readonly baseUrl = 'https://api.openrouteservice.org/v2';

  constructor(private readonly configService: ConfigService) {
    // OpenRouteService is free but requires API key (free to get)
    // If no key provided, we'll use fallback calculations
    this.apiKey = this.configService.get<string>('OPENROUTE_SERVICE_API_KEY', '');
  }

  async getRoute(
    origin: { lat: number; lng: number },
    destination: { lat: number; lng: number },
  ): Promise<{
    distance: number; // in meters
    duration: number; // in seconds
    routeCoordinates: number[][]; // [[lng, lat], ...]
  }> {
    if (!this.apiKey) {
      // Fallback to simple calculation if no API key
      return this.calculateSimpleRoute(origin, destination);
    }

    try {
      const response = await axios.get(
        `${this.baseUrl}/directions/driving-car`,
        {
          params: {
            api_key: this.apiKey,
            start: `${origin.lng},${origin.lat}`,
            end: `${destination.lng},${destination.lat}`,
            format: 'json',
          },
          headers: {
            Accept: 'application/json, application/geo+json',
          },
        },
      );

      const route = response.data.routes[0];
      const segment = route.segments[0];

      // Extract route coordinates from geometry
      const routeCoordinates: number[][] = route.geometry.coordinates;

      return {
        distance: segment.distance, // in meters
        duration: segment.duration, // in seconds
        routeCoordinates,
      };
    } catch (error) {
      // Fallback to simple calculation
      console.warn('OpenRouteService API error, using fallback:', error.message);
      return this.calculateSimpleRoute(origin, destination);
    }
  }

  private calculateSimpleRoute(
    origin: { lat: number; lng: number },
    destination: { lat: number; lng: number },
  ): {
    distance: number;
    duration: number;
    routeCoordinates: number[][];
  } {
    const distance = this.calculateDistance(
      origin.lat,
      origin.lng,
      destination.lat,
      destination.lng,
    );

    // Estimate duration (assuming average speed of 60 km/h)
    const averageSpeedKmh = 60;
    const duration = (distance / averageSpeedKmh) * 3600; // in seconds

    return {
      distance: distance * 1000, // convert to meters
      duration,
      routeCoordinates: [
        [origin.lng, origin.lat],
        [destination.lng, destination.lat],
      ],
    };
  }

  private calculateDistance(
    lat1: number,
    lon1: number,
    lat2: number,
    lon2: number,
  ): number {
    // Haversine formula
    const R = 6371; // Earth's radius in kilometers
    const dLat = this.toRad(lat2 - lat1);
    const dLon = this.toRad(lon2 - lon1);
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(this.toRad(lat1)) *
        Math.cos(this.toRad(lat2)) *
        Math.sin(dLon / 2) *
        Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
  }

  private toRad(degrees: number): number {
    return (degrees * Math.PI) / 180;
  }

  async geocodeAddress(address: string): Promise<{ lat: number; lng: number } | null> {
    if (!this.apiKey) {
      return null;
    }

    try {
      const response = await axios.get(`${this.baseUrl}/geocoding/search`, {
        params: {
          api_key: this.apiKey,
          text: address,
          format: 'json',
        },
        headers: {
          Accept: 'application/json',
        },
      });

      if (response.data.features && response.data.features.length > 0) {
        const coordinates = response.data.features[0].geometry.coordinates;
        return {
          lng: coordinates[0],
          lat: coordinates[1],
        };
      }

      return null;
    } catch (error) {
      console.warn('Geocoding error:', error.message);
      return null;
    }
  }

  async reverseGeocode(
    lat: number,
    lng: number,
  ): Promise<string | null> {
    if (!this.apiKey) {
      return null;
    }

    try {
      const response = await axios.get(`${this.baseUrl}/geocoding/reverse`, {
        params: {
          api_key: this.apiKey,
          point: `${lng},${lat}`,
          format: 'json',
        },
        headers: {
          Accept: 'application/json',
        },
      });

      if (response.data.features && response.data.features.length > 0) {
        const properties = response.data.features[0].properties;
        // Format address from OpenRouteService response
        return (
          properties.label ||
          `${properties.name || ''}, ${properties.locality || ''}, ${properties.country || ''}`
        );
      }

      return null;
    } catch (error) {
      console.warn('Reverse geocoding error:', error.message);
      return null;
    }
  }
}
