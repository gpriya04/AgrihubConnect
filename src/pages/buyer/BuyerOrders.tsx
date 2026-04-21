import { motion } from 'framer-motion';
import DashboardLayout from '@/components/layout/DashboardLayout';
import OrderCard from '@/components/OrderCard';
import { useAuth } from '@/contexts/AuthContext';
import { useStore } from '@/contexts/StoreContext';
import { mockBuyers } from '@/lib/mock-data';
import { ClipboardList } from 'lucide-react';

export default function BuyerOrders() {
  const { user } = useAuth();
  const { orders } = useStore();

  const buyer = mockBuyers.find((b) => b.userId === user?.id) || mockBuyers[0];
  const myOrders = orders.filter((o) => o.buyerId === buyer.id);

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }}>
          <h1 className="font-display text-2xl lg:text-3xl font-bold">My Orders</h1>
          <p className="text-muted-foreground text-sm mt-1">{myOrders.length} orders placed</p>
        </motion.div>

        {myOrders.length > 0 ? (
          <div className="space-y-4 max-w-2xl">
            {myOrders.map((order) => (
              <OrderCard key={order.id} order={order} showTracker />
            ))}
          </div>
        ) : (
          <div className="text-center py-16">
            <ClipboardList className="h-12 w-12 mx-auto text-muted-foreground/30 mb-3" />
            <p className="font-display text-lg font-semibold text-muted-foreground">
              No orders yet
            </p>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
