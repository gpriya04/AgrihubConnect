import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import {
    User, Hub, Farmer, Buyer, Product, Order, Inventory,
    DeliveryAssignment, Notification, DemandForecast, Earning
} from '@/lib/types';
import {
    mockUsers, mockHubs, mockFarmers, mockBuyers, mockProducts,
    mockOrders, mockInventory, mockDeliveryAssignments, mockNotifications,
    mockForecasts, mockEarnings
} from '@/lib/mock-data';

interface StoreContextType {
    users: User[];
    hubs: Hub[];
    farmers: Farmer[];
    buyers: Buyer[];
    products: Product[];
    orders: Order[];
    inventory: Inventory[];
    deliveryAssignments: DeliveryAssignment[];
    notifications: Notification[];
    forecasts: DemandForecast[];
    earnings: Earning[];

    // Actions
    addProduct: (product: Product) => void;
    updateProduct: (product: Product) => void;
    deleteProduct: (productId: string) => void;
    addOrder: (order: Order) => void;
    updateOrderStatus: (orderId: string, status: Order['status']) => void;
    assignDelivery: (assignment: DeliveryAssignment) => void;
    updateInventory: (productId: string, quantity: number) => void;
    addNotification: (notification: Notification) => void;
    markAsRead: (notificationId: string) => void;
    markAllAsRead: (userId: string) => void;
    addUser: (user: User) => void;
    updateUser: (user: User) => void;
    deleteUser: (userId: string) => void;
    addFarmer: (farmer: Farmer) => void;
    addBuyer: (buyer: Buyer) => void;
    addHub: (hub: Hub) => void;
    updateHub: (hub: Hub) => void;
    deleteHub: (hubId: string) => void;
    acceptOrder: (orderId: string) => void;
    rejectOrder: (orderId: string) => void;
}

const StoreContext = createContext<StoreContextType | undefined>(undefined);

export function StoreProvider({ children }: { children: ReactNode }) {
    // Helper for safe parsing
    const safeParse = <T,>(key: string, fallback: T): T => {
        try {
            const saved = localStorage.getItem(key);
            return saved ? JSON.parse(saved) : fallback;
        } catch (error) {
            console.error(`Error parsing ${key} from localStorage:`, error);
            return fallback;
        }
    };

    // Initialize state with mock data or localStorage
    const [users, setUsers] = useState<User[]>(() => safeParse('agrihub_users', mockUsers));
    const [hubs, setHubs] = useState<Hub[]>(() => safeParse('agrihub_hubs', mockHubs));
    const [farmers, setFarmers] = useState<Farmer[]>(() => safeParse('agrihub_farmers', mockFarmers));
    const [buyers, setBuyers] = useState<Buyer[]>(() => safeParse('agrihub_buyers', mockBuyers));
    const [products, setProducts] = useState<Product[]>(() => safeParse('agrihub_products', mockProducts));
    const [orders, setOrders] = useState<Order[]>(() => safeParse('agrihub_orders', mockOrders));
    const [inventory, setInventory] = useState<Inventory[]>(() => safeParse('agrihub_inventory', mockInventory));
    const [deliveryAssignments, setDeliveryAssignments] = useState<DeliveryAssignment[]>(() => safeParse('agrihub_delivery_assignments', mockDeliveryAssignments));
    const [notifications, setNotifications] = useState<Notification[]>(() => safeParse('agrihub_notifications', mockNotifications));
    const [forecasts, setForecasts] = useState<DemandForecast[]>(() => safeParse('agrihub_forecasts', mockForecasts));
    const [earnings, setEarnings] = useState<Earning[]>(() => safeParse('agrihub_earnings', mockEarnings));

    // Persist to localStorage whenever state changes
    useEffect(() => localStorage.setItem('agrihub_users', JSON.stringify(users)), [users]);
    useEffect(() => localStorage.setItem('agrihub_hubs', JSON.stringify(hubs)), [hubs]);
    useEffect(() => localStorage.setItem('agrihub_farmers', JSON.stringify(farmers)), [farmers]);
    useEffect(() => localStorage.setItem('agrihub_buyers', JSON.stringify(buyers)), [buyers]);
    useEffect(() => localStorage.setItem('agrihub_products', JSON.stringify(products)), [products]);
    useEffect(() => localStorage.setItem('agrihub_orders', JSON.stringify(orders)), [orders]);
    useEffect(() => localStorage.setItem('agrihub_inventory', JSON.stringify(inventory)), [inventory]);
    useEffect(() => localStorage.setItem('agrihub_delivery_assignments', JSON.stringify(deliveryAssignments)), [deliveryAssignments]);
    useEffect(() => localStorage.setItem('agrihub_notifications', JSON.stringify(notifications)), [notifications]);
    useEffect(() => localStorage.setItem('agrihub_forecasts', JSON.stringify(forecasts)), [forecasts]);
    useEffect(() => localStorage.setItem('agrihub_earnings', JSON.stringify(earnings)), [earnings]);

    // Actions
    const addProduct = (product: Product) => {
        setProducts(prev => [...prev, product]);
    };

    const updateProduct = (updatedProduct: Product) => {
        setProducts(prev => prev.map(p => p.id === updatedProduct.id ? updatedProduct : p));
    };

    const deleteProduct = (productId: string) => {
        setProducts(prev => prev.filter(p => p.id !== productId));
    };

    const addOrder = (order: Order) => {
        setOrders(prev => [order, ...prev]);
        // Inventory Reservation (Soft Lock)
        setInventory(prev => {
            const newInv = [...prev];
            order.items.forEach(item => {
                const idx = newInv.findIndex(inv => inv.productId === item.productId);
                if (idx !== -1) {
                    newInv[idx] = {
                        ...newInv[idx],
                        availableQty: Math.max(0, newInv[idx].availableQty - item.quantity),
                        reservedQty: (newInv[idx].reservedQty || 0) + item.quantity
                    };
                }
            });
            return newInv;
        });
    };

    const acceptOrder = (orderId: string) => {
        // Find order to get items
        const order = orders.find(o => o.id === orderId);
        if (!order) return;

        updateOrderStatus(orderId, 'accepted');

        // Finalize Inventory (Deduct from Reserved, Add to Sold)
        setInventory(prev => {
            const newInv = [...prev];
            order.items.forEach(item => {
                const idx = newInv.findIndex(inv => inv.productId === item.productId);
                if (idx !== -1) {
                    newInv[idx] = {
                        ...newInv[idx],
                        reservedQty: Math.max(0, (newInv[idx].reservedQty || 0) - item.quantity),
                        soldQty: (newInv[idx].soldQty || 0) + item.quantity
                    };
                }
            });
            return newInv;
        });
    };

    const rejectOrder = (orderId: string) => {
        const order = orders.find(o => o.id === orderId);
        if (!order) return;

        updateOrderStatus(orderId, 'rejected');

        // Release Inventory (Deduct from Reserved, Add back to Available)
        setInventory(prev => {
            const newInv = [...prev];
            order.items.forEach(item => {
                const idx = newInv.findIndex(inv => inv.productId === item.productId);
                if (idx !== -1) {
                    newInv[idx] = {
                        ...newInv[idx],
                        availableQty: newInv[idx].availableQty + item.quantity,
                        reservedQty: Math.max(0, (newInv[idx].reservedQty || 0) - item.quantity)
                    };
                }
            });
            return newInv;
        });
    };

    const updateOrderStatus = (orderId: string, status: Order['status']) => {
        setOrders(prev => prev.map(o => o.id === orderId ? { ...o, status } : o));
    };

    const assignDelivery = (assignment: DeliveryAssignment) => {
        setDeliveryAssignments(prev => [...prev, assignment]);
    };

    const updateInventory = (productId: string, quantity: number) => {
        setInventory(prev => {
            const existing = prev.find(inv => inv.productId === productId);
            if (existing) {
                return prev.map(inv => inv.productId === productId ? { ...inv, availableQty: quantity, lastUpdated: new Date().toISOString() } : inv);
            }
            // If not exists, create new inventory record
            return [...prev, {
                id: `inv-${Date.now()}`,
                productId,
                availableQty: quantity,
                reservedQty: 0,
                soldQty: 0,
                wasteQty: 0,
                lastUpdated: new Date().toISOString()
            }];
        });
    };

    const addNotification = (notification: Notification) => {
        setNotifications(prev => [notification, ...prev]);
    };

    const markAsRead = (notificationId: string) => {
        setNotifications(prev =>
            prev.map(n => n.id === notificationId ? { ...n, isRead: true } : n)
        );
    };

    const markAllAsRead = (userId: string) => {
        setNotifications(prev =>
            prev.map(n => n.userId === userId ? { ...n, isRead: true } : n)
        );
    };

    const addUser = (user: User) => {
        setUsers(prev => [...prev, user]);
    };

    const updateUser = (updatedUser: User) => {
        setUsers(prev => prev.map(u => u.id === updatedUser.id ? updatedUser : u));
    };

    const deleteUser = (userId: string) => {
        setUsers(prev => prev.filter(u => u.id !== userId));
    };

    const addFarmer = (farmer: Farmer) => {
        setFarmers(prev => [...prev, farmer]);
    };

    const addBuyer = (buyer: Buyer) => {
        setBuyers(prev => [...prev, buyer]);
    };

    const addHub = (hub: Hub) => {
        setHubs(prev => [...prev, hub]);
    };

    const updateHub = (updatedHub: Hub) => {
        setHubs(prev => prev.map(h => h.id === updatedHub.id ? updatedHub : h));
    };

    const deleteHub = (hubId: string) => {
        setHubs(prev => prev.filter(h => h.id !== hubId));
    };

    return (
        <StoreContext.Provider value={{
            users, hubs, farmers, buyers, products, orders, inventory, deliveryAssignments, notifications, forecasts, earnings,
            addProduct, updateProduct, deleteProduct, addOrder, updateOrderStatus, assignDelivery, updateInventory, addNotification,
            markAsRead, markAllAsRead,
            addUser, updateUser, deleteUser, addFarmer, addBuyer, addHub, updateHub, deleteHub, acceptOrder, rejectOrder
        }}>
            {children}
        </StoreContext.Provider>
    );
}

export function useStore() {
    const context = useContext(StoreContext);
    if (context === undefined) {
        throw new Error('useStore must be used within a StoreProvider');
    }
    return context;
}
