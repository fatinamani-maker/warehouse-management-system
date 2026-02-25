# Register Component - Testing & Troubleshooting

## 🎯 Quick Summary

**Problem**: Register button doesn't call API (Network tab shows nothing)

**Solution**: 
- ✅ Created `/api/auth/register` backend endpoint
- ✅ Rewrote SignUp component with proper form state and API calls
- ✅ Added validation, error handling, and console logs

**Status**: 🟢 Ready to test

---

## 🚀 5-Minute Test

### Step 1: Start Servers (30 seconds)
```bash
# Terminal 1 - Backend
cd backend && npm run dev

# Terminal 2 - Frontend
cd frontend && npm run dev
```

### Step 2: Open Registration Page
```
Browser: http://localhost:5173/sign-up
```

### Step 3: Fill Form (30 seconds)
```
First Name: John
Last Name: Doe
Email: john@test123.com (use unique email)
Password: SecurePass123!
Confirm: SecurePass123!
```

### Step 4: Click "Create Account"

### Step 5: Check Network Tab (F12)
**Expected**:
- ✅ POST request appears
- ✅ URL: `http://localhost:5000/api/auth/register`
- ✅ Status: **201 Created**
- ✅ Response includes `token` and `user` object

**If not seeing request**:
- ❌ Check console for errors
- ❌ Verify backend running on port 5000
- ❌ Check form validation (error message should display)

### Step 6: Check Console Tab (F12)
**Expected to see**:
```
[SIGNUP] Form submitted
[SIGNUP] Form validation passed
[SIGNUP] Sending fetch request to http://localhost:5000/api/auth/register
[SIGNUP] Response received with status: 201
[SIGNUP] Registration successful
[SIGNUP] JWT token stored in localStorage
```

**Key log**: "Response received with status: 201" = Success ✅

### Step 7: Verify Token Stored
**DevTools → Application → Local Storage**:
- ✅ Should see `jwt_token` key
- ✅ Value starts with `eyJ...` (JWT format)

### Step 8: Check Database
```bash
psql -U postgres -d wms -c "SELECT * FROM users WHERE email='john@test123.com';"
```

**Expected**: User record with hashed password

---

## 🔍 Console Logs Explained

### Log 1: Form Submitted
```
[SIGNUP] Form submitted
```
**Meaning**: User clicked button ✅

### Log 2: Validation Check
```
[SIGNUP] Validating form { first_name: 'filled', last_name: 'filled', ... }
```
**Meaning**: Component checking if all fields filled ✅

### Log 3: Validation Passed
```
[SIGNUP] Form validation passed
```
**Meaning**: All client-side validation done, sending to backend ✅

### Log 4: API Request Sent
```
[SIGNUP] Sending fetch request to http://localhost:5000/api/auth/register
```
**Meaning**: fetch() called with POST request ✅

### Log 5: Response Received
```
[SIGNUP] Response received with status: 201
```
**Meaning**: Backend responded successfully ✅

### Log 6: Registration Success
```
[SIGNUP] Registration successful { user_id: 'USR00001', email: '...', token_received: true }
```
**Meaning**: User created in database ✅

### Log 7: Token Storage
```
[SIGNUP] JWT token stored in localStorage
```
**Meaning**: Token saved for future requests ✅

### Log 8: Redirect
```
[SIGNUP] Form reset, redirecting to sign in
```
**Meaning**: Redirecting to /login ✅

---

## ❌ Common Issues & Fixes

### Issue 1: No Network Request Appears

**Check 1**: Is button type="submit"?
```javascript
// ✅ CORRECT
<Button type="submit">Create Account</Button>

// ❌ WRONG
<Button>Create Account</Button>
```

**Check 2**: Is form onSubmit working?
```javascript
// ✅ CORRECT
<form onSubmit={handleSubmit}>

// ❌ WRONG
<Button onClick={handleSubmit}>
```

**Check 3**: Is e.preventDefault() being called?
```javascript
// ✅ CORRECT
const handleSubmit = async (e) => {
  e.preventDefault();  // ← MUST HAVE THIS
  // ... fetch call
};

// ❌ WRONG - no preventDefault
const handleSubmit = async (e) => {
  // ... fetch call
};
```

**Check 4**: Check console for validation errors
- Look for: `[SIGNUP] Validation failed`
- Error should display in red box on form
- Fix the error and try again

**Check 5**: Backend running?
```bash
# Terminal 1 output should show:
🚀 Server running on http://localhost:5000
```

**Check 6**: Frontend running?
```bash
# Terminal 2 output should show:
Local: http://localhost:5173/
```

---

### Issue 2: Shows Error: "All fields are required"

**Cause**: One or more form fields empty

**Fix**: Fill all fields:
- [ ] First Name
- [ ] Last Name
- [ ] Email
- [ ] Password
- [ ] Confirm Password

```jsx
// Console will show:
[SIGNUP] Validation failed - missing fields {
  first_name: false,  // ← Not filled!
  last_name: true,
  email: true,
  password: true,
  confirm_password: true
}
```

---

### Issue 3: Shows Error: "Passwords do not match"

**Cause**: Password fields don't match

**Fix**: Make sure confirm password is exactly the same
```
Password: SecurePass123!
Confirm:  SecurePass123!  ← Must be identical
```

Don't worry about case sensitivity if you're not sure - just make them identical.

---

### Issue 4: Shows Error: "Password must contain uppercase, lowercase, number, and special character"

**Cause**: Password doesn't meet complexity

**Fix**: Use a stronger password with:
- At least 8 characters
- At least one UPPERCASE letter (A-Z)
- At least one lowercase letter (a-z)
- At least one number (0-9)
- At least one special character (@$!%*?&)

**Examples**:
```
✅ SecurePass123!
✅ MyPassword@2024
✅ Register#Pass99
✅ NewUser@Pass123
```

**Invalid examples**:
```
❌ password123        - No uppercase, no special
❌ Password1          - No special char
❌ Pass@1             - Too short
❌ PASSWORD123!       - No lowercase
```

---

### Issue 5: Shows Error: "Invalid email address"

**Cause**: Email format incorrect

**Fix**: Use valid email format
```
✅ john@company.com
✅ test@example.org
✅ user+tag@email.co.uk

❌ john@
❌ @company.com
❌ john.company.com
```

---

### Issue 6: Shows Error: "Email already registered"

**Cause**: Email already exists in database

**Solutions**:
- Option 1: Use a different email
- Option 2: Check if you already registered with that email (try to login)
- Option 3: Query database to see all registered emails

```bash
psql -U postgres -d wms -c "SELECT email FROM users;"
```

---

### Issue 7: Status 400 from Backend (Other Error)

**Check response error code**:
```javascript
// In Console, look for:
[SIGNUP] Registration failed { 
  status: 400, 
  error: { 
    code: 'USER_EXISTS',  // ← Error code here
    message: 'Email already registered' 
  }
}
```

**Common error codes**:
- `MISSING_FIELDS` - Fill all form fields
- `INVALID_PASSWORD` - Password doesn't meet requirements
- `USER_EXISTS` - Email already registered
- `SERVER_ERROR` - Database issue (restart backend)

---

### Issue 8: Status 500 from Backend

**Meaning**: Server crashed or database connection lost

**Check backend terminal**:
```
[DATABASE ERROR] ...
[REGISTER] Error occurred ...
```

**Solutions**:
1. Restart backend: `npm run dev`
2. Check PostgreSQL is running
3. Check database credentials in .env

---

### Issue 9: Token Not Saved to localStorage

**Debug**:
1. Check console for success log
2. Check DevTools → Application → Local Storage
3. Look for `jwt_token` key

**If missing**:
- Registration might have failed (check error message)
- Check response status is 201
- Check backend returned token in response

```bash
# Check what backend returned:
# In Network tab, click response, should see:
{
  "success": true,
  "data": {
    "token": "eyJ...",  // ← Should be here
    "user": { ... }
  }
}
```

---

### Issue 10: Redirects to Login But Can't Login

**Cause**: Token not working or credentials wrong

**Try**:
1. Use the same email you just registered
2. Use the password you just entered
3. Check database: user was actually created
4. Check token format in localStorage (starts with `eyJ`)

---

## 📋 Verification Checklist

Run through this checklist:

```
✅ 1. Backend running (npm run dev)
✅ 2. Frontend running (npm run dev)
✅ 3. Go to http://localhost:5173/sign-up
✅ 4. Fill form with valid data
✅ 5. Click "Create Account"
✅ 6. See POST request in Network tab
✅ 7. Status is 201
✅ 8. Console shows all 8 logs
✅ 9. Token appears in Local Storage
✅ 10. Page redirects to /login
✅ 11. User exists in database
✅ 12. Can login with new credentials
```

All checked? ✅ **Registration working!**

---

## 🧪 Test Cases

### Test 1: Valid Registration (Happy Path)
```
Name: Test User
Email: test@company.com (unique)
Password: SecurePass123!

Expected: ✅ 201, redirects to /login
```

### Test 2: Missing Email
```
Name: Test User
Email: (blank)
Password: SecurePass123!

Expected: ❌ Error: "All fields required"
```

### Test 3: Weak Password
```
Password: weak123
Confirm: weak123

Expected: ❌ Error: "Password must contain..."
```

### Test 4: Mismatched Passwords
```
Password: SecurePass123!
Confirm: DifferentPass123!

Expected: ❌ Error: "Passwords do not match"
```

### Test 5: Duplicate Email
```
Email: test@company.com (registered before)

Expected: ❌ 400 error: "Email already registered"
```

### Test 6: Invalid Email
```
Email: notanemail
Password: SecurePass123!

Expected: ❌ Error: "Please enter a valid email"
```

---

## 📊 Network Tab Guide

### Successful Request
```
Method: POST
URL: http://localhost:5000/api/auth/register
Status: 201 Created
Response:
{
  "success": true,
  "data": {
    "message": "Registration successful",
    "token": "eyJ...",
    "user": {
      "user_id": "USR00001",
      "email": "test@company.com",
      "first_name": "Test",
      "last_name": "User"
    }
  }
}
```

### Failed Request (Duplicate Email)
```
Method: POST
URL: http://localhost:5000/api/auth/register
Status: 400 Bad Request
Response:
{
  "success": false,
  "error": {
    "code": "USER_EXISTS",
    "message": "Email already registered"
  }
}
```

### Failed Request (Server Error)
```
Method: POST
URL: http://localhost:5000/api/auth/register
Status: 500 Internal Server Error
Response:
{
  "success": false,
  "error": {
    "code": "SERVER_ERROR",
    "message": "Registration failed. Please try again."
  }
}
```

---

## 🎯 Files to Check

### Frontend Component
- [frontend/src/pages/auth/SignUp.jsx](frontend/src/pages/auth/SignUp.jsx)
- Check: useState, handleChange, handleSubmit, fetch call

### Backend Controller
- [backend/controllers/auth.controller.js](backend/controllers/auth.controller.js)
- Check: register function, validation, database insert

### Backend Routes
- [backend/routes/auth.routes.js](backend/routes/auth.routes.js)
- Check: POST /register route is registered

### Backend Config
- [backend/.env](../.env)
- Check: Database credentials, API_URL

### Frontend Config
- [frontend/.env](frontend/.env)
- Check: VITE_API_URL points to http://localhost:5000

---

## 💡 Pro Tips

### Tip 1: Reset Form State
If form gets stuck, refresh page:
```
Ctrl+R (Windows/Linux)
Cmd+R (Mac)
```

### Tip 2: Clear Browser Storage
If token issues, clear local storage:
```
DevTools → Application → Local Storage → Clear All
```

### Tip 3: Check Both Terminals
Keep both backend and frontend terminals visible to spot errors

### Tip 4: Use Unique Emails for Testing
For each test, use a new email:
- test1@company.com
- test2@company.com
- test3@company.com

### Tip 5: Monitor Database
In another terminal, watch database changes:
```bash
watch -n 1 'psql -U postgres -d wms -c "SELECT COUNT(*) FROM users;"'
```

---

## 🟢 Success Indicators

When everything is working, you should see:

| Indicator | Expected | Status |
|-----------|----------|--------|
| Network request | POST to /api/auth/register | ✅ |
| Response status | 201 Created | ✅ |
| Response time | < 500ms | ✅ |
| Console logs | 8+ logs | ✅ |
| Token stored | localStorage has jwt_token | ✅ |
| Page redirect | Redirects to /login | ✅ |
| Database | User appears in DB | ✅ |

---

## 📞 Quick Reference

| Question | Answer |
|----------|--------|
| Where's the register endpoint? | `POST /api/auth/register` |
| What does it return? | `{ token, user, message }` |
| Where's form state? | `useState` in SignUp.jsx |
| Where's API call? | `fetch()` in handleSubmit |
| How to check logs? | DevTools Console (F12) |
| How to check network? | DevTools Network tab (F12) |
| How to check token? | DevTools Local Storage (F12) |
| How to check database? | `psql -U postgres -d wms` |

---

**Status**: 🟢 **READY TO TEST**

Run the 5-minute test above and you should have a working registration!

**Last Updated**: February 13, 2026
