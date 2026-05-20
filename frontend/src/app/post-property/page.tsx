"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import Navbar from "@/components/layout/Navbar";
import { propertyAPI } from "@/lib/api";
import { useAuthStore } from "@/store/authStore";
import { AMENITIES, CITIES, cn } from "@/lib/utils";
import { Upload, X, Loader2, CheckCircle, Building2, MapPin, IndianRupee, Image as ImageIcon } from "lucide-react";
import toast from "react-hot-toast";
import Link from "next/link";

const schema = z.object({
  title: z.string().min(10, "Title must be at least 10 characters"),
  description: z.string().min(50, "Description must be at least 50 characters"),
  type: z.enum(["apartment", "villa", "plot", "commercial", "pg", "farmhouse", "warehouse", "office"]),
  listingType: z.enum(["sale", "rent", "lease"]),
  price: z.number().min(1000, "Price must be at least ₹1,000"),
  priceNegotiable: z.boolean().optional(),
  area: z.number().min(1, "Area is required"),
  areaUnit: z.enum(["sqft", "sqmt", "acre", "bigha"]),
  bedrooms: z.number().optional(),
  bathrooms: z.number().optional(),
  furnishing: z.enum(["unfurnished", "semi-furnished", "fully-furnished"]).optional(),
  facing: z.string().optional(),
  age: z.number().optional(),
  reraNumber: z.string().optional(),
  address: z.string().min(5, "Address is required"),
  city: z.string().min(1, "City is required"),
  state: z.string().min(1, "State is required"),
  locality: z.string().min(1, "Locality is required"),
  pincode: z.string().regex(/^\d{6}$/, "Enter valid 6-digit pincode"),
  availableFrom: z.string().optional(),
});

type FormData = z.infer<typeof schema>;

const STEPS = ["Basic Info", "Property Details", "Location", "Photos", "Review"];

export default function PostPropertyPage() {
  const router = useRouter();
  const { user } = useAuthStore();
  const [step, setStep] = useState(0);
  const [images, setImages] = useState<File[]>([]);
  const [imagePreviews, setImagePreviews] = useState<string[]>([]);
  const [selectedAmenities, setSelectedAmenities] = useState<string[]>([]);
  const [submitting, setSubmitting] = useState(false);

  const { register, handleSubmit, watch, trigger, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { type: "apartment", listingType: "sale", areaUnit: "sqft" },
  });

  const watchedType = watch("type");
  const watchedListingType = watch("listingType");

  if (!user) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-4">
        <Building2 className="w-16 h-16 text-gray-300" />
        <h2 className="text-xl font-semibold text-gray-700">Login to post a property</h2>
        <Link href="/auth/login" className="btn-primary">Login Now</Link>
      </div>
    );
  }

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (images.length + files.length > 10) { toast.error("Maximum 10 images allowed"); return; }
    const newFiles = files.filter((f) => f.size < 5 * 1024 * 1024);
    if (newFiles.length < files.length) toast.error("Some files exceed 5MB limit");
    setImages((prev) => [...prev, ...newFiles]);
    newFiles.forEach((file) => {
      const reader = new FileReader();
      reader.onload = (e) => setImagePreviews((prev) => [...prev, e.target?.result as string]);
      reader.readAsDataURL(file);
    });
  };

  const removeImage = (index: number) => {
    setImages((prev) => prev.filter((_, i) => i !== index));
    setImagePreviews((prev) => prev.filter((_, i) => i !== index));
  };

  const toggleAmenity = (amenity: string) => {
    setSelectedAmenities((prev) => prev.includes(amenity) ? prev.filter((a) => a !== amenity) : [...prev, amenity]);
  };

  const nextStep = async () => {
    const fieldsPerStep: (keyof FormData)[][] = [
      ["title", "description", "type", "listingType"],
      ["price", "area", "areaUnit"],
      ["address", "city", "state", "locality", "pincode"],
      [],
    ];
    const valid = await trigger(fieldsPerStep[step]);
    if (valid) setStep((s) => Math.min(s + 1, STEPS.length - 1));
  };

  const onSubmit = async (data: FormData) => {
    if (images.length === 0) { toast.error("Please upload at least one photo"); return; }
    setSubmitting(true);
    try {
      const formData = new FormData();
      Object.entries(data).forEach(([k, v]) => { if (v !== undefined) formData.append(k, String(v)); });
      selectedAmenities.forEach((a) => formData.append("amenities[]", a));
      images.forEach((img) => formData.append("images", img));
      const res = await propertyAPI.create(formData);
      toast.success("Property listed successfully!");
      router.push(`/properties/${res.data.data.id}`);
    } catch (err: any) {
      toast.error(err.response?.data?.message || "Failed to post property");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <div className="pt-20 pb-12">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold font-display text-gray-900">Post Your Property</h1>
            <p className="text-gray-500 mt-2">Reach millions of buyers and tenants across India</p>
          </div>

          {/* Progress Steps */}
          <div className="flex items-center justify-between mb-8 relative">
            <div className="absolute top-4 left-0 right-0 h-0.5 bg-gray-200 -z-10" />
            <div className="absolute top-4 left-0 h-0.5 bg-primary-600 -z-10 transition-all duration-500" style={{ width: `${(step / (STEPS.length - 1)) * 100}%` }} />
            {STEPS.map((s, i) => (
              <div key={s} className="flex flex-col items-center gap-1">
                <div className={cn(
                  "w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold border-2 transition-all",
                  i < step ? "bg-primary-600 border-primary-600 text-white" :
                  i === step ? "bg-white border-primary-600 text-primary-600" :
                  "bg-white border-gray-300 text-gray-400"
                )}>
                  {i < step ? <CheckCircle className="w-4 h-4" /> : i + 1}
                </div>
                <span className={cn("text-xs font-medium hidden sm:block", i === step ? "text-primary-600" : "text-gray-400")}>{s}</span>
              </div>
            ))}
          </div>

          <form onSubmit={handleSubmit(onSubmit)}>
            <div className="card p-6 sm:p-8">
              {/* Step 0: Basic Info */}
              {step === 0 && (
                <div className="space-y-5 animate-fade-in">
                  <h2 className="text-lg font-bold text-gray-900 flex items-center gap-2"><Building2 className="w-5 h-5 text-primary-600" /> Basic Information</h2>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">Property Title *</label>
                    <input {...register("title")} className="input" placeholder="e.g. Spacious 3 BHK Apartment in Baner, Pune" />
                    {errors.title && <p className="text-red-500 text-xs mt-1">{errors.title.message}</p>}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">Description *</label>
                    <textarea {...register("description")} rows={4} className="input resize-none" placeholder="Describe your property in detail — amenities, nearby landmarks, special features..." />
                    {errors.description && <p className="text-red-500 text-xs mt-1">{errors.description.message}</p>}
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1.5">Property Type *</label>
                      <select {...register("type")} className="input" aria-label="Property type">
                        {[["apartment","Apartment"],["villa","Villa"],["plot","Plot/Land"],["commercial","Commercial"],["pg","PG/Hostel"],["farmhouse","Farmhouse"],["warehouse","Warehouse"],["office","Office Space"]].map(([v,l]) => (
                          <option key={v} value={v}>{l}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1.5">Listing Type *</label>
                      <select {...register("listingType")} className="input" aria-label="Listing type">
                        <option value="sale">For Sale</option>
                        <option value="rent">For Rent</option>
                        <option value="lease">For Lease</option>
                      </select>
                    </div>
                  </div>

                  {watchedType !== "plot" && (
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1.5">Furnishing Status</label>
                      <select {...register("furnishing")} className="input" aria-label="Furnishing status">
                        <option value="">Select furnishing</option>
                        <option value="unfurnished">Unfurnished</option>
                        <option value="semi-furnished">Semi-Furnished</option>
                        <option value="fully-furnished">Fully Furnished</option>
                      </select>
                    </div>
                  )}

                  {watchedType === "apartment" && (
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Available From</label>
                      <input type="date" {...register("availableFrom")} className="input" />
                    </div>
                  )}
                </div>
              )}

              {/* Step 1: Property Details */}
              {step === 1 && (
                <div className="space-y-5 animate-fade-in">
                  <h2 className="text-lg font-bold text-gray-900 flex items-center gap-2"><IndianRupee className="w-5 h-5 text-primary-600" /> Property Details</h2>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1.5">
                        {watchedListingType === "rent" ? "Monthly Rent (₹) *" : "Sale Price (₹) *"}
                      </label>
                      <input type="number" {...register("price", { valueAsNumber: true })} className="input" placeholder="e.g. 4500000" />
                      {errors.price && <p className="text-red-500 text-xs mt-1">{errors.price.message}</p>}
                    </div>
                    <div className="flex items-end pb-1">
                      <label className="flex items-center gap-2 cursor-pointer">
                        <input type="checkbox" {...register("priceNegotiable")} className="accent-primary-600 w-4 h-4" />
                        <span className="text-sm text-gray-700">Price Negotiable</span>
                      </label>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1.5">Area *</label>
                      <input type="number" {...register("area", { valueAsNumber: true })} className="input" placeholder="e.g. 1200" />
                      {errors.area && <p className="text-red-500 text-xs mt-1">{errors.area.message}</p>}
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1.5">Unit *</label>
                      <select {...register("areaUnit")} className="input" aria-label="Area unit">
                        <option value="sqft">Sq. Ft.</option>
                        <option value="sqmt">Sq. Mt.</option>
                        <option value="acre">Acre</option>
                        <option value="bigha">Bigha</option>
                      </select>
                    </div>
                  </div>

                  {["apartment", "villa", "pg"].includes(watchedType) && (
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1.5">Bedrooms</label>
                        <select {...register("bedrooms", { valueAsNumber: true })} className="input" aria-label="Bedrooms">
                          <option value="">Select</option>
                          {[1,2,3,4,5,6].map((n) => <option key={n} value={n}>{n} BHK</option>)}
                        </select>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1.5">Bathrooms</label>
                        <select {...register("bathrooms", { valueAsNumber: true })} className="input" aria-label="Bathrooms">
                          <option value="">Select</option>
                          {[1,2,3,4,5].map((n) => <option key={n} value={n}>{n}</option>)}
                        </select>
                      </div>
                    </div>
                  )}

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1.5">Property Age (years)</label>
                      <input type="number" {...register("age", { valueAsNumber: true })} className="input" placeholder="0 for new" min={0} />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1.5">RERA Number</label>
                      <input {...register("reraNumber")} className="input" placeholder="Optional" />
                    </div>
                  </div>

                  {/* Amenities */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Amenities</label>
                    <div className="flex flex-wrap gap-2">
                      {AMENITIES.map((amenity) => (
                        <button
                          key={amenity}
                          type="button"
                          onClick={() => toggleAmenity(amenity)}
                          className={cn(
                            "text-xs px-3 py-1.5 rounded-lg border transition-colors",
                            selectedAmenities.includes(amenity)
                              ? "bg-primary-600 text-white border-primary-600"
                              : "border-gray-200 text-gray-600 hover:border-primary-300"
                          )}
                        >
                          {amenity}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* Step 2: Location */}
              {step === 2 && (
                <div className="space-y-5 animate-fade-in">
                  <h2 className="text-lg font-bold text-gray-900 flex items-center gap-2"><MapPin className="w-5 h-5 text-primary-600" /> Location Details</h2>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">Full Address *</label>
                    <input {...register("address")} className="input" placeholder="House/Flat No., Street, Area" />
                    {errors.address && <p className="text-red-500 text-xs mt-1">{errors.address.message}</p>}
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1.5">City *</label>
                      <select {...register("city")} className="input" aria-label="City">
                        <option value="">Select City</option>
                        {CITIES.map((c) => <option key={c} value={c}>{c}</option>)}
                      </select>
                      {errors.city && <p className="text-red-500 text-xs mt-1">{errors.city.message}</p>}
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1.5">State *</label>
                      <input {...register("state")} className="input" placeholder="e.g. Maharashtra" />
                      {errors.state && <p className="text-red-500 text-xs mt-1">{errors.state.message}</p>}
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1.5">Locality *</label>
                      <input {...register("locality")} className="input" placeholder="e.g. Baner, Koregaon Park" />
                      {errors.locality && <p className="text-red-500 text-xs mt-1">{errors.locality.message}</p>}
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1.5">Pincode *</label>
                      <input {...register("pincode")} className="input" placeholder="6-digit pincode" maxLength={6} />
                      {errors.pincode && <p className="text-red-500 text-xs mt-1">{errors.pincode.message}</p>}
                    </div>
                  </div>
                </div>
              )}

              {/* Step 3: Photos */}
              {step === 3 && (
                <div className="space-y-5 animate-fade-in">
                  <h2 className="text-lg font-bold text-gray-900 flex items-center gap-2"><ImageIcon className="w-5 h-5 text-primary-600" /> Property Photos</h2>
                  <p className="text-sm text-gray-500">Upload up to 10 high-quality photos. First photo will be the cover image.</p>

                  <label className="block border-2 border-dashed border-gray-300 rounded-2xl p-8 text-center cursor-pointer hover:border-primary-400 hover:bg-primary-50 transition-colors">
                    <Upload className="w-10 h-10 text-gray-300 mx-auto mb-3" />
                    <p className="text-sm font-medium text-gray-600">Click to upload photos</p>
                    <p className="text-xs text-gray-400 mt-1">JPG, PNG up to 5MB each · Max 10 photos</p>
                    <input type="file" multiple accept="image/*" onChange={handleImageUpload} className="hidden" />
                  </label>

                  {imagePreviews.length > 0 && (
                    <div className="grid grid-cols-3 sm:grid-cols-5 gap-3">
                      {imagePreviews.map((preview, i) => (
                        <div key={i} className="relative aspect-square rounded-xl overflow-hidden group">
                          <img src={preview} alt={`Preview ${i + 1}`} className="w-full h-full object-cover" />
                          {i === 0 && (
                            <div className="absolute bottom-0 left-0 right-0 bg-primary-600 text-white text-xs text-center py-1">Cover</div>
                          )}
                          <button
                            type="button"
                            onClick={() => removeImage(i)}
                            className="absolute top-1 right-1 w-6 h-6 bg-red-500 text-white rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                            aria-label="Remove image"
                          >
                            <X className="w-3 h-3" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* Step 4: Review */}
              {step === 4 && (
                <div className="space-y-5 animate-fade-in">
                  <h2 className="text-lg font-bold text-gray-900 flex items-center gap-2"><CheckCircle className="w-5 h-5 text-green-600" /> Review & Submit</h2>
                  <div className="bg-green-50 border border-green-200 rounded-xl p-4 text-sm text-green-800">
                    <p className="font-semibold mb-1">Almost there!</p>
                    <p>Your property will be reviewed by our team within 24 hours. Once approved, it will be live for millions of buyers to see.</p>
                  </div>
                  <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 text-sm text-blue-800">
                    <p className="font-semibold mb-2">What happens next?</p>
                    <ul className="space-y-1 list-disc list-inside">
                      <li>Our team verifies your listing</li>
                      <li>Property goes live within 24 hours</li>
                      <li>You receive leads directly on your dashboard</li>
                      <li>Chat with interested buyers/tenants</li>
                    </ul>
                  </div>
                  <div className="flex items-center gap-3 p-4 bg-gray-50 rounded-xl">
                    <div className="w-10 h-10 bg-primary-100 rounded-xl flex items-center justify-center">
                      <Building2 className="w-5 h-5 text-primary-600" />
                    </div>
                    <div>
                      <p className="font-semibold text-gray-900 text-sm">{imagePreviews.length} photos uploaded</p>
                      <p className="text-xs text-gray-500">{selectedAmenities.length} amenities selected</p>
                    </div>
                  </div>
                </div>
              )}

              {/* Navigation */}
              <div className="flex items-center justify-between mt-8 pt-5 border-t border-gray-100">
                <button
                  type="button"
                  onClick={() => setStep((s) => Math.max(0, s - 1))}
                  disabled={step === 0}
                  className="btn-secondary disabled:opacity-40"
                >
                  Back
                </button>
                {step < STEPS.length - 1 ? (
                  <button type="button" onClick={nextStep} className="btn-primary">
                    Continue
                  </button>
                ) : (
                  <button type="submit" disabled={submitting} className="btn-primary flex items-center gap-2">
                    {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
                    {submitting ? "Submitting..." : "Submit Property"}
                  </button>
                )}
              </div>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
