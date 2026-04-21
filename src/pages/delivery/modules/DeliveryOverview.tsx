import { useAuth } from '@/contexts/AuthContext';
import { useStore } from '@/contexts/StoreContext';
import { Package, Truck, Clock, CheckCircle, MapPin } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useNavigate } from 'react-router-dom';

export default function DeliveryOverview() {
    const { user } = useAuth();
    const { deliveryAssignments, orders, hubs } = useStore();
    const navigate = useNavigate();

    // Filter assignments for current user
    // For demo purposes, if no user or no assignments found, we might fallback or show empty
    const myAssignments = deliveryAssignments.filter(da => da.deliveryPartnerId === user?.id);

    const pendingPickups = myAssignments.filter(da => da.status === 'assigned').length;
    const inTransit = myAssignments.filter(da => ['picked_up', 'in_transit'].includes(da.status)).length;
    const delivered = myAssignments.filter(da => da.status === 'delivered').length;

    // Get current active assignment (first one that is assigned or in_transit)
    const currentAssignment = myAssignments.find(da => ['assigned', 'picked_up', 'in_transit'].includes(da.status));
    const currentOrder = currentAssignment ? orders.find(o => o.id === currentAssignment.orderId) : null;
    const currentHub = currentOrder ? hubs.find(h => h.id === currentOrder.hubId) : null;

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-3xl font-bold">Delivery Dashboard</h1>
                <p className="text-muted-foreground">Welcome back, {user?.name}. You have {pendingPickups + inTransit} active assignments today.</p>
            </div>

            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Pending Pickups</CardTitle>
                        <Package className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{pendingPickups}</div>
                        <p className="text-xs text-muted-foreground">Nearby Hubs</p>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">In Transit</CardTitle>
                        <Truck className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{inTransit}</div>
                        <p className="text-xs text-muted-foreground">Active Deliveries</p>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Delivered Today</CardTitle>
                        <CheckCircle className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{delivered}</div>
                        <p className="text-xs text-muted-foreground">Completed</p>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Avg. Time</CardTitle>
                        <Clock className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">38m</div>
                        <p className="text-xs text-muted-foreground">-5m from last week</p>
                    </CardContent>
                </Card>
            </div>

            <div className="grid gap-6 md:grid-cols-2">
                <Card className="col-span-1">
                    <CardHeader>
                        <CardTitle>Current Assignment</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        {currentOrder ? (
                            <>
                                <div className="flex items-center gap-4 p-4 border rounded-lg bg-primary/5">
                                    <Truck className="h-8 w-8 text-primary" />
                                    <div className="flex-1">
                                        <div className="flex justify-between items-start">
                                            <div>
                                                <h4 className="font-semibold">Order #{currentOrder.orderNumber}</h4>
                                                <p className="text-sm text-muted-foreground">
                                                    {currentAssignment?.status === 'assigned' ? 'Ready for Pickup' : 'In Transit'} • {currentAssignment?.estimatedTime || '30 mins'}
                                                </p>
                                            </div>
                                            <span className="px-2 py-1 bg-primary/10 text-primary text-xs rounded-full font-medium">
                                                High Priority
                                            </span>
                                        </div>
                                    </div>
                                </div>

                                <div className="space-y-3">
                                    <div className="flex gap-3">
                                        <div className="flex flex-col items-center">
                                            <div className="w-2 h-2 rounded-full bg-primary" />
                                            <div className="w-0.5 h-10 bg-border" />
                                            <MapPin className="h-4 w-4 text-primary" />
                                        </div>
                                        <div className="flex-1 space-y-4">
                                            <div>
                                                <div>
                                                    <p className="text-xs text-muted-foreground font-medium uppercase">Pickup</p>
                                                    <p className="text-sm font-semibold">{currentHub?.name || 'Loading Hub...'}</p>
                                                    <p className="text-xs text-muted-foreground">{currentHub ? `${currentHub.village}, ${currentHub.district}` : ''}</p>
                                                </div>
                                            </div>
                                            <div>
                                                <p className="text-xs text-muted-foreground font-medium uppercase">Dropoff</p>
                                                <p className="text-sm font-semibold">{currentOrder.buyerName}</p>
                                                <p className="text-xs text-muted-foreground">{currentOrder.deliveryAddress}</p>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                <div className="flex gap-2">
                                    <Button className="flex-1" onClick={() => navigate('/delivery/map')}>View Route</Button>
                                    <Button variant="outline" className="flex-1">Update Status</Button>
                                </div>
                            </>
                        ) : (
                            <div className="text-center py-8 text-muted-foreground">
                                <Truck className="h-12 w-12 mx-auto mb-2 opacity-20" />
                                <p>No active assignments right now.</p>
                            </div>
                        )}
                    </CardContent>
                </Card>

                <Card className="col-span-1">
                    <CardHeader>
                        <CardTitle>Recent Activity</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="space-y-8">
                            {[
                                { title: "Delivered Order #FC-2026-001", time: "2 hours ago", icon: CheckCircle, color: "text-green-500" },
                                { title: "Picked up Order #FC-2026-002", time: "4 hours ago", icon: Truck, color: "text-primary" },
                                { title: "Assigned Order #FC-2026-002", time: "5 hours ago", icon: Package, color: "text-blue-500" },
                                { title: "Shift Started", time: "6 hours ago", icon: Clock, color: "text-muted-foreground" }
                            ].map((item, i) => (
                                <div key={i} className="flex items-center gap-4">
                                    <item.icon className={`h-4 w-4 ${item.color}`} />
                                    <div className="flex-1 space-y-1">
                                        <p className="text-sm font-medium leading-none">{item.title}</p>
                                        <p className="text-xs text-muted-foreground">{item.time}</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}
