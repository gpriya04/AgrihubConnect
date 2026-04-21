import { useState } from 'react';
import { motion } from 'framer-motion';
import { useAuth } from '@/contexts/AuthContext';
// import { mockFarmers } from '@/lib/mock-data';
import { useStore } from '@/contexts/StoreContext';
import { User, MapPin, Phone, CreditCard, Bell, Save } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { useToast } from '@/hooks/use-toast';

export default function FarmerProfile() {
  const { user } = useAuth();
  const { toast } = useToast();
  const { farmers } = useStore();
  const farmer = farmers.find((f) => f.userId === user?.id) || farmers[0];

  const [form, setForm] = useState({
    name: farmer.name,
    farmName: farmer.farmName,
    village: farmer.village,
    district: farmer.district,
    state: farmer.state,
    farmSize: farmer.farmSize,
    cropTypes: farmer.cropTypes.join(', '),
    phone: farmer.phone,
    email: user?.email || '',
    bankAccount: '****1234',
    upiId: 'ravi@upi',
  });

  const [notifications, setNotifications] = useState({
    newOrders: true,
    priceChanges: true,
    demandAlerts: true,
    payments: true,
  });

  const handleSave = () => {
    toast({ title: 'Profile Updated ✅', description: 'Your changes have been saved.' });
  };

  return (
    <div className="space-y-6 max-w-2xl">
      <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="font-display text-2xl font-bold">Profile Settings ⚙️</h1>
        <p className="text-muted-foreground text-sm mt-1">Manage your farm profile and preferences</p>
      </motion.div>

      {/* Farm Details */}
      <div className="bg-card rounded-xl border border-border/50 shadow-soft p-5">
        <h3 className="font-display font-semibold mb-4 flex items-center gap-2">
          <User className="h-4 w-4 text-primary" /> Farm Details
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div><Label>Full Name</Label><Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></div>
          <div><Label>Farm Name</Label><Input value={form.farmName} onChange={(e) => setForm({ ...form, farmName: e.target.value })} /></div>
          <div><Label>Farm Size (acres)</Label><Input type="number" value={form.farmSize} onChange={(e) => setForm({ ...form, farmSize: Number(e.target.value) })} /></div>
          <div><Label>Crop Types</Label><Input value={form.cropTypes} onChange={(e) => setForm({ ...form, cropTypes: e.target.value })} placeholder="Comma separated" /></div>
        </div>
      </div>

      {/* Location */}
      <div className="bg-card rounded-xl border border-border/50 shadow-soft p-5">
        <h3 className="font-display font-semibold mb-4 flex items-center gap-2">
          <MapPin className="h-4 w-4 text-primary" /> Location
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div><Label>Village</Label><Input value={form.village} onChange={(e) => setForm({ ...form, village: e.target.value })} /></div>
          <div><Label>District</Label><Input value={form.district} onChange={(e) => setForm({ ...form, district: e.target.value })} /></div>
          <div><Label>State</Label><Input value={form.state} onChange={(e) => setForm({ ...form, state: e.target.value })} /></div>
        </div>
      </div>

      {/* Contact */}
      <div className="bg-card rounded-xl border border-border/50 shadow-soft p-5">
        <h3 className="font-display font-semibold mb-4 flex items-center gap-2">
          <Phone className="h-4 w-4 text-primary" /> Contact Information
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div><Label>Phone</Label><Input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} /></div>
          <div><Label>Email</Label><Input value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></div>
        </div>
      </div>

      {/* Payment */}
      <div className="bg-card rounded-xl border border-border/50 shadow-soft p-5">
        <h3 className="font-display font-semibold mb-4 flex items-center gap-2">
          <CreditCard className="h-4 w-4 text-primary" /> Payment Details
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div><Label>Bank Account</Label><Input value={form.bankAccount} onChange={(e) => setForm({ ...form, bankAccount: e.target.value })} /></div>
          <div><Label>UPI ID</Label><Input value={form.upiId} onChange={(e) => setForm({ ...form, upiId: e.target.value })} /></div>
        </div>
      </div>

      {/* Notifications */}
      <div className="bg-card rounded-xl border border-border/50 shadow-soft p-5">
        <h3 className="font-display font-semibold mb-4 flex items-center gap-2">
          <Bell className="h-4 w-4 text-primary" /> Notification Preferences
        </h3>
        <div className="space-y-4">
          {[
            { key: 'newOrders' as const, label: 'New Order Alerts', desc: 'Get notified when you receive a new order' },
            { key: 'priceChanges' as const, label: 'Price Change Alerts', desc: 'When cluster prices change significantly' },
            { key: 'demandAlerts' as const, label: 'Demand Alerts', desc: 'Notifications about demand trends' },
            { key: 'payments' as const, label: 'Payment Notifications', desc: 'When payments are credited to your account' },
          ].map((item) => (
            <div key={item.key} className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium">{item.label}</p>
                <p className="text-xs text-muted-foreground">{item.desc}</p>
              </div>
              <Switch
                checked={notifications[item.key]}
                onCheckedChange={(v) => setNotifications({ ...notifications, [item.key]: v })}
              />
            </div>
          ))}
        </div>
      </div>

      <Button className="bg-primary text-primary-foreground hover:bg-primary/90 gap-2" onClick={handleSave}>
        <Save className="h-4 w-4" /> Save Changes
      </Button>
    </div>
  );
}
