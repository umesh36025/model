"use client";
import { useState } from "react";
import { ChevronDown, ChevronUp, X, SlidersHorizontal } from "lucide-react";
import { cn, AMENITIES, CITIES } from "@/lib/utils";
import type { SearchFilters } from "@/types";

interface Props {
  filters: SearchFilters;
  onChange: (filters: SearchFilters) => void;
}

const PROPERTY_TYPES = [
  { value: "apartment", label: "Apartment" },
  { value: "villa", label: "Villa" },
  { value: "plot", label: "Plot/Land" },
  { value: "commercial", label: "Commercial" },
  { value: "pg", label: "PG/Hostel" },
  { value: "farmhouse", label: "Farmhouse" },
  { value: "warehouse", label: "Warehouse" },
  { value: "office", label: "Office Space" },
];

const BHK_OPTIONS = [1, 2, 3, 4, 5];
const FURNISHING_OPTIONS = ["unfurnished", "semi-furnished", "fully-furnished"];

export default function PropertyFilters({ filters, onChange }: Props) {
  const [sections, setSections] = useState({ budget: true, type: true, bhk: true, furnishing: false, amenities: false });

  const toggle = (key: keyof typeof sections) => setSections((s) => ({ ...s, [key]: !s[key] }));

  const update = (key: keyof SearchFilters, value: any) => onChange({ ...filters, [key]: value, page: 1 });

  const clearAll = () => onChange({ page: 1, limit: 12, sortBy: "newest" });

  const hasFilters = filters.type || filters.minPrice || filters.maxPrice || filters.bedrooms || filters.furnishing || (filters.amenities?.length ?? 0) > 0;

  return (
    <div className="card p-5 sticky top-36">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <SlidersHorizontal className="w-4 h-4 text-gray-500" />
          <h3 className="font-bold text-gray-900">Filters</h3>
        </div>
        {hasFilters && (
          <button onClick={clearAll} className="text-xs text-red-500 hover:text-red-700 flex items-center gap-1">
            <X className="w-3 h-3" /> Clear All
          </button>
        )}
      </div>

      {/* Listing Type */}
      <div className="mb-5">
        <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2 block">Listing Type</label>
        <div className="flex gap-2">
          {["sale", "rent", "lease"].map((type) => (
            <button
              key={type}
              onClick={() => update("listingType", filters.listingType === type ? undefined : type)}
              className={cn(
                "flex-1 py-1.5 text-xs font-medium rounded-lg capitalize border transition-colors",
                filters.listingType === type
                  ? "bg-primary-600 text-white border-primary-600"
                  : "bg-white text-gray-600 border-gray-200 hover:border-primary-300"
              )}
            >
              {type}
            </button>
          ))}
        </div>
      </div>

      {/* Budget */}
      <FilterSection title="Budget" open={sections.budget} onToggle={() => toggle("budget")}>
        <div className="space-y-2">
          <div className="flex gap-2">
            <input
              type="number"
              placeholder="Min ₹"
              value={filters.minPrice || ""}
              onChange={(e) => update("minPrice", e.target.value ? Number(e.target.value) : undefined)}
              className="input text-sm py-2"
            />
            <input
              type="number"
              placeholder="Max ₹"
              value={filters.maxPrice || ""}
              onChange={(e) => update("maxPrice", e.target.value ? Number(e.target.value) : undefined)}
              className="input text-sm py-2"
            />
          </div>
          <div className="flex flex-wrap gap-1.5">
            {[["Under 50L", 0, 5000000], ["50L-1Cr", 5000000, 10000000], ["1Cr+", 10000000, undefined]].map(([label, min, max]) => (
              <button
                key={label as string}
                onClick={() => onChange({ ...filters, minPrice: min as number, maxPrice: max as number | undefined, page: 1 })}
                className="text-xs px-2.5 py-1 rounded-lg border border-gray-200 hover:border-primary-400 hover:text-primary-600 transition-colors"
              >
                {label}
              </button>
            ))}
          </div>
        </div>
      </FilterSection>

      {/* Property Type */}
      <FilterSection title="Property Type" open={sections.type} onToggle={() => toggle("type")}>
        <div className="grid grid-cols-2 gap-1.5">
          {PROPERTY_TYPES.map(({ value, label }) => (
            <button
              key={value}
              onClick={() => update("type", filters.type === value ? undefined : value)}
              className={cn(
                "py-1.5 px-2 text-xs rounded-lg border transition-colors text-left",
                filters.type === value
                  ? "bg-primary-50 text-primary-700 border-primary-300 font-medium"
                  : "border-gray-200 text-gray-600 hover:border-primary-200"
              )}
            >
              {label}
            </button>
          ))}
        </div>
      </FilterSection>

      {/* BHK */}
      <FilterSection title="BHK / Bedrooms" open={sections.bhk} onToggle={() => toggle("bhk")}>
        <div className="flex flex-wrap gap-2">
          {BHK_OPTIONS.map((n) => (
            <button
              key={n}
              onClick={() => update("bedrooms", filters.bedrooms === n ? undefined : n)}
              className={cn(
                "w-10 h-10 rounded-xl text-sm font-medium border transition-colors",
                filters.bedrooms === n
                  ? "bg-primary-600 text-white border-primary-600"
                  : "border-gray-200 text-gray-600 hover:border-primary-300"
              )}
            >
              {n}+
            </button>
          ))}
        </div>
      </FilterSection>

      {/* Furnishing */}
      <FilterSection title="Furnishing" open={sections.furnishing} onToggle={() => toggle("furnishing")}>
        <div className="space-y-1.5">
          {FURNISHING_OPTIONS.map((f) => (
            <label key={f} className="flex items-center gap-2 cursor-pointer group">
              <input
                type="radio"
                name="furnishing"
                checked={filters.furnishing === f}
                onChange={() => update("furnishing", filters.furnishing === f ? undefined : f)}
                className="accent-primary-600"
              />
              <span className="text-sm text-gray-600 capitalize group-hover:text-gray-900">{f}</span>
            </label>
          ))}
        </div>
      </FilterSection>

      {/* Amenities */}
      <FilterSection title="Amenities" open={sections.amenities} onToggle={() => toggle("amenities")}>
        <div className="space-y-1.5 max-h-48 overflow-y-auto">
          {AMENITIES.slice(0, 12).map((amenity) => (
            <label key={amenity} className="flex items-center gap-2 cursor-pointer group">
              <input
                type="checkbox"
                checked={filters.amenities?.includes(amenity) || false}
                onChange={(e) => {
                  const current = filters.amenities || [];
                  update("amenities", e.target.checked ? [...current, amenity] : current.filter((a) => a !== amenity));
                }}
                className="accent-primary-600"
              />
              <span className="text-sm text-gray-600 group-hover:text-gray-900">{amenity}</span>
            </label>
          ))}
        </div>
      </FilterSection>
    </div>
  );
}

function FilterSection({ title, open, onToggle, children }: { title: string; open: boolean; onToggle: () => void; children: React.ReactNode }) {
  return (
    <div className="border-t border-gray-100 py-4">
      <button onClick={onToggle} className="flex items-center justify-between w-full mb-3">
        <span className="text-sm font-semibold text-gray-800">{title}</span>
        {open ? <ChevronUp className="w-4 h-4 text-gray-400" /> : <ChevronDown className="w-4 h-4 text-gray-400" />}
      </button>
      {open && children}
    </div>
  );
}
