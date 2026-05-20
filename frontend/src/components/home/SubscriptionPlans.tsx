"use client";
import { useState } from "react";
import Link from "next/link";
import { Check, Zap, Crown, Building2, Star } from "lucide-react";
import { SUBSCRIPTION_PLANS } from "@/lib/utils";
import { cn } from "@/lib/utils";

const planIcons = { free: Star, basic: Zap, premium: Crown, builder: Building2 };
const planColors = {
  free: "border-gray-200",
  basic: "border-blue-200",
  premium: "border-primary-500 ring-2 ring-primary-500",
  builder: "border-orange-200",
};
const planBtnColors = {
  free: "btn-secondary",
  basic: "btn-secondary",
  premium: "btn-primary",
  builder: "btn-accent",
};

export default function SubscriptionPlans() {
  const [annual, setAnnual] = useState(false);

  return (
    <section className="py-20 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <h2 className="section-title">List Your Property</h2>
          <p className="section-subtitle">Choose a plan that fits your needs. Start free, upgrade anytime.</p>
          <div className="flex items-center justify-center gap-3 mt-6">
            <span className={cn("text-sm font-medium", !annual ? "text-gray-900" : "text-gray-400")}>Monthly</span>
            <button
              onClick={() => setAnnual(!annual)}
              className={cn("relative w-12 h-6 rounded-full transition-colors", annual ? "bg-primary-600" : "bg-gray-200")}
              aria-label="Toggle annual billing"
            >
              <span className={cn("absolute top-1 w-4 h-4 bg-white rounded-full shadow transition-transform", annual ? "translate-x-7" : "translate-x-1")} />
            </button>
            <span className={cn("text-sm font-medium", annual ? "text-gray-900" : "text-gray-400")}>
              Annual <span className="text-green-600 font-semibold">(Save 20%)</span>
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {SUBSCRIPTION_PLANS.map((plan) => {
            const Icon = planIcons[plan.id as keyof typeof planIcons];
            const price = annual ? Math.round(plan.price * 0.8) : plan.price;
            const isPopular = plan.id === "premium";

            return (
              <div key={plan.id} className={cn("card p-6 relative border-2 flex flex-col", planColors[plan.id as keyof typeof planColors])}>
                {isPopular && (
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-primary-600 text-white text-xs font-bold px-4 py-1 rounded-full">
                    MOST POPULAR
                  </div>
                )}
                <div className="flex items-center gap-3 mb-4">
                  <div className={cn("w-10 h-10 rounded-xl flex items-center justify-center", isPopular ? "bg-primary-100" : "bg-gray-100")}>
                    <Icon className={cn("w-5 h-5", isPopular ? "text-primary-600" : "text-gray-600")} />
                  </div>
                  <div>
                    <h3 className="font-bold text-gray-900">{plan.name}</h3>
                    <p className="text-xs text-gray-500">{plan.duration} days</p>
                  </div>
                </div>

                <div className="mb-5">
                  <span className="text-3xl font-bold font-display text-gray-900">
                    {price === 0 ? "Free" : `₹${price.toLocaleString("en-IN")}`}
                  </span>
                  {price > 0 && <span className="text-gray-400 text-sm">/month</span>}
                </div>

                <ul className="space-y-2.5 mb-6 flex-1">
                  {plan.features.map((f) => (
                    <li key={f} className="flex items-start gap-2 text-sm text-gray-600">
                      <Check className="w-4 h-4 text-green-500 flex-shrink-0 mt-0.5" />
                      {f}
                    </li>
                  ))}
                </ul>

                <Link href={`/post-property?plan=${plan.id}`} className={cn(planBtnColors[plan.id as keyof typeof planBtnColors], "text-center text-sm")}>
                  {plan.id === "free" ? "Get Started" : "Choose Plan"}
                </Link>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
