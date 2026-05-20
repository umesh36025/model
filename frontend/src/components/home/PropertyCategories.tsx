import Link from "next/link";
import { Building2, Home, Warehouse, Trees, Coffee, MapPin, Hotel, Briefcase } from "lucide-react";

const categories = [
  { icon: Home, label: "Apartments", count: "1.2L+", href: "/properties?type=apartment", color: "bg-blue-500", light: "bg-blue-50 text-blue-600" },
  { icon: Building2, label: "Villas", count: "45K+", href: "/properties?type=villa", color: "bg-purple-500", light: "bg-purple-50 text-purple-600" },
  { icon: MapPin, label: "Plots & Land", count: "80K+", href: "/properties?type=plot", color: "bg-green-500", light: "bg-green-50 text-green-600" },
  { icon: Briefcase, label: "Commercial", count: "30K+", href: "/properties?type=commercial", color: "bg-orange-500", light: "bg-orange-50 text-orange-600" },
  { icon: Hotel, label: "PG / Hostel", count: "25K+", href: "/properties?type=pg", color: "bg-pink-500", light: "bg-pink-50 text-pink-600" },
  { icon: Trees, label: "Farmhouses", count: "12K+", href: "/properties?type=farmhouse", color: "bg-emerald-500", light: "bg-emerald-50 text-emerald-600" },
  { icon: Warehouse, label: "Warehouses", count: "8K+", href: "/properties?type=warehouse", color: "bg-yellow-500", light: "bg-yellow-50 text-yellow-600" },
  { icon: Coffee, label: "Office Space", count: "18K+", href: "/properties?type=office", color: "bg-indigo-500", light: "bg-indigo-50 text-indigo-600" },
];

export default function PropertyCategories() {
  return (
    <section className="py-16 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-10">
          <h2 className="section-title">Browse by Category</h2>
          <p className="section-subtitle">Find the perfect property type for your needs</p>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-4">
          {categories.map(({ icon: Icon, label, count, href, light }) => (
            <Link
              key={label}
              href={href}
              className="group flex flex-col items-center p-4 rounded-2xl hover:bg-gray-50 transition-all duration-200 hover:scale-105"
            >
              <div className={`w-14 h-14 ${light} rounded-2xl flex items-center justify-center mb-3 group-hover:scale-110 transition-transform`}>
                <Icon className="w-7 h-7" />
              </div>
              <span className="text-sm font-semibold text-gray-800 text-center">{label}</span>
              <span className="text-xs text-gray-400 mt-0.5">{count}</span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
