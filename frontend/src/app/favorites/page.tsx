"use client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import PropertyCard from "@/components/property/PropertyCard";
import { propertyAPI } from "@/lib/api";
import { useAuthStore } from "@/store/authStore";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { Heart, Loader2 } from "lucide-react";
import Link from "next/link";
import toast from "react-hot-toast";

export default function FavoritesPage() {
  const { user } = useAuthStore();
  const router = useRouter();
  const queryClient = useQueryClient();

  useEffect(() => { if (!user) router.push("/auth/login"); }, [user, router]);

  const { data, isLoading } = useQuery({
    queryKey: ["favorites"],
    queryFn: () => propertyAPI.getFavorites().then((r) => r.data.data),
    enabled: !!user,
  });

  const removeMutation = useMutation({
    mutationFn: (id: string) => propertyAPI.removeFavorite(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["favorites"] });
      toast.success("Removed from favorites");
    },
  });

  if (!user) return null;

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <div className="pt-20 pb-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3 mb-8">
            <Heart className="w-6 h-6 text-red-500 fill-red-500" />
            <h1 className="text-2xl font-bold font-display text-gray-900">Saved Properties</h1>
            {data?.length > 0 && <span className="badge-blue">{data.length}</span>}
          </div>

          {isLoading ? (
            <div className="flex items-center justify-center py-20">
              <Loader2 className="w-8 h-8 animate-spin text-primary-600" />
            </div>
          ) : !data?.length ? (
            <div className="text-center py-20">
              <Heart className="w-16 h-16 text-gray-200 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-gray-600 mb-2">No saved properties yet</h3>
              <p className="text-gray-400 text-sm mb-6">Click the heart icon on any property to save it here</p>
              <Link href="/properties" className="btn-primary">Browse Properties</Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {data.map((property: any) => (
                <PropertyCard
                  key={property.id}
                  property={property}
                  isFavorited
                  onFavorite={(id) => removeMutation.mutate(id)}
                />
              ))}
            </div>
          )}
        </div>
      </div>
      <Footer />
    </div>
  );
}
