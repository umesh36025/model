"use client";
import { useState, useEffect, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import PropertyCard from "@/components/property/PropertyCard";
import SearchBar from "@/components/search/SearchBar";
import PropertyFilters from "@/components/search/PropertyFilters";
import { propertyAPI } from "@/lib/api";
import { SlidersHorizontal, Grid3X3, List, Loader2, MapPin } from "lucide-react";
import type { SearchFilters, Property } from "@/types";
import { cn } from "@/lib/utils";

function PropertiesContent() {
  const searchParams = useSearchParams();
  const [filters, setFilters] = useState<SearchFilters>({
    query: searchParams.get("q") || "",
    city: searchParams.get("city") || "",
    type: (searchParams.get("type") as any) || undefined,
    listingType: (searchParams.get("listingType") as any) || undefined,
    page: 1,
    limit: 12,
    sortBy: "newest",
  });
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [showFilters, setShowFilters] = useState(false);

  const { data, isLoading, isFetching } = useQuery({
    queryKey: ["properties", filters],
    queryFn: () => propertyAPI.list(filters).then((r) => r.data),
    staleTime: 30 * 1000,
  });

  const properties: Property[] = data?.data || [];
  const total = data?.total || 0;
  const totalPages = data?.totalPages || 1;

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <div className="pt-16">
        {/* Search Header */}
        <div className="bg-white border-b border-gray-200 py-4 sticky top-16 z-40 shadow-sm">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <SearchBar compact />
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex flex-col lg:flex-row gap-6">
            {/* Filters Sidebar */}
            <aside className={cn(
              "lg:w-72 flex-shrink-0",
              showFilters ? "block" : "hidden lg:block"
            )}>
              <PropertyFilters filters={filters} onChange={setFilters} />
            </aside>

            {/* Main Content */}
            <div className="flex-1 min-w-0">
              {/* Results Header */}
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h1 className="font-bold text-gray-900">
                    {isLoading ? "Loading..." : `${total.toLocaleString("en-IN")} Properties Found`}
                  </h1>
                  {filters.city && (
                    <p className="text-sm text-gray-500 flex items-center gap-1 mt-0.5">
                      <MapPin className="w-3.5 h-3.5" /> {filters.city}
                    </p>
                  )}
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setShowFilters(!showFilters)}
                    className="lg:hidden flex items-center gap-1.5 btn-secondary text-sm py-2"
                  >
                    <SlidersHorizontal className="w-4 h-4" /> Filters
                  </button>
                  <select
                    value={filters.sortBy}
                    onChange={(e) => setFilters({ ...filters, sortBy: e.target.value as any })}
                    className="input text-sm py-2 w-auto"
                    aria-label="Sort properties"
                  >
                    <option value="newest">Newest First</option>
                    <option value="price_asc">Price: Low to High</option>
                    <option value="price_desc">Price: High to Low</option>
                    <option value="popular">Most Popular</option>
                  </select>
                  <div className="hidden sm:flex border border-gray-200 rounded-xl overflow-hidden">
                    <button
                      onClick={() => setViewMode("grid")}
                      className={cn("p-2 transition-colors", viewMode === "grid" ? "bg-primary-600 text-white" : "bg-white text-gray-500 hover:bg-gray-50")}
                      aria-label="Grid view"
                    >
                      <Grid3X3 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => setViewMode("list")}
                      className={cn("p-2 transition-colors", viewMode === "list" ? "bg-primary-600 text-white" : "bg-white text-gray-500 hover:bg-gray-50")}
                      aria-label="List view"
                    >
                      <List className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>

              {/* Properties Grid */}
              {isLoading || isFetching ? (
                <div className="flex items-center justify-center py-20">
                  <Loader2 className="w-8 h-8 text-primary-600 animate-spin" />
                </div>
              ) : properties.length === 0 ? (
                <div className="text-center py-20">
                  <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    <MapPin className="w-10 h-10 text-gray-300" />
                  </div>
                  <h3 className="text-lg font-semibold text-gray-700 mb-2">No properties found</h3>
                  <p className="text-gray-400 text-sm">Try adjusting your filters or search in a different area</p>
                </div>
              ) : (
                <div className={cn(
                  "grid gap-5",
                  viewMode === "grid" ? "grid-cols-1 sm:grid-cols-2 xl:grid-cols-3" : "grid-cols-1"
                )}>
                  {properties.map((property) => (
                    <PropertyCard key={property.id} property={property} />
                  ))}
                </div>
              )}

              {/* Pagination */}
              {totalPages > 1 && (
                <div className="flex items-center justify-center gap-2 mt-8">
                  <button
                    onClick={() => setFilters({ ...filters, page: Math.max(1, (filters.page || 1) - 1) })}
                    disabled={(filters.page || 1) <= 1}
                    className="btn-secondary text-sm py-2 px-4 disabled:opacity-40"
                  >
                    Previous
                  </button>
                  {Array.from({ length: Math.min(5, totalPages) }, (_, i) => i + 1).map((page) => (
                    <button
                      key={page}
                      onClick={() => setFilters({ ...filters, page })}
                      className={cn(
                        "w-9 h-9 rounded-xl text-sm font-medium transition-colors",
                        filters.page === page ? "bg-primary-600 text-white" : "bg-white text-gray-600 hover:bg-gray-50 border border-gray-200"
                      )}
                    >
                      {page}
                    </button>
                  ))}
                  <button
                    onClick={() => setFilters({ ...filters, page: Math.min(totalPages, (filters.page || 1) + 1) })}
                    disabled={(filters.page || 1) >= totalPages}
                    className="btn-secondary text-sm py-2 px-4 disabled:opacity-40"
                  >
                    Next
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
      <Footer />
    </div>
  );
}

export default function PropertiesPage() {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center"><Loader2 className="w-8 h-8 animate-spin text-primary-600" /></div>}>
      <PropertiesContent />
    </Suspense>
  );
}
