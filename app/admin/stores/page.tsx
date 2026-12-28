import BackAdmin from "@/app/components/admin/BackAdmin";
import Header from "@/app/components/admin/Header";
import StoreManagement from "@/app/components/admin/stores/StoreManagement";
import { getStores } from "@/app/play/queries";
import { requirePermission } from "@/lib/auth";
import { STORE_PERMISSIONS } from "@/lib/permissions";

export default async function StoresPage() {
  const permissions = await requirePermission(STORE_PERMISSIONS);
  const stores = await getStores();

  return (
    <div className="page-wide">
      <BackAdmin />
      <Header
        title="店舗の管理"
        description="記録画面で選べる店舗の登録と、名前の編集を行います。"
      />
      <main>
        <StoreManagement
          initialStores={stores}
          canAdd={permissions.includes("STORE_CREATE")}
          canEdit={permissions.includes("STORE_EDIT")}
        />
      </main>
    </div>
  );
}
