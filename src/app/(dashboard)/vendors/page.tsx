import { 
  Truck, 
  Search, 
  Plus, 
  MoreHorizontal, 
  ExternalLink,
  Phone,
  Mail,
  MapPin,
  Layers
} from 'lucide-react';

const vendors = [
  { id: 1, name: 'Global Textiles Inc.', category: 'Woven Fabrics', contact: 'Marcus Chen', email: 'marcus@globaltextiles.com', phone: '+1 (555) 123-4567', location: 'Shanghai, CN', samples: 24 },
  { id: 2, name: 'EcoWeave Solutions', category: 'Sustainable Knits', contact: 'Elena Rodriguez', email: 'elena@ecoweave.io', phone: '+34 912 345 678', location: 'Barcelona, ES', samples: 12 },
  { id: 3, name: 'Prime Silk Mills', category: 'Premium Silks', contact: 'Sanjay Gupta', email: 's.gupta@primesilk.in', phone: '+91 11 2345 6789', location: 'Varanasi, IN', samples: 8 },
  { id: 4, name: 'Nordic Wool Co.', category: 'Wool & Blends', contact: 'Anders Holm', email: 'anders@nordicwool.se', phone: '+46 8 123 45 67', location: 'Boras, SE', samples: 15 },
];

export default function VendorsPage() {
  return (
    <div className="space-y-8">
      <div className="flex justify-between items-end">
        <div>
          <h1 className="text-3xl font-bold tracking-tight mb-2">Vendor Directory</h1>
          <p className="text-text-muted">Manage your global network of fabric suppliers and partners.</p>
        </div>
        <button className="bg-brand-teal text-navy-900 px-6 py-3 rounded-xl font-bold flex items-center gap-2 hover:bg-brand-teal-hover transition-all">
          <Plus className="w-5 h-5" />
          Add New Vendor
        </button>
      </div>

      <div className="bg-navy-800 p-4 rounded-2xl border border-white/5 flex gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-text-muted" />
          <input 
            placeholder="Search vendors by name, category or location..." 
            className="w-full bg-navy-900 border border-white/10 rounded-xl py-3 pl-12 pr-4 text-sm focus:border-brand-teal outline-none"
          />
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        {vendors.map((vendor) => (
          <div key={vendor.id} className="bg-navy-800 p-8 rounded-2xl border border-white/5 hover:border-white/10 transition-all group">
            <div className="flex justify-between items-start mb-6">
              <div className="flex gap-4">
                <div className="w-14 h-14 rounded-2xl bg-white/5 flex items-center justify-center text-brand-teal border border-white/5">
                  <Truck className="w-8 h-8" />
                </div>
                <div>
                  <h3 className="text-xl font-bold">{vendor.name}</h3>
                  <span className="text-xs font-bold text-brand-teal uppercase tracking-widest">{vendor.category}</span>
                </div>
              </div>
              <button className="text-text-muted hover:text-white transition-colors">
                <MoreHorizontal className="w-6 h-6" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-4 mb-8">
              <div className="space-y-3">
                <div className="flex items-center gap-2 text-sm text-text-muted">
                  <Mail className="w-4 h-4" />
                  {vendor.email}
                </div>
                <div className="flex items-center gap-2 text-sm text-text-muted">
                  <Phone className="w-4 h-4" />
                  {vendor.phone}
                </div>
              </div>
              <div className="space-y-3">
                <div className="flex items-center gap-2 text-sm text-text-muted">
                  <MapPin className="w-4 h-4" />
                  {vendor.location}
                </div>
                <div className="flex items-center gap-2 text-sm text-text-secondary font-bold">
                  <Layers className="w-4 h-4 text-brand-teal" />
                  {vendor.samples} Samples linked
                </div>
              </div>
            </div>

            <div className="flex gap-3">
              <button className="flex-1 bg-white/5 text-sm font-bold py-3 rounded-xl hover:bg-white/10 transition-all flex items-center justify-center gap-2">
                View Catalog
              </button>
              <button className="flex-1 bg-white/5 text-sm font-bold py-3 rounded-xl hover:bg-white/10 transition-all flex items-center justify-center gap-2">
                <ExternalLink className="w-4 h-4" />
                Contact Partner
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
