import AddMachine from "@/app/components/admin/add-machine/AddMachine";
import BackAdmin from "@/app/components/admin/BackAdmin";
import Header from "@/app/components/admin/Header";

export default function AddMachinePage() {
  return (
    <div className="page-wide">
      <div>
        <BackAdmin />
        <Header
          title="遊戯台の管理"
          description="新しい遊戯台の登録や、既存の台の情報を管理します。"
        />

        <main>
          <AddMachine />
        </main>
      </div>
    </div>
  );
}
