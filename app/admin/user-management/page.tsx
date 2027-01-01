import UserManagement from "@/app/components/admin/user-management/UserManagement";
import { UsersHeading } from "@/app/components/admin/headings";
import { getUsers } from "./actions";

const UserManagementPage = async () => {
  const users = await getUsers();
  return (
    <div className="page-wide">
      <div>
        <UsersHeading />
        <main>
          <UserManagement users={users} />
        </main>
      </div>
    </div>
  );
};

export default UserManagementPage;
