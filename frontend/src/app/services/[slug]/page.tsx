import { redirect } from "next/navigation";

// All service sub-routes redirect to the main services page
export default function ServiceSlugPage({ params }: { params: { slug: string } }) {
  redirect(`/services#${params.slug}`);
}
