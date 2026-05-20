"use client";
import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import { leadAPI } from "@/lib/api";
import { useAuthStore } from "@/store/authStore";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { Users, Loader2, Phone, MessageSquare, Calendar, Building2, ChevronDown } from "lucide-react";
import { formatPrice, timeAgo, cn } from "@/lib/utils";
import toast from "react-hot-toast";
import Link from "next/link";

const STATUS_OPTIONS = ["new", "contacted", "visited", "negotiating", "closed", "lost"];
const statusColors: Record<string, string> = {
  new: "badge-blue", contacted: "badge-orange", visited: "badge-purple",
  negotiating: "badge-orange", closed: "badge-green", lost: "badge-red",
};

export default function MyLeadsPage() {
  const { user } = useAuthStore();
  const router = useRouter();
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState<"received" | "sent">("received");

  useEffect(() => { if (!user) router.push("/auth/login"); }, [user, router]);

  const { data: ownerLeads, isLoading: ownerLoading } = useQuery({
    queryKey: ["owner-leads"],
    queryFn: () => leadAPI.ownerLeads().then((r) => r.data.data),
    enabled: !!user,
  });

  const { data: myLeads, isLoading: myLoading } = useQuery({
    queryKey: ["my-leads"],
    queryFn: () => leadAPI.myLeads().then((r) => r.data.data),
    enabled: !!user,
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, status }: { id: string; status: string }) => leadAPI.update(id, { status }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["owner-leads"] });
      toast.success("Lead status updated");
    },
    onError: () => toast.error("Failed to update"),
  });

  if (!user) return null;

  const leads = activeTab === "received" ? ownerLeads : myLeads;
  const isLoading = activeTab === "received" ? ownerLoading : myLoading;

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <div className="pt-20 pb-12">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3 mb-6">
            <Users className="w-6 h-6 text-primary-600" />
            <h1 className="text-2xl font-bold font-display text-gray-900">Leads & Inquiries</h1>
          </div>

          {/* Tabs */}
          <div className="flex gap-1 bg-white rounded-xl p-1 border border-gray-200 mb-6 w-fit">
            <button
              onClick={() => setActiveTab("received")}
              className={cn("px-5 py-2 rounded-lg text-sm font-medium transition-colors", activeTab === "received" ? "bg-primary-600 text-white" : "text-gray-600 hover:bg-gray-100")}
            >
              Received {ownerLeads?.length > 0 && `(${ownerLeads.length})`}
            </button>
            <button
              onClick={() => setActiveTab("sent")}
              className={cn("px-5 py-2 rounded-lg text-sm font-medium transition-colors", activeTab === "sent" ? "bg-primary-600 text-white" : "text-gray-600 hover:bg-gray-100")}
            >
              Sent {myLeads?.length > 0 && `(${myLeads.length})`}
            </button>
          </div>

          {isLoading ? (
            <div className="flex items-center justify-center py-20">
              <Loader2 className="w-8 h-8 animate-spin text-primary-600" />
            </div>
          ) : !leads?.length ? (
            <div className="text-center py-20">
              <Users className="w-16 h-16 text-gray-200 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-gray-600 mb-2">
                {activeTab === "received" ? "No leads received yet" : "No inquiries sent yet"}
              </h3>
              <p className="text-gray-400 text-sm mb-6">
                {activeTab === "received" ? "Leads will appear here when buyers contact you" : "Browse properties and contact owners to see your inquiries"}
              </p>
              {activeTab === "sent" && <Link href="/properties" className="btn-primary">Browse Properties</Link>}
            </div>
          ) : (
            <div className="space-y-4">
              {leads.map((lead: any) => (
                <div key={lead.id} className="card p-5">
                  <div className="flex flex-col sm:flex-row gap-4">
                    {/* Property thumbnail */}
                    <div className="w-full sm:w-24 h-20 rounded-xl overflow-hidden bg-gray-100 flex-shrink-0">
                      {lead.property?.images?.[0] ? (
                        <img src={lead.property.images[0]} alt="" className="w-full h-full object-cover" />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center">
                          <Building2 className="w-6 h-6 text-gray-300" />
                        </div>
                      )}
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2 mb-1">
                        <Link href={`/properties/${lead.property?.id}`} className="font-semibold text-gray-900 hover:text-primary-600 line-clamp-1 text-sm">
                          {lead.property?.title}
                        </Link>
                        <span className={cn("badge flex-shrink-0 capitalize", statusColors[lead.status] || "badge-blue")}>
                          {lead.status}
                        </span>
                      </div>

                      <p className="text-primary-600 font-semibold text-sm mb-2">
                        {formatPrice(lead.property?.price)}
                      </p>

                      {/* Contact info */}
                      <div className="flex items-center gap-2 mb-2">
                        <div className="w-7 h-7 rounded-full bg-primary-100 flex items-center justify-center text-primary-700 font-bold text-xs">
                          {(activeTab === "received" ? lead.buyer?.name : lead.owner?.name)?.[0] || "?"}
                        </div>
                        <div>
                          <p className="text-sm font-medium text-gray-800">
                            {activeTab === "received" ? lead.buyer?.name : lead.owner?.name}
                          </p>
                          <p className="text-xs text-gray-400">{timeAgo(lead.createdAt)}</p>
                        </div>
                      </div>

                      <p className="text-sm text-gray-600 bg-gray-50 rounded-lg px-3 py-2 line-clamp-2">
                        "{lead.message}"
                      </p>

                      {lead.visitDate && (
                        <p className="text-xs text-green-600 flex items-center gap-1 mt-2">
                          <Calendar className="w-3.5 h-3.5" />
                          Visit scheduled: {new Date(lead.visitDate).toLocaleDateString("en-IN", { dateStyle: "medium" })}
                        </p>
                      )}
                    </div>

                    {/* Actions */}
                    {activeTab === "received" && (
                      <div className="flex sm:flex-col gap-2 flex-shrink-0">
                        <a href={`tel:${lead.buyer?.phone}`} className="btn-primary text-xs py-1.5 px-3 flex items-center gap-1">
                          <Phone className="w-3.5 h-3.5" /> Call
                        </a>
                        <Link href={`/messages?user=${lead.buyerId}`} className="btn-secondary text-xs py-1.5 px-3 flex items-center gap-1">
                          <MessageSquare className="w-3.5 h-3.5" /> Chat
                        </Link>
                        <div className="relative">
                          <select
                            value={lead.status}
                            onChange={(e) => updateMutation.mutate({ id: lead.id, status: e.target.value })}
                            className="text-xs border border-gray-200 rounded-xl px-2 py-1.5 bg-white text-gray-600 appearance-none pr-6 cursor-pointer focus:outline-none focus:ring-2 focus:ring-primary-500"
                            aria-label="Update lead status"
                          >
                            {STATUS_OPTIONS.map((s) => (
                              <option key={s} value={s} className="capitalize">{s}</option>
                            ))}
                          </select>
                          <ChevronDown className="absolute right-1.5 top-1/2 -translate-y-1/2 w-3 h-3 text-gray-400 pointer-events-none" />
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
      <Footer />
    </div>
  );
}
