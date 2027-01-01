import AddMachine from "@/app/components/admin/add-machine/AddMachine";
import { MachinesHeading } from "@/app/components/admin/headings";
import { getMachines } from "@/app/play/queries";
import { getCurrentUser, isAdmin, requirePermission } from "@/lib/auth";
import { getUsage } from "@/lib/masterData";
import { MACHINE_PERMISSIONS } from "@/lib/permissions";

export default async function AddMachinePage() {
  const permissions = await requirePermission(MACHINE_PERMISSIONS);
  const canDelete = permissions.includes("MACHINE_DELETE");
  const [machines, usage, admin] = await Promise.all([
    getMachines(),
    canDelete ? getUsage("machine") : {},
    getCurrentUser().then(isAdmin),
  ]);

  return (
    <div className="page-wide">
      <div>
        <MachinesHeading />

        <main>
          <AddMachine
            initialMachines={machines}
            usage={usage}
            canAdd={permissions.includes("MACHINE_CREATE")}
            canEdit={permissions.includes("MACHINE_EDIT")}
            canDelete={canDelete}
            isAdmin={admin}
          />
        </main>
      </div>
    </div>
  );
}
