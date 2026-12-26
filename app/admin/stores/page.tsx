import BackAdmin from "@/app/components/admin/BackAdmin";
import Header from "@/app/components/admin/Header";
import StoreManagement from "@/app/components/admin/stores/StoreManagement";
import { getStores } from "@/app/play/queries";
import { requireAdmin } from "@/lib/auth";

export default async function StoresPage() {
  await requireAdmin();
  const stores = await getStores();

  return (
    <div className="page-wide">
      <BackAdmin />
      <Header
        title="店舗の管理"
        description="記録画面で選べる店舗の登録と、名前の編集を行います。"
      />
      <main>
        <StoreManagement initialStores={stores} />
      </main>
    </div>
  );
}
