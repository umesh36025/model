"use client";
import { useEffect, useRef, useState } from "react";
import { Building2, Users, TrendingUp, Star } from "lucide-react";

const stats = [
  { icon: Building2, value: 500000, suffix: "+", label: "Properties Listed", color: "text-blue-600", bg: "bg-blue-50" },
  { icon: Users, value: 2000000, suffix: "+", label: "Happy Customers", color: "text-green-600", bg: "bg-green-50" },
  { icon: TrendingUp, value: 50000, suffix: "Cr+", label: "Deals Closed (₹)", color: "text-orange-600", bg: "bg-orange-50" },
  { icon: Star, value: 4.8, suffix: "/5", label: "Average Rating", color: "text-purple-600", bg: "bg-purple-50" },
];

function useCountUp(target: number, duration = 2000, start = false) {
  const [count, setCount] = useState(0);
  useEffect(() => {
    if (!start) return;
    const step = target / (duration / 16);
    let current = 0;
    const timer = setInterval(() => {
      current = Math.min(current + step, target);
      setCount(current);
      if (current >= target) clearInterval(timer);
    }, 16);
    return () => clearInterval(timer);
  }, [target, duration, start]);
  return count;
}

function StatCard({ icon: Icon, value, suffix, label, color, bg }: typeof stats[0]) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  const count = useCountUp(value, 2000, visible);

  useEffect(() => {
    const observer = new IntersectionObserver(([e]) => { if (e.isIntersecting) setVisible(true); }, { threshold: 0.3 });
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);

  const formatted = value >= 1000000
    ? `${(count / 1000000).toFixed(1)}M`
    : value >= 1000
    ? `${(count / 1000).toFixed(0)}K`
    : count.toFixed(value % 1 !== 0 ? 1 : 0);

  return (
    <div ref={ref} className="card p-6 text-center hover:scale-105 transition-transform duration-300">
      <div className={`w-14 h-14 ${bg} rounded-2xl flex items-center justify-center mx-auto mb-4`}>
        <Icon className={`w-7 h-7 ${color}`} />
      </div>
      <p className={`text-3xl font-bold font-display ${color}`}>
        {formatted}{suffix}
      </p>
      <p className="text-gray-500 text-sm mt-1">{label}</p>
    </div>
  );
}

export default function StatsSection() {
  return (
    <section className="py-16 bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
          {stats.map((stat) => <StatCard key={stat.label} {...stat} />)}
        </div>
      </div>
    </section>
  );
}
