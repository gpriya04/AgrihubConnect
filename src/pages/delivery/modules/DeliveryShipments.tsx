import { useAuth } from '@/contexts/AuthContext';
import { useStore } from '@/contexts/StoreContext';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { format } from 'date-fns';

export default function DeliveryShipments() {
    const { user } = useAuth();
    const { deliveryAssignments, orders } = useStore();

    const myAssignments = deliveryAssignments.filter(da => da.deliveryPartnerId === user?.id);

    const getOrderStatus = (status: string) => {
        switch (status) {
            case 'assigned': return <Badge variant="outline">Pickup Pending</Badge>;
            case 'picked_up': return <Badge variant="secondary">In Transit</Badge>;
            case 'in_transit': return <Badge variant="secondary">In Transit</Badge>;
            case 'delivered': return <Badge className="bg-green-500 hover:bg-green-600">Delivered</Badge>;
            case 'failed': return <Badge variant="destructive">Failed</Badge>;
            default: return <Badge variant="outline">{status}</Badge>;
        }
    };

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-3xl font-bold">My Shipments</h1>
                <p className="text-muted-foreground">Manage your delivery assignments.</p>
            </div>

            <Card>
                <CardHeader>
                    <CardTitle>All Assignments</CardTitle>
                    <CardDescription>A history of your past and current deliveries.</CardDescription>
                </CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Order ID</TableHead>
                                <TableHead>Assigned On</TableHead>
                                <TableHead>Status</TableHead>
                                <TableHead>Est. Time</TableHead>
                                <TableHead className="text-right">Action</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {myAssignments.length === 0 ? (
                                <TableRow>
                                    <TableCell colSpan={5} className="text-center py-8 text-muted-foreground">
                                        No shipments found.
                                    </TableCell>
                                </TableRow>
                            ) : (
                                myAssignments.map((assignment) => {
                                    const order = orders.find(o => o.id === assignment.orderId);
                                    return (
                                        <TableRow key={assignment.id}>
                                            <TableCell className="font-medium">{order?.orderNumber || assignment.orderId}</TableCell>
                                            <TableCell>{format(new Date(assignment.assignedAt), 'MMM dd, yyyy')}</TableCell>
                                            <TableCell>{getOrderStatus(assignment.status)}</TableCell>
                                            <TableCell>{assignment.estimatedTime || '-'}</TableCell>
                                            <TableCell className="text-right">
                                                <button className="text-primary hover:underline text-sm font-medium">
                                                    View Details
                                                </button>
                                            </TableCell>
                                        </TableRow>
                                    );
                                })
                            )}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>
        </div>
    );
}
