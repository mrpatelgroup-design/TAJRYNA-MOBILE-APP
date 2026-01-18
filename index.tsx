import React, { useState, useEffect, useMemo } from 'react';
import { createRoot } from 'react-dom/client';
import { 
  LayoutGrid, 
  ShoppingCart, 
  Truck, 
  Users, 
  Package, 
  Map, 
  BarChart2, 
  Target, 
  Clock, 
  FileText, 
  Gift, 
  Briefcase, 
  Search, 
  Plus, 
  ChevronRight, 
  ArrowLeft, 
  Sparkles, 
  MapPin,
  Calendar,
  X,
  TrendingUp,
  Box,
  Filter,
  Download,
  CheckCircle2,
  AlertCircle,
  Menu,
  Phone,
  MoreVertical,
  ChevronDown,
  LogOut,
  Edit2,
  Trash2,
  Save,
  DollarSign,
  Layers
} from 'lucide-react';
import { GoogleGenAI } from "@google/genai";

// --- Types ---

type ViewState = 'dashboard' | 'orders' | 'create_order' | 'customers' | 'attendance' | 'products' | 'beats' | 'reports' | 'sales' | 'inventory' | 'team' | 'schemes' | 'targets' | 'operations' | 'performance';

interface Order {
  id: string;
  customerId: string;
  customerName: string;
  type: 'Primary' | 'Secondary';
  amount: number;
  date: string;
  status: 'Pending' | 'Approved' | 'Delivered' | 'Dispatched';
  items: { productId: string; name: string; qty: number; price: number }[];
}

interface Customer {
  id: string;
  name: string;
  type: 'Retailer' | 'Distributor';
  beat: string;
  outstanding: number;
  lastVisit: string;
  phone: string;
}

interface Product {
  id: string;
  name: string;
  category: string;
  price: number;
  stock: number;
  sku: string;
}

interface Beat {
  id: string;
  name: string;
  day: string;
  outlets: number;
}

interface AttendanceLog {
  type: 'IN' | 'OUT';
  time: Date;
  location: string;
}

// --- Mock Data ---

const INITIAL_PRODUCTS: Product[] = [
  { id: '1', name: 'Premium Tea 250g', category: 'Beverages', price: 120, stock: 450, sku: 'bev-001' },
  { id: '2', name: 'Classic Coffee 50g', category: 'Beverages', price: 85, stock: 200, sku: 'bev-002' },
  { id: '3', name: 'Oat Cookies Pack', category: 'Snacks', price: 40, stock: 1200, sku: 'snk-001' },
  { id: '4', name: 'Spicy Chips Large', category: 'Snacks', price: 20, stock: 800, sku: 'snk-002' },
  { id: '5', name: 'Energy Drink 300ml', category: 'Beverages', price: 60, stock: 150, sku: 'bev-003' },
  { id: '6', name: 'Dark Chocolate Bar', category: 'Confectionery', price: 50, stock: 300, sku: 'cnf-001' },
];

const INITIAL_CUSTOMERS: Customer[] = [
  { id: '1', name: 'Super Mart', type: 'Retailer', beat: 'Monday Beat', outstanding: 12000, lastVisit: '2023-10-25', phone: '9876543210' },
  { id: '2', name: 'City Distributors', type: 'Distributor', beat: 'HQ Zone', outstanding: 0, lastVisit: '2023-10-20', phone: '9876543211' },
  { id: '3', name: 'Fresh Needs', type: 'Retailer', beat: 'Monday Beat', outstanding: 4500, lastVisit: '2023-10-26', phone: '9876543212' },
  { id: '4', name: 'Daily Bazar', type: 'Retailer', beat: 'Tuesday Beat', outstanding: 850, lastVisit: '2023-10-15', phone: '9876543213' },
  { id: '5', name: 'Corner Shop', type: 'Retailer', beat: 'Wednesday Beat', outstanding: 2100, lastVisit: '2023-10-22', phone: '9876543214' },
];

const INITIAL_ORDERS: Order[] = [
  { id: '101', customerId: '1', customerName: 'Super Mart', type: 'Secondary', amount: 4500, date: '2023-10-27', status: 'Pending', items: [{ productId: '1', name: 'Premium Tea', qty: 10, price: 120 }] },
  { id: '102', customerId: '2', customerName: 'City Distributors', type: 'Primary', amount: 125000, date: '2023-10-26', status: 'Approved', items: [] },
  { id: '103', customerId: '3', customerName: 'Fresh Needs', type: 'Secondary', amount: 1200, date: '2023-10-27', status: 'Delivered', items: [] },
];

const INITIAL_BEATS: Beat[] = [
  { id: '1', name: 'Monday Beat', day: 'Mon', outlets: 12 },
  { id: '2', name: 'Tuesday Beat', day: 'Tue', outlets: 8 },
  { id: '3', name: 'Wednesday Beat', day: 'Wed', outlets: 15 },
  { id: '4', name: 'Thursday Beat', day: 'Thu', outlets: 10 },
  { id: '5', name: 'Friday Beat', day: 'Fri', outlets: 14 },
];

// --- UI Components ---

const Button3D = ({ 
  children, 
  onClick, 
  variant = 'primary', 
  className = '', 
  disabled = false 
}: { 
  children: React.ReactNode, 
  onClick?: () => void, 
  variant?: 'primary' | 'secondary' | 'success' | 'danger' | 'neutral', 
  className?: string,
  disabled?: boolean
}) => {
  const base = "transition-all duration-100 rounded-xl font-bold border-b-4 active:border-b-0 active:translate-y-1 px-4 py-3 flex items-center justify-center gap-2 disabled:opacity-50 disabled:active:translate-y-0 disabled:active:border-b-4";
  
  const variants = {
    primary: "bg-indigo-600 text-white border-indigo-800 hover:bg-indigo-500",
    secondary: "bg-purple-600 text-white border-purple-800 hover:bg-purple-500",
    success: "bg-emerald-500 text-white border-emerald-700 hover:bg-emerald-400",
    danger: "bg-rose-500 text-white border-rose-700 hover:bg-rose-400",
    neutral: "bg-white text-slate-700 border-slate-300 hover:bg-slate-50",
  };

  return (
    <button onClick={onClick} disabled={disabled} className={`${base} ${variants[variant]} ${className}`}>
      {children}
    </button>
  );
};

const GlassCard = ({ children, className = '', onClick }: { children: React.ReactNode, className?: string, onClick?: () => void }) => (
  <div onClick={onClick} className={`bg-white/70 backdrop-blur-md border border-white/50 shadow-lg rounded-2xl ${className}`}>
    {children}
  </div>
);

const Header = ({ title, onBack, rightAction, subtitle }: { title: string, onBack?: () => void, rightAction?: React.ReactNode, subtitle?: string }) => (
  <div className="bg-white/80 backdrop-blur-md px-4 py-4 sticky top-0 z-20 shadow-sm border-b border-gray-100/50">
    <div className="flex items-center justify-between">
      <div className="flex items-center gap-3">
        {onBack && (
          <button onClick={onBack} className="p-2 -ml-2 text-gray-600 rounded-full hover:bg-gray-100/50 active:scale-95 transition-transform">
            <ArrowLeft size={22} />
          </button>
        )}
        <div>
          <h1 className="text-xl font-bold text-gray-900 tracking-tight">{title}</h1>
          {subtitle && <p className="text-xs text-gray-500 font-medium mt-0.5">{subtitle}</p>}
        </div>
      </div>
      {rightAction}
    </div>
  </div>
);

const ModuleCard = ({ icon: Icon, label, onClick, colorClass, highlight }: { icon: any, label: string, onClick: () => void, colorClass: string, highlight?: boolean }) => (
  <button 
    onClick={onClick}
    className={`flex flex-col items-center justify-center p-4 rounded-2xl border transition-all active:scale-95 hover:shadow-xl h-[110px] bg-white/60 backdrop-blur-sm ${highlight ? 'shadow-indigo-100 border-indigo-200' : 'border-white/60 shadow-lg'}`}
  >
    <div className={`p-2.5 rounded-xl mb-3 ${colorClass} bg-opacity-10 shadow-inner`}>
      <Icon size={22} className={colorClass.replace('bg-', 'text-')} />
    </div>
    <span className={`text-[11px] font-bold text-center leading-tight ${highlight ? 'text-indigo-900' : 'text-slate-600'}`}>{label}</span>
  </button>
);

const Modal = ({ isOpen, onClose, title, children }: { isOpen: boolean, onClose: () => void, title: string, children: React.ReactNode }) => {
  if (!isOpen) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/40 backdrop-blur-sm p-4 sm:p-0">
      <div className="bg-white w-full sm:w-[400px] rounded-2xl shadow-2xl animate-slide-up flex flex-col max-h-[90vh]">
        <div className="p-4 border-b border-gray-100 flex justify-between items-center">
          <h3 className="font-bold text-lg">{title}</h3>
          <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-full"><X size={20} /></button>
        </div>
        <div className="p-4 overflow-y-auto">{children}</div>
      </div>
    </div>
  );
};

// --- Modules ---

// 1. Dashboard
const Dashboard = ({ navigate, isClockedIn }: { navigate: (view: ViewState) => void, isClockedIn: boolean }) => {
  return (
    <div className="p-5 pb-24 space-y-6 min-h-screen">
      <header className="flex justify-between items-center pt-2">
        <div>
          <p className="text-slate-500 text-xs font-bold uppercase tracking-wider mb-1">Welcome back</p>
          <h1 className="text-3xl font-black text-slate-800 tracking-tight">Rahul Sharma</h1>
        </div>
        <div onClick={() => navigate('performance')} className="h-12 w-12 bg-white/50 backdrop-blur border border-white shadow-lg rounded-full flex items-center justify-center text-indigo-600 font-black active:scale-95 transition-transform cursor-pointer">
          RS
        </div>
      </header>

      {/* Attendance Status Card */}
      <div 
        onClick={() => navigate('attendance')}
        className={`rounded-2xl p-6 shadow-xl relative overflow-hidden cursor-pointer transition-transform active:scale-[0.98] border border-white/20 ${isClockedIn ? 'bg-gradient-to-br from-indigo-600 to-indigo-700 text-white' : 'bg-white/80 backdrop-blur-md text-slate-800'}`}
      >
        <div className="relative z-10 flex justify-between items-center">
          <div>
            <div className={`flex items-center gap-2 text-xs font-bold uppercase mb-2 ${isClockedIn ? 'text-indigo-200' : 'text-slate-400'}`}>
              <Clock size={14} />
              {isClockedIn ? 'Currently Active' : 'Off Duty'}
            </div>
            <h3 className="text-2xl font-bold">{isClockedIn ? 'Clocked In' : 'Not Clocked In'}</h3>
            <p className={`text-sm mt-1 font-medium ${isClockedIn ? 'text-indigo-100' : 'text-slate-500'}`}>
              {isClockedIn ? 'Tap to view logs' : 'Tap to mark attendance'}
            </p>
          </div>
          <div className={`h-14 w-14 rounded-full flex items-center justify-center shadow-inner ${isClockedIn ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-400'}`}>
             <ChevronRight size={28} />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <GlassCard onClick={() => navigate('sales')} className="p-4 active:scale-95 transition-transform cursor-pointer">
           <div className="flex items-start justify-between mb-3">
             <div className="p-2.5 bg-emerald-50 text-emerald-600 rounded-xl shadow-sm"><BarChart2 size={20} /></div>
             <span className="text-xs font-bold text-emerald-600 bg-emerald-50 px-2 py-1 rounded-lg">+12%</span>
           </div>
           <p className="text-slate-500 text-xs font-bold uppercase">Total Sales</p>
           <h3 className="text-2xl font-black text-slate-800 mt-1">₹ 45.2k</h3>
        </GlassCard>
        <GlassCard onClick={() => navigate('targets')} className="p-4 active:scale-95 transition-transform cursor-pointer">
           <div className="flex items-start justify-between mb-3">
             <div className="p-2.5 bg-amber-50 text-amber-600 rounded-xl shadow-sm"><Target size={20} /></div>
             <span className="text-xs font-bold text-slate-400">8/12</span>
           </div>
           <p className="text-slate-500 text-xs font-bold uppercase">Visits Done</p>
           <h3 className="text-2xl font-black text-slate-800 mt-1">66%</h3>
        </GlassCard>
      </div>

      <div>
        <div className="flex justify-between items-center mb-4 px-1">
          <h3 className="text-lg font-bold text-slate-800">Modules</h3>
        </div>
        <div className="grid grid-cols-3 gap-3">
          <ModuleCard icon={ShoppingCart} label="Orders" colorClass="bg-blue-600" onClick={() => navigate('orders')} highlight />
          <ModuleCard icon={Box} label="Products" colorClass="bg-orange-600" onClick={() => navigate('products')} />
          <ModuleCard icon={Users} label="Customers" colorClass="bg-purple-600" onClick={() => navigate('customers')} />
          
          <ModuleCard icon={Map} label="Beats" colorClass="bg-teal-600" onClick={() => navigate('beats')} />
          <ModuleCard icon={Truck} label="Operations" colorClass="bg-slate-700" onClick={() => navigate('operations')} />
          <ModuleCard icon={Briefcase} label="Inventory" colorClass="bg-amber-600" onClick={() => navigate('inventory')} />

          <ModuleCard icon={Target} label="Targets" colorClass="bg-red-600" onClick={() => navigate('targets')} />
          <ModuleCard icon={Gift} label="Schemes" colorClass="bg-pink-600" onClick={() => navigate('schemes')} />
          <ModuleCard icon={FileText} label="Reports" colorClass="bg-gray-600" onClick={() => navigate('reports')} />
        </div>
      </div>
    </div>
  );
};

// 2. Orders Module with Filters and Status
const OrdersModule = ({ 
  onBack, 
  navigate,
  orders,
  setOrders 
}: { 
  onBack: () => void, 
  navigate: (v: ViewState) => void,
  orders: Order[],
  setOrders: (o: Order[]) => void
}) => {
  const [activeTab, setActiveTab] = useState<'Secondary' | 'Primary'>('Secondary');
  const [statusFilter, setStatusFilter] = useState<string>('All');

  const filteredOrders = orders.filter(o => {
    const typeMatch = o.type === activeTab;
    const statusMatch = statusFilter === 'All' || o.status === statusFilter;
    return typeMatch && statusMatch;
  });

  return (
    <div className="flex flex-col h-full">
      <Header 
        title="Orders" 
        onBack={onBack} 
        rightAction={
          <Button3D variant="primary" onClick={() => navigate('create_order')} className="px-3 py-2 !rounded-lg text-sm">
            <Plus size={16}/> New
          </Button3D>
        }
      />
      <div className="p-4 flex-1 overflow-y-auto">
        {/* Tab Switcher */}
        <div className="flex bg-white/60 p-1 rounded-xl shadow-inner mb-4 border border-white/50 backdrop-blur-sm">
          {(['Secondary', 'Primary'] as const).map(tab => (
            <button 
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`flex-1 py-2.5 text-sm font-bold rounded-lg transition-all ${activeTab === tab ? 'bg-white text-indigo-700 shadow-md' : 'text-slate-500 hover:bg-white/50'}`}
            >
              {tab} Sales
            </button>
          ))}
        </div>

        {/* Status Filter Dropdown */}
        <div className="mb-4 flex justify-end">
          <div className="relative inline-block">
             <select 
               value={statusFilter}
               onChange={(e) => setStatusFilter(e.target.value)}
               className="appearance-none bg-white border border-gray-200 text-gray-700 py-2 px-4 pr-8 rounded-xl leading-tight focus:outline-none focus:bg-white focus:border-indigo-500 font-medium text-sm shadow-sm"
             >
               <option value="All">All Status</option>
               <option value="Pending">Pending</option>
               <option value="Approved">Approved</option>
               <option value="Delivered">Delivered</option>
             </select>
             <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-gray-700">
               <ChevronDown size={14} />
             </div>
          </div>
        </div>

        <div className="space-y-3">
          {filteredOrders.length === 0 ? (
            <div className="text-center py-10 opacity-50">
              <Package size={48} className="mx-auto mb-2"/>
              <p>No orders found</p>
            </div>
          ) : (
            filteredOrders.map(order => (
              <GlassCard key={order.id} className="p-4 active:scale-[0.99] transition-transform">
                <div className="flex justify-between items-start mb-3">
                  <div>
                    <h3 className="font-bold text-gray-900">{order.customerName}</h3>
                    <p className="text-xs text-gray-500 font-medium">#{order.id} • {new Date(order.date).toLocaleDateString()}</p>
                  </div>
                  <span className={`px-2.5 py-1 rounded-lg text-[10px] font-bold uppercase tracking-wide border ${
                    order.status === 'Approved' ? 'bg-emerald-50 text-emerald-700 border-emerald-100' : 
                    order.status === 'Pending' ? 'bg-amber-50 text-amber-700 border-amber-100' : 
                    order.status === 'Delivered' ? 'bg-blue-50 text-blue-700 border-blue-100' :
                    'bg-gray-50 text-gray-600 border-gray-100'
                  }`}>{order.status}</span>
                </div>
                <div className="flex justify-between items-center pt-3 border-t border-gray-100/50">
                  <div className="flex items-center gap-2 text-xs text-gray-500 font-bold">
                    <Package size={14} />
                    {order.items.length} Items
                  </div>
                  <p className="font-black text-gray-900 text-lg">₹{order.amount.toLocaleString()}</p>
                </div>
              </GlassCard>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

// 3. Create Order Module (New Feature)
const CreateOrderModule = ({ 
  onBack, 
  customers, 
  products, 
  onSaveOrder 
}: { 
  onBack: () => void, 
  customers: Customer[], 
  products: Product[],
  onSaveOrder: (o: Order) => void
}) => {
  const [selectedCustomer, setSelectedCustomer] = useState('');
  const [cart, setCart] = useState<{productId: string, qty: number}[]>([]);
  
  const handleAddToCart = (productId: string, delta: number) => {
    setCart(prev => {
      const existing = prev.find(i => i.productId === productId);
      if (existing) {
        const newQty = existing.qty + delta;
        if (newQty <= 0) return prev.filter(i => i.productId !== productId);
        return prev.map(i => i.productId === productId ? {...i, qty: newQty} : i);
      } else {
        if (delta > 0) return [...prev, { productId, qty: delta }];
        return prev;
      }
    });
  };

  const getProduct = (id: string) => products.find(p => p.id === id);
  const totalAmount = cart.reduce((sum, item) => sum + (getProduct(item.productId)?.price || 0) * item.qty, 0);

  const handleSave = () => {
    if (!selectedCustomer) return;
    const cust = customers.find(c => c.id === selectedCustomer);
    if (!cust) return;

    const newOrder: Order = {
      id: Math.random().toString(36).substr(2, 6).toUpperCase(),
      customerId: cust.id,
      customerName: cust.name,
      type: 'Secondary',
      amount: totalAmount,
      date: new Date().toISOString(),
      status: 'Pending',
      items: cart.map(i => {
        const p = getProduct(i.productId)!;
        return { productId: i.productId, name: p.name, price: p.price, qty: i.qty };
      })
    };
    onSaveOrder(newOrder);
    onBack();
  };

  return (
    <div className="flex flex-col h-full bg-slate-50">
      <Header title="New Order" onBack={onBack} />
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        <div className="bg-white p-4 rounded-2xl shadow-sm border border-gray-100">
          <label className="block text-xs font-bold text-gray-500 uppercase mb-2">Select Retailer</label>
          <select 
            className="w-full p-3 bg-gray-50 rounded-xl border-none font-semibold text-gray-900 focus:ring-2 focus:ring-indigo-500"
            value={selectedCustomer}
            onChange={e => setSelectedCustomer(e.target.value)}
          >
            <option value="">-- Choose Customer --</option>
            {customers.map(c => <option key={c.id} value={c.id}>{c.name} ({c.beat})</option>)}
          </select>
        </div>

        <div className="space-y-3 pb-24">
           {products.map(product => {
             const inCart = cart.find(c => c.productId === product.id)?.qty || 0;
             return (
               <GlassCard key={product.id} className="p-3 flex items-center justify-between">
                 <div className="flex-1">
                   <p className="font-bold text-gray-900">{product.name}</p>
                   <p className="text-xs text-gray-500">₹{product.price} • Stock: {product.stock}</p>
                 </div>
                 {inCart === 0 ? (
                    <Button3D variant="neutral" onClick={() => handleAddToCart(product.id, 1)} className="px-4 py-1.5 text-xs">Add</Button3D>
                 ) : (
                    <div className="flex items-center gap-3 bg-indigo-50 rounded-xl p-1">
                      <button onClick={() => handleAddToCart(product.id, -1)} className="w-8 h-8 flex items-center justify-center bg-white rounded-lg shadow-sm font-bold text-indigo-600">-</button>
                      <span className="font-bold text-indigo-900 w-4 text-center">{inCart}</span>
                      <button onClick={() => handleAddToCart(product.id, 1)} className="w-8 h-8 flex items-center justify-center bg-indigo-600 text-white rounded-lg shadow-sm font-bold">+</button>
                    </div>
                 )}
               </GlassCard>
             );
           })}
        </div>
      </div>

      <div className="bg-white p-4 border-t border-gray-100 shadow-[0_-4px_20px_rgba(0,0,0,0.05)] sticky bottom-0">
         <div className="flex justify-between items-center mb-4">
            <span className="text-gray-500 font-medium">Total Items: {cart.length}</span>
            <span className="text-2xl font-black text-gray-900">₹{totalAmount.toLocaleString()}</span>
         </div>
         <Button3D 
           variant="primary" 
           className="w-full py-4 text-lg" 
           onClick={handleSave}
           disabled={!selectedCustomer || cart.length === 0}
         >
           Place Order
         </Button3D>
      </div>
    </div>
  );
};

// 4. Products Module with Add/Edit
const ProductsModule = ({ 
  onBack, 
  products, 
  setProducts 
}: { 
  onBack: () => void,
  products: Product[],
  setProducts: (p: Product[]) => void
}) => {
  const [search, setSearch] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);

  // Form State
  const [form, setForm] = useState<Partial<Product>>({});

  const filtered = products.filter(p => p.name.toLowerCase().includes(search.toLowerCase()));

  const handleEdit = (p: Product) => {
    setEditingProduct(p);
    setForm(p);
    setIsModalOpen(true);
  };

  const handleAdd = () => {
    setEditingProduct(null);
    setForm({ name: '', category: 'General', price: 0, stock: 0, sku: '' });
    setIsModalOpen(true);
  };

  const handleSave = () => {
    if (!form.name || !form.price) return;
    
    if (editingProduct) {
      setProducts(products.map(p => p.id === editingProduct.id ? { ...p, ...form } as Product : p));
    } else {
      setProducts([...products, { ...form, id: Math.random().toString(), sku: `SKU-${Math.floor(Math.random()*1000)}` } as Product]);
    }
    setIsModalOpen(false);
  };

  return (
    <div className="flex flex-col h-full">
      <Header 
        title="Products" 
        onBack={onBack} 
        rightAction={<Button3D variant="primary" onClick={handleAdd} className="px-3 py-2 !rounded-lg"><Plus size={18}/></Button3D>} 
      />
      <div className="bg-white/80 backdrop-blur-md px-4 py-3 border-b border-gray-100 sticky top-[70px] z-10">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
          <input 
            type="text" 
            placeholder="Search SKU or Name..." 
            className="w-full pl-10 pr-4 py-3 bg-gray-100 border-none rounded-xl text-sm focus:ring-2 focus:ring-indigo-500 outline-none font-medium"
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>
      </div>
      
      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {filtered.map(p => (
          <GlassCard key={p.id} className="p-3 flex gap-4">
             <div className="w-20 h-20 bg-gray-50 rounded-xl flex items-center justify-center text-gray-400 border border-gray-100">
               <Box size={28} />
             </div>
             <div className="flex-1 flex flex-col justify-center">
               <div className="flex justify-between items-start">
                 <div>
                   <span className="text-[10px] font-bold text-indigo-600 uppercase tracking-wide bg-indigo-50 px-1.5 py-0.5 rounded">{p.category}</span>
                   <h3 className="font-bold text-gray-900 text-sm mt-1">{p.name}</h3>
                 </div>
                 <button onClick={() => handleEdit(p)} className="p-2 text-gray-400 hover:text-indigo-600"><Edit2 size={16}/></button>
               </div>
               <div className="flex justify-between items-end mt-2">
                 <div>
                    <span className="block font-black text-gray-900">₹{p.price}</span>
                    <p className="text-[10px] text-gray-400">SKU: {p.sku}</p>
                 </div>
                 <span className={`text-xs font-bold px-2 py-1 rounded-lg ${p.stock > 200 ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700'}`}>
                   {p.stock} units
                 </span>
               </div>
             </div>
          </GlassCard>
        ))}
      </div>

      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title={editingProduct ? "Edit Product" : "New Product"}>
         <div className="space-y-4">
            <div>
              <label className="text-xs font-bold text-gray-500 uppercase">Product Name</label>
              <input className="w-full mt-1 p-3 bg-gray-50 rounded-xl border-none" value={form.name} onChange={e => setForm({...form, name: e.target.value})} />
            </div>
            <div className="grid grid-cols-2 gap-4">
               <div>
                 <label className="text-xs font-bold text-gray-500 uppercase">Price</label>
                 <input type="number" className="w-full mt-1 p-3 bg-gray-50 rounded-xl border-none" value={form.price} onChange={e => setForm({...form, price: Number(e.target.value)})} />
               </div>
               <div>
                 <label className="text-xs font-bold text-gray-500 uppercase">Stock</label>
                 <input type="number" className="w-full mt-1 p-3 bg-gray-50 rounded-xl border-none" value={form.stock} onChange={e => setForm({...form, stock: Number(e.target.value)})} />
               </div>
            </div>
            <div>
              <label className="text-xs font-bold text-gray-500 uppercase">Category</label>
              <select className="w-full mt-1 p-3 bg-gray-50 rounded-xl border-none" value={form.category} onChange={e => setForm({...form, category: e.target.value})}>
                 <option>Beverages</option>
                 <option>Snacks</option>
                 <option>Confectionery</option>
                 <option>General</option>
              </select>
            </div>
            <Button3D onClick={handleSave} className="w-full py-3 mt-4">Save Product</Button3D>
         </div>
      </Modal>
    </div>
  );
};

// 5. Customers Module with Add/Sort
const CustomersModule = ({ 
  onBack, 
  customers,
  setCustomers 
}: { 
  onBack: () => void,
  customers: Customer[],
  setCustomers: (c: Customer[]) => void
}) => {
  const [sortOutstanding, setSortOutstanding] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newCust, setNewCust] = useState<Partial<Customer>>({ name: '', beat: '', type: 'Retailer', phone: '' });

  const sortedCustomers = [...customers].sort((a, b) => {
    return sortOutstanding ? b.outstanding - a.outstanding : 0;
  });

  const handleAdd = () => {
    if (!newCust.name) return;
    const customer: Customer = {
      id: Math.random().toString(),
      name: newCust.name!,
      type: newCust.type as any || 'Retailer',
      beat: newCust.beat || 'General',
      phone: newCust.phone || '',
      outstanding: 0,
      lastVisit: new Date().toISOString()
    };
    setCustomers([...customers, customer]);
    setIsModalOpen(false);
    setNewCust({ name: '', beat: '', type: 'Retailer', phone: '' });
  };

  return (
    <div className="flex flex-col h-full">
      <Header 
        title="Customers" 
        onBack={onBack} 
        rightAction={<Button3D variant="primary" onClick={() => setIsModalOpen(true)} className="px-3 py-2 !rounded-lg"><Plus size={18}/></Button3D>}
      />
      <div className="p-4 flex flex-col h-full">
        <div className="flex justify-end mb-4">
           <button 
             onClick={() => setSortOutstanding(!sortOutstanding)}
             className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-colors ${sortOutstanding ? 'bg-indigo-100 text-indigo-700' : 'bg-gray-100 text-gray-600'}`}
           >
             <Filter size={14} />
             Sort: Outstanding {sortOutstanding ? '(High-Low)' : ''}
           </button>
        </div>

        <div className="space-y-3 overflow-y-auto pb-20">
          {sortedCustomers.map(cust => (
            <GlassCard key={cust.id} className="p-4">
               <div className="flex justify-between items-start mb-2">
                  <div className="flex items-center gap-3">
                    <div className="h-12 w-12 bg-purple-50 rounded-2xl flex items-center justify-center text-purple-600 font-bold border border-purple-100 shadow-sm">
                      {cust.name.charAt(0)}
                    </div>
                    <div>
                      <h3 className="font-bold text-gray-900">{cust.name}</h3>
                      <p className="text-xs text-gray-500 font-medium">{cust.type} • {cust.beat}</p>
                    </div>
                  </div>
                  <a href={`tel:${cust.phone}`} className="p-2.5 bg-emerald-50 text-emerald-600 rounded-xl hover:bg-emerald-100"><Phone size={18} /></a>
               </div>
               <div className="mt-4 grid grid-cols-2 gap-3">
                  <div className="bg-gray-50 p-2.5 rounded-xl border border-gray-100">
                     <p className="text-[10px] text-gray-400 uppercase font-bold">Outstanding</p>
                     <p className="text-sm font-black text-rose-500">₹{cust.outstanding.toLocaleString()}</p>
                  </div>
                  <div className="bg-gray-50 p-2.5 rounded-xl border border-gray-100">
                     <p className="text-[10px] text-gray-400 uppercase font-bold">Last Visit</p>
                     <p className="text-sm font-bold text-gray-800">{new Date(cust.lastVisit).toLocaleDateString()}</p>
                  </div>
               </div>
            </GlassCard>
          ))}
        </div>
      </div>

      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="Add Retailer">
         <div className="space-y-4">
            <input placeholder="Shop Name" className="w-full p-3 bg-gray-50 rounded-xl" value={newCust.name} onChange={e => setNewCust({...newCust, name: e.target.value})}/>
            <select className="w-full p-3 bg-gray-50 rounded-xl" value={newCust.type} onChange={e => setNewCust({...newCust, type: e.target.value as any})}>
              <option>Retailer</option>
              <option>Distributor</option>
            </select>
            <input placeholder="Beat Name (e.g., Monday Beat)" className="w-full p-3 bg-gray-50 rounded-xl" value={newCust.beat} onChange={e => setNewCust({...newCust, beat: e.target.value})}/>
            <input placeholder="Phone Number" className="w-full p-3 bg-gray-50 rounded-xl" value={newCust.phone} onChange={e => setNewCust({...newCust, phone: e.target.value})}/>
            <Button3D onClick={handleAdd} className="w-full py-3 mt-4">Save Customer</Button3D>
         </div>
      </Modal>
    </div>
  );
};

// 6. Targets Module (Enhanced)
const TargetsModule = ({ onBack }: { onBack: () => void }) => {
  const [view, setView] = useState<'Monthly' | 'Daily'>('Monthly');

  return (
    <div className="flex flex-col h-full">
      <Header title="Targets" onBack={onBack} rightAction={<TrendingUp size={20} className="text-gray-600"/>} />
      <div className="p-4 space-y-4">
        {/* Toggle */}
        <div className="flex bg-gray-100 p-1 rounded-xl mb-2">
           <button onClick={() => setView('Monthly')} className={`flex-1 py-2 rounded-lg text-xs font-bold transition-all ${view === 'Monthly' ? 'bg-white shadow text-indigo-600' : 'text-gray-500'}`}>Monthly</button>
           <button onClick={() => setView('Daily')} className={`flex-1 py-2 rounded-lg text-xs font-bold transition-all ${view === 'Daily' ? 'bg-white shadow text-indigo-600' : 'text-gray-500'}`}>Daily</button>
        </div>

        <GlassCard className="p-6 flex flex-col items-center">
            <div className="w-40 h-40 rounded-full border-[12px] border-gray-100 flex items-center justify-center relative border-t-indigo-500 border-r-indigo-500 rotate-45">
               <div className="rotate-[-45deg] text-center">
                  <span className="block text-3xl font-black text-gray-800">{view === 'Monthly' ? '75%' : '40%'}</span>
                  <span className="text-[10px] text-gray-400 uppercase font-bold">Achieved</span>
               </div>
            </div>
            <p className="mt-6 font-bold text-gray-900 text-lg">{view} Sales Target</p>
            <p className="text-sm text-gray-500 font-medium">₹ {view === 'Monthly' ? '3.5L / 5.0L' : '12k / 30k'}</p>
        </GlassCard>
        
        <div className="space-y-3">
           <h3 className="font-bold text-gray-900 text-sm uppercase px-1">Breakdown</h3>
           {[{l:'New Outlets', v: '12/20', p:'60%'}, {l:'Product Lines', v: '45/50', p:'90%'}, {l:'Collections', v: '₹2.1L/₹3L', p:'70%'}].map((t, i) => (
             <GlassCard key={i} className="p-4 border-gray-100">
                <div className="flex justify-between mb-2">
                   <span className="text-sm font-bold text-gray-700">{t.l}</span>
                   <span className="text-sm font-black text-gray-900">{t.v}</span>
                </div>
                <div className="w-full bg-gray-100 h-2.5 rounded-full overflow-hidden">
                   <div style={{width: t.p}} className={`h-full rounded-full shadow-sm ${i===0?'bg-orange-500':i===1?'bg-emerald-500':'bg-blue-500'}`}></div>
                </div>
             </GlassCard>
           ))}
        </div>
      </div>
    </div>
  );
};

// 7. Operations Module (Delivery)
const OperationsModule = ({ 
  onBack, 
  orders,
  setOrders 
}: { 
  onBack: () => void,
  orders: Order[],
  setOrders: (o: Order[]) => void
}) => {
  const deliveries = orders.filter(o => o.status === 'Approved' || o.status === 'Dispatched');

  const markDelivered = (id: string) => {
    setOrders(orders.map(o => o.id === id ? { ...o, status: 'Delivered' } : o));
  };

  return (
    <div className="flex flex-col h-full">
      <Header title="Operations & Logistics" onBack={onBack} />
      <div className="p-4 space-y-4">
         <h3 className="font-bold text-gray-900 text-sm uppercase flex items-center gap-2">
            <Truck size={16} /> Pending Deliveries
         </h3>
         {deliveries.length === 0 ? (
            <p className="text-center text-gray-400 py-4 text-sm">No pending deliveries.</p>
         ) : (
           deliveries.map(o => (
             <GlassCard key={o.id} className="p-4">
                <div className="flex justify-between mb-2">
                   <span className="font-bold text-gray-900">Order #{o.id}</span>
                   <span className="text-[10px] bg-blue-50 text-blue-700 px-2 py-1 rounded-lg font-bold uppercase">{o.status}</span>
                </div>
                <p className="text-sm text-gray-600 mb-4 font-medium">To: {o.customerName}</p>
                <div className="flex gap-2">
                   <Button3D variant="success" onClick={() => markDelivered(o.id)} className="flex-1 py-2 text-xs">Mark Delivered</Button3D>
                   <Button3D variant="neutral" className="py-2 px-3"><Phone size={16}/></Button3D>
                </div>
             </GlassCard>
           ))
         )}
      </div>
    </div>
  );
};

// 8. Beats Management
const BeatsModule = ({ onBack, beats, setBeats }: { onBack: () => void, beats: Beat[], setBeats: (b: Beat[]) => void }) => {
  const [selectedDay, setSelectedDay] = useState('Mon');
  const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'];
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newBeat, setNewBeat] = useState({ name: '', day: 'Mon' });

  const currentBeats = beats.filter(b => b.day === selectedDay);

  const addBeat = () => {
    setBeats([...beats, { id: Math.random().toString(), name: newBeat.name, day: newBeat.day, outlets: 0 }]);
    setIsModalOpen(false);
  };
  
  return (
    <div className="flex flex-col h-full">
      <Header title="Beats & Routes" onBack={onBack} rightAction={<Button3D variant="primary" onClick={() => setIsModalOpen(true)} className="p-2 !rounded-lg"><Plus size={18}/></Button3D>} />
      <div className="bg-white/50 backdrop-blur p-2 flex justify-between border-b border-gray-100 overflow-x-auto sticky top-[60px] z-10">
        {days.map(d => (
          <button 
            key={d} 
            onClick={() => setSelectedDay(d)}
            className={`w-14 h-14 rounded-xl flex flex-col items-center justify-center text-xs font-bold transition-all ${selectedDay === d ? 'bg-teal-600 text-white shadow-lg shadow-teal-200' : 'text-gray-400 bg-white hover:bg-gray-50'}`}
          >
            {d}
          </button>
        ))}
      </div>
      <div className="p-4 flex-1 overflow-y-auto">
        <div className="mb-4 flex items-center justify-between">
           <span className="text-xs font-bold text-gray-500 uppercase">Routes for {selectedDay}</span>
        </div>
        <div className="space-y-3">
           {currentBeats.length === 0 && <p className="text-center text-gray-400 text-sm">No routes assigned.</p>}
           {currentBeats.map((b) => (
             <GlassCard key={b.id} className="p-4 flex justify-between items-center">
                <div>
                   <h4 className="font-bold text-gray-900">{b.name}</h4>
                   <p className="text-xs text-gray-500 font-medium">{b.outlets} Outlets</p>
                </div>
                <div className="h-8 w-8 bg-teal-50 rounded-full flex items-center justify-center text-teal-600">
                   <Map size={16} />
                </div>
             </GlassCard>
           ))}
        </div>
      </div>

      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="Add New Route">
         <div className="space-y-4">
            <input placeholder="Route Name" className="w-full p-3 bg-gray-50 rounded-xl" value={newBeat.name} onChange={e => setNewBeat({...newBeat, name: e.target.value})} />
            <select className="w-full p-3 bg-gray-50 rounded-xl" value={newBeat.day} onChange={e => setNewBeat({...newBeat, day: e.target.value})}>
               {days.map(d => <option key={d} value={d}>{d}</option>)}
            </select>
            <Button3D onClick={addBeat} className="w-full py-3">Create Route</Button3D>
         </div>
      </Modal>
    </div>
  );
};

// 9. Inventory Module (Categorized)
const InventoryModule = ({ onBack, products }: { onBack: () => void, products: Product[] }) => {
  const [tab, setTab] = useState<'Distributor' | 'SuperStockist'>('Distributor');

  return (
    <div className="flex flex-col h-full">
      <Header title="Inventory" onBack={onBack} rightAction={<Briefcase size={20} className="text-gray-600" />} />
      <div className="p-4 space-y-4">
        <div className="flex bg-gray-100 p-1 rounded-xl">
           <button onClick={() => setTab('Distributor')} className={`flex-1 py-2 rounded-lg text-xs font-bold transition-all ${tab === 'Distributor' ? 'bg-white shadow text-amber-600' : 'text-gray-500'}`}>Distributor (Van)</button>
           <button onClick={() => setTab('SuperStockist')} className={`flex-1 py-2 rounded-lg text-xs font-bold transition-all ${tab === 'SuperStockist' ? 'bg-white shadow text-amber-600' : 'text-gray-500'}`}>Super Stockist</button>
        </div>

        <GlassCard className="p-0 overflow-hidden border-0">
          <table className="w-full text-sm text-left">
            <thead className="bg-amber-50 text-amber-900 font-bold">
              <tr>
                <th className="p-3 pl-4">Product</th>
                <th className="p-3 text-right pr-4">Stock</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {products.map(p => (
                <tr key={p.id} className="bg-white/50">
                  <td className="p-3 pl-4 font-bold text-gray-700">{p.name}</td>
                  <td className="p-3 pr-4 text-right">
                    {tab === 'Distributor' ? Math.floor(p.stock / 5) : p.stock}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </GlassCard>
        
        <Button3D variant="primary" className="w-full py-3 bg-amber-600 border-amber-800">
          Request Stock Transfer
        </Button3D>
      </div>
    </div>
  );
};

// Placeholder Modules
const SchemesModule = ({ onBack }: { onBack: () => void }) => (
   <div className="flex flex-col h-full">
     <Header title="Schemes" onBack={onBack} />
     <div className="p-4 space-y-4">
        <GlassCard className="p-5 bg-gradient-to-r from-pink-500 to-rose-500 text-white border-0">
           <div className="flex justify-between items-start mb-2">
              <span className="bg-white/20 px-2 py-0.5 rounded text-xs font-bold backdrop-blur-md">Valid till 30 Oct</span>
              <Gift size={20} />
           </div>
           <h3 className="text-2xl font-black mb-1">Buy 10 Get 1 Free</h3>
           <p className="text-pink-100 text-sm font-medium">On all Premium Tea 250g packs.</p>
        </GlassCard>
     </div>
   </div>
);

const ReportsModule = ({ onBack }: { onBack: () => void }) => (
  <div className="flex flex-col h-full">
    <Header title="Reports" onBack={onBack} />
    <div className="p-4 space-y-3">
       {['Daily Sales Report', 'Attendance Summary', 'Expense Claim'].map((r, i) => (
         <GlassCard key={i} className="p-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
               <div className="p-2 bg-gray-100 text-gray-600 rounded-lg"><FileText size={20}/></div>
               <div>
                  <h4 className="text-sm font-bold text-gray-900">{r}</h4>
                  <p className="text-xs text-gray-500">PDF • 1.2 MB</p>
               </div>
            </div>
            <button className="p-2 text-gray-400 hover:text-indigo-600"><Download size={20}/></button>
         </GlassCard>
       ))}
    </div>
  </div>
);

// Attendance
const AttendanceModule = ({ onBack, isClockedIn, setIsClockedIn, logs, setLogs }: { onBack: () => void, isClockedIn: boolean, setIsClockedIn: (v: boolean) => void, logs: AttendanceLog[], setLogs: (l: AttendanceLog[]) => void }) => {
  const handleToggle = () => {
    const newLog: AttendanceLog = {
      type: isClockedIn ? 'OUT' : 'IN',
      time: new Date(),
      location: 'Sector 45, Gurgaon'
    };
    setLogs([newLog, ...logs]);
    setIsClockedIn(!isClockedIn);
  };

  return (
    <div className="flex flex-col h-full">
      <Header title="Attendance" onBack={onBack} subtitle={new Date().toDateString()} />
      <div className="flex-1 overflow-y-auto p-6">
        <div className="flex flex-col items-center justify-center py-8">
          <div className="relative group">
             <div className={`absolute inset-0 rounded-full blur-xl opacity-20 ${isClockedIn ? 'bg-red-500' : 'bg-indigo-500'}`}></div>
             <button 
               onClick={handleToggle}
               className={`relative w-56 h-56 rounded-full flex flex-col items-center justify-center shadow-2xl transition-all duration-300 active:scale-95 border-8 border-white ${
                 isClockedIn 
                 ? 'bg-red-50 text-red-500' 
                 : 'bg-gradient-to-b from-indigo-500 to-indigo-700 text-white'
               }`}
             >
               <span className="text-3xl font-black tracking-tight">{isClockedIn ? 'CLOCK OUT' : 'CLOCK IN'}</span>
               <span className="text-xs font-bold mt-2 opacity-80 uppercase tracking-widest">{isClockedIn ? 'Stop Shift' : 'Start Shift'}</span>
             </button>
          </div>
          <div className="mt-8 flex items-center gap-2 text-gray-500 text-sm bg-white/50 backdrop-blur px-4 py-2 rounded-full border border-gray-100 shadow-sm font-medium">
            <MapPin size={16} className="text-indigo-500" />
            <span>Sector 45, Gurgaon</span>
          </div>
        </div>

        <div className="mt-8">
          <h3 className="text-sm font-bold text-gray-900 uppercase tracking-wide mb-4 pl-2">Today's Activity</h3>
          <div className="space-y-4 relative before:absolute before:left-[19px] before:top-2 before:bottom-2 before:w-[2px] before:bg-gray-200">
            {logs.map((log, idx) => (
              <div key={idx} className="flex gap-4 relative">
                <div className={`w-10 h-10 rounded-full flex items-center justify-center z-10 border-4 border-gray-50 ${log.type === 'IN' ? 'bg-emerald-500 text-white shadow-emerald-200' : 'bg-rose-500 text-white shadow-rose-200'} shadow-lg`}>
                  {log.type === 'IN' ? <CheckCircle2 size={16} /> : <LogOut size={16} />}
                </div>
                <GlassCard className="flex-1 p-3 flex justify-between items-center">
                   <div>
                     <span className={`font-bold text-sm block ${log.type === 'IN' ? 'text-emerald-700' : 'text-rose-700'}`}>
                       {log.type === 'IN' ? 'Clocked In' : 'Clocked Out'}
                     </span>
                     <span className="text-xs text-gray-400 flex items-center gap-1 mt-1"><MapPin size={10}/> {log.location}</span>
                   </div>
                   <span className="text-xs font-bold text-gray-600 bg-gray-100 px-2 py-1 rounded-lg">{log.time.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</span>
                </GlassCard>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

// --- App Root ---

const App = () => {
  const [currentView, setCurrentView] = useState<ViewState>('dashboard');
  
  // Global State
  const [products, setProducts] = useState<Product[]>(INITIAL_PRODUCTS);
  const [customers, setCustomers] = useState<Customer[]>(INITIAL_CUSTOMERS);
  const [orders, setOrders] = useState<Order[]>(INITIAL_ORDERS);
  const [beats, setBeats] = useState<Beat[]>(INITIAL_BEATS);
  const [isClockedIn, setIsClockedIn] = useState(false);
  const [attendanceLogs, setAttendanceLogs] = useState<AttendanceLog[]>([]);

  // Apply subtle background gradient
  useEffect(() => {
    document.body.className = "bg-gradient-to-br from-slate-50 to-indigo-50 min-h-screen text-slate-800 font-sans selection:bg-indigo-100 selection:text-indigo-700";
  }, []);

  const renderView = () => {
    switch(currentView) {
      case 'dashboard': return <Dashboard navigate={setCurrentView} isClockedIn={isClockedIn} />;
      case 'orders': return <OrdersModule onBack={() => setCurrentView('dashboard')} navigate={setCurrentView} orders={orders} setOrders={setOrders} />;
      case 'create_order': return <CreateOrderModule onBack={() => setCurrentView('orders')} customers={customers} products={products} onSaveOrder={(o) => setOrders([o, ...orders])} />;
      case 'customers': return <CustomersModule onBack={() => setCurrentView('dashboard')} customers={customers} setCustomers={setCustomers} />;
      case 'products': return <ProductsModule onBack={() => setCurrentView('dashboard')} products={products} setProducts={setProducts} />;
      case 'attendance': return <AttendanceModule onBack={() => setCurrentView('dashboard')} isClockedIn={isClockedIn} setIsClockedIn={setIsClockedIn} logs={attendanceLogs} setLogs={setAttendanceLogs} />;
      case 'targets': return <TargetsModule onBack={() => setCurrentView('dashboard')} />;
      case 'operations': return <OperationsModule onBack={() => setCurrentView('dashboard')} orders={orders} setOrders={setOrders} />;
      case 'beats': return <BeatsModule onBack={() => setCurrentView('dashboard')} beats={beats} setBeats={setBeats} />;
      case 'inventory': return <InventoryModule onBack={() => setCurrentView('dashboard')} products={products} />;
      case 'schemes': return <SchemesModule onBack={() => setCurrentView('dashboard')} />;
      case 'reports': return <ReportsModule onBack={() => setCurrentView('dashboard')} />;
      // Fallbacks
      default: return <Dashboard navigate={setCurrentView} isClockedIn={isClockedIn} />;
    }
  };

  return (
    <div className="max-w-md mx-auto shadow-2xl min-h-screen bg-transparent relative overflow-hidden flex flex-col">
      <main className="flex-1 overflow-y-auto no-scrollbar pb-20">
        {renderView()}
      </main>

      {/* Navigation */}
      <nav className="fixed bottom-4 left-4 right-4 bg-white/80 backdrop-blur-xl border border-white/50 p-2 rounded-2xl shadow-2xl flex justify-between items-center z-50 max-w-sm mx-auto">
        <button 
          onClick={() => setCurrentView('dashboard')}
          className={`flex flex-col items-center gap-1 p-2 rounded-xl transition-all ${currentView === 'dashboard' ? 'text-indigo-600 bg-indigo-50' : 'text-gray-400'}`}
        >
          <LayoutGrid size={24} strokeWidth={currentView === 'dashboard' ? 2.5 : 2} />
        </button>
        <button 
          onClick={() => setCurrentView('orders')}
          className={`flex flex-col items-center gap-1 p-2 rounded-xl transition-all ${currentView === 'orders' ? 'text-indigo-600 bg-indigo-50' : 'text-gray-400'}`}
        >
          <ShoppingCart size={24} strokeWidth={currentView === 'orders' ? 2.5 : 2} />
        </button>
        <button 
          onClick={() => setCurrentView('create_order')}
          className="bg-indigo-600 text-white p-3 rounded-full shadow-lg shadow-indigo-300 active:scale-95 transition-transform -mt-8 border-4 border-white"
        >
          <Plus size={24} />
        </button>
        <button 
          onClick={() => setCurrentView('customers')}
          className={`flex flex-col items-center gap-1 p-2 rounded-xl transition-all ${currentView === 'customers' ? 'text-indigo-600 bg-indigo-50' : 'text-gray-400'}`}
        >
          <Users size={24} strokeWidth={currentView === 'customers' ? 2.5 : 2} />
        </button>
        <button 
          onClick={() => setCurrentView('attendance')}
          className={`flex flex-col items-center gap-1 p-2 rounded-xl transition-all ${currentView === 'attendance' ? 'text-indigo-600 bg-indigo-50' : 'text-gray-400'}`}
        >
           <Clock size={24} strokeWidth={currentView === 'attendance' ? 2.5 : 2} />
        </button>
      </nav>
    </div>
  );
};

const root = createRoot(document.getElementById('root')!);
root.render(<App />);
