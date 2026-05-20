"use client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import { propertyAPI } from "@/lib/api";
import { useAuthStore } from "@/store/authStore";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { Building2, Plus, Eye, Users, Edit, Trash2, Loader2, Zap, CheckCircle, Clock, XCircle } from "lucide-react";
import { formatPrice, timeAgo, cn } from "@/lib/utils";
import Link from "next/link";
import toast from "react-hot-toast";

const statusConfig: Record<string, { label: string; icon: any; cls: string }> = {
  active:   { label: "Active",   icon: CheckCircle, cls: "badge-green" },
  pending:  { label: "Pending",  icon: Clock,       cls: "badge-orange" },
  inactive: { label: "Inactive", icon: XCircle,     cls: "badge-red" },
  sold:     { label: "Sold",     icon: CheckCircle, cls: "badge-purple" },
  rented:   { label: "Rented",   icon: CheckCircle, cls: "badge-blue" },
};

export default function MyPropertiesPage() {
  const { user } = useAuthStore();
  const router = useRouter();
  const queryClient = useQueryClient();

  useEffect(() => { if (!user) router.push("/auth/login"); }, [user, router]);

  const { data, isLoading } = useQuery({
    queryKey: ["my-properties"],
    queryFn: () => propertyAPI.myProperties().then((r) => r.data.data),
    enabled: !!user,
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => propertyAPI.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["my-properties"] });
      toast.success("Property deleted");
    },
    onError: () => toast.error("Failed to delete"),
  });

  const handleDelete = (id: string, title: string) => {
    if (confirm(`Delete "${title}"? This cannot be undone.`)) {
      deleteMutation.mutate(id);
    }
  };

  if (!user) return null;

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <div className="pt-20 pb-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between mb-8">
            <div className="flex items-center gap-3">
              <Building2 className="w-6 h-6 text-primary-600" />
              <h1 className="text-2xl font-bold font-display text-gray-900">My Properties</h1>
              {data?.length > 0 && <span className="badge-blue">{data.length}</span>}
            </div>
            <Link href="/post-property" className="btn-primary flex items-center gap-2">
              <Plus className="w-4 h-4" /> Add Property
            </Link>
          </div>

          {isLoading ? (
            <div className="flex items-center justify-center py-20">
              <Loader2 className="w-8 h-8 animate-spin text-primary-600" />
            </div>
          ) : !data?.length ? (
            <div className="text-center py-20">
              <Building2 className="w-16 h-16 text-gray-200 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-gray-600 mb-2">No properties listed yet</h3>
              <p className="text-gray-400 text-sm mb-6">Start earning by listing your first property</p>
              <Link href="/post-property" className="btn-primary">Post Property Free</Link>
            </div>
          ) : (
            <div className="space-y-4">
              {data.map((property: any) => {
                const status = statusConfig[property.status] || statusConfig.pending;
                const StatusIcon = status.icon;
                return (
                  <div key={property.id} className="card p-5 flex flex-col sm:flex-row gap-4">
                    {/* Image */}
                    <div className="w-full sm:w-36 h-28 rounded-xl overflow-hidden bg-gray-100 flex-shrink-0">
                      {property.images?.[0] ? (
                        <img src={property.images[0]} alt={property.title} className="w-full h-full object-cover" />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center">
                          <Building2 className="w-8 h-8 text-gray-300" />
                        </div>
                      )}
                    </div>

                    {/* Info */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2 mb-1">
                        <h3 className="font-bold text-gray-900 line-clamp-1">{property.title}</h3>
                        <span className={cn("badge flex-shrink-0 flex items-center gap-1", status.cls)}>
                          <StatusIcon className="w-3 h-3" /> {status.label}
                        </span>
                      </div>
                      <p className="text-sm text-gray-500 mb-2">{property.locality}, {property.city}</p>
                      <p className="text-lg font-bold text-primary-600">
                        {formatPrice(property.price)}
                        {property.listingType === "rent" && <span className="text-sm font-normal text-gray-400">/mo</span>}
                      </p>

                      <div className="flex items-center gap-4 mt-3 text-xs text-gray-500">
                        <span className="flex items-center gap-1"><Eye className="w-3.5 h-3.5" /> {property.views} views</span>
                        <span className="flex items-center gap-1"><Users className="w-3.5 h-3.5" /> {property._count?.leads || 0} leads</span>
                        {property.isFeatured && (
                          <span className="flex items-center gap-1 text-orange-600"><Zap className="w-3.5 h-3.5" /> Featured</span>
                        )}
                        <span className="text-gray-400">Listed {timeAgo(property.createdAt)}</span>
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="flex sm:flex-col gap-2 flex-shrink-0">
                      <Link href={`/properties/${property.id}`} className="btn-secondary text-xs py-1.5 px-3 flex items-center gap-1">
                        <Eye className="w-3.5 h-3.5" /> View
                      </Link>
                      <Link href={`/post-property?edit=${property.id}`} className="btn-secondary text-xs py-1.5 px-3 flex items-center gap-1">
                        <Edit className="w-3.5 h-3.5" /> Edit
                      </Link>
                      <button
                        onClick={() => handleDelete(property.id, property.title)}
                        className="text-xs py-1.5 px-3 rounded-xl border border-red-200 text-red-600 hover:bg-red-50 transition-colors flex items-center gap-1"
                      >
                        <Trash2 className="w-3.5 h-3.5" /> Delete
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
      <Footer />
    </div>
  );
}
