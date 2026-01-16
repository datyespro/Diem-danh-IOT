import { useState, useEffect } from 'react';
import { ref, onValue, push, set, update, remove } from 'firebase/database';
import { database } from '../config/firebase';

function UserManagement() {
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [formData, setFormData] = useState({
        name: '',
        rfid: '',
        department: ''
    });
    const [editingUser, setEditingUser] = useState(null);
    const [submitting, setSubmitting] = useState(false);
    const [toast, setToast] = useState(null);
    const [deleteConfirm, setDeleteConfirm] = useState(null);

    // Fetch users from Firebase
    useEffect(() => {
        const usersRef = ref(database, 'users');

        const unsubscribe = onValue(usersRef, (snapshot) => {
            const data = snapshot.val() || {};
            const usersList = Object.entries(data).map(([id, userData]) => ({
                id,
                ...userData
            }));
            setUsers(usersList);
            setLoading(false);
        });

        return () => unsubscribe();
    }, []);

    // Show toast notification
    const showToast = (message, type = 'success') => {
        setToast({ message, type });
        setTimeout(() => setToast(null), 3000);
    };

    // Handle form submission (Add or Edit)
    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!formData.name || !formData.rfid || !formData.department) {
            showToast('Vui lòng điền đầy đủ thông tin', 'error');
            return;
        }

        // Check if RFID already exists (for new user or changed RFID)
        const rfidExists = users.some(user =>
            user.rfid === formData.rfid && (!editingUser || user.id !== editingUser.id)
        );
        if (rfidExists) {
            showToast('Mã RFID này đã được đăng ký', 'error');
            return;
        }

        setSubmitting(true);

        try {
            if (editingUser) {
                // Update existing user
                const userRef = ref(database, `users/${editingUser.id}`);
                await update(userRef, {
                    name: formData.name,
                    rfid: formData.rfid.toUpperCase(),
                    department: formData.department
                });
                showToast('Cập nhật nhân viên thành công!', 'success');
                setEditingUser(null);
            } else {
                // Add new user
                const usersRef = ref(database, 'users');
                const newUserRef = push(usersRef);
                await set(newUserRef, {
                    name: formData.name,
                    rfid: formData.rfid.toUpperCase(),
                    department: formData.department
                });
                showToast('Thêm nhân viên thành công!', 'success');
            }

            setFormData({ name: '', rfid: '', department: '' });
        } catch (error) {
            console.error('Error saving user:', error);
            showToast('Lưu thất bại', 'error');
        } finally {
            setSubmitting(false);
        }
    };

    // Handle edit button click
    const handleEdit = (user) => {
        setEditingUser(user);
        setFormData({
            name: user.name,
            rfid: user.rfid,
            department: user.department
        });
        // Scroll to form
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    // Handle cancel edit
    const handleCancelEdit = () => {
        setEditingUser(null);
        setFormData({ name: '', rfid: '', department: '' });
    };

    // Handle delete confirmation
    const handleDeleteClick = (user) => {
        setDeleteConfirm(user);
    };

    // Handle actual delete
    const handleDelete = async () => {
        if (!deleteConfirm) return;

        try {
            const userRef = ref(database, `users/${deleteConfirm.id}`);
            await remove(userRef);
            showToast(`Đã xóa ${deleteConfirm.name} thành công!`, 'success');
            setDeleteConfirm(null);
        } catch (error) {
            console.error('Error deleting user:', error);
            showToast('Xóa thất bại', 'error');
        }
    };

    const departments = [
        { value: 'IT', label: 'Công nghệ thông tin' },
        { value: 'HR', label: 'Nhân sự' },
        { value: 'Finance', label: 'Tài chính' },
        { value: 'Marketing', label: 'Marketing' },
        { value: 'Operations', label: 'Vận hành' },
        { value: 'Sales', label: 'Kinh doanh' }
    ];

    return (
        <div className="space-y-6 animate-fade-in">
            {/* Add/Edit User Form */}
            <div className="glass-card p-6">
                <h2 className="text-xl font-semibold text-white mb-6 flex items-center gap-2">
                    {editingUser ? (
                        <>
                            <svg className="w-6 h-6 text-amber-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                            </svg>
                            Sửa nhân viên: {editingUser.name}
                        </>
                    ) : (
                        <>
                            <svg className="w-6 h-6 text-primary-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z" />
                            </svg>
                            Thêm Nhân Viên Mới
                        </>
                    )}
                </h2>

                <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        {/* Name */}
                        <div>
                            <label className="block text-sm font-medium text-slate-300 mb-2">
                                Họ và tên
                            </label>
                            <input
                                type="text"
                                className="input-field"
                                placeholder="Nguyễn Văn A"
                                value={formData.name}
                                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                            />
                        </div>

                        {/* RFID UID */}
                        <div>
                            <label className="block text-sm font-medium text-slate-300 mb-2">
                                Mã RFID
                            </label>
                            <input
                                type="text"
                                className="input-field font-mono uppercase"
                                placeholder="A1B2C3D4"
                                value={formData.rfid}
                                onChange={(e) => setFormData({ ...formData, rfid: e.target.value.toUpperCase() })}
                            />
                        </div>

                        {/* Department */}
                        <div>
                            <label className="block text-sm font-medium text-slate-300 mb-2">
                                Phòng ban
                            </label>
                            <select
                                className="input-field"
                                value={formData.department}
                                onChange={(e) => setFormData({ ...formData, department: e.target.value })}
                            >
                                <option value="">Chọn phòng ban</option>
                                {departments.map(dept => (
                                    <option key={dept.value} value={dept.value}>{dept.label}</option>
                                ))}
                            </select>
                        </div>
                    </div>

                    <div className="flex gap-3">
                        <button
                            type="submit"
                            className={`btn-primary ${editingUser ? 'bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500' : ''}`}
                            disabled={submitting}
                        >
                            {submitting ? (
                                <>
                                    <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></span>
                                    {editingUser ? 'Đang cập nhật...' : 'Đang thêm...'}
                                </>
                            ) : (
                                <>
                                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        {editingUser ? (
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                                        ) : (
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                                        )}
                                    </svg>
                                    {editingUser ? 'Cập nhật' : 'Thêm nhân viên'}
                                </>
                            )}
                        </button>

                        {editingUser && (
                            <button
                                type="button"
                                onClick={handleCancelEdit}
                                className="px-4 py-2 bg-slate-700 hover:bg-slate-600 text-white rounded-lg transition-colors"
                            >
                                Hủy
                            </button>
                        )}
                    </div>
                </form>
            </div>

            {/* Users List */}
            <div className="glass-card overflow-hidden">
                <div className="p-4 border-b border-white/10">
                    <h2 className="text-lg font-semibold text-white">Danh Sách Nhân Viên</h2>
                    <p className="text-sm text-slate-400">{users.length} nhân viên đã đăng ký</p>
                </div>

                {loading ? (
                    <div className="p-12 flex flex-col items-center justify-center">
                        <div className="spinner mb-4"></div>
                        <p className="text-slate-400">Đang tải danh sách...</p>
                    </div>
                ) : users.length === 0 ? (
                    <div className="empty-state">
                        <svg className="mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                        </svg>
                        <h3 className="text-lg font-medium text-slate-300 mb-1">Chưa Có Nhân Viên</h3>
                        <p className="text-sm">Thêm nhân viên đầu tiên bằng form ở trên</p>
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="attendance-table">
                            <thead>
                                <tr>
                                    <th>Nhân viên</th>
                                    <th>Mã RFID</th>
                                    <th>Phòng ban</th>
                                    <th className="text-center w-32">Thao tác</th>
                                </tr>
                            </thead>
                            <tbody>
                                {users.map((user) => (
                                    <tr key={user.id}>
                                        <td>
                                            <div className="flex items-center gap-3">
                                                <div className="w-9 h-9 rounded-full bg-gradient-to-br from-purple-400 to-purple-600 flex items-center justify-center text-white font-semibold text-sm">
                                                    {user.name?.charAt(0) || '?'}
                                                </div>
                                                <span className="font-medium text-white">{user.name}</span>
                                            </div>
                                        </td>
                                        <td>
                                            <code className="px-2 py-1 bg-slate-700/50 rounded text-sm text-primary-400 font-mono">
                                                {user.rfid}
                                            </code>
                                        </td>
                                        <td>
                                            <span className="px-2 py-1 bg-slate-700/50 rounded text-sm text-slate-300">
                                                {user.department}
                                            </span>
                                        </td>
                                        <td>
                                            <div className="flex justify-center gap-2">
                                                {/* Edit Button */}
                                                <button
                                                    onClick={() => handleEdit(user)}
                                                    className="p-2 text-amber-400 hover:bg-amber-400/10 rounded-lg transition-colors"
                                                    title="Sửa nhân viên"
                                                >
                                                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                                                    </svg>
                                                </button>

                                                {/* Delete Button */}
                                                <button
                                                    onClick={() => handleDeleteClick(user)}
                                                    className="p-2 text-red-400 hover:bg-red-400/10 rounded-lg transition-colors"
                                                    title="Xóa nhân viên"
                                                >
                                                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                                    </svg>
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>

            {/* Delete Confirmation Modal */}
            {deleteConfirm && (
                <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 animate-fade-in">
                    <div className="glass-card p-6 max-w-md mx-4 animate-slide-up">
                        <div className="flex items-center gap-3 mb-4">
                            <div className="w-12 h-12 rounded-full bg-red-500/20 flex items-center justify-center">
                                <svg className="w-6 h-6 text-red-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                                </svg>
                            </div>
                            <div>
                                <h3 className="text-lg font-semibold text-white">Xóa Nhân Viên</h3>
                                <p className="text-sm text-slate-400">Hành động này không thể hoàn tác</p>
                            </div>
                        </div>

                        <p className="text-slate-300 mb-6">
                            Bạn có chắc chắn muốn xóa <strong className="text-white">{deleteConfirm.name}</strong>?
                        </p>

                        <div className="flex gap-3 justify-end">
                            <button
                                onClick={() => setDeleteConfirm(null)}
                                className="px-4 py-2 bg-slate-700 hover:bg-slate-600 text-white rounded-lg transition-colors"
                            >
                                Hủy
                            </button>
                            <button
                                onClick={handleDelete}
                                className="px-4 py-2 bg-red-500 hover:bg-red-600 text-white rounded-lg transition-colors flex items-center gap-2"
                            >
                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                </svg>
                                Xóa
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Toast Notification */}
            {toast && (
                <div className={`toast toast-${toast.type}`}>
                    {toast.message}
                </div>
            )}
        </div>
    );
}

export default UserManagement;
