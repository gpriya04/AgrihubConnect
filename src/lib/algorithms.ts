import { RoutePoint, OptimizedRoute } from './types';

/**
 * Haversine formula: Calculate the great-circle distance
 * between two points on Earth given their lat/lon coordinates.
 */
export function calculateDistance(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
  const R = 6371; // Earth's radius in km
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

/**
 * Find the nearest hub to a given set of coordinates
 */
export function findNearestHub<T extends { latitude: number; longitude: number; id: string }>(
  lat: number,
  lon: number,
  hubs: T[],
  maxRadius?: number
): T | null {
  let nearest: T | null = null;
  let minDist = Infinity;

  for (const hub of hubs) {
    const dist = calculateDistance(lat, lon, hub.latitude, hub.longitude);
    if (dist < minDist && (!maxRadius || dist <= maxRadius)) {
      minDist = dist;
      nearest = hub;
    }
  }
  return nearest;
}

/**
 * Nearest Neighbor algorithm for route optimization.
 * Given a starting hub location and delivery points, find an
 * optimized route visiting all points.
 */
export function optimizeRoute(
  hubLocation: RoutePoint,
  deliveryPoints: RoutePoint[]
): OptimizedRoute {
  if (deliveryPoints.length === 0) {
    return { points: [hubLocation], totalDistance: 0, estimatedTime: 0 };
  }

  const route: RoutePoint[] = [hubLocation];
  const remaining = [...deliveryPoints];
  let current = hubLocation;
  let totalDistance = 0;

  while (remaining.length > 0) {
    let nearestIdx = 0;
    let nearestDist = Infinity;

    for (let i = 0; i < remaining.length; i++) {
      const dist = calculateDistance(
        current.lat,
        current.lon,
        remaining[i].lat,
        remaining[i].lon
      );
      if (dist < nearestDist) {
        nearestDist = dist;
        nearestIdx = i;
      }
    }

    totalDistance += nearestDist;
    current = remaining[nearestIdx];
    route.push(current);
    remaining.splice(nearestIdx, 1);
  }

  // Average speed 30 km/h for rural delivery
  const estimatedTime = Math.round((totalDistance / 30) * 60);

  return {
    points: route,
    totalDistance: Math.round(totalDistance * 100) / 100,
    estimatedTime,
  };
}

/**
 * Simple demand forecasting based on historical order data.
 * Analyzes trends and provides confidence scores.
 */
export interface ForecastInput {
  productName: string;
  category: string;
  dailyOrders: number[]; // last 30 days of order quantities
}

export interface ForecastResult {
  productName: string;
  category: string;
  predictedDemand: number;
  trend: 'increasing' | 'stable' | 'decreasing';
  confidence: number;
}

export function forecastDemand(input: ForecastInput): ForecastResult {
  const { productName, category, dailyOrders } = input;
  const n = dailyOrders.length;

  if (n === 0) {
    return {
      productName,
      category,
      predictedDemand: 0,
      trend: 'stable',
      confidence: 0,
    };
  }

  // Calculate average demand
  const avgDemand = dailyOrders.reduce((a, b) => a + b, 0) / n;

  // Compare recent 7 days vs previous 7 days for trend
  const recent7 =
    n >= 7
      ? dailyOrders.slice(-7).reduce((a, b) => a + b, 0) / 7
      : avgDemand;
  const previous7 =
    n >= 14
      ? dailyOrders.slice(-14, -7).reduce((a, b) => a + b, 0) / 7
      : avgDemand;

  const trendRatio = previous7 > 0 ? recent7 / previous7 : 1;

  let trend: 'increasing' | 'stable' | 'decreasing';
  if (trendRatio > 1.2) trend = 'increasing';
  else if (trendRatio < 0.8) trend = 'decreasing';
  else trend = 'stable';

  // Seasonal factor (simplified)
  const seasonalFactor = trendRatio > 1.1 ? 1.1 : trendRatio < 0.9 ? 0.9 : 1;

  const predictedDemand = Math.round(avgDemand * seasonalFactor * 10) / 10;
  const confidence = Math.min(n / 30, 1);

  return { productName, category, predictedDemand, trend, confidence };
}

/**
 * Calculate delivery fee based on distance
 */
export function calculateDeliveryFee(distanceKm: number): number {
  if (distanceKm <= 5) return 20;
  if (distanceKm <= 10) return 35;
  if (distanceKm <= 20) return 50;
  return Math.round(50 + (distanceKm - 20) * 3);
}
