import { useState } from 'react';
import { motion } from 'framer-motion';
import { useStore } from '@/contexts/StoreContext';
import { Hub } from '@/lib/types';
import { MapPin, Plus, Edit2, Globe, Power, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';

export default function AdminHubs() {
  const { toast } = useToast();
  const { hubs, addHub, updateHub, deleteHub, users, products, orders } = useStore();

  const [showAddModal, setShowAddModal] = useState(false);
  const [editHub, setEditHub] = useState<Hub | null>(null);
  const [form, setForm] = useState({
    name: '', village: '', district: '', state: '', pincode: '',
    latitude: 0, longitude: 0, maxRadius: 15, image: 'https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?w=800&auto=format&fit=crop&q=60'
  });

  const resetForm = () => setForm({
    name: '', village: '', district: '', state: '', pincode: '', latitude: 0, longitude: 0, maxRadius: 15,
    image: 'https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?w=800&auto=format&fit=crop&q=60'
  });

  const handleAdd = () => {
    const newHub: Hub = {
      id: `hub-${Date.now()}`, ...form, isActive: true, farmerCount: 0, productCount: 0,
      coordinates: [form.latitude, form.longitude] // In case Hub type has coordinates array
    };
    addHub(newHub);
    setShowAddModal(false);
    resetForm();
    toast({ title: 'Hub Created! 📍', description: `${form.name} is now active.` });
  };

  const handleEdit = () => {
    if (!editHub) return;
    updateHub({ ...editHub, ...form });
    setEditHub(null);
    resetForm();
    toast({ title: 'Hub Updated', description: 'Hub details have been saved.' });
  };

  const toggleActive = (hub: Hub) => {
    updateHub({ ...hub, isActive: !hub.isActive });
    toast({ title: hub.isActive ? 'Hub Deactivated' : 'Hub Activated', description: `${hub.name} status changed.` });
  };

  const handleDelete = (id: string) => {
    deleteHub(id);
    toast({ title: 'Hub Deleted', description: 'Hub has been removed permanently.' });
  };

  const openEdit = (hub: Hub) => {
    setEditHub(hub);
    setForm({ name: hub.name, village: hub.village, district: hub.district, state: hub.state, pincode: hub.pincode, latitude: hub.latitude, longitude: hub.longitude, maxRadius: hub.maxRadius, image: hub.image });
  };

  const HubFormContent = () => (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div><Label>Hub Name</Label><Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="e.g. Madurai East Hub" /></div>
        <div><Label>Village</Label><Input value={form.village} onChange={(e) => setForm({ ...form, village: e.target.value })} /></div>
      </div>
      <div className="grid grid-cols-3 gap-4">
        <div><Label>District</Label><Input value={form.district} onChange={(e) => setForm({ ...form, district: e.target.value })} /></div>
        <div><Label>State</Label><Input value={form.state} onChange={(e) => setForm({ ...form, state: e.target.value })} /></div>
        <div><Label>Pincode</Label><Input value={form.pincode} onChange={(e) => setForm({ ...form, pincode: e.target.value })} /></div>
      </div>
      <div className="grid grid-cols-3 gap-4">
        <div><Label>Latitude</Label><Input type="number" step="0.0001" value={form.latitude} onChange={(e) => setForm({ ...form, latitude: Number(e.target.value) })} /></div>
        <div><Label>Longitude</Label><Input type="number" step="0.0001" value={form.longitude} onChange={(e) => setForm({ ...form, longitude: Number(e.target.value) })} /></div>
        <div><Label>Max Radius (km)</Label><Input type="number" value={form.maxRadius} onChange={(e) => setForm({ ...form, maxRadius: Number(e.target.value) })} /></div>
      </div>
    </div>
  );

  return (
    <div className="space-y-6">
      <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} className="flex items-start justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold">Hubs Management 📍</h1>
          <p className="text-muted-foreground text-sm mt-1">{hubs.length} micro-hubs · {hubs.filter((h) => h.isActive).length} active</p>
        </div>
        <Button className="bg-primary text-primary-foreground hover:bg-primary/90" onClick={() => { resetForm(); setShowAddModal(true); }}>
          <Plus className="h-4 w-4 mr-1.5" /> Create Hub
        </Button>
      </motion.div>

      <div className="grid md:grid-cols-2 gap-4">
        {hubs.map((hub) => {
          const hubFarmers = users.filter((u) => u.role === 'farmer' && u.hubId === hub.id);
          const hubProducts = products.filter((p) => p.hubId === hub.id);
          const hubOrders = orders.filter((o) => o.hubId === hub.id);
          const revenue = hubOrders.filter((o) => o.status === 'delivered').reduce((sum, o) => sum + o.totalAmount, 0);

          return (
            <motion.div key={hub.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="bg-card rounded-xl border border-border/50 shadow-card p-5">
              <div className="flex items-start justify-between mb-3">
                <div>
                  <h3 className="font-display font-semibold">{hub.name}</h3>
                  <p className="text-xs text-muted-foreground">{hub.village}, {hub.district} · {hub.state}</p>
                </div>
                <div className="flex gap-1">
                  <Badge className={hub.isActive ? 'bg-primary/20 text-primary' : 'bg-muted text-muted-foreground'}>{hub.isActive ? 'Active' : 'Inactive'}</Badge>
                </div>
              </div>
              <div className="grid grid-cols-4 gap-3 mt-4">
                <div className="text-center p-2 rounded-lg bg-muted/50">
                  <p className="text-lg font-bold font-display">{hubFarmers.length}</p>
                  <p className="text-[10px] text-muted-foreground">Farmers</p>
                </div>
                <div className="text-center p-2 rounded-lg bg-muted/50">
                  <p className="text-lg font-bold font-display">{hubProducts.length}</p>
                  <p className="text-[10px] text-muted-foreground">Products</p>
                </div>
                <div className="text-center p-2 rounded-lg bg-muted/50">
                  <p className="text-lg font-bold font-display">{hubOrders.length}</p>
                  <p className="text-[10px] text-muted-foreground">Orders</p>
                </div>
                <div className="text-center p-2 rounded-lg bg-muted/50">
                  <p className="text-lg font-bold font-display text-primary">₹{revenue}</p>
                  <p className="text-[10px] text-muted-foreground">Revenue</p>
                </div>
              </div>
              <div className="flex items-center gap-2 mt-3 text-xs text-muted-foreground">
                <Globe className="h-3 w-3" />
                <span>{hub.latitude.toFixed(4)}, {hub.longitude.toFixed(4)} · {hub.maxRadius}km radius</span>
              </div>
              <div className="flex gap-2 mt-4">
                <Button size="sm" variant="outline" className="gap-1 text-xs" onClick={() => openEdit(hub)}><Edit2 className="h-3 w-3" /> Edit</Button>
                <Button size="sm" variant={hub.isActive ? 'destructive' : 'default'} className="gap-1 text-xs" onClick={() => toggleActive(hub)}>
                  <Power className="h-3 w-3" /> {hub.isActive ? 'Deactivate' : 'Activate'}
                </Button>
                <Button size="sm" variant="ghost" className="gap-1 text-xs text-muted-foreground hover:text-destructive" onClick={() => handleDelete(hub.id)}>
                  <Trash2 className="h-3 w-3" />
                </Button>
              </div>
            </motion.div>
          );
        })}
      </div>

      <Dialog open={showAddModal} onOpenChange={setShowAddModal}>
        <DialogContent className="max-w-lg">
          <DialogHeader><DialogTitle>Create New Hub</DialogTitle></DialogHeader>
          <HubFormContent />
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowAddModal(false)}>Cancel</Button>
            <Button className="bg-primary text-primary-foreground hover:bg-primary/90" onClick={handleAdd} disabled={!form.name}>Create Hub</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={!!editHub} onOpenChange={() => setEditHub(null)}>
        <DialogContent className="max-w-lg">
          <DialogHeader><DialogTitle>Edit Hub</DialogTitle></DialogHeader>
          <HubFormContent />
          <DialogFooter>
            <Button variant="outline" onClick={() => setEditHub(null)}>Cancel</Button>
            <Button className="bg-primary text-primary-foreground hover:bg-primary/90" onClick={handleEdit}>Save Changes</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
