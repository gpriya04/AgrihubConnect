import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { Sprout, ArrowLeft, MapPin, Check, Upload, Loader2, Navigation } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { UserRole, Farmer, Buyer, Hub } from '@/lib/types';
import { motion, AnimatePresence } from 'framer-motion';
import { useStore } from '@/contexts/StoreContext';
import { Checkbox } from '@/components/ui/checkbox';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';

const roles: { value: UserRole; label: string; description: string; emoji: string }[] = [
  { value: 'farmer', label: 'Farmer', description: 'Grow & Sell', emoji: '🧑‍🌾' },
  { value: 'coordinator', label: 'Hub Coordinator', description: 'Manage Logistics', emoji: '🏢' },
  { value: 'buyer', label: 'Buyer', description: 'Buy Fresh', emoji: '🛒' },
  // { value: 'delivery', label: 'Delivery Partner', description: 'Deliver Orders', emoji: '🚚' },
];

export default function Register() {
  const [role, setRole] = useState<UserRole>('buyer');
  const [isLoading, setIsLoading] = useState(false);
  const [phoneVerified, setPhoneVerified] = useState(false);
  const [geoLocating, setGeoLocating] = useState(false);

  // Consolidated Form State
  const [formData, setFormData] = useState({
    // Identity
    name: '', email: '', password: '', phone: '',
    aadhaarId: '', govtId: '', photo: null as File | null,

    // Location
    address: '', village: '', panchayat: '', taluk: '', district: '', state: '', pincode: '', city: '',
    latitude: 0, longitude: 0,

    // Farmer Specific
    farmName: '', farmSize: '', cropTypes: '', farmingType: 'conventional',
    harvestFrequency: 'weekly', expectedYield: '', hasStorage: false,
    bankAccount: '', upiId: '',

    // Hub Specific
    hubName: '', storageCapacity: '', coldStorage: false, operatingHours: '06:00 - 18:00',
    villagesCovered: '', vehicleTypes: [] as string[],

    // Buyer Specific
    buyerType: 'household', contactPerson: '',
    preferredSlots: [] as string[], preferredCategories: [] as string[],
    avgOrderSize: '', purchaseFrequency: 'weekly', isBulkBuyer: false,
    paymentPreference: 'upi', invoiceRequired: false
  });

  const { register } = useAuth();
  const { hubs, addFarmer, addBuyer, addHub } = useStore();
  const navigate = useNavigate();
  const { toast } = useToast();

  const handleInputChange = (field: string, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleVerifyPhone = () => {
    // Mock OTP verification
    toast({ title: 'OTP Sent', description: 'Use 1234 to verify.' });
    setTimeout(() => {
      setPhoneVerified(true);
      toast({ title: 'Verified', description: 'Phone number verified successfully.' });
    }, 1500);
  };

  const handleGeoLocation = () => {
    setGeoLocating(true);
    // Mock geolocation
    setTimeout(() => {
      setFormData(prev => ({
        ...prev,
        latitude: 9.9252, // Mock coords near Madurai
        longitude: 78.1198,
        village: 'Thiruparankundram',
        city: 'Madurai',
        district: 'Madurai',
        state: 'Tamil Nadu',
        pincode: '625005',
        address: 'Auto-detected Location'
      }));
      setGeoLocating(false);
      toast({ title: 'Location Detected', description: 'GPS coordinates captured.' });
    }, 1000);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    // Basic Validation
    if (!formData.name || !formData.email || !formData.password || !formData.phone) {
      toast({ title: 'Missing Fields', description: 'Please fill in all required basic fields.', variant: 'destructive' });
      setIsLoading(false);
      return;
    }

    try {
      // Construct Payload
      const payload = {
        ...formData,
        role,
        // Ensure numeric values are sent as numbers or valid strings
        farmSize: Number(formData.farmSize),
        latitude: formData.latitude,
        longitude: formData.longitude,
        storageCapacity: Number(formData.storageCapacity),
        // Arrays for roles that need them
        cropTypes: role === 'farmer' ? formData.cropTypes : [],
        villagesCovered: role === 'coordinator' ? formData.villagesCovered : [],
        vehicleTypes: role === 'coordinator' ? formData.vehicleTypes : [],
        preferredSlots: role === 'buyer' ? formData.preferredSlots : [],
        preferredCategories: role === 'buyer' ? formData.preferredCategories : [],
      };

      // Call Backend
      const response = await fetch('http://localhost:5000/register', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Registration failed');
      }

      // Success - Update Local Context (Optional: In a real app, you'd login to get a token)
      // For now, we manually update the local store to keep the UI smooth if strict auth isn't enforced yet
      // However, we should prefer the backend source of truth. 
      // Let's just navigate which will likely redirect to login or dashboard.
      // Since we modified AuthContext to be local-only previously, we might need to "fake login" locally 
      // matching the backend user, OR redirect to Login to force a fresh login (cleanest).

      toast({ title: 'Welcome to FarmConnect!', description: 'Account created successfully in database.' });

      // Auto-login locally to maintain user flow (mirroring backend success)
      const user = register(formData.email, formData.password, formData.name, role, formData.phone);

      // We also strictly need to add the profile to the StoreContext for the dashboard to work immediately 
      // without fetching from backend (unless we refactor dashboards to fetch).
      // Given the current architecture relies on StoreContext, we keep the local update logic as a "optimistic update" 
      // or "cache sync" AFTER successful backend save.

      if (user) {
        if (role === 'farmer') {
          const nearestHub = hubs.length > 0 ? hubs[0].id : '';
          const profile: Farmer = {
            id: `f-${Date.now()}`,
            userId: user.id,
            name: formData.name,
            farmName: formData.farmName,
            village: formData.village,
            district: formData.district,
            state: formData.state,
            latitude: formData.latitude,
            longitude: formData.longitude,
            hubId: nearestHub,
            cropTypes: formData.cropTypes.split(',').map(s => s.trim()),
            farmSize: Number(formData.farmSize),
            isApproved: true,
            phone: formData.phone,
            aadhaarId: formData.aadhaarId,
            panchayat: formData.panchayat,
            taluk: formData.taluk,
            farmingType: formData.farmingType as any,
            harvestFrequency: formData.harvestFrequency as any,
            expectedYield: formData.expectedYield,
            hasStorage: formData.hasStorage,
            bankAccountNumber: formData.bankAccount,
            upiId: formData.upiId
          };
          addFarmer(profile);
        }
        else if (role === 'buyer') {
          const nearestHub = hubs.length > 0 ? hubs[0].id : '';
          const profile: Buyer = {
            id: `b-${Date.now()}`,
            userId: user.id,
            name: formData.name,
            address: formData.address,
            city: formData.city,
            state: formData.state,
            pincode: formData.pincode,
            latitude: formData.latitude,
            longitude: formData.longitude,
            nearestHubId: nearestHub,
            buyerType: formData.buyerType as any,
            contactPerson: formData.contactPerson,
            avgOrderSize: formData.avgOrderSize,
            purchaseFrequency: formData.purchaseFrequency as any,
            isBulkBuyer: formData.isBulkBuyer,
            paymentPreference: formData.paymentPreference as any,
            invoiceRequired: formData.invoiceRequired
          };
          addBuyer(profile);
        }
        else if (role === 'coordinator') {
          const newHub: Hub = {
            id: `hub-${Date.now()}`,
            name: formData.hubName || `${formData.village} Hub`,
            village: formData.village,
            district: formData.district,
            state: formData.state,
            pincode: formData.pincode,
            latitude: formData.latitude,
            longitude: formData.longitude,
            maxRadius: 15,
            isActive: true,
            storageCapacity: Number(formData.storageCapacity),
            coldStorage: formData.coldStorage,
            operatingHours: formData.operatingHours,
            vehicleTypes: formData.vehicleTypes,
            govtId: formData.govtId,
            villagesCovered: formData.villagesCovered.split(',').map(v => v.trim())
          };
          addHub(newHub);
        }
      }

      const routes: Record<UserRole, string> = {
        farmer: '/farmer',
        buyer: '/buyer',
        coordinator: '/coordinator',
        admin: '/admin',
        delivery: '/delivery',
      };
      navigate(routes[role]);

    } catch (error: any) {
      console.error(error);
      toast({ title: 'Registration Failed', description: error.message || 'Failed to connect to server.', variant: 'destructive' });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex bg-background">
      {/* Left Panel - Scrollable Form */}
      <div className="flex-1 flex flex-col items-center p-6 lg:p-12">
        <div className="w-full max-w-xl pb-10">
          <Link to="/" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-primary mb-6 transition-colors">
            <ArrowLeft className="h-4 w-4" /> Back to Home
          </Link>

          <div className="flex items-center gap-2 mb-8">
            <div className="h-10 w-10 rounded-xl bg-gradient-hero flex items-center justify-center">
              <Sprout className="h-5 w-5 text-primary-foreground" />
            </div>
            <span className="font-display text-xl font-bold">FarmConnect</span>
          </div>

          <h1 className="font-display text-3xl font-bold mb-2">Create Account</h1>
          <p className="text-muted-foreground mb-8">Select your role to get started.</p>

          <form onSubmit={handleSubmit} className="space-y-8">
            {/* 1. Role Selection */}
            <div className="grid grid-cols-3 gap-3">
              {roles.map((r) => (
                <div
                  key={r.value}
                  onClick={() => setRole(r.value)}
                  className={`cursor-pointer border rounded-xl p-4 text-center transition-all hover:border-primary/50 relative overflow-hidden ${role === r.value ? 'bg-primary/5 border-primary ring-1 ring-primary' : 'bg-card'
                    }`}
                >
                  <div className="text-2xl mb-2">{r.emoji}</div>
                  <div className="font-semibold text-sm">{r.label}</div>
                  <div className="text-[10px] text-muted-foreground mt-1">{r.description}</div>
                  {role === r.value && (
                    <div className="absolute top-2 right-2 text-primary">
                      <Check className="h-4 w-4" />
                    </div>
                  )}
                </div>
              ))}
            </div>

            {/* 2. Identity & Trust (All Roles) */}
            <div className="space-y-4">
              <h3 className="font-semibold text-lg flex items-center gap-2">
                <span className="bg-primary/10 text-primary w-6 h-6 rounded-full flex items-center justify-center text-xs">1</span>
                Identity & Trust
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Full Name / Business Name *</Label>
                  <Input value={formData.name} onChange={(e) => handleInputChange('name', e.target.value)} placeholder="Enter name" />
                </div>
                <div className="space-y-2">
                  <Label>Email *</Label>
                  <Input type="email" value={formData.email} onChange={(e) => handleInputChange('email', e.target.value)} placeholder="email@example.com" />
                </div>
                <div className="space-y-2">
                  <Label>Mobile Number *</Label>
                  <div className="flex gap-2">
                    <Input type="tel" value={formData.phone} onChange={(e) => handleInputChange('phone', e.target.value)} placeholder="+91 98765 43210" />
                    <Button type="button" variant="outline" size="sm" onClick={handleVerifyPhone} disabled={phoneVerified}>
                      {phoneVerified ? <Check className="h-4 w-4 text-green-600" /> : 'Verify'}
                    </Button>
                  </div>
                </div>
                <div className="space-y-2">
                  <Label>Password *</Label>
                  <Input type="password" value={formData.password} onChange={(e) => handleInputChange('password', e.target.value)} placeholder="Min 6 chars" />
                </div>

                {role === 'farmer' && (
                  <div className="space-y-2">
                    <Label>Aadhaar / Govt ID (Optional)</Label>
                    <Input value={formData.aadhaarId} onChange={(e) => handleInputChange('aadhaarId', e.target.value)} placeholder="XXXX-XXXX-XXXX" />
                  </div>
                )}
                {role === 'coordinator' && (
                  <div className="space-y-2">
                    <Label>Authorization Proof / ID *</Label>
                    <Input value={formData.govtId} onChange={(e) => handleInputChange('govtId', e.target.value)} placeholder="Upload ID Proof" />
                  </div>
                )}
              </div>
            </div>

            {/* 3. Location Intelligence (Critical) */}
            <div className="space-y-4">
              <h3 className="font-semibold text-lg flex items-center gap-2">
                <span className="bg-primary/10 text-primary w-6 h-6 rounded-full flex items-center justify-center text-xs">2</span>
                Location Intelligence
              </h3>

              <div className="bg-muted/30 p-4 rounded-lg border border-border/50 space-y-4">
                <div className="flex justify-between items-center">
                  <Label>Accurate Location helps in Logistics</Label>
                  <Button type="button" size="sm" variant="secondary" onClick={handleGeoLocation} disabled={geoLocating}>
                    {geoLocating ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <Navigation className="h-4 w-4 mr-2" />}
                    Auto-Detect GPS
                  </Button>
                </div>

                {formData.latitude !== 0 && (
                  <div className="text-xs text-green-600 font-medium flex items-center gap-1">
                    <Check className="h-3 w-3" /> GPS Captured: {formData.latitude.toFixed(4)}, {formData.longitude.toFixed(4)}
                  </div>
                )}

                <div className="grid grid-cols-2 gap-4">
                  {role === 'farmer' && (
                    <>
                      <div className="space-y-2">
                        <Label>Village *</Label>
                        <Input value={formData.village} onChange={(e) => handleInputChange('village', e.target.value)} />
                      </div>
                      <div className="space-y-2">
                        <Label>Panchayat</Label>
                        <Input value={formData.panchayat} onChange={(e) => handleInputChange('panchayat', e.target.value)} />
                      </div>
                      <div className="space-y-2">
                        <Label>Taluk</Label>
                        <Input value={formData.taluk} onChange={(e) => handleInputChange('taluk', e.target.value)} />
                      </div>
                    </>
                  )}

                  <div className="space-y-2">
                    <Label>District / City *</Label>
                    <Input value={formData.district || formData.city} onChange={(e) => {
                      handleInputChange('district', e.target.value);
                      handleInputChange('city', e.target.value);
                    }} />
                  </div>

                  {(role === 'buyer' || role === 'coordinator') && (
                    <div className="col-span-2 space-y-2">
                      <Label>Full Address *</Label>
                      <Input value={formData.address} onChange={(e) => handleInputChange('address', e.target.value)} placeholder="House, Street, Area" />
                    </div>
                  )}

                  <div className="space-y-2">
                    <Label>Pincode *</Label>
                    <Input value={formData.pincode} onChange={(e) => handleInputChange('pincode', e.target.value)} />
                  </div>
                </div>

                {role !== 'admin' && (
                  <div className="mt-2 p-2 bg-blue-50 text-blue-700 text-xs rounded border border-blue-100 flex items-center justify-between">
                    <span>Nearest Hub: <strong>Madurai North Hub (Auto-Assigned)</strong></span>
                    <Badge variant="outline" className="bg-white">Map</Badge>
                  </div>
                )}
              </div>
            </div>

            {/* 4. Role Specific Fields */}
            {role === 'farmer' && (
              <div className="space-y-4">
                <h3 className="font-semibold text-lg flex items-center gap-2">
                  <span className="bg-primary/10 text-primary w-6 h-6 rounded-full flex items-center justify-center text-xs">3</span>
                  Farming Capability
                </h3>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Land Size (Acres) *</Label>
                    <Input type="number" step="0.1" value={formData.farmSize} onChange={(e) => handleInputChange('farmSize', e.target.value)} />
                  </div>
                  <div className="space-y-2">
                    <Label>Farming Type</Label>
                    <Select onValueChange={(v) => handleInputChange('farmingType', v)} defaultValue={formData.farmingType}>
                      <SelectTrigger><SelectValue placeholder="Select type" /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="organic">Organic</SelectItem>
                        <SelectItem value="conventional">Conventional</SelectItem>
                        <SelectItem value="mixed">Mixed</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="col-span-2 space-y-2">
                    <Label>Crops Grown (Comma separated) *</Label>
                    <Input value={formData.cropTypes} onChange={(e) => handleInputChange('cropTypes', e.target.value)} placeholder="Rice, Tomato, Brinjal..." />
                  </div>
                  <div className="space-y-2">
                    <Label>Harvest Frequency</Label>
                    <Select onValueChange={(v) => handleInputChange('harvestFrequency', v)} defaultValue={formData.harvestFrequency}>
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="daily">Daily</SelectItem>
                        <SelectItem value="weekly">Weekly</SelectItem>
                        <SelectItem value="seasonal">Seasonal</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="flex items-center space-x-2 pt-8">
                    <Checkbox id="storage" checked={formData.hasStorage} onCheckedChange={(c) => handleInputChange('hasStorage', c)} />
                    <Label htmlFor="storage">Have Storage Facility?</Label>
                  </div>
                </div>

                <h3 className="font-semibold text-lg flex items-center gap-2 mt-6">
                  <span className="bg-primary/10 text-primary w-6 h-6 rounded-full flex items-center justify-center text-xs">4</span>
                  Financials
                </h3>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Bank Account Number / UPI ID</Label>
                    <Input value={formData.bankAccount} onChange={(e) => handleInputChange('bankAccount', e.target.value)} placeholder="Payment Details" />
                  </div>
                </div>
              </div>
            )}

            {role === 'coordinator' && (
              <div className="space-y-4">
                <h3 className="font-semibold text-lg flex items-center gap-2">
                  <span className="bg-primary/10 text-primary w-6 h-6 rounded-full flex items-center justify-center text-xs">3</span>
                  Hub Logistics
                </h3>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Hub Name</Label>
                    <Input value={formData.hubName} onChange={(e) => handleInputChange('hubName', e.target.value)} placeholder="e.g. Madurai Central" />
                  </div>
                  <div className="space-y-2">
                    <Label>Storage Capacity (kg)</Label>
                    <Input type="number" value={formData.storageCapacity} onChange={(e) => handleInputChange('storageCapacity', e.target.value)} />
                  </div>
                  <div className="flex items-center space-x-2 pt-2">
                    <Checkbox id="cold" checked={formData.coldStorage} onCheckedChange={(c) => handleInputChange('coldStorage', c)} />
                    <Label htmlFor="cold">Cold Storage Available</Label>
                  </div>
                  <div className="space-y-2">
                    <Label>Operating Hours</Label>
                    <Input value={formData.operatingHours} onChange={(e) => handleInputChange('operatingHours', e.target.value)} />
                  </div>
                  <div className="col-span-2 space-y-2">
                    <Label>Vehicles Supported</Label>
                    <div className="flex gap-4">
                      {['bike', 'van', 'mini-truck'].map(v => (
                        <div key={v} className="flex items-center space-x-2">
                          <Checkbox
                            id={v}
                            checked={formData.vehicleTypes.includes(v)}
                            onCheckedChange={(checked) => {
                              const current = formData.vehicleTypes;
                              const updated = checked
                                ? [...current, v]
                                : current.filter(t => t !== v);
                              handleInputChange('vehicleTypes', updated);
                            }}
                          />
                          <Label htmlFor={v} className="capitalize">{v}</Label>
                        </div>
                      ))}
                    </div>
                  </div>
                  <div className="col-span-2 space-y-2">
                    <Label>Villages Covered (Comma separated)</Label>
                    <Input
                      value={formData.villagesCovered}
                      onChange={(e) => handleInputChange('villagesCovered', e.target.value)}
                      placeholder="e.g. Melur, Othakadai"
                    />
                  </div>
                </div>
              </div>
            )}

            {role === 'buyer' && (
              <div className="space-y-4">
                <h3 className="font-semibold text-lg flex items-center gap-2">
                  <span className="bg-primary/10 text-primary w-6 h-6 rounded-full flex items-center justify-center text-xs">3</span>
                  Buying Profile
                </h3>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Buyer Type</Label>
                    <Select onValueChange={(v) => handleInputChange('buyerType', v)} defaultValue={formData.buyerType}>
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="household">Household</SelectItem>
                        <SelectItem value="retailer">Retailer</SelectItem>
                        <SelectItem value="hotel">Hotel/Restaurant</SelectItem>
                        <SelectItem value="institution">Institution</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label>Purchase Frequency</Label>
                    <Select onValueChange={(v) => handleInputChange('purchaseFrequency', v)} defaultValue={formData.purchaseFrequency}>
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="daily">Daily</SelectItem>
                        <SelectItem value="weekly">Weekly</SelectItem>
                        <SelectItem value="on-demand">On-Demand</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label>Avg Order Size (₹)</Label>
                    <Input value={formData.avgOrderSize} onChange={(e) => handleInputChange('avgOrderSize', e.target.value)} placeholder="e.g. 500" />
                  </div>
                  <div className="space-y-2">
                    <Label>Payment Preference</Label>
                    <Select onValueChange={(v) => handleInputChange('paymentPreference', v)} defaultValue={formData.paymentPreference}>
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="upi">UPI</SelectItem>
                        <SelectItem value="card">Card</SelectItem>
                        <SelectItem value="cod">Cash on Delivery</SelectItem>
                        <SelectItem value="wallet">Wallet</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  {['retailer', 'hotel', 'institution'].includes(formData.buyerType) && (
                    <div className="col-span-2 space-y-2 pt-2">
                      <Label>Contact Person</Label>
                      <Input value={formData.contactPerson} onChange={(e) => handleInputChange('contactPerson', e.target.value)} />
                      <div className="flex items-center space-x-2 mt-2">
                        <Checkbox id="invoice" checked={formData.invoiceRequired} onCheckedChange={(c) => handleInputChange('invoiceRequired', c)} />
                        <Label htmlFor="invoice">GST Invoice Required</Label>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}

            <Button type="submit" className="w-full bg-primary hover:bg-primary/90 text-lg py-6 mt-8" disabled={isLoading}>
              {isLoading ? <Loader2 className="animate-spin mr-2" /> : null}
              Create Account
            </Button>

          </form>

          <div className="mt-8 text-center text-sm text-muted-foreground">
            Already part of FarmConnect? {' '}
            <Link to="/login" className="text-primary font-bold hover:underline">Sign In</Link>
          </div>
        </div>
      </div>

      {/* Right Panel - Branding */}
      <div className="hidden xl:flex flex-1 sticky top-0 h-screen items-center justify-center p-12 overflow-hidden bg-black text-white">
        <div className="absolute inset-0 z-0">
          <img src="https://images.unsplash.com/photo-1542838132-92c53300491e?q=80&w=1974&auto=format&fit=crop" className="w-full h-full object-cover opacity-60" alt="Agriculture" />
        </div>
        <div className="relative z-10 max-w-lg text-center">
          <h2 className="text-5xl font-bold mb-6 font-display">Hyper-Local Logistics</h2>
          <p className="text-xl text-gray-200 leading-relaxed max-w-md mx-auto">
            Connect your farm directly to village hubs. No middlemen. Fair prices. Optimized routes.
          </p>

          <div className="grid grid-cols-2 gap-4 mt-12 text-left">
            <Card className="bg-white/10 backdrop-blur-md border-white/20 text-white">
              <CardContent className="p-4">
                <div className="text-3xl font-bold mb-1">20+</div>
                <div className="text-sm opacity-80">Village Hubs</div>
              </CardContent>
            </Card>
            <Card className="bg-white/10 backdrop-blur-md border-white/20 text-white">
              <CardContent className="p-4">
                <div className="text-3xl font-bold mb-1">500+</div>
                <div className="text-sm opacity-80">Active Farmers</div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
