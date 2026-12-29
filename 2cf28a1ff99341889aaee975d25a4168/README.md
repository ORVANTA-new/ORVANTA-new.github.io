# NEXORA (store + admin + backend, all in one)

frontend/index.html   = the E-COMMERCE STORE (3D products, cart, checkout, my account, mobile nav)
frontend/admin.html   = the ADMIN analytics dashboard
backend/              = API server (server.js, admin.js) and prisma/schema.prisma

## Run (VS Code)
1. Install Node.js 18+. Open this folder in VS Code, open a terminal.
2. cd backend
3. npm install
4. npm start
5. Store:  http://localhost:4000
   Admin:  http://localhost:4000/admin.html  (press "Connect to API", login is already filled in)
   The Store has an "Admin panel" link and the Admin has an "Open store" button.

Demo accounts (password nexora123): admin@, customer@, seller@, rider@ nexora.dev

## Go live
Deploy the backend folder to Render or Railway (build: npm install, start: npm start) and set JWT_SECRET.
It serves both the store and the admin, so one deployment makes the whole site live.

## Still to do before real customers
- Data is in memory (resets on restart). Move to PostgreSQL with backend/prisma/schema.prisma.
- Store checkout/account use built-in sample data, not yet wired to the API.
- Add Stripe for real payments. Replace the demo password hash with bcrypt.
