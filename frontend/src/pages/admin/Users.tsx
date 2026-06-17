import { Users as UsersIcon } from 'lucide-react';

const dummyUsers = [
  { id: 1, name: 'John Doe', email: 'john@example.com', role: 'ROLE_USER', status: 'Active', joined: '2026-01-15' },
  { id: 2, name: 'Jane Smith', email: 'jane@example.com', role: 'ROLE_USER', status: 'Active', joined: '2026-02-20' },
  { id: 3, name: 'Bob Johnson', email: 'bob@example.com', role: 'ROLE_ADMIN', status: 'Active', joined: '2026-01-01' },
  { id: 4, name: 'Alice Brown', email: 'alice@example.com', role: 'ROLE_USER', status: 'Inactive', joined: '2026-03-10' },
];

export default function AdminUsers() {
  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Users</h1>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <table className="w-full">
          <thead>
            <tr className="text-left text-sm text-gray-500 border-b border-gray-100 bg-gray-50">
              <th className="px-6 py-3 font-medium">User</th>
              <th className="px-6 py-3 font-medium">Email</th>
              <th className="px-6 py-3 font-medium">Role</th>
              <th className="px-6 py-3 font-medium">Status</th>
              <th className="px-6 py-3 font-medium">Joined</th>
            </tr>
          </thead>
          <tbody>
            {dummyUsers.map((user) => (
              <tr key={user.id} className="border-b border-gray-50 hover:bg-gray-50">
                <td className="px-6 py-4">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 bg-primary-100 rounded-full flex items-center justify-center">
                      <UsersIcon className="w-4 h-4 text-primary-600" />
                    </div>
                    <span className="font-medium text-gray-900">{user.name}</span>
                  </div>
                </td>
                <td className="px-6 py-4 text-sm text-gray-600">{user.email}</td>
                <td className="px-6 py-4">
                  <span className={`inline-flex px-2 py-1 rounded-full text-xs font-medium ${
                    user.role === 'ROLE_ADMIN' ? 'bg-purple-100 text-purple-800' : 'bg-blue-100 text-blue-800'
                  }`}>{user.role}</span>
                </td>
                <td className="px-6 py-4">
                  <span className={`inline-flex px-2 py-1 rounded-full text-xs font-medium ${
                    user.status === 'Active' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                  }`}>{user.status}</span>
                </td>
                <td className="px-6 py-4 text-sm text-gray-500">{user.joined}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
