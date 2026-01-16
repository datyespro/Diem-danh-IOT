import { useState } from 'react';
import Header from './components/Header';
import Dashboard from './components/Dashboard';
import UserManagement from './components/UserManagement';

function App() {
    const [activeTab, setActiveTab] = useState('dashboard');

    return (
        <div className="min-h-screen p-4 md:p-6">
            <div className="max-w-7xl mx-auto">
                {/* Header */}
                <Header />

                {/* Navigation */}
                <nav className="glass-card p-2 mb-6 flex gap-2">
                    <button
                        onClick={() => setActiveTab('dashboard')}
                        className={`nav-link flex items-center gap-2 ${activeTab === 'dashboard' ? 'active' : ''}`}
                    >
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
                        </svg>
                        Bảng điều khiển
                    </button>
                    <button
                        onClick={() => setActiveTab('users')}
                        className={`nav-link flex items-center gap-2 ${activeTab === 'users' ? 'active' : ''}`}
                    >
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
                        </svg>
                        Quản lý nhân viên
                    </button>
                </nav>

                {/* Content */}
                <main>
                    {activeTab === 'dashboard' && <Dashboard />}
                    {activeTab === 'users' && <UserManagement />}
                </main>

                {/* Footer */}
                <footer className="mt-8 text-center text-sm text-slate-500">
                    <p>Hệ Thống Điểm Danh RFID © {new Date().getFullYear()}</p>
                    <p className="mt-1">Backend: http://localhost:3001 | Frontend: http://localhost:5173</p>
                </footer>
            </div>
        </div>
    );
}

export default App;
