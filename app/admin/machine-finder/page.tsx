import { MachineFinderAdminEditor } from "@/components/admin/machine-finder/MachineFinderAdminEditor";
import { requirePermission } from "@/lib/auth/guards";
import { MachineFinderAdminService } from "@/lib/services/machine-finder-admin-service";

export const dynamic = "force-dynamic";

export default async function MachineFinderAdminPage() {
  const principal = await requirePermission("specification.read");
  const data = await new MachineFinderAdminService().get(principal);
  return <MachineFinderAdminEditor initialData={JSON.parse(JSON.stringify(data))} />;
}
