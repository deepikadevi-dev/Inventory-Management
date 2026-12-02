# Motobond Industries — Inventory Management System (MERN Stack)

A clean, full-stack **Inventory Management System** built for **Motobond Industries**, an automotive adhesive tape supplier serving Tier 1 and Tier 2 OEM manufacturers.

This project tracks **210+ adhesive tape products**, **individual tape rolls** (each with a unique Roll ID and remaining metre balance), **multiple vendors**, **stock receipts**, **tape cutting transactions**, and **low-stock alerts**.

---

## 1. The Real-World Problem (In Simple English)

Motobond Industries buys ~200+ types of industrial adhesive tapes in bulk rolls from different vendors. When an employee cuts a specific length of tape (for example, cutting **35 metres** from a **100-metre** roll), the leftover **65 metres** are put back on the shelf for future orders.

A normal inventory system only counts "number of boxes." That does not work here because:
- Two rolls of the same product can have **different remaining lengths** (e.g., Roll A has 100m, Roll B has 65m).
- We need to track **both** the **number of available rolls** and the **total remaining metres**.
- Damaged or empty (`DEPLETED`) rolls must be automatically excluded from available stock.

---

## 2. Technology Stack (MERN)

| Layer | Technology | What It Does (Simple English) |
| :--- | :--- | :--- |
| **Database** | **MongoDB + Mongoose** | Stores Products, Individual Rolls, Vendors, Stock Transactions, and Enquiries as structured JSON-like documents. |
| **Backend API** | **Node.js + Express.js** | Handles business rules (like preventing cuts longer than a roll's remaining length) and exposes `/api/...` endpoints. |
| **Frontend UI** | **React.js + Vite + React Router** | Renders the fast, responsive web interface with 3 entry points: Landing Page (`/`), Employee Portal (`/employee`), and Admin Portal (`/admin`). |
| **Icons** | **Lucide React** | Crisp, lightweight vector icons for buttons, alerts, and navigation. |

---

## 3. Project Folder Structure

```text
Dep-Softrate/
├── backend/
│   ├── config/
│   │   └── db.js                  # Connects Express to MongoDB
│   ├── models/
│   │   ├── Product.js             # Tape product master (210+ SKUs, dimensions, prices, min stock)
│   │   ├── Roll.js                # Each physical roll on the shelf (unique rollCode, remainingLengthM, status)
│   │   ├── Vendor.js              # Supplier contact & GST details
│   │   ├── Transaction.js         # Audit log of RECEIPT, CUT, DAMAGED events
│   │   └── Enquiry.js             # Customer enquiries from the landing page
│   ├── routes/
│   │   ├── productRoutes.js       # List/search products, get roll breakdown, add/edit/deactivate
│   │   ├── rollRoutes.js          # Add Stock (creates rolls), Cut Tape, Mark Damaged
│   │   ├── vendorRoutes.js        # Add/edit vendors & view vendor-wise purchase history
│   │   ├── transactionRoutes.js   # Filterable stock history
│   │   ├── dashboardRoutes.js     # Admin KPIs, inventory value, category breakdown, low-stock alerts
│   │   └── enquiryRoutes.js       # Save & list landing page enquiries
│   ├── seed.js                    # Generates 8 vendors, 210 products, ~700+ rolls, and sample history
│   ├── server.js                  # Express app entry point (port 5000)
│   ├── .env.example               # Sample environment variables
│   └── package.json
├── frontend/
│   ├── public/
│   │   ├── robots.txt             # Search engine crawl rules
│   │   └── sitemap.xml            # XML sitemap for SEO
│   ├── src/
│   │   ├── api/
│   │   │   └── client.js          # Simple fetch() helper for /api requests
│   │   ├── components/
│   │   │   ├── Navbar.jsx         # Top navigation with direct links to Employee & Admin Portals
│   │   │   ├── Footer.jsx         # B2B footer
│   │   │   ├── InventoryTable.jsx # Searchable product list + expandable individual roll cards
│   │   │   ├── StockInForm.jsx    # Add New Stock form (generates unique Roll IDs)
│   │   │   ├── CutTapeForm.jsx    # Tape Cutting form with live remaining-length calculation
│   │   │   └── StockHistoryTable.jsx # Filterable audit log of receipts, cuts, and damaged rolls
│   │   ├── pages/
│   │   │   ├── LandingPage.jsx    # Motobond Industries B2B website + enquiry form
│   │   │   ├── EmployeePortal.jsx # Direct-access Employee Portal (no login)
│   │   │   └── AdminPortal.jsx    # Direct-access Admin Portal (Dashboard, Products, Vendors, Alerts)
│   │   ├── App.jsx                # React Router routes (/, /employee, /admin)
│   │   ├── main.jsx               # React entry point
│   │   └── index.css              # Modern B2B CSS design system
│   ├── index.html                 # SEO meta tags, Open Graph, Google Analytics/Search Console hooks
│   ├── vite.config.js             # Vite dev server + /api proxy to backend
│   └── package.json
├── README.md
└── Motobond_Student_Walkthrough_Script.docx
```

---

## 4. Database Design & Core Inventory Workflow

1. **Product vs. Roll**:
   - `Product` stores the *catalog* info (Name, SKU, Category, Width, Thickness, Brand, Standard Roll Length, Purchase/Selling Price, Minimum Stock Levels).
   - `Roll` stores each *physical roll* in the warehouse (`rollCode` like `RL-10001`, `originalLengthM`, `remainingLengthM`, `vendor`, `status`: `AVAILABLE` | `DEPLETED` | `DAMAGED`).
2. **Adding New Stock (`POST /api/rolls/stock-in`)**:
   - User selects a product, vendor, quantity of rolls, and length per roll.
   - Backend creates `quantityRolls` separate `Roll` documents, each with its own unique `rollCode`, and records a `RECEIPT` `Transaction`.
3. **Cutting Tape (`POST /api/rolls/cut`)**:
   - User selects a product, chooses an `AVAILABLE` roll, and enters the cut length.
   - Backend checks `cutLengthM <= roll.remainingLengthM`. If larger, it rejects the request with HTTP `400`.
   - Otherwise, it subtracts `cutLengthM` from `roll.remainingLengthM`. If it reaches `0`, status becomes `DEPLETED`. A `CUT` `Transaction` is saved immediately.
4. **Damaged Stock (`POST /api/rolls/mark-damaged`)**:
   - Marks a roll's status as `DAMAGED` and logs a `DAMAGED` transaction. Because available inventory queries only match `status: 'AVAILABLE'`, damaged rolls are automatically excluded.

---

## 5. Setup & Execution Instructions

### Prerequisites
- **Node.js** (v18 or newer) and **npm**
- **MongoDB** (local MongoDB Community Server running on `127.0.0.1:27017`, or a MongoDB Atlas connection string)

### Step 1: Configure & Start the Backend
```bash
cd backend
npm install
```
Create a `.env` file inside `backend/` (you can copy `.env.example`):
```env
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/motobond_inventory
```
Seed the database with **210 tape products**, **8 vendors**, individual rolls, and sample transactions:
```bash
npm run seed
```
Start the backend API server:
```bash
npm run dev
```
The API will run at `http://localhost:5000` (health check: `http://localhost:5000/api/health`).

### Step 2: Start the Frontend
Open a second terminal:
```bash
cd frontend
npm install
npm run dev
```
Open `http://localhost:5173` in your browser.
- **Company Landing Page**: `http://localhost:5173/`
- **Employee Portal** (no login): `http://localhost:5173/employee`
- **Admin Portal** (no login): `http://localhost:5173/admin`

---

## 6. REST API Endpoints

| Method | Endpoint | Purpose |
| :--- | :--- | :--- |
| `GET` | `/api/products` | Search/filter products with live `availableRolls`, `totalLengthM`, and `isLowStock` |
| `GET` | `/api/products/:id` | Get product details and all its individual rolls |
| `POST` | `/api/products` | Create a new tape product |
| `PUT` | `/api/products/:id` | Update product details |
| `PATCH` | `/api/products/:id/toggle-active` | Deactivate or reactivate a product |
| `GET` | `/api/rolls` | List rolls (filter by `productId` or `status`) |
| `POST` | `/api/rolls/stock-in` | Receive new rolls (creates unique Roll IDs + `RECEIPT` transaction) |
| `POST` | `/api/rolls/cut` | Cut length from a specific roll + `CUT` transaction |
| `POST` | `/api/rolls/mark-damaged` | Exclude a damaged roll + `DAMAGED` transaction |
| `GET` | `/api/vendors` | List vendors with supply totals |
| `GET` | `/api/vendors/:id/history` | Vendor-wise purchase history & products supplied |
| `POST` / `PUT` | `/api/vendors` / `/api/vendors/:id` | Add or edit a vendor |
| `GET` | `/api/transactions` | Filterable stock movement history |
| `GET` | `/api/dashboard` | Admin KPIs, inventory value, category breakdown, low-stock alerts |
| `POST` | `/api/enquiries` | Save landing page contact enquiry |

---

## 7. SEO & Performance Practices

- Clean, semantic URLs (`/`, `/employee`, `/admin`).
- Meta tags, canonical link, and Open Graph metadata in `frontend/index.html`.
- `frontend/public/robots.txt` and `frontend/public/sitemap.xml`.
- Google Search Console verification meta tag and Google Analytics 4 snippet ready in `frontend/index.html`.
- Paginated inventory table (25 items/page) and MongoDB aggregation pipelines so 210+ products load fast.

---

## 8. Brief Documentation of AI Tools & Prompts Used

- **AI Assistant**: Used for architecture planning, generating the Mongoose schemas, Express REST routes, 210-product seed data generator, React components, B2B CSS styling, and documentation.
- **Prompting Strategy**:
  1. *Requirements Analysis*: Parsed the PRD line-by-line to map out the 3 portals, roll-level metre tracking rules, and SEO deliverables.
  2. *Backend First*: Designed normalized MongoDB models (`Product`, `Roll`, `Vendor`, `Transaction`, `Enquiry`) and validated cutting rules on the server before building the UI.
  3. *Shared Frontend Components*: Built reusable components (`InventoryTable`, `StockInForm`, `CutTapeForm`, `StockHistoryTable`) shared across Employee and Admin portals to keep code simple and maintainable.
