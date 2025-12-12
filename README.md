# Smart Healthcare Appointment System - Quick Setup

## How to Run This Project

### Step 1: Install Dependencies

Open **Command Prompt** and run:

```cmd
cd "d:\Web Lab Final"
setup.bat
```

This will install all dependencies for frontend and backend services.

### Step 2: Start All Services

Run this command:

```cmd
start-all.bat
```

This will open 4 terminal windows:
- **Auth Service** (Port 5001)
- **Appointment Service** (Port 5002)
- **Notification Service** (Port 5003)
- **Frontend** (Port 3000)

Wait 30 seconds for all services to connect to MongoDB and start.

### Step 3: Open the Application

Open your browser and go to:
```
http://localhost:3000
```

---

## Testing the Application

### 1. Register a Doctor
- Click "Register"
- Select "Doctor"
- Fill in details:
  - Name: Dr. Sarah
  - Email: sarah@hospital.com
  - Password: doctor123
  - Phone: 1234567890
  - Specialization: Cardiology
- Click Register

### 2. Register a Patient (in Incognito Window)
- Open incognito/private window
- Go to http://localhost:3000/register
- Select "Patient"
- Fill in details:
  - Name: John Doe
  - Email: john@email.com
  - Password: patient123
  - Phone: 9876543210
- Click Register

### 3. Login as Patient
- Email: john@email.com
- Password: patient123
- Click "Book New Appointment"
- Select Dr. Sarah
- Choose date and time
- Enter reason
- Click "Book Appointment"

### 4. Login as Doctor (in first window)
- Logout the patient
- Login with: sarah@hospital.com / doctor123
- You'll see the appointment request
- Click "Approve" or "Reject"

### 5. Check Notifications
Open: http://localhost:5003/api/notifications
You'll see all notifications created by the system!

---

## Verify Services are Running

Check these URLs in browser:
- http://localhost:5001/health - Auth Service
- http://localhost:5002/health - Appointment Service
- http://localhost:5003/health - Notification Service
- http://localhost:3000 - Frontend

---

## If Something Goes Wrong

1. **MongoDB Connection Error**
   - Wait 30 seconds, services will retry
   - Check your internet connection

2. **Port Already in Use**
   - Close other applications using ports 3000, 5001, 5002, 5003
   - Or restart your computer

3. **Services Not Starting**
   - Make sure you ran `setup.bat` first
   - Check if Node.js is installed: `node --version`

---

## Technology Stack

- **Frontend**: Next.js 14, TypeScript, Tailwind CSS
- **Backend**: 3 Microservices (Express.js, Node.js)
- **Database**: MongoDB Atlas (Cloud)
- **Security**: JWT with HttpOnly Cookies
- **Architecture**: Event-Driven Microservices

---

## Features

✅ Patient can book appointments  
✅ Doctor can approve/reject appointments  
✅ Real-time event-driven notifications  
✅ Secure authentication with JWT  
✅ Role-based access control  
✅ MongoDB Atlas cloud database  

---

**That's it! Your healthcare system is ready to use.**

For deployment guide, see DEPLOYMENT.md
