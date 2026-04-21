import { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import { useStore } from '@/contexts/StoreContext';
import { User, UserRole } from '@/lib/types';
import { Users, Search, Power, Trash2, Eye, Send } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { useToast } from '@/hooks/use-toast';

const roleTabs = [
  { key: 'all', label: 'All Users' },
  { key: 'farmer', label: 'Farmers' },
  { key: 'buyer', label: 'Buyers' },
  { key: 'coordinator', label: 'Coordinators' },
  { key: 'admin', label: 'Admins' },
  { key: 'delivery', label: 'Delivery' },
];

const roleColors: Record<string, string> = {
  admin: 'bg-destructive/20 text-destructive',
  coordinator: 'bg-accent/20 text-accent',
  farmer: 'bg-primary/20 text-primary',
  buyer: 'bg-secondary/20 text-secondary-foreground',
  delivery: 'bg-orange-500/20 text-orange-500',
};

export default function AdminUsers() {
  const { toast } = useToast();
  const { users, updateUser, deleteUser } = useStore();

  const [activeTab, setActiveTab] = useState('all');
  const [search, setSearch] = useState('');
  const [detailUser, setDetailUser] = useState<User | null>(null);
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);

  const filtered = useMemo(() => {
    return users
      .filter((u) => activeTab === 'all' || u.role === activeTab)
      .filter((u) => search
        ? u.name.toLowerCase().includes(search.toLowerCase()) || u.email.toLowerCase().includes(search.toLowerCase())
        : true
      );
  }, [users, activeTab, search]);

  const toggleActive = (id: string) => {
    const userToUpdate = users.find(u => u.id === id);
    if (userToUpdate) {
      updateUser({ ...userToUpdate, isActive: !userToUpdate.isActive });
      toast({ title: 'User Updated', description: 'User status changed.' });
    }
  };

  const handleDeleteUser = (id: string) => {
    deleteUser(id);
    setDeleteConfirm(null);
    toast({ title: 'User Deleted', description: 'User has been removed.' });
  };

  return (
    <div className="space-y-6">
      <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="font-display text-2xl font-bold">Users Management 👥</h1>
        <p className="text-muted-foreground text-sm mt-1">{users.length} total users</p>
      </motion.div>

      {/* Tabs */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="flex gap-2 flex-wrap">
          {roleTabs.map((tab) => {
            const count = tab.key === 'all' ? users.length : users.filter((u) => u.role === tab.key).length;
            return (
              <Badge key={tab.key} className={`cursor-pointer px-3 py-1.5 text-xs ${activeTab === tab.key ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground hover:bg-muted/80'}`} onClick={() => setActiveTab(tab.key)}>
                {tab.label} ({count})
              </Badge>
            );
          })}
        </div>
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input placeholder="Search users..." className="pl-10" value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
      </div>

      {/* Users Table */}
      <div className="bg-card rounded-xl border border-border/50 shadow-soft overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border/50 bg-muted/30">
                <th className="text-left py-3 px-4 font-medium text-muted-foreground">Name</th>
                <th className="text-left py-3 px-4 font-medium text-muted-foreground">Email</th>
                <th className="text-left py-3 px-4 font-medium text-muted-foreground">Phone</th>
                <th className="text-left py-3 px-4 font-medium text-muted-foreground">Role</th>
                <th className="text-left py-3 px-4 font-medium text-muted-foreground">Status</th>
                <th className="text-left py-3 px-4 font-medium text-muted-foreground">Joined</th>
                <th className="text-right py-3 px-4 font-medium text-muted-foreground">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((u) => (
                <tr key={u.id} className="border-b border-border/30 last:border-0 hover:bg-muted/20">
                  <td className="py-3 px-4 font-medium">{u.name}</td>
                  <td className="py-3 px-4 text-muted-foreground">{u.email}</td>
                  <td className="py-3 px-4 text-muted-foreground">{u.phone}</td>
                  <td className="py-3 px-4"><Badge className={`text-[10px] ${roleColors[u.role] || 'bg-muted'}`}>{u.role}</Badge></td>
                  <td className="py-3 px-4"><Badge className={u.isActive ? 'bg-primary/20 text-primary text-[10px]' : 'bg-muted text-muted-foreground text-[10px]'}>{u.isActive ? 'Active' : 'Inactive'}</Badge></td>
                  <td className="py-3 px-4 text-muted-foreground">{u.createdAt}</td>
                  <td className="py-3 px-4 text-right">
                    <div className="flex justify-end gap-1">
                      <Button size="icon" variant="ghost" className="h-8 w-8" onClick={() => setDetailUser(u)}><Eye className="h-4 w-4" /></Button>
                      <Button size="icon" variant="ghost" className="h-8 w-8" onClick={() => toggleActive(u.id)}>
                        <Power className={`h-4 w-4 ${u.isActive ? 'text-primary' : 'text-muted-foreground'}`} />
                      </Button>
                      <Button size="icon" variant="ghost" className="h-8 w-8" onClick={() => toast({ title: 'Notification Sent', description: `Message sent to ${u.name}` })}>
                        <Send className="h-4 w-4" />
                      </Button>
                      <Button size="icon" variant="ghost" className="h-8 w-8 text-destructive" onClick={() => setDeleteConfirm(u.id)}>
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {filtered.length === 0 && (
          <div className="text-center py-12 text-muted-foreground">
            <Users className="h-10 w-10 mx-auto mb-2 opacity-50" />
            <p>No users found</p>
          </div>
        )}
      </div>

      {/* Detail Modal */}
      <Dialog open={!!detailUser} onOpenChange={() => setDetailUser(null)}>
        <DialogContent>
          <DialogHeader><DialogTitle>User Details</DialogTitle></DialogHeader>
          {detailUser && (
            <div className="space-y-3 text-sm">
              <div className="grid grid-cols-2 gap-3">
                <div><p className="text-muted-foreground">Name</p><p className="font-semibold">{detailUser.name}</p></div>
                <div><p className="text-muted-foreground">Role</p><Badge className={roleColors[detailUser.role]}>{detailUser.role}</Badge></div>
                <div><p className="text-muted-foreground">Email</p><p className="font-semibold">{detailUser.email}</p></div>
                <div><p className="text-muted-foreground">Phone</p><p className="font-semibold">{detailUser.phone}</p></div>
                <div><p className="text-muted-foreground">Status</p><p className="font-semibold">{detailUser.isActive ? 'Active' : 'Inactive'}</p></div>
                <div><p className="text-muted-foreground">Verified</p><p className="font-semibold">{detailUser.isVerified ? 'Yes' : 'No'}</p></div>
                <div><p className="text-muted-foreground">Joined</p><p className="font-semibold">{detailUser.createdAt}</p></div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation */}
      <Dialog open={!!deleteConfirm} onOpenChange={() => setDeleteConfirm(null)}>
        <DialogContent>
          <DialogHeader><DialogTitle>Delete User?</DialogTitle></DialogHeader>
          <p className="text-sm text-muted-foreground">This action cannot be undone.</p>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteConfirm(null)}>Cancel</Button>
            <Button variant="destructive" onClick={() => deleteConfirm && handleDeleteUser(deleteConfirm)}>Delete</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
