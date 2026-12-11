# MODAVÉ — Wear Your Style. Define Your Identity.

> A modern, monochrome editorial B2C fashion e-commerce platform built for **MODAVÉ**, delivering a seamless online retail experience across Men, Women, Kids, and Accessories.

---

## 1. Project Overview

**MODAVÉ** is a contemporary fashion retail brand dedicated to making everyday and editorial style accessible through a clean, intuitive digital storefront. Built around a minimalist monochrome atelier aesthetic (`Bone Canvas #fefcf8` and `Onyx Black #000000`), the platform enables customers to explore curated collections, filter by category and price, inspect size/color variants with real-time stock validation, manage a persistent shopping bag, and complete orders with full order history tracking.

This project was architected and developed by **Jyotiraditya Chakraborty** as a complete end-to-end freelance digital solution for MODAVÉ.

---

## 2. Technology Stack

| Layer | Technologies Used |
| :--- | :--- |
| **Frontend Framework** | React 19, TypeScript, Vite |
| **Styling & Design System** | Tailwind CSS, Custom Monochrome Editorial CSS Tokens (`Optima` typography, hairline grid rules) |
| **State & Data Layer** | Modular Service Abstraction (`src/services/api.ts`), Client-Side Persistence (`localStorage`) / REST API Ready |
| **Icons & Visuals** | Lucide React (Monochrome Line Icons), Curated Fashion Photography |
| **Version Control** | Git & GitHub |

---

## 3. Prerequisites

Ensure the following tools are installed on your local machine before running the project:

* **Node.js** (v18.0.0 or higher recommended)
* **npm** (v9.0.0 or higher) or **yarn**
* **Git** (for cloning the repository)

---

## 4. Installation Instructions

1. **Clone the repository:**
   ```bash
   git clone https://github.com/jyotiradityachakraborty354-create/Modave.git
   cd Modave
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

---

## 5. Environment Configuration

Copy `.env.example` to `.env` if deploying behind custom API URLs. The local storefront runs out-of-the-box without requiring any external API keys or secrets.

```bash
cp .env.example .env
```

Never commit real secrets, passwords, or private API keys to version control.

---

## 6. Database Setup & Seed Data

On first launch, `src/services/api.ts` automatically initializes structured client-side storage namespaces (`modave_products_v1`, `modave_users_v1`, `modave_cart_v1`, `modave_orders_v1`, `modave_newsletter_v1`) with:

* **16 Curated Fashion Products** (4 each across `Men`, `Women`, `Kids`, and `Accessories`), priced realistically between `₹499` and `₹1,999`, featuring multi-color and multi-size variants with well-stocked, low-stock, and out-of-stock (`0`) states.
* **Pre-Seeded Demo Client Account:**
  * **Email:** `demo@modave.in`
  * **Password:** `Modave@123`
  * Includes a saved default Mumbai shipping address and one sample confirmed order (`MOD-2026-1042`).

---

## 7. Running the Application

```bash
# Start local development server on http://localhost:3000
npm run dev

# Run pure commerce validation & pricing unit tests
npx tsx --test src/utils/commerce.test.ts

# Type-check and compile production build
npm run lint
npm run build
```

---

## 8. Project Structure

```text
├── index.html                        # Document metadata & Optima/Jost typography
├── src/
│   ├── main.tsx                      # React application entry point
│   ├── index.css                     # Monochrome editorial tokens & sharp 0px button styles
│   ├── types.ts                      # Shared TypeScript interfaces (User, Product, Cart, Order)
│   ├── data/
│   │   └── seedProducts.ts           # 16 curated products (₹499–₹1,999) with verified imagery
│   ├── utils/
│   │   ├── commerce.ts               # Pure validation, cart/GST math, filtering, and hashing
│   │   └── commerce.test.ts          # Automated unit test suite
│   ├── services/
│   │   └── api.ts                    # Centralized async API abstraction layer
│   ├── components/
│   │   ├── Navbar.tsx                # Fixed 60px editorial nav, live search, circular bag badge
│   │   ├── StorefrontView.tsx        # Split hero, 5-column hairline grid, category banners
│   │   ├── ProductDetailView.tsx     # Variant selector, stock indicators, fabric/care accordions
│   │   ├── CartDrawer.tsx            # Slide-over shopping bag with stock-cap validation
│   │   ├── AuthView.tsx              # Sign In & Create Account with field-level validation
│   │   ├── ProfileView.tsx           # Customer profile & default shipping address manager
│   │   ├── CheckoutView.tsx          # Shipping/PIN/payment form + atomic order placement
│   │   ├── OrderConfirmationView.tsx # Generated MOD-2026-XXXX order receipt view
│   │   ├── OrderHistoryView.tsx      # Expandable client order history archive
│   │   ├── GarmentVisual.tsx         # Studio product imagery with multi-tier onError fallback
│   │   └── Footer.tsx                # Expandable 10% email signup bar & atelier links
│   └── App.tsx                       # Root application shell, routing, session & toast state
└── README.md
```

---

## 9. Implemented Features

* **Module 1 — User Authentication & Profile Management:** Salted SHA-256 password hashing, registration validation (10-digit phone, 6+ character password with at least 1 number, confirm password match, duplicate email guard), login error handling, editable profile and default shipping address, order count overview, and safe logout.
* **Module 2 — Product Catalogue & Category Management:** 16 products priced from `₹499` to `₹1,999` across Men, Women, Kids, and Accessories; synced category tabs; live keyword search; Featured / Price Low-to-High / Price High-to-Low sorting; 5-column desktop hairline grid with interactive color swatches and stock status labels.
* **Module 3 — Product Details & Variant Selection:** Breadcrumb navigation, interactive color swatch and sharp rectangular size selectors, live variant stock indicator (`IN STOCK`, `LOW STOCK`, `OUT OF STOCK`), disabled `ADD TO BAG` prevention on unselected or zero-stock variants, and expandable Fabric & Care / Shipping accordions.
* **Module 4 — Shopping Cart Management:** Persistent slide-over cart drawer, sharp quantity steppers with real-time stock cap enforcement (`MAXIMUM AVAILABLE STOCK REACHED`), line totals, free shipping threshold (`₹999` and above, otherwise `₹99`), `5%` GST calculation, and Grand Total.
* **Module 5 — Checkout & Order Management:** Auth-gated checkout flow returning smoothly after login, field-level validation (10-digit phone, 6-digit PIN, Cash on Delivery / UPI / Credit & Debit Card rules), atomic stock re-validation and inventory deduction on order placement, unique `MOD-2026-XXXX` confirmation receipt, and expandable Order History.

---

## 10. Known Limitations

* Data persistence currently uses browser `localStorage` behind `src/services/api.ts` for zero-setup local execution; cross-device persistence requires connecting `src/services/api.ts` to a live backend REST API and database.
* Payment methods (`Cash on Delivery`, `UPI`, `Credit / Debit Card`) perform format validation and simulate settlement without charging live payment gateways.
