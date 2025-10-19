# Admin Authentication Setup

This system now includes secure authentication for admin pages using Supabase Auth.

## ✅ Features Implemented

### 1. SEO Protection
- **All admin pages** (`/admin4621/*`) have `noindex, nofollow` meta tags
- Search engines are prevented from indexing admin content

### 2. Authentication System
- **Login/Password authentication** using Supabase Auth
- **Protected routes** with middleware
- **Session management** with automatic redirects
- **Secure logout** functionality

## 🔧 Setup Instructions

### Step 1: Create Admin User

Use the setup API endpoint to create the admin user:

```bash
# POST request to setup endpoint
curl -X POST http://localhost:3000/api/setup-admin \
  -H "Content-Type: application/json" \
  -d '{"setupKey": "your-setup-key"}'
```

Or visit the endpoint directly in your browser (development only):
- Navigate to: `http://localhost:3000/api/setup-admin`
- Send POST request with empty body (in development)

### Step 2: Default Credentials

The system creates an admin user with these credentials:
- **Email**: `admin@phonefinder.sk`
- **Password**: `Admin123!@#`

⚠️ **Important**: Change these credentials after first login!

### Step 3: Environment Variables

Add to your `.env.local` file:
```env
# For production security
ADMIN_SETUP_KEY=your-secret-setup-key-here
```

## 🔒 Security Features

### Route Protection
- Middleware protects all `/admin4621/*` routes
- Automatic redirect to login if not authenticated
- Session verification on each request

### Authentication Flow
1. User visits `/admin4621` → redirected to `/admin4621/login`
2. User enters credentials → Supabase Auth verification
3. Successful login → redirected to admin dashboard
4. Session stored securely with HTTP cookies

### SEO Protection
```typescript
// All admin layouts include:
export const metadata: Metadata = {
  robots: 'noindex, nofollow',
}
```

## 📁 File Structure

```
app/
├── admin4621/
│   ├── layout.tsx          # SEO protection for admin
│   ├── page.tsx           # Main admin dashboard (protected)
│   └── login/
│       ├── layout.tsx     # SEO protection for login
│       └── page.tsx       # Login form
├── api/
│   └── setup-admin/
│       └── route.ts       # Admin user creation endpoint
└── middleware.ts          # Route protection middleware
```

## 🚀 Usage

### Admin Login
1. Navigate to: `http://localhost:3000/admin4621`
2. You'll be redirected to login page
3. Enter admin credentials
4. Access admin dashboard

### Admin Features
- **Transactions Management**: View and manage phone lookup transactions
- **Contacts Management**: Add, edit, delete phone number contacts
- **Settings Management**: Configure pricing and admin email
- **Secure Logout**: Clean session termination

### Logout
- Click the "Odhlásiť" (Logout) button in the admin header
- Session is cleared and user redirected to login

## 🔧 Customization

### Change Admin Credentials
1. Login to admin panel
2. Use Supabase Auth methods to update password
3. Or modify the setup script with new credentials

### Add More Admin Users
```typescript
// Use Supabase Auth admin methods
const { data, error } = await supabase.auth.admin.createUser({
  email: 'newadmin@example.com',
  password: 'SecurePassword123!',
  email_confirm: true,
  user_metadata: { role: 'admin' }
})
```

## 🐛 Troubleshooting

### Common Issues

**Login fails with "Invalid credentials"**
- Ensure admin user was created successfully
- Check Supabase Auth settings
- Verify email confirmation status

**Redirects not working**
- Check middleware configuration
- Verify Supabase environment variables
- Clear browser cookies and try again

**Admin setup fails**
- Ensure `SUPABASE_SERVICE_ROLE_KEY` is set
- Check Supabase project permissions
- Verify API endpoint accessibility

### Debug Mode
Enable logging in middleware and auth components to troubleshoot issues.

## 📝 Notes

- The setup endpoint should be disabled in production after initial setup
- Admin sessions are managed securely through Supabase Auth
- All admin routes are automatically protected by middleware
- SEO protection prevents search engine indexing of sensitive pages