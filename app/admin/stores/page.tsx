import BackAdmin from "@/app/components/admin/BackAdmin";
import Header from "@/app/components/admin/Header";
import StoreManagement from "@/app/components/admin/stores/StoreManagement";
import { getStores } from "@/app/play/queries";
import { getCurrentUser, isAdmin, requirePermission } from "@/lib/auth";
import { getUsage } from "@/lib/masterData";
import { STORE_PERMISSIONS } from "@/lib/permissions";

export default async function StoresPage() {
  const permissions = await requirePermission(STORE_PERMISSIONS);
  const canDelete = permissions.includes("STORE_DELETE");
  const [stores, usage, canMerge] = await Promise.all([
    getStores(),
    canDelete ? getUsage("store") : {},
    getCurrentUser().then(isAdmin),
  ]);

  return (
    <div className="page-wide">
      <BackAdmin />
      <Header
        title="店舗の管理"
        description="記録画面で選べる店舗の追加・編集・削除を行います。"
      />
      <main>
        <StoreManagement
          initialStores={stores}
          usage={usage}
          canAdd={permissions.includes("STORE_CREATE")}
          canEdit={permissions.includes("STORE_EDIT")}
          canDelete={canDelete}
          canMerge={canMerge}
        />
      </main>
    </div>
  );
}
