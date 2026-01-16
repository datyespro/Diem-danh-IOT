# 🎫 Hệ Thống Điểm Danh RFID

Hệ thống quản lý điểm danh nhân viên sử dụng thẻ RFID với Firebase Realtime Database.

![Tech Stack](https://img.shields.io/badge/React-18.2-blue?logo=react)
![Tech Stack](https://img.shields.io/badge/Node.js-Express-green?logo=node.js)
![Tech Stack](https://img.shields.io/badge/Firebase-Realtime%20DB-orange?logo=firebase)

## 📋 Tính Năng

- ✅ Check-in/Check-out tự động qua thẻ RFID
- ✅ Giao diện Dashboard theo dõi realtime
- ✅ Quản lý nhân viên (CRUD)
- ✅ Thống kê: Đúng giờ / Đi muộn / Đang làm việc
- ✅ Chống spam quét thẻ liên tục
- ✅ Giao diện đẹp với Glassmorphism UI

## 🛠️ Tech Stack

| Phần | Công nghệ |
|------|-----------|
| **Frontend** | React 18, Vite, Tailwind CSS |
| **Backend** | Node.js, Express.js |
| **Database** | Firebase Realtime Database |
| **Styling** | Tailwind CSS + Custom CSS |

## 📁 Cấu Trúc Project

```
DiemDanh/
├── backend/
│   ├── src/
│   │   ├── index.js              # Entry point
│   │   ├── config/firebase.js    # Firebase Admin config
│   │   ├── routes/rfid.js        # API routes
│   │   └── services/attendanceService.js
│   ├── scripts/seed.js           # Seed data
│   ├── .env.example              # Template biến môi trường
│   └── package.json
│
└── frontend/
    ├── src/
    │   ├── App.jsx
    │   ├── config/firebase.js    # Firebase Client config
    │   └── components/
    │       ├── Dashboard.jsx     # Bảng điểm danh
    │       ├── Header.jsx        # Header + clock
    │       └── UserManagement.jsx
    └── package.json
```

## 🚀 Hướng Dẫn Cài Đặt

### Bước 1: Clone Repository

```bash
git clone https://github.com/datyespro/Diem-danh-IOT.git
cd Diem-danh-IOT
```

### Bước 2: Tạo Firebase Project

1. Truy cập [Firebase Console](https://console.firebase.google.com/)
2. Tạo project mới (hoặc sử dụng project có sẵn)
3. Bật **Realtime Database**:
   - Vào **Build** → **Realtime Database**
   - Click **Create Database**
   - Chọn location gần bạn (ví dụ: `asia-southeast1`)
   - Chọn **Start in test mode** (sẽ cấu hình security sau)

### Bước 3: Lấy Firebase Credentials

#### 3.1. Lấy Service Account Key (cho Backend)

1. Vào **Project Settings** (icon bánh răng) → **Service accounts**
2. Click **Generate new private key**
3. Download file JSON và đổi tên thành `serviceAccountKey.json`
4. Copy file vào thư mục `backend/`

#### 3.2. Lấy Firebase Config (cho Frontend)

1. Vào **Project Settings** → **General**
2. Scroll xuống phần **Your apps**
3. Click **Add app** → chọn **Web** (icon `</>`)
4. Đặt tên app và click **Register app**
5. Copy đoạn `firebaseConfig`:

```javascript
const firebaseConfig = {
  apiKey: "YOUR_API_KEY",
  authDomain: "YOUR_PROJECT.firebaseapp.com",
  projectId: "YOUR_PROJECT_ID",
  storageBucket: "YOUR_PROJECT.appspot.com",
  messagingSenderId: "YOUR_SENDER_ID",
  appId: "YOUR_APP_ID",
  databaseURL: "https://YOUR_PROJECT-default-rtdb.asia-southeast1.firebasedatabase.app"
};
```

### Bước 4: Cấu Hình Backend

```bash
cd backend

# Cài đặt dependencies
npm install

# Tạo file .env từ template
cp .env.example .env
```

Mở file `.env` và cập nhật:

```env
# Firebase
FIREBASE_SERVICE_ACCOUNT_PATH=./serviceAccountKey.json
FIREBASE_DATABASE_URL=https://YOUR_PROJECT-default-rtdb.asia-southeast1.firebasedatabase.app

# Server
PORT=3001

# Cấu hình điểm danh
CHECK_IN_DEADLINE=08:30:00
SPAM_PREVENTION_MINUTES=5
```

### Bước 5: Cấu Hình Frontend

```bash
cd frontend

# Cài đặt dependencies
npm install
```

Mở file `src/config/firebase.js` và thay thế `firebaseConfig` bằng config của bạn:

```javascript
const firebaseConfig = {
  apiKey: "YOUR_API_KEY",
  authDomain: "YOUR_PROJECT.firebaseapp.com",
  projectId: "YOUR_PROJECT_ID",
  storageBucket: "YOUR_PROJECT.appspot.com",
  messagingSenderId: "YOUR_SENDER_ID",
  appId: "YOUR_APP_ID",
  databaseURL: "https://YOUR_PROJECT-default-rtdb.asia-southeast1.firebasedatabase.app"
};
```

### Bước 6: Cấu Hình Firebase Security Rules

**⚠️ QUAN TRỌNG:** Cấu hình rules để bảo vệ database!

1. Vào Firebase Console → **Realtime Database** → **Rules**
2. Thay thế bằng:

```json
{
  "rules": {
    ".read": true,
    ".write": false
  }
}
```

3. Click **Publish**

> **Giải thích:** Frontend có thể đọc data realtime, nhưng chỉ Backend (Admin SDK) mới có thể ghi data.

### Bước 7: Chạy Ứng Dụng

**Terminal 1 - Backend:**
```bash
cd backend
npm run dev
```
→ Server chạy tại: http://localhost:3001

**Terminal 2 - Frontend:**
```bash
cd frontend
npm run dev
```
→ Frontend chạy tại: http://localhost:5173

### Bước 8 (Tùy chọn): Thêm Dữ Liệu Mẫu

```bash
cd backend
npm run seed
```

## 📡 API Endpoints

| Method | Endpoint | Mô tả |
|--------|----------|-------|
| `POST` | `/api/rfid-scan` | Xử lý quét thẻ RFID |
| `GET` | `/api/users` | Lấy danh sách nhân viên |
| `POST` | `/api/users` | Thêm nhân viên mới |
| `PUT` | `/api/users/:id` | Cập nhật nhân viên |
| `DELETE` | `/api/users/:id` | Xóa nhân viên |
| `GET` | `/api/health` | Health check |

### Ví dụ Request Quét Thẻ

```bash
curl -X POST http://localhost:3001/api/rfid-scan \
  -H "Content-Type: application/json" \
  -d '{"rfid_uid": "A1B2C3D4"}'
```

## 🔧 Cấu Trúc Database

```
├── users/
│   └── {userId}/
│       ├── name: "Nguyễn Văn A"
│       ├── rfid: "A1B2C3D4"
│       └── department: "IT"
│
└── attendance/
    └── {YYYY-MM-DD}/
        └── {userId}/
            ├── name: "Nguyễn Văn A"
            ├── department: "IT"
            ├── check_in: "08:25:30"
            ├── check_out: "17:30:00"
            ├── status: "OnTime" | "Late"
            └── last_scan_timestamp: 1705...
```

## ⚙️ Biến Môi Trường

| Biến | Mô tả | Mặc định |
|------|-------|----------|
| `PORT` | Port backend server | `3001` |
| `FIREBASE_SERVICE_ACCOUNT_PATH` | Đường dẫn file service account | `./serviceAccountKey.json` |
| `FIREBASE_DATABASE_URL` | URL Firebase Realtime Database | - |
| `CHECK_IN_DEADLINE` | Giờ deadline check-in | `08:30:00` |
| `SPAM_PREVENTION_MINUTES` | Thời gian chống spam (phút) | `5` |

## 🤝 Đóng Góp

1. Fork repository
2. Tạo branch mới (`git checkout -b feature/AmazingFeature`)
3. Commit changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to branch (`git push origin feature/AmazingFeature`)
5. Open Pull Request

## 📝 License

MIT License - xem file [LICENSE](LICENSE) để biết thêm chi tiết.

## 👨‍💻 Tác Giả

- **datyespro** - [GitHub](https://github.com/datyespro)

---

⭐ Nếu project hữu ích, hãy cho mình một star nhé!
