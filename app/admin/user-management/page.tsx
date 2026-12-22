import BackAdmin from "@/app/components/admin/BackAdmin";
import UserManagement from "@/app/components/admin/user-management/UserManagement";
import Header from "@/app/components/admin/Header";
import { getUsers } from "./actions";

const UserManagementPage = async () => {
  const users = await getUsers();
  return (
    <div className="page-wide">
      <div>
        <BackAdmin />
        <Header
          title="ユーザー管理"
          description="ユーザーの情報を管理します。"
        />
        <main>
          <UserManagement users={users} />
        </main>
      </div>
    </div>
  );
};

export default UserManagementPage;
