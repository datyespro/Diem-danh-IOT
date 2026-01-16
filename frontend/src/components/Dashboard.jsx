import { useState, useEffect, useRef } from 'react';
import { ref, onValue } from 'firebase/database';
import { database } from '../config/firebase';

function Dashboard() {
    const [attendance, setAttendance] = useState({});
    const [loading, setLoading] = useState(true);
    const [lastUpdate, setLastUpdate] = useState(null);
    const [highlightedRow, setHighlightedRow] = useState(null);
    const previousDataRef = useRef({});

    // Get current date in YYYY-MM-DD format
    const getCurrentDate = () => {
        const now = new Date();
        return now.toISOString().split('T')[0];
    };

    useEffect(() => {
        const currentDate = getCurrentDate();
        const attendanceRef = ref(database, `attendance/${currentDate}`);

        const unsubscribe = onValue(attendanceRef, (snapshot) => {
            const data = snapshot.val() || {};

            // Check for new or updated entries
            Object.keys(data).forEach(userId => {
                const prevRecord = previousDataRef.current[userId];
                const newRecord = data[userId];

                // Highlight if new entry or check_out updated
                if (!prevRecord ||
                    prevRecord.check_in !== newRecord.check_in ||
                    prevRecord.check_out !== newRecord.check_out) {
                    setHighlightedRow(userId);
                    setTimeout(() => setHighlightedRow(null), 2000);
                }
            });

            previousDataRef.current = data;
            setAttendance(data);
            setLastUpdate(new Date());
            setLoading(false);
        });

        return () => unsubscribe();
    }, []);

    // Convert attendance object to sorted array
    const attendanceList = Object.entries(attendance)
        .map(([id, data]) => ({ id, ...data }))
        .sort((a, b) => {
            // Sort by check_in time (most recent first)
            if (a.check_in && b.check_in) {
                return b.check_in.localeCompare(a.check_in);
            }
            return 0;
        });

    // Statistics
    const stats = {
        total: attendanceList.length,
        onTime: attendanceList.filter(a => a.status === 'OnTime').length,
        late: attendanceList.filter(a => a.status === 'Late').length,
        working: attendanceList.filter(a => !a.check_out).length
    };

    if (loading) {
        return (
            <div className="glass-card p-12 flex flex-col items-center justify-center">
                <div className="spinner mb-4"></div>
                <p className="text-slate-400">Đang tải dữ liệu điểm danh...</p>
            </div>
        );
    }

    return (
        <div className="space-y-6 animate-fade-in">
            {/* Statistics Cards */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="glass-card p-4">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-lg bg-primary-500/20 flex items-center justify-center">
                            <svg className="w-5 h-5 text-primary-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                            </svg>
                        </div>
                        <div>
                            <p className="text-2xl font-bold text-white">{stats.total}</p>
                            <p className="text-xs text-slate-400 uppercase tracking-wider">Tổng hôm nay</p>
                        </div>
                    </div>
                </div>

                <div className="glass-card p-4">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-lg bg-emerald-500/20 flex items-center justify-center">
                            <svg className="w-5 h-5 text-emerald-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                        </div>
                        <div>
                            <p className="text-2xl font-bold text-emerald-400">{stats.onTime}</p>
                            <p className="text-xs text-slate-400 uppercase tracking-wider">Đúng giờ</p>
                        </div>
                    </div>
                </div>

                <div className="glass-card p-4">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-lg bg-red-500/20 flex items-center justify-center">
                            <svg className="w-5 h-5 text-red-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                        </div>
                        <div>
                            <p className="text-2xl font-bold text-red-400">{stats.late}</p>
                            <p className="text-xs text-slate-400 uppercase tracking-wider">Đi muộn</p>
                        </div>
                    </div>
                </div>

                <div className="glass-card p-4">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-lg bg-amber-500/20 flex items-center justify-center">
                            <svg className="w-5 h-5 text-amber-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                            </svg>
                        </div>
                        <div>
                            <p className="text-2xl font-bold text-amber-400">{stats.working}</p>
                            <p className="text-xs text-slate-400 uppercase tracking-wider">Đang làm việc</p>
                        </div>
                    </div>
                </div>
            </div>

            {/* Attendance Table */}
            <div className="glass-card overflow-hidden">
                <div className="p-4 border-b border-white/10 flex items-center justify-between">
                    <h2 className="text-lg font-semibold text-white">Điểm Danh Hôm Nay</h2>
                    {lastUpdate && (
                        <p className="text-xs text-slate-400">
                            Cập nhật lúc: {lastUpdate.toLocaleTimeString('vi-VN')}
                        </p>
                    )}
                </div>

                {attendanceList.length === 0 ? (
                    <div className="empty-state">
                        <svg className="mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                        </svg>
                        <h3 className="text-lg font-medium text-slate-300 mb-1">Chưa Có Dữ Liệu Điểm Danh</h3>
                        <p className="text-sm">Đang chờ quét thẻ RFID...</p>
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="attendance-table">
                            <thead>
                                <tr>
                                    <th>Nhân viên</th>
                                    <th>Phòng ban</th>
                                    <th>Giờ vào</th>
                                    <th>Giờ ra</th>
                                    <th>Trạng thái</th>
                                </tr>
                            </thead>
                            <tbody>
                                {attendanceList.map((record) => (
                                    <tr
                                        key={record.id}
                                        className={highlightedRow === record.id ? 'row-highlight' : ''}
                                    >
                                        <td>
                                            <div className="flex items-center gap-3">
                                                <div className="w-9 h-9 rounded-full bg-gradient-to-br from-primary-400 to-primary-600 flex items-center justify-center text-white font-semibold text-sm">
                                                    {record.name?.charAt(0) || '?'}
                                                </div>
                                                <span className="font-medium text-white">{record.name}</span>
                                            </div>
                                        </td>
                                        <td>
                                            <span className="px-2 py-1 bg-slate-700/50 rounded text-sm text-slate-300">
                                                {record.department}
                                            </span>
                                        </td>
                                        <td>
                                            <div className="flex items-center gap-2">
                                                <svg className="w-4 h-4 text-emerald-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 16l-4-4m0 0l4-4m-4 4h14m-5 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h7a3 3 0 013 3v1" />
                                                </svg>
                                                <span className="text-emerald-400 font-mono">{record.check_in || '-'}</span>
                                            </div>
                                        </td>
                                        <td>
                                            <div className="flex items-center gap-2">
                                                {record.check_out ? (
                                                    <>
                                                        <svg className="w-4 h-4 text-orange-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                                                        </svg>
                                                        <span className="text-orange-400 font-mono">{record.check_out}</span>
                                                    </>
                                                ) : (
                                                    <span className="text-amber-400 text-sm italic flex items-center gap-1">
                                                        <span className="w-2 h-2 bg-amber-400 rounded-full animate-pulse"></span>
                                                        Đang làm việc...
                                                    </span>
                                                )}
                                            </div>
                                        </td>
                                        <td>
                                            <span className={record.status === 'OnTime' ? 'status-ontime' : 'status-late'}>
                                                {record.status === 'OnTime' ? 'Đúng giờ' : 'Đi muộn'}
                                            </span>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </div>
    );
}

export default Dashboard;
