"use client";

import { useState } from "react";
import { FiEdit, FiSearch, FiTrash2, FiUserPlus } from "react-icons/fi";

// PrismaのUserモデルに基づく型定義
// サーバーからクライアントへ渡る際にDateはstringになるため、stringで定義
type User = {
  id: string;
  email: string | null;
  createdDate: Date;
};

type PropsType = {
  users: User[];
};

const UserManagement = ({ users }: PropsType) => {
  const [searchTerm, setSearchTerm] = useState("");

  const filteredUsers = users.filter((user) =>
    user.email?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="bg-gray-100 p-4 sm:p-6 lg:p-8 rounded-xl shadow-md">
      <div className="mb-6 flex flex-col sm:flex-row justify-between items-center gap-4">
        <h2 className="text-2xl font-bold text-gray-800">ユーザー管理</h2>
        <div className="flex items-center gap-2">
          <div className="relative">
            <FiSearch className="absolute top-1/2 left-3 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="Emailで検索..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 pr-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
            />
          </div>
          <button className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
            <FiUserPlus />
            <span>新規追加</span>
          </button>
        </div>
      </div>

      <div className="overflow-x-auto bg-white rounded-lg shadow">
        <table className="min-w-full text-sm text-left text-gray-500">
          <thead className="bg-gray-50 text-xs text-gray-700 uppercase">
            <tr>
              <th scope="col" className="px-6 py-3">
                Email
              </th>
              <th scope="col" className="px-6 py-3">
                登録日時
              </th>
              <th scope="col" className="px-6 py-3 text-right">
                アクション
              </th>
            </tr>
          </thead>
          <tbody>
            {filteredUsers.map((user) => (
              <tr key={user.id} className="bg-white border-b hover:bg-gray-50">
                <td className="px-6 py-4 font-medium text-gray-900 truncate max-w-xs">
                  {user.email}
                </td>
                <td className="px-6 py-4">
                  {new Date(user.createdDate).toLocaleString("ja-JP")}
                </td>
                <td className="px-6 py-4 text-right space-x-2">
                  <button className="p-2 text-blue-600 hover:text-blue-800 hover:bg-blue-100 rounded-full transition">
                    <FiEdit className="w-5 h-5" />
                  </button>
                  <button className="p-2 text-red-600 hover:text-red-800 hover:bg-red-100 rounded-full transition">
                    <FiTrash2 className="w-5 h-5" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {filteredUsers.length === 0 && (
          <div className="text-center py-12 text-gray-500">
            <p>該当するユーザーが見つかりません。</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default UserManagement;
