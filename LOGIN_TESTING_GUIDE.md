# Login Component Testing Guide

## ✅ What Was Created

### Frontend
- **[Login.jsx](frontend/src/pages/auth/Login.jsx)** - Complete working login component with:
  - Email & password form fields
  - Error message display
  - Loading state
  - Console logging for debugging
  - JWT token storage in localStorage
  - No alert() dialogs
  - Clean, simple styling
  - Environment variable support for API URL

### Backend
- **POST /api/auth/login** endpoint in [auth.controller.js](backend/controllers/auth.controller.js)
  - Accepts: `{ email, password }`
  - Returns: `{ success: true, data: { token, user } }`
  - Status codes: 200, 401, 500

### Routes
- Added `/login` route to [App.jsx](frontend/src/App.jsx)
- Added login endpoint to [auth.routes.js](backend/routes/auth.routes.js)

### Configuration
- Updated [frontend/.env](frontend/.env) to use backend API URL

---

## 🚀 Quick Start

### Step 1: Start Backend
```bash
cd backend
npm install
npm run dev
```
Expected output:
```
🚀 Server running on http://localhost:5000
✅ Database pool initialized
```

### Step 2: Start Frontend
```bash
cd frontend
npm install
npm run dev
```
Expected output:
```
  VITE v4.x.x  ready in xx ms

  ➜  Local:   http://localhost:5173/
```

### Step 3: Navigate to Login
Open browser and go to:
```
http://localhost:5173/login
```

---

## 🧪 Testing the Login Flow

### Test Case 1: Successful Login
**Email**: `test@example.com`
**Password**: `password123` (any password)

1. Enter email: `test@example.com`
2. Enter password: `password123`
3. Click "Sign In"
4. **Expected**:
   - Console shows: `"Login clicked"`
   - Console shows: `"Sending login request to: http://localhost:5000/api/auth/login"`
   - Console shows: `"Login response status: 200"`
   - Console shows: `"Login successful, token received: Yes"`
   - Console shows: `"Token stored in localStorage"`
   - Page redirects to `/dashboard`

### Test Case 2: Wrong Email
**Email**: `wrong@example.com`
**Password**: `anything`

1. Enter wrong email
2. Click "Sign In"
3. **Expected**:
   - Console shows: `"Login response status: 401"`
   - Error message displays: "Invalid email or password"
   - No page redirect
   - Token NOT saved

### Test Case 3: Missing Password
**Email**: `test@example.com`
**Password**: (empty)

1. Leave password empty
2. Click "Sign In"
3. **Expected**:
   - Console shows: `"Login response status: 401"`
   - Error message displays: "Invalid email or password"

### Test Case 4: Network Error (Backend Down)
1. Stop the backend server
2. Try to login
3. **Expected**:
   - Console shows: `"Login error: Error: Failed to fetch"`
   - Error message displays: "Network error. Please check your connection."

---

## 📊 Console Logging Output Example

### Successful Login
```
Login clicked
Sending login request to: http://localhost:5000/api/auth/login {email: 'test@example.com'}
Login response status: 200
Login successful, token received: Yes
Token stored in localStorage
```

### Failed Login
```
Login clicked
Sending login request to: http://localhost:5000/api/auth/login {email: 'wrong@example.com'}
Login response status: 401
```

### Network Error
```
Login clicked
Sending login request to: http://localhost:5000/api/auth/login {email: 'test@example.com'}
Login error: TypeError: Failed to fetch
```

---

## 🔍 Developer Tools

### Check localStorage
Open browser DevTools (F12):
1. Go to Application tab
2. Click Storage → Local Storage → http://localhost:5173
3. Look for `jwt_token` key

**After successful login**, you should see:
```
Key: jwt_token
Value: eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

### Check Console Logs
Open browser DevTools (F12):
1. Go to Console tab
2. All login flow steps are logged with timestamps

### Check Network Requests
Open browser DevTools (F12):
1. Go to Network tab
2. Click on the login request
3. **Request**:
   ```
   POST http://localhost:5000/api/auth/login
   Content-Type: application/json
   Body: {"email":"test@example.com","password":"password123"}
   ```
4. **Response**:
   ```json
   {
     "success": true,
     "data": {
       "token": "eyJhbGc...",
       "user": {
         "user_id": "USR00001",
         "email": "test@example.com",
         "role_id": "storemanager",
         "tenant_id": "TEN00001"
       }
     }
   }
   ```

---

## 📝 Test Credentials

### Pre-loaded Users
```
Email: test@example.com
Password: (any password)
Role: storemanager
Tenant: TEN00001

---

Email: john@acme.com
Password: (any password)
Role: operator
Tenant: TEN00001
```

### Adding New Users
Edit [backend/controllers/auth.controller.js](backend/controllers/auth.controller.js):
```javascript
const mockUsers = [
  {
    user_id: 'USR00001',
    email: 'test@example.com',  // Add new email here
    role_id: 'storemanager',     // Choose role
    tenant_id: 'TEN00001',
  },
  // Add more users as needed
];
```

---

## 🔧 Troubleshooting

### Issue: "Network error. Please check your connection."

**Solution 1: Backend not running**
```bash
cd backend
npm run dev
```

**Solution 2: Wrong Port**
- Check frontend .env: `VITE_API_URL=http://localhost:5000`
- Check backend port on startup messages

**Solution 3: CORS Error**
- Backend .env should have: `CORS_ALLOWLIST=http://localhost:5173`

### Issue: No console logs showing

**Solution**: Make sure DevTools is open (F12) BEFORE clicking login

### Issue: Token not saved to localStorage

**Solution**: 
1. Check that response status is 200
2. Look for error in console
3. Backend might be returning error response

### Issue: Page not redirecting to /dashboard after login

**Solution**:
1. Check if routing is set up in [App.jsx](frontend/src/App.jsx)
2. Verify Dashboard component exists at [frontend/src/pages/Dashboard.jsx](frontend/src/pages/Dashboard.jsx)

---

## 🎯 Expected Behavior Summary

| Action | Expected Result |
|--------|-----------------|
| Load login page | Clean form displays with email/password fields |
| Enter valid email & password | "Sign In" button is enabled |
| Click "Sign In" | Console shows all debug logs |
| Wait for response | Loading state shows "Signing in..." |
| 200 response | Token saved, redirect to /dashboard |
| 401 response | Error message displays on screen |
| 500 response | Generic error message displays |
| Network error | Connection error message displays |

---

## 🚀 Next Steps

After successful login testing:

1. **[Read API_REFERENCE.md](API_REFERENCE.md)** - Learn all available API endpoints
2. **[Read SECURITY.md](SECURITY.md)** - Understand security features
3. **Implement Protected Routes** - Use JWT token for authenticated API calls
4. **Connect Real Database** - Replace mock users with actual database queries
5. **Add Password Hashing** - Use bcrypt for real production

---

## 📚 Code Files Reference

| File | Purpose |
|------|---------|
| [frontend/src/pages/auth/Login.jsx](frontend/src/pages/auth/Login.jsx) | Login component |
| [backend/controllers/auth.controller.js](backend/controllers/auth.controller.js) | Authentication logic |
| [backend/routes/auth.routes.js](backend/routes/auth.routes.js) | Auth API routes |
| [frontend/src/App.jsx](frontend/src/App.jsx) | Routing configuration |
| [frontend/.env](frontend/.env) | Frontend environment variables |
| [backend/.env](../.env) | Backend environment variables |

---

**Status**: ✅ Complete and ready for testing

**Last Updated**: February 13, 2026
