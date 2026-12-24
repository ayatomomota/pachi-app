import Admin from "../components/admin/Admin";
import { getDashboardData } from "./dashboard";

export default async function AdminPage() {
  return <Admin data={await getDashboardData()} />;
}
