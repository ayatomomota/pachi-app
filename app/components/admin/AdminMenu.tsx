import Link from "next/link";

type AdminMenuItem = {
  title: string;
  description: string;
  href: string;
  icon: React.ReactNode;
};

const AdminMenu = ({ menuItems }: { menuItems: AdminMenuItem[] }) => {
  return (
    <section>
      <h2 className="text-xl font-semibold text-gray-800 mb-4">管理ツール</h2>
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {menuItems.map((item) => (
          <Link
            href={item.href}
            key={item.title}
            className="group block p-6 bg-white rounded-xl shadow-md hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1 border border-gray-200 hover:border-blue-500"
          >
            <div className="flex items-start space-x-4">
              <div className="shrink-0 rounded-lg bg-gray-100 p-3 group-hover:bg-blue-100 transition-colors">
                {item.icon}
              </div>
              <div className="flex-1">
                <p className="text-lg font-semibold text-gray-800 group-hover:text-blue-600 transition-colors">
                  {item.title}
                </p>
                <p className="text-sm text-gray-500 mt-1">{item.description}</p>
              </div>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
};

export default AdminMenu;
