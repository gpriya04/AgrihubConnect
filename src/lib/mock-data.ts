import {
  User, Hub, Farmer, Buyer, Product, Order, OrderItem,
  DemandForecast, Earning, Notification, Inventory, DeliveryAssignment
} from './types';

// ── Hubs ──
export const mockHubs: Hub[] = [
  {
    id: 'hub-1',
    name: 'Madurai North Hub',
    village: 'Thiruparankundram',
    district: 'Madurai',
    state: 'Tamil Nadu',
    pincode: '625005',
    latitude: 9.8885,
    longitude: 78.0844,
    maxRadius: 15,
    isActive: true,
    farmerCount: 12,
    productCount: 28,
  },
  {
    id: 'hub-2',
    name: 'Madurai South Hub',
    village: 'Usilampatti',
    district: 'Madurai',
    state: 'Tamil Nadu',
    pincode: '625532',
    latitude: 9.9680,
    longitude: 77.7860,
    maxRadius: 20,
    isActive: true,
    farmerCount: 8,
    productCount: 19,
  },
];

// ── Users ──
export const mockUsers: User[] = [
  { id: 'u1', email: 'ravi@farm.in', phone: '9876543210', role: 'farmer', name: 'Ravi Kumar', isVerified: true, isActive: true, createdAt: '2025-06-01' },
  { id: 'u2', email: 'priya@farm.in', phone: '9876543211', role: 'farmer', name: 'Priya Devi', isVerified: true, isActive: true, createdAt: '2025-06-05' },
  { id: 'u3', email: 'muthu@farm.in', phone: '9876543212', role: 'farmer', name: 'Muthu Vel', isVerified: true, isActive: true, createdAt: '2025-07-01' },
  { id: 'u4', email: 'lakshmi@farm.in', phone: '9876543213', role: 'farmer', name: 'Lakshmi Narayan', isVerified: true, isActive: true, createdAt: '2025-07-10' },
  { id: 'u5', email: 'anand@buy.in', phone: '9876543214', role: 'buyer', name: 'Anand Raj', isVerified: true, isActive: true, createdAt: '2025-08-01' },
  { id: 'u6', email: 'divya@buy.in', phone: '9876543215', role: 'buyer', name: 'Divya Sharma', isVerified: true, isActive: true, createdAt: '2025-08-05' },
  { id: 'u7', email: 'kumar@buy.in', phone: '9876543216', role: 'buyer', name: 'Kumar S', isVerified: true, isActive: true, createdAt: '2025-08-10' },
  { id: 'u8', email: 'coord1@hub.in', phone: '9876543217', role: 'coordinator', name: 'Senthil Kumar', isVerified: true, isActive: true, createdAt: '2025-05-01' },
  { id: 'u9', email: 'coord2@hub.in', phone: '9876543218', role: 'coordinator', name: 'Meena S', isVerified: true, isActive: true, createdAt: '2025-05-15' },
  { id: 'u10', email: 'admin@farmconnect.in', phone: '9876543219', role: 'admin', name: 'Admin User', isVerified: true, isActive: true, createdAt: '2025-01-01' },
  { id: 'u11', email: 'admin@agrihub.com', phone: '9876543220', role: 'admin', name: 'Platform Admin', isVerified: true, isActive: true, createdAt: '2025-01-01' },
  { id: 'u12', email: 'delivery1@logistics.in', phone: '9876543221', role: 'delivery', name: 'Ramesh Delivery', isVerified: true, isActive: true, createdAt: '2025-09-01' },
  { id: 'u13', email: 'delivery2@logistics.in', phone: '9876543222', role: 'delivery', name: 'Suresh Delivery', isVerified: true, isActive: true, createdAt: '2025-09-05' },
];

// ── Farmers ──
export const mockFarmers: Farmer[] = [
  { id: 'f1', userId: 'u1', name: 'Ravi Kumar', farmName: 'Green Valley Farm', village: 'Thiruparankundram', district: 'Madurai', state: 'Tamil Nadu', latitude: 9.8850, longitude: 78.0800, hubId: 'hub-1', cropTypes: ['Rice', 'Vegetables', 'Banana'], farmSize: 5, isApproved: true, phone: '9876543210' },
  { id: 'f2', userId: 'u2', name: 'Priya Devi', farmName: 'Sunrise Organics', village: 'Thiruparankundram', district: 'Madurai', state: 'Tamil Nadu', latitude: 9.8920, longitude: 78.0880, hubId: 'hub-1', cropTypes: ['Tomato', 'Onion', 'Chili'], farmSize: 3, isApproved: true, phone: '9876543211' },
  { id: 'f3', userId: 'u3', name: 'Muthu Vel', farmName: 'Heritage Fields', village: 'Usilampatti', district: 'Madurai', state: 'Tamil Nadu', latitude: 9.9700, longitude: 77.7900, hubId: 'hub-2', cropTypes: ['Mango', 'Coconut', 'Sugarcane'], farmSize: 8, isApproved: true, phone: '9876543212' },
  { id: 'f4', userId: 'u4', name: 'Lakshmi Narayan', farmName: 'Golden Harvest', village: 'Usilampatti', district: 'Madurai', state: 'Tamil Nadu', latitude: 9.9650, longitude: 77.7820, hubId: 'hub-2', cropTypes: ['Turmeric', 'Ginger', 'Pepper'], farmSize: 4, isApproved: false, phone: '9876543213' },
];

// ── Buyers ──
export const mockBuyers: Buyer[] = [
  { id: 'b1', userId: 'u5', name: 'Anand Raj', address: '12, Anna Nagar, Madurai', city: 'Madurai', state: 'Tamil Nadu', pincode: '625020', latitude: 9.9250, longitude: 78.1200, nearestHubId: 'hub-1' },
  { id: 'b2', userId: 'u6', name: 'Divya Sharma', address: '56, KK Nagar, Madurai', city: 'Madurai', state: 'Tamil Nadu', pincode: '625018', latitude: 9.9100, longitude: 78.0900, nearestHubId: 'hub-1' },
  { id: 'b3', userId: 'u7', name: 'Kumar S', address: '89, Main Road, Usilampatti', city: 'Usilampatti', state: 'Tamil Nadu', pincode: '625532', latitude: 9.9750, longitude: 77.7950, nearestHubId: 'hub-2' },
];

// ── Product Images (emoji placeholders for categories) ──
const productImages: Record<string, string> = {
  'Rice': '🌾',
  'Vegetables': '🥬',
  'Fruits': '🍎',
  'Spices': '🌶️',
  'Grains': '🌾',
};

// ── Products ──
export const mockProducts: Product[] = [
  { id: 'p1', farmerId: 'f1', farmerName: 'Ravi Kumar', hubId: 'hub-1', name: 'Organic Basmati Rice', category: 'Rice', variety: 'Basmati', quantity: 500, unit: 'kg', pricePerUnit: 85, wholesalePrice: 75, minWholesaleQty: 10, clusterPrice: 82, minOrder: 5, harvestDate: '2026-01-15', images: [], description: 'Premium organic basmati rice grown without pesticides. Aged 6 months for best aroma.', status: 'active' },
  { id: 'p2', farmerId: 'f1', farmerName: 'Ravi Kumar', hubId: 'hub-1', name: 'Fresh Banana (Nendran)', category: 'Fruits', variety: 'Nendran', quantity: 200, unit: 'kg', pricePerUnit: 45, clusterPrice: 42, minOrder: 2, harvestDate: '2026-02-01', images: [], description: 'Farm-fresh Nendran bananas, perfect for chips or cooking.', status: 'active' },
  { id: 'p3', farmerId: 'f1', farmerName: 'Ravi Kumar', hubId: 'hub-1', name: 'Drumstick (Moringa)', category: 'Vegetables', variety: 'Moringa', quantity: 100, unit: 'kg', pricePerUnit: 60, minOrder: 1, harvestDate: '2026-02-03', images: [], description: 'Fresh moringa drumsticks from our organic farm.', status: 'active' },
  { id: 'p4', farmerId: 'f2', farmerName: 'Priya Devi', hubId: 'hub-1', name: 'Fresh Tomatoes', category: 'Vegetables', variety: 'Hybrid', quantity: 300, unit: 'kg', pricePerUnit: 30, wholesalePrice: 24, minWholesaleQty: 10, clusterPrice: 28, minOrder: 2, harvestDate: '2026-02-05', images: [], description: 'Vine-ripened tomatoes, deep red and juicy. Harvested daily.', status: 'active' },
  { id: 'p5', farmerId: 'f2', farmerName: 'Priya Devi', hubId: 'hub-1', name: 'Red Onions', category: 'Vegetables', variety: 'Bellary', quantity: 400, unit: 'kg', pricePerUnit: 35, clusterPrice: 33, minOrder: 3, harvestDate: '2026-02-04', images: [], description: 'Large, fresh red onions. No cold storage, straight from the farm.', status: 'active' },
  { id: 'p6', farmerId: 'f2', farmerName: 'Priya Devi', hubId: 'hub-1', name: 'Green Chili', category: 'Spices', variety: 'Guntur', quantity: 50, unit: 'kg', pricePerUnit: 80, minOrder: 0.5, harvestDate: '2026-02-06', images: [], description: 'Spicy green chilies, fresh from the field. Perfect heat level.', status: 'active' },
  { id: 'p7', farmerId: 'f3', farmerName: 'Muthu Vel', hubId: 'hub-2', name: 'Alphonso Mango', category: 'Fruits', variety: 'Alphonso', quantity: 150, unit: 'kg', pricePerUnit: 200, clusterPrice: 190, minOrder: 2, harvestDate: '2026-02-10', images: [], description: 'Premium Alphonso mangoes, naturally ripened. Sweet and aromatic.', status: 'active' },
  { id: 'p8', farmerId: 'f3', farmerName: 'Muthu Vel', hubId: 'hub-2', name: 'Fresh Coconut', category: 'Fruits', variety: 'Tender', quantity: 500, unit: 'pieces', pricePerUnit: 35, clusterPrice: 32, minOrder: 5, harvestDate: '2026-02-07', images: [], description: 'Fresh tender coconuts with sweet water. Harvested same day.', status: 'active' },
  { id: 'p9', farmerId: 'f3', farmerName: 'Muthu Vel', hubId: 'hub-2', name: 'Jaggery (Palm)', category: 'Grains', variety: 'Palm', quantity: 100, unit: 'kg', pricePerUnit: 120, minOrder: 1, harvestDate: '2026-01-20', images: [], description: 'Traditional palm jaggery, hand-made with no chemicals.', status: 'active' },
  { id: 'p10', farmerId: 'f3', farmerName: 'Muthu Vel', hubId: 'hub-2', name: 'Sugarcane Juice', category: 'Fruits', variety: 'Fresh', quantity: 200, unit: 'liters', pricePerUnit: 25, minOrder: 2, harvestDate: '2026-02-08', images: [], description: 'Fresh sugarcane juice, pressed and bottled daily.', status: 'active' },
  { id: 'p11', farmerId: 'f1', farmerName: 'Ravi Kumar', hubId: 'hub-1', name: 'Curry Leaves', category: 'Spices', variety: 'Native', quantity: 30, unit: 'bunches', pricePerUnit: 10, minOrder: 3, harvestDate: '2026-02-08', images: [], description: 'Aromatic curry leaves from our backyard garden.', status: 'active' },
  { id: 'p12', farmerId: 'f2', farmerName: 'Priya Devi', hubId: 'hub-1', name: 'Lady Finger (Okra)', category: 'Vegetables', variety: 'Native', quantity: 80, unit: 'kg', pricePerUnit: 40, minOrder: 1, harvestDate: '2026-02-07', images: [], description: 'Fresh tender okra, no pesticides used.', status: 'active' },
];

// ── Orders ──
export const mockOrders: Order[] = [
  {
    id: 'o1', orderNumber: 'FC-2026-001', buyerId: 'b1', buyerName: 'Anand Raj', hubId: 'hub-1',
    totalAmount: 710, deliveryFee: 35, status: 'delivered', paymentStatus: 'completed', paymentMethod: 'upi',
    deliveryAddress: '12, Anna Nagar, Madurai', deliveryLat: 9.9250, deliveryLon: 78.1200,
    estimatedDelivery: '2026-02-02', deliveredAt: '2026-02-02',
    items: [
      { id: 'oi1', orderId: 'o1', productId: 'p1', productName: 'Organic Basmati Rice', farmerId: 'f1', farmerName: 'Ravi Kumar', quantity: 5, pricePerUnit: 85, totalPrice: 425, status: 'delivered' },
      { id: 'oi2', orderId: 'o1', productId: 'p4', productName: 'Fresh Tomatoes', farmerId: 'f2', farmerName: 'Priya Devi', quantity: 5, pricePerUnit: 30, totalPrice: 150, status: 'delivered' },
      { id: 'oi3', orderId: 'o1', productId: 'p5', productName: 'Red Onions', farmerId: 'f2', farmerName: 'Priya Devi', quantity: 3, pricePerUnit: 35, totalPrice: 105, status: 'delivered' },
    ],
    createdAt: '2026-02-01',
  },
  {
    id: 'o2', orderNumber: 'FC-2026-002', buyerId: 'b2', buyerName: 'Divya Sharma', hubId: 'hub-1',
    totalAmount: 470, deliveryFee: 20, status: 'in_transit', paymentStatus: 'completed', paymentMethod: 'card',
    deliveryAddress: '56, KK Nagar, Madurai', deliveryLat: 9.9100, deliveryLon: 78.0900,
    estimatedDelivery: '2026-02-08',
    items: [
      { id: 'oi4', orderId: 'o2', productId: 'p2', productName: 'Fresh Banana (Nendran)', farmerId: 'f1', farmerName: 'Ravi Kumar', quantity: 4, pricePerUnit: 45, totalPrice: 180, status: 'in_transit' },
      { id: 'oi5', orderId: 'o2', productId: 'p6', productName: 'Green Chili', farmerId: 'f2', farmerName: 'Priya Devi', quantity: 2, pricePerUnit: 80, totalPrice: 160, status: 'in_transit' },
      { id: 'oi6', orderId: 'o2', productId: 'p12', productName: 'Lady Finger (Okra)', farmerId: 'f2', farmerName: 'Priya Devi', quantity: 3, pricePerUnit: 40, totalPrice: 120, status: 'in_transit' },
    ],
    createdAt: '2026-02-06',
  },
  {
    id: 'o3', orderNumber: 'FC-2026-003', buyerId: 'b1', buyerName: 'Anand Raj', hubId: 'hub-1',
    totalAmount: 245, deliveryFee: 35, status: 'pending', paymentStatus: 'pending', paymentMethod: 'upi',
    deliveryAddress: '12, Anna Nagar, Madurai', deliveryLat: 9.9250, deliveryLon: 78.1200,
    estimatedDelivery: '2026-02-10',
    items: [
      { id: 'oi7', orderId: 'o3', productId: 'p3', productName: 'Drumstick (Moringa)', farmerId: 'f1', farmerName: 'Ravi Kumar', quantity: 2, pricePerUnit: 60, totalPrice: 120, status: 'pending' },
      { id: 'oi8', orderId: 'o3', productId: 'p11', productName: 'Curry Leaves', farmerId: 'f1', farmerName: 'Ravi Kumar', quantity: 5, pricePerUnit: 10, totalPrice: 50, status: 'pending' },
    ],
    createdAt: '2026-02-08',
  },
  {
    id: 'o4', orderNumber: 'FC-2026-004', buyerId: 'b3', buyerName: 'Kumar S', hubId: 'hub-2',
    totalAmount: 825, deliveryFee: 20, status: 'accepted', paymentStatus: 'completed', paymentMethod: 'wallet',
    deliveryAddress: '89, Main Road, Usilampatti', deliveryLat: 9.9750, deliveryLon: 77.7950,
    estimatedDelivery: '2026-02-09',
    items: [
      { id: 'oi9', orderId: 'o4', productId: 'p7', productName: 'Alphonso Mango', farmerId: 'f3', farmerName: 'Muthu Vel', quantity: 3, pricePerUnit: 200, totalPrice: 600, status: 'accepted' },
      { id: 'oi10', orderId: 'o4', productId: 'p8', productName: 'Fresh Coconut', farmerId: 'f3', farmerName: 'Muthu Vel', quantity: 5, pricePerUnit: 35, totalPrice: 175, status: 'accepted' },
    ],
    createdAt: '2026-02-07',
  },
  {
    id: 'o5', orderNumber: 'FC-2026-005', buyerId: 'b3', buyerName: 'Kumar S', hubId: 'hub-2',
    totalAmount: 420, deliveryFee: 20, status: 'delivered', paymentStatus: 'completed', paymentMethod: 'upi',
    deliveryAddress: '89, Main Road, Usilampatti', deliveryLat: 9.9750, deliveryLon: 77.7950,
    estimatedDelivery: '2026-01-30', deliveredAt: '2026-01-30',
    items: [
      { id: 'oi11', orderId: 'o5', productId: 'p9', productName: 'Jaggery (Palm)', farmerId: 'f3', farmerName: 'Muthu Vel', quantity: 2, pricePerUnit: 120, totalPrice: 240, status: 'delivered' },
      { id: 'oi12', orderId: 'o5', productId: 'p10', productName: 'Sugarcane Juice', farmerId: 'f3', farmerName: 'Muthu Vel', quantity: 5, pricePerUnit: 25, totalPrice: 125, status: 'delivered' },
    ],
    createdAt: '2026-01-28',
  },
];

// ── Demand Forecasts ──
export const mockForecasts: DemandForecast[] = [
  { id: 'df1', hubId: 'hub-1', productName: 'Organic Basmati Rice', category: 'Rice', predictedDemand: 45, confidence: 0.85, forecastDate: '2026-02-08', trend: 'increasing' },
  { id: 'df2', hubId: 'hub-1', productName: 'Fresh Tomatoes', category: 'Vegetables', predictedDemand: 60, confidence: 0.92, forecastDate: '2026-02-08', trend: 'stable' },
  { id: 'df3', hubId: 'hub-1', productName: 'Red Onions', category: 'Vegetables', predictedDemand: 35, confidence: 0.78, forecastDate: '2026-02-08', trend: 'decreasing' },
  { id: 'df4', hubId: 'hub-2', productName: 'Alphonso Mango', category: 'Fruits', predictedDemand: 80, confidence: 0.88, forecastDate: '2026-02-08', trend: 'increasing' },
  { id: 'df5', hubId: 'hub-2', productName: 'Fresh Coconut', category: 'Fruits', predictedDemand: 55, confidence: 0.91, forecastDate: '2026-02-08', trend: 'stable' },
];

// ── Earnings ──
export const mockEarnings: Earning[] = [
  { id: 'e1', farmerId: 'f1', orderId: 'o1', amount: 425, commission: 21.25, netAmount: 403.75, paidAt: '2026-02-03' },
  { id: 'e2', farmerId: 'f2', orderId: 'o1', amount: 255, commission: 12.75, netAmount: 242.25, paidAt: '2026-02-03' },
  { id: 'e3', farmerId: 'f1', orderId: 'o2', amount: 180, commission: 9, netAmount: 171, paidAt: '2026-02-07' },
  { id: 'e4', farmerId: 'f2', orderId: 'o2', amount: 280, commission: 14, netAmount: 266, paidAt: '2026-02-07' },
  { id: 'e5', farmerId: 'f3', orderId: 'o5', amount: 365, commission: 18.25, netAmount: 346.75, paidAt: '2026-01-31' },
];

// ── Notifications ──
export const mockNotifications: Notification[] = [
  { id: 'n1', userId: 'u1', title: 'New Order Received', message: 'You have a new order for Organic Basmati Rice (5 kg)', type: 'order', isRead: false, createdAt: '2026-02-08T10:30:00' },
  { id: 'n2', userId: 'u1', title: 'Payment Received', message: '₹403.75 credited to your account for order FC-2026-001', type: 'payment', isRead: true, createdAt: '2026-02-03T14:00:00' },
  { id: 'n3', userId: 'u5', title: 'Order Delivered', message: 'Your order FC-2026-001 has been delivered successfully', type: 'delivery', isRead: true, createdAt: '2026-02-02T16:00:00' },
  { id: 'n4', userId: 'u8', title: 'Farmer Application', message: 'Lakshmi Narayan has applied to join the hub', type: 'application', isRead: false, createdAt: '2026-02-07T09:00:00' },
  { id: 'n5', userId: 'u5', title: 'Low Stock Alert', message: 'Drumstick (Moringa) is running low. Order now!', type: 'alert', isRead: false, createdAt: '2026-02-08T08:00:00' },
];

// ── Inventory ──
export const mockInventory: Inventory[] = [
  { id: 'inv1', productId: 'p1', availableQty: 485, reservedQty: 10, soldQty: 5, wasteQty: 0, lastUpdated: '2026-02-08' },
  { id: 'inv2', productId: 'p2', availableQty: 192, reservedQty: 4, soldQty: 4, wasteQty: 0, lastUpdated: '2026-02-08' },
  { id: 'inv3', productId: 'p3', availableQty: 96, reservedQty: 2, soldQty: 2, wasteQty: 0, lastUpdated: '2026-02-08' },
  { id: 'inv4', productId: 'p4', availableQty: 285, reservedQty: 10, soldQty: 5, wasteQty: 0, lastUpdated: '2026-02-08' },
  { id: 'inv5', productId: 'p5', availableQty: 394, reservedQty: 3, soldQty: 3, wasteQty: 0, lastUpdated: '2026-02-08' },
  { id: 'inv6', productId: 'p6', availableQty: 46, reservedQty: 2, soldQty: 2, wasteQty: 0, lastUpdated: '2026-02-08' },
  { id: 'inv7', productId: 'p7', availableQty: 144, reservedQty: 3, soldQty: 3, wasteQty: 0, lastUpdated: '2026-02-08' },
  { id: 'inv8', productId: 'p8', availableQty: 490, reservedQty: 5, soldQty: 5, wasteQty: 0, lastUpdated: '2026-02-08' },
  { id: 'inv9', productId: 'p9', availableQty: 96, reservedQty: 2, soldQty: 2, wasteQty: 0, lastUpdated: '2026-02-08' },
  { id: 'inv10', productId: 'p10', availableQty: 190, reservedQty: 5, soldQty: 5, wasteQty: 0, lastUpdated: '2026-02-08' },
  { id: 'inv11', productId: 'p11', availableQty: 20, reservedQty: 5, soldQty: 5, wasteQty: 0, lastUpdated: '2026-02-08' },
  { id: 'inv12', productId: 'p12', availableQty: 74, reservedQty: 3, soldQty: 3, wasteQty: 0, lastUpdated: '2026-02-08' },
];

// Category emoji map for product cards
export const categoryEmojis: Record<string, string> = {
  Rice: '🌾',
  Vegetables: '🥬',
  Fruits: '🍎',
  Spices: '🌶️',
  Grains: '🌿',
};

// Demo credentials
export const demoCredentials = [
  { role: 'Farmer', email: 'ravi@farm.in', password: 'demo123', name: 'Ravi Kumar' },
  { role: 'Buyer', email: 'anand@buy.in', password: 'demo123', name: 'Anand Raj' },
  { role: 'Hub Coordinator', email: 'coord1@hub.in', password: 'demo123', name: 'Senthil Kumar' },
  { role: 'Admin', email: 'admin@farmconnect.in', password: 'demo123', name: 'Admin User' },
  { role: 'Admin', email: 'admin@agrihub.com', password: 'Admin@123', name: 'Platform Admin' },
  { role: 'Delivery Partner', email: 'delivery1@logistics.in', password: 'demo123', name: 'Ramesh Delivery' },
];

// ── Delivery Assignments ──
export const mockDeliveryAssignments: DeliveryAssignment[] = [
  { id: 'da1', orderId: 'o1', deliveryPartnerId: 'u12', assignedAt: '2026-02-02T09:00:00', status: 'delivered', estimatedTime: '30 mins' },
  { id: 'da2', orderId: 'o2', deliveryPartnerId: 'u12', assignedAt: '2026-02-08T10:00:00', status: 'picked_up', estimatedTime: '45 mins' },
];

