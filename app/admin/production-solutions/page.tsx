import Link from "next/link";
import { redirect } from "next/navigation";

import { requirePermission } from "@/lib/auth/guards";
import { PageService } from "@/lib/services/page-service";

export const dynamic = "force-dynamic";

export default async function AdminProductionSolutionsPage() {
  const principal = await requirePermission("page.read");
  const page = await new PageService().getBySlug(principal, "products");
  if (page) redirect(`/admin/pages/${page.id}/edit?node=products-production-solutions`);

  return (
    <section className="mx-auto max-w-3xl rounded-admin border border-neutral-200 bg-white p-8 shadow-admin-sm">
      <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#5F9500]">Content operations</p>
      <h1 className="mt-3 text-3xl font-semibold tracking-tight">Complete Production Solutions</h1>
      <p className="mt-4 leading-7 text-neutral-600">
        Create the Products page first, then return here to edit, preview, and publish the automated production-line module.
      </p>
      <Link href="/admin/pages" className="mt-7 inline-flex rounded-admin-sm bg-[#76B900] px-5 py-3 text-sm font-semibold text-[#0B0D10]">
        Open page management
      </Link>
    </section>
  );
}
