import { useState } from 'react';
import { motion } from 'framer-motion';
import { Settings, Save, Bell, CreditCard, Clock, Shield } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { useToast } from '@/hooks/use-toast';

export default function AdminSettings() {
  const { toast } = useToast();

  const [settings, setSettings] = useState({
    commissionPercent: 5,
    defaultRadius: 15,
    autoCancelHours: 24,
    maintenanceMode: false,
    emailNotifications: true,
    smsNotifications: true,
    autoApprove: false,
    minOrderAmount: 50,
  });

  const handleSave = () => {
    toast({ title: 'Settings Saved ✅', description: 'Platform settings have been updated.' });
  };

  return (
    <div className="space-y-6 max-w-2xl">
      <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="font-display text-2xl font-bold">System Settings ⚙️</h1>
        <p className="text-muted-foreground text-sm mt-1">Configure platform-wide settings</p>
      </motion.div>

      {/* Commission & Pricing */}
      <div className="bg-card rounded-xl border border-border/50 shadow-soft p-5">
        <h3 className="font-display font-semibold mb-4 flex items-center gap-2">
          <CreditCard className="h-4 w-4 text-primary" /> Commission & Pricing
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <Label>Platform Commission (%)</Label>
            <Input type="number" value={settings.commissionPercent} onChange={(e) => setSettings({ ...settings, commissionPercent: Number(e.target.value) })} />
            <p className="text-xs text-muted-foreground mt-1">Applied to each order total</p>
          </div>
          <div>
            <Label>Minimum Order Amount (₹)</Label>
            <Input type="number" value={settings.minOrderAmount} onChange={(e) => setSettings({ ...settings, minOrderAmount: Number(e.target.value) })} />
          </div>
        </div>
      </div>

      {/* Hub Settings */}
      <div className="bg-card rounded-xl border border-border/50 shadow-soft p-5">
        <h3 className="font-display font-semibold mb-4 flex items-center gap-2">
          <Settings className="h-4 w-4 text-primary" /> Hub Configuration
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <Label>Default Hub Radius (km)</Label>
            <Input type="number" value={settings.defaultRadius} onChange={(e) => setSettings({ ...settings, defaultRadius: Number(e.target.value) })} />
          </div>
          <div>
            <Label>Auto-Cancel Time (hours)</Label>
            <Input type="number" value={settings.autoCancelHours} onChange={(e) => setSettings({ ...settings, autoCancelHours: Number(e.target.value) })} />
            <p className="text-xs text-muted-foreground mt-1">Cancel pending orders after this time</p>
          </div>
        </div>
      </div>

      {/* Notifications */}
      <div className="bg-card rounded-xl border border-border/50 shadow-soft p-5">
        <h3 className="font-display font-semibold mb-4 flex items-center gap-2">
          <Bell className="h-4 w-4 text-primary" /> Notifications
        </h3>
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium">Email Notifications</p>
              <p className="text-xs text-muted-foreground">Send order updates via email</p>
            </div>
            <Switch checked={settings.emailNotifications} onCheckedChange={(v) => setSettings({ ...settings, emailNotifications: v })} />
          </div>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium">SMS Notifications</p>
              <p className="text-xs text-muted-foreground">Send order updates via SMS</p>
            </div>
            <Switch checked={settings.smsNotifications} onCheckedChange={(v) => setSettings({ ...settings, smsNotifications: v })} />
          </div>
        </div>
      </div>

      {/* System */}
      <div className="bg-card rounded-xl border border-border/50 shadow-soft p-5">
        <h3 className="font-display font-semibold mb-4 flex items-center gap-2">
          <Shield className="h-4 w-4 text-primary" /> System
        </h3>
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium">Auto-Approve Farmers</p>
              <p className="text-xs text-muted-foreground">Skip coordinator approval for new farmers</p>
            </div>
            <Switch checked={settings.autoApprove} onCheckedChange={(v) => setSettings({ ...settings, autoApprove: v })} />
          </div>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-destructive">Maintenance Mode</p>
              <p className="text-xs text-muted-foreground">Temporarily disable the platform</p>
            </div>
            <Switch checked={settings.maintenanceMode} onCheckedChange={(v) => setSettings({ ...settings, maintenanceMode: v })} />
          </div>
        </div>
      </div>

      <Button className="bg-primary text-primary-foreground hover:bg-primary/90 gap-2" onClick={handleSave}>
        <Save className="h-4 w-4" /> Save Settings
      </Button>
    </div>
  );
}
