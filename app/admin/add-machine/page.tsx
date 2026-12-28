import AddMachine from "@/app/components/admin/add-machine/AddMachine";
import BackAdmin from "@/app/components/admin/BackAdmin";
import Header from "@/app/components/admin/Header";
import { getMachines } from "@/app/play/queries";
import { getCurrentUser, isAdmin, requirePermission } from "@/lib/auth";
import { getUsage } from "@/lib/masterData";
import { MACHINE_PERMISSIONS } from "@/lib/permissions";

export default async function AddMachinePage() {
  const permissions = await requirePermission(MACHINE_PERMISSIONS);
  const canDelete = permissions.includes("MACHINE_DELETE");
  const [machines, usage, canMerge] = await Promise.all([
    getMachines(),
    canDelete ? getUsage("machine") : {},
    getCurrentUser().then(isAdmin),
  ]);

  return (
    <div className="page-wide">
      <div>
        <BackAdmin />
        <Header
          title="遊技台の管理"
          description="新しい遊技台の登録や、既存の台の情報を管理します。"
        />

        <main>
          <AddMachine
            initialMachines={machines}
            usage={usage}
            canAdd={permissions.includes("MACHINE_CREATE")}
            canEdit={permissions.includes("MACHINE_EDIT")}
            canDelete={canDelete}
            canMerge={canMerge}
          />
        </main>
      </div>
    </div>
  );
}
