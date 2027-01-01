import { StoresHeading } from "@/app/components/admin/headings";
import StoreManagement from "@/app/components/admin/stores/StoreManagement";
import { getStores } from "@/app/play/queries";
import { getCurrentUser, isAdmin, requirePermission } from "@/lib/auth";
import { getUsage } from "@/lib/masterData";
import { STORE_PERMISSIONS } from "@/lib/permissions";

export default async function StoresPage() {
  const permissions = await requirePermission(STORE_PERMISSIONS);
  const canDelete = permissions.includes("STORE_DELETE");
  const [stores, usage, admin] = await Promise.all([
    getStores(),
    canDelete ? getUsage("store") : {},
    getCurrentUser().then(isAdmin),
  ]);

  return (
    <div className="page-wide">
      <StoresHeading />
      <main>
        <StoreManagement
          initialStores={stores}
          usage={usage}
          canAdd={permissions.includes("STORE_CREATE")}
          canEdit={permissions.includes("STORE_EDIT")}
          canDelete={canDelete}
          isAdmin={admin}
        />
      </main>
    </div>
  );
}
