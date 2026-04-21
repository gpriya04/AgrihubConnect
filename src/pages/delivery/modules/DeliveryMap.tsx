import { useAuth } from '@/contexts/AuthContext';
import { useStore } from '@/contexts/StoreContext';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { MapPin, Navigation, Phone, User } from 'lucide-react';
import { Badge } from '@/components/ui/badge';

export default function DeliveryMap() {
    const { user } = useAuth();
    const { deliveryAssignments, orders, hubs, buyers } = useStore();

    // Find the current active assignment
    const currentAssignment = deliveryAssignments.find(da =>
        da.deliveryPartnerId === user?.id &&
        ['assigned', 'picked_up', 'in_transit'].includes(da.status)
    );

    if (!currentAssignment) {
        return (
            <div className="flex flex-col items-center justify-center h-[60vh] text-center">
                <MapPin className="h-16 w-16 text-muted-foreground/30 mb-4" />
                <h2 className="text-2xl font-bold mb-2">No Active Route</h2>
                <p className="text-muted-foreground">You don't have any active delivery assignments at the moment.</p>
            </div>
        );
    }

    const order = orders.find(o => o.id === currentAssignment.orderId);
    const hub = hubs.find(h => h.id === order?.hubId);
    // Find buyer details using buyerId from order. Note: orders have buyerId. But mock-data buyers have userId too.
    // The order.buyerId refers to the 'b1' id in mockBuyers.
    const buyer = buyers.find(b => b.id === order?.buyerId);

    if (!order || !hub || !buyer) {
        return <div>Error loading route details. Missing data.</div>;
    }

    // Google Maps Direction Link
    const gmapsLink = `https://www.google.com/maps/dir/?api=1&origin=${hub.latitude},${hub.longitude}&destination=${buyer.latitude},${buyer.longitude}`;

    // Static map placeholder (in a real app, use Google Maps Embed API or Leaflet)
    // Using a generic map image source for visual
    const mapImage = "https://images.unsplash.com/photo-1524661135-423995f22d0b?ixlib=rb-4.0.3&auto=format&fit=crop&w=1748&q=80";

    return (
        <div className="h-[calc(100vh-8rem)] flex flex-col gap-4">
            <div className="flex justify-between items-center">
                <h1 className="text-2xl font-bold">Current Route</h1>
                <Badge variant={currentAssignment.status === 'assigned' ? 'outline' : 'default'} className="text-base py-1 px-3">
                    {currentAssignment.status === 'assigned' ? 'Pickup Pending' : 'In Transit'}
                </Badge>
            </div>

            <div className="grid lg:grid-cols-3 gap-6 flex-1 min-h-0">
                {/* Left: Stop Details */}
                <div className="lg:col-span-1 space-y-4 overflow-y-auto pr-2">
                    {/* Pickup Card */}
                    <Card className="border-l-4 border-l-blue-500">
                        <CardHeader className="pb-2">
                            <p className="text-xs font-bold text-blue-500 uppercase tracking-wide">START: PICKUP</p>
                            <CardTitle className="text-lg">{hub.name}</CardTitle>
                        </CardHeader>
                        <CardContent className="text-sm space-y-2">
                            <div className="flex items-start gap-2">
                                <MapPin className="h-4 w-4 mt-0.5 text-muted-foreground" />
                                <div>
                                    <p>{hub.village}, {hub.district}</p>
                                    <p className="text-muted-foreground">{hub.state} - {hub.pincode}</p>
                                </div>
                            </div>
                            <div className="flex items-center gap-2 pt-2">
                                <Button size="sm" variant="outline" className="w-full" asChild>
                                    <a href={`tel:9876543210`}>
                                        <Phone className="h-3 w-3 mr-2" />
                                        Call Hub
                                    </a>
                                </Button>
                            </div>
                        </CardContent>
                    </Card>

                    {/* Dropoff Card */}
                    <Card className="border-l-4 border-l-green-500">
                        <CardHeader className="pb-2">
                            <p className="text-xs font-bold text-green-500 uppercase tracking-wide">END: DROP OFF</p>
                            <CardTitle className="text-lg">{buyer.name}</CardTitle>
                        </CardHeader>
                        <CardContent className="text-sm space-y-2">
                            <div className="flex items-start gap-2">
                                <MapPin className="h-4 w-4 mt-0.5 text-muted-foreground" />
                                <div>
                                    <p>{buyer.address}</p>
                                    <p className="text-muted-foreground">{buyer.city}, {buyer.state} - {buyer.pincode}</p>
                                </div>
                            </div>
                            <div className="flex items-start gap-2">
                                <User className="h-4 w-4 mt-0.5 text-muted-foreground" />
                                <p>Order #{order.orderNumber}</p>
                            </div>
                            <div className="flex items-center gap-2 pt-2">
                                <Button size="sm" variant="outline" className="w-full" asChild>
                                    <a href="tel:9876543210">
                                        <Phone className="h-3 w-3 mr-2" />
                                        Call Buyer
                                    </a>
                                </Button>
                            </div>
                        </CardContent>
                    </Card>

                    {/* Actions */}
                    <Card>
                        <CardHeader>
                            <CardTitle className="text-base">Actions</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-3">
                            <Button className="w-full bg-blue-600 hover:bg-blue-700" asChild>
                                <a href={gmapsLink} target="_blank" rel="noopener noreferrer">
                                    <Navigation className="h-4 w-4 mr-2" />
                                    Open in Google Maps
                                </a>
                            </Button>

                            {currentAssignment.status === 'assigned' && (
                                <Button className="w-full" variant="secondary">
                                    Mark as Picked Up
                                </Button>
                            )}
                            {currentAssignment.status === 'picked_up' && (
                                <Button className="w-full bg-green-600 hover:bg-green-700">
                                    Mark as Delivered
                                </Button>
                            )}
                        </CardContent>
                    </Card>
                </div>

                {/* Right: Map View */}
                <div className="lg:col-span-2 bg-muted rounded-xl overflow-hidden border relative">
                    {/* Placeholder for real map */}
                    <div className="absolute inset-0 bg-gray-200 flex flex-col items-center justify-center">
                        <img
                            src={mapImage}
                            alt="Map View"
                            className="w-full h-full object-cover opacity-80"
                        />
                        <div className="absolute inset-0 bg-black/10 backdrop-blur-[1px] flex items-center justify-center">
                            {/* Embed OpenStreetMap via iframe for a functional view */}
                            <iframe
                                width="100%"
                                height="100%"
                                frameBorder="0"
                                scrolling="no"
                                marginHeight={0}
                                marginWidth={0}
                                src={`https://www.openstreetmap.org/export/embed.html?bbox=${Math.min(hub.longitude, buyer.longitude) - 0.1},${Math.min(hub.latitude, buyer.latitude) - 0.1},${Math.max(hub.longitude, buyer.longitude) + 0.1},${Math.max(hub.latitude, buyer.latitude) + 0.1}&layer=mapnik&marker=${hub.latitude},${hub.longitude}`}
                                style={{ border: 0 }}
                            >
                            </iframe>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
