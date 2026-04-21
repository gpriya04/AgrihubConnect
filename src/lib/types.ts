// Types for the FarmConnect platform

export type UserRole = 'farmer' | 'buyer' | 'coordinator' | 'admin' | 'delivery';
export type OrderStatus = 'pending' | 'pending_hub_confirmation' | 'accepted' | 'rejected' | 'in_transit' | 'ready_for_pickup' | 'delivered' | 'cancelled';
export type PaymentStatus = 'pending' | 'completed' | 'failed' | 'refunded';
export type PaymentMethod = 'upi' | 'card' | 'wallet' | 'cash';
export type ProductStatus = 'active' | 'inactive' | 'out_of_stock';
export type DemandTrend = 'increasing' | 'stable' | 'decreasing';

export interface User {
  id: string;
  email: string;
  phone: string;
  role: UserRole;
  name: string;
  isVerified: boolean;
  isActive: boolean;
  createdAt: string;
}

export interface Hub {
  id: string;
  name: string;
  village: string;
  district: string;
  state: string;
  pincode: string;
  latitude: number;
  longitude: number;
  maxRadius: number;
  isActive: boolean;
  farmerCount?: number;
  productCount?: number;
  // Enhanced fields
  storageCapacity?: number;
  coldStorage?: boolean;
  vehicleTypes?: string[];
  operatingHours?: string;
  govtId?: string; // Authorization proof
  villagesCovered?: string[];
}

export interface Farmer {
  id: string;
  userId: string;
  name: string;
  farmName: string;
  village: string;
  district: string;
  state: string;
  latitude: number;
  longitude: number;
  hubId: string;
  cropTypes: string[];
  farmSize: number;
  isApproved: boolean;
  phone: string;
  // Enhanced fields
  aadhaarId?: string;
  panchayat?: string;
  taluk?: string;
  farmingType?: 'organic' | 'conventional' | 'mixed';
  harvestFrequency?: 'daily' | 'weekly' | 'seasonal';
  expectedYield?: string;
  hasStorage?: boolean;
  bankAccountNumber?: string;
  upiId?: string;
}

export interface Buyer {
  id: string;
  userId: string;
  name: string;
  address: string;
  city: string;
  state: string;
  pincode: string;
  latitude: number;
  longitude: number;
  nearestHubId: string;
  // Enhanced fields
  buyerType?: 'household' | 'retailer' | 'hotel' | 'institution';
  preferredDeliverySlots?: string[];
  preferredCategories?: string[];
  avgOrderSize?: string;
  purchaseFrequency?: 'daily' | 'weekly' | 'on-demand';
  isBulkBuyer?: boolean;
  contactPerson?: string;
  paymentPreference?: 'upi' | 'cod' | 'wallet' | 'card';
  invoiceRequired?: boolean;
}

export interface Product {
  id: string;
  farmerId: string;
  farmerName: string;
  hubId: string;
  name: string;
  category: string;
  variety: string;
  quantity: number;
  unit: string;
  pricePerUnit: number;
  wholesalePrice?: number;
  minWholesaleQty?: number;
  clusterPrice?: number;
  minOrder: number;
  harvestDate: string;
  images: string[];
  description: string;
  status: ProductStatus;
}

export interface Inventory {
  id: string;
  productId: string;
  availableQty: number;
  reservedQty: number;
  soldQty: number;
  wasteQty: number;
  lastUpdated: string;
}

export interface Order {
  id: string;
  orderNumber: string;
  buyerId: string;
  buyerName: string;
  hubId: string;
  totalAmount: number;
  deliveryFee: number;
  status: OrderStatus;
  paymentStatus: PaymentStatus;
  paymentMethod: PaymentMethod;
  deliveryAddress: string;
  deliveryLat: number;
  deliveryLon: number;
  estimatedDelivery: string;
  deliveredAt?: string;
  notes?: string;
  items: OrderItem[];
  createdAt: string;
}

export interface OrderItem {
  id: string;
  orderId: string;
  productId: string;
  productName: string;
  farmerId: string;
  farmerName: string;
  quantity: number;
  pricePerUnit: number;
  totalPrice: number;
  status: OrderStatus;
}

export interface DeliveryRoute {
  id: string;
  hubId: string;
  orderId: string;
  routeSequence: number;
  estimatedDistance: number;
  estimatedTime: number;
  status: string;
}

export interface DemandForecast {
  id: string;
  hubId: string;
  productName: string;
  category: string;
  predictedDemand: number;
  confidence: number;
  forecastDate: string;
  trend: DemandTrend;
}

export interface Earning {
  id: string;
  farmerId: string;
  orderId: string;
  amount: number;
  commission: number;
  netAmount: number;
  paidAt: string;
}

export interface CartItem {
  product: Product;
  quantity: number;
}

export interface Notification {
  id: string;
  userId: string;
  title: string;
  message: string;
  type: string;
  isRead: boolean;
  createdAt: string;
}

export interface RoutePoint {
  lat: number;
  lon: number;
  label: string;
  orderId?: string;
}

export interface OptimizedRoute {
  points: RoutePoint[];
  totalDistance: number;
  estimatedTime: number;
}

export interface DeliveryAssignment {
  id: string;
  orderId: string;
  deliveryPartnerId: string;
  assignedAt: string;
  status: 'assigned' | 'picked_up' | 'delivered' | 'failed';
  estimatedTime?: string;
}
