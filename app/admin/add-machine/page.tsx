import AddMachine from "@/app/components/admin/add-machine/AddMachine";
import BackAdmin from "@/app/components/admin/BackAdmin";
import Header from "@/app/components/admin/Header";
import { requirePermission } from "@/lib/auth";
import { MACHINE_PERMISSIONS } from "@/lib/permissions";

export default async function AddMachinePage() {
  const permissions = await requirePermission(MACHINE_PERMISSIONS);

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
            canAdd={permissions.includes("MACHINE_CREATE")}
            canEdit={permissions.includes("MACHINE_EDIT")}
          />
        </main>
      </div>
    </div>
  );
}
