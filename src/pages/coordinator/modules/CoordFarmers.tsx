import { useState } from 'react';
import { motion } from 'framer-motion';
import { mockFarmers, mockProducts, mockHubs } from '@/lib/mock-data';
import { UserCheck, XCircle, Users, Eye, Search } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { Farmer } from '@/lib/types';

export default function CoordFarmers() {
  const hub = mockHubs[0];
  const { toast } = useToast();
  const [farmers, setFarmers] = useState<Farmer[]>(mockFarmers.filter((f) => f.hubId === hub.id));
  const [activeTab, setActiveTab] = useState<'all' | 'pending'>('all');
  const [search, setSearch] = useState('');
  const [rejectModal, setRejectModal] = useState<string | null>(null);
  const [rejectReason, setRejectReason] = useState('');
  const [detailFarmer, setDetailFarmer] = useState<Farmer | null>(null);

  const filtered = farmers
    .filter((f) => activeTab === 'all' ? f.isApproved : !f.isApproved)
    .filter((f) => search ? f.name.toLowerCase().includes(search.toLowerCase()) || f.farmName.toLowerCase().includes(search.toLowerCase()) : true);

  const handleApprove = (id: string) => {
    setFarmers(farmers.map((f) => f.id === id ? { ...f, isApproved: true } : f));
    toast({ title: 'Farmer Approved ✅', description: 'The farmer can now list products.' });
  };

  const handleReject = () => {
    if (rejectModal) {
      setFarmers(farmers.filter((f) => f.id !== rejectModal));
      setRejectModal(null);
      setRejectReason('');
      toast({ title: 'Application Rejected', description: 'The farmer has been notified.' });
    }
  };

  const handleDeactivate = (id: string) => {
    setFarmers(farmers.map((f) => f.id === id ? { ...f, isApproved: false } : f));
    toast({ title: 'Farmer Deactivated', description: 'The farmer has been deactivated.' });
  };

  const pendingCount = farmers.filter((f) => !f.isApproved).length;

  return (
    <div className="space-y-6">
      <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="font-display text-2xl font-bold">Farmers Management 👨‍🌾</h1>
        <p className="text-muted-foreground text-sm mt-1">{farmers.length} farmers · {pendingCount} pending approval</p>
      </motion.div>

      {/* Tabs & Search */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="flex gap-2">
          <Badge className={`cursor-pointer px-3 py-1.5 text-xs ${activeTab === 'all' ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground hover:bg-muted/80'}`} onClick={() => setActiveTab('all')}>
            All Farmers ({farmers.filter((f) => f.isApproved).length})
          </Badge>
          <Badge className={`cursor-pointer px-3 py-1.5 text-xs ${activeTab === 'pending' ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground hover:bg-muted/80'}`} onClick={() => setActiveTab('pending')}>
            Pending ({pendingCount})
          </Badge>
        </div>
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input placeholder="Search farmers..." className="pl-10" value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
      </div>

      {/* Farmer Cards */}
      <div className="space-y-4">
        {filtered.map((farmer) => {
          const theirProducts = mockProducts.filter((p) => p.farmerId === farmer.id);
          return (
            <motion.div key={farmer.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="bg-card rounded-xl border border-border/50 shadow-soft p-5">
              <div className="flex items-start gap-4">
                <div className="h-12 w-12 rounded-full bg-gradient-hero flex items-center justify-center text-lg font-bold text-primary-foreground shrink-0">
                  {farmer.name.charAt(0)}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <p className="font-display font-semibold">{farmer.name}</p>
                    {farmer.isApproved ? (
                      <Badge className="bg-primary/20 text-primary text-[10px] gap-1"><UserCheck className="h-3 w-3" /> Approved</Badge>
                    ) : (
                      <Badge className="bg-secondary/20 text-secondary-foreground text-[10px]">Pending</Badge>
                    )}
                  </div>
                  <p className="text-sm text-muted-foreground">{farmer.farmName} · {farmer.village}</p>
                  <div className="flex gap-4 mt-2 text-xs text-muted-foreground">
                    <span>📞 {farmer.phone}</span>
                    <span>🌱 {farmer.cropTypes.join(', ')}</span>
                    <span>📐 {farmer.farmSize} acres</span>
                    <span>📦 {theirProducts.length} products</span>
                  </div>
                </div>
                <div className="flex gap-2 shrink-0">
                  <Button size="sm" variant="outline" className="gap-1 text-xs" onClick={() => setDetailFarmer(farmer)}>
                    <Eye className="h-3 w-3" /> View
                  </Button>
                  {!farmer.isApproved ? (
                    <>
                      <Button size="sm" className="bg-primary text-primary-foreground hover:bg-primary/90 text-xs" onClick={() => handleApprove(farmer.id)}>Approve</Button>
                      <Button size="sm" variant="destructive" className="text-xs" onClick={() => setRejectModal(farmer.id)}>Reject</Button>
                    </>
                  ) : (
                    <Button size="sm" variant="outline" className="text-xs text-destructive" onClick={() => handleDeactivate(farmer.id)}>Deactivate</Button>
                  )}
                </div>
              </div>
            </motion.div>
          );
        })}
        {filtered.length === 0 && (
          <div className="text-center py-12 text-muted-foreground">
            <Users className="h-10 w-10 mx-auto mb-2 opacity-50" />
            <p>No farmers found</p>
          </div>
        )}
      </div>

      {/* Reject Modal */}
      <Dialog open={!!rejectModal} onOpenChange={() => setRejectModal(null)}>
        <DialogContent>
          <DialogHeader><DialogTitle>Reject Application</DialogTitle></DialogHeader>
          <div><p className="text-sm text-muted-foreground mb-2">Provide a reason for rejection:</p>
            <Textarea value={rejectReason} onChange={(e) => setRejectReason(e.target.value)} rows={3} placeholder="Reason..." />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setRejectModal(null)}>Cancel</Button>
            <Button variant="destructive" onClick={handleReject}>Reject</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Detail Modal */}
      <Dialog open={!!detailFarmer} onOpenChange={() => setDetailFarmer(null)}>
        <DialogContent className="max-w-lg">
          <DialogHeader><DialogTitle>Farmer Details</DialogTitle></DialogHeader>
          {detailFarmer && (
            <div className="space-y-3 text-sm">
              <div className="grid grid-cols-2 gap-3">
                <div><p className="text-muted-foreground">Name</p><p className="font-semibold">{detailFarmer.name}</p></div>
                <div><p className="text-muted-foreground">Farm</p><p className="font-semibold">{detailFarmer.farmName}</p></div>
                <div><p className="text-muted-foreground">Location</p><p className="font-semibold">{detailFarmer.village}, {detailFarmer.district}</p></div>
                <div><p className="text-muted-foreground">Farm Size</p><p className="font-semibold">{detailFarmer.farmSize} acres</p></div>
                <div><p className="text-muted-foreground">Phone</p><p className="font-semibold">{detailFarmer.phone}</p></div>
                <div><p className="text-muted-foreground">Crops</p><p className="font-semibold">{detailFarmer.cropTypes.join(', ')}</p></div>
              </div>
              <div>
                <p className="text-muted-foreground mb-1">Products ({mockProducts.filter((p) => p.farmerId === detailFarmer.id).length})</p>
                {mockProducts.filter((p) => p.farmerId === detailFarmer.id).map((p) => (
                  <div key={p.id} className="flex justify-between py-1 border-b border-border/30 last:border-0">
                    <span>{p.name}</span>
                    <span className="font-medium">₹{p.pricePerUnit}/{p.unit}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
