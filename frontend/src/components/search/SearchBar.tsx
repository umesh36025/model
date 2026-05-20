"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Search, MapPin, Home, ChevronDown } from "lucide-react";
import { CITIES } from "@/lib/utils";

const PROPERTY_TYPES = ["All Types", "Apartment", "Villa", "Plot", "Commercial", "PG/Hostel", "Farmhouse"];

export default function SearchBar({ compact = false }: { compact?: boolean }) {
  const router = useRouter();
  const [listingType, setListingType] = useState<"buy" | "rent" | "lease">("buy");
  const [query, setQuery] = useState("");
  const [city, setCity] = useState("");
  const [propertyType, setPropertyType] = useState("All Types");

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (query) params.set("q", query);
    if (city) params.set("city", city);
    if (propertyType !== "All Types") params.set("type", propertyType.toLowerCase());
    params.set("listingType", listingType);
    router.push(`/properties?${params.toString()}`);
  };

  if (compact) {
    return (
      <form onSubmit={handleSearch} className="flex items-center gap-2 bg-white rounded-xl border border-gray-200 p-1.5 shadow-sm">
        <Search className="w-4 h-4 text-gray-400 ml-2" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search city, locality, project..."
          className="flex-1 text-sm outline-none text-gray-700 placeholder-gray-400"
        />
        <button type="submit" className="btn-primary text-sm py-1.5 px-4">Search</button>
      </form>
    );
  }

  return (
    <div className="bg-white rounded-2xl shadow-xl p-2 w-full max-w-4xl mx-auto">
      {/* Tabs */}
      <div className="flex gap-1 mb-3 px-1 pt-1">
        {(["buy", "rent", "lease"] as const).map((type) => (
          <button
            key={type}
            onClick={() => setListingType(type)}
            className={`px-5 py-2 rounded-xl text-sm font-semibold capitalize transition-all ${
              listingType === type
                ? "bg-primary-600 text-white shadow-sm"
                : "text-gray-500 hover:text-gray-700 hover:bg-gray-100"
            }`}
          >
            {type}
          </button>
        ))}
      </div>

      <form onSubmit={handleSearch} className="flex flex-col sm:flex-row gap-2">
        {/* City */}
        <div className="relative flex-shrink-0">
          <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <select
            value={city}
            onChange={(e) => setCity(e.target.value)}
            className="pl-9 pr-8 py-3 rounded-xl border border-gray-200 text-sm text-gray-700 bg-white focus:outline-none focus:ring-2 focus:ring-primary-500 appearance-none cursor-pointer min-w-[140px]"
            aria-label="Select city"
          >
            <option value="">All Cities</option>
            {CITIES.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
          <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
        </div>

        {/* Search Input */}
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search locality, project, landmark..."
            className="w-full pl-9 pr-4 py-3 rounded-xl border border-gray-200 text-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-primary-500"
          />
        </div>

        {/* Property Type */}
        <div className="relative flex-shrink-0">
          <Home className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <select
            value={propertyType}
            onChange={(e) => setPropertyType(e.target.value)}
            className="pl-9 pr-8 py-3 rounded-xl border border-gray-200 text-sm text-gray-700 bg-white focus:outline-none focus:ring-2 focus:ring-primary-500 appearance-none cursor-pointer min-w-[140px]"
            aria-label="Select property type"
          >
            {PROPERTY_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
          </select>
          <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
        </div>

        <button type="submit" className="btn-primary flex items-center gap-2 px-8">
          <Search className="w-4 h-4" /> Search
        </button>
      </form>
    </div>
  );
}
