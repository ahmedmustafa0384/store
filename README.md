# Wooden Craft Store — Frontend

Responsive React storefront for browsing products, managing a persistent cart, placing orders through Stripe-hosted Checkout, and viewing customer/admin pages.

## Repositories

The frontend and API are maintained in **separate Git repositories**. This repository does not vendor or automatically clone the backend:

- Frontend: [store](https://github.com/ahmedmustafa0384/store)
- Backend: [wooden-craft-backend](https://github.com/ahmedmustafa0384/wooden-craft-backend)

For a local full-stack setup, clone both side-by-side (for example, `D:/github/store` and `D:/github/wooden-craft-backend`), run the API on port `3000`, and point this UI to it using `VITE_API_BASE_URL`.

## Requirements and setup

- Node.js 20 or newer
- The backend API running and configured with MongoDB/Cloudinary as documented in its README

```bash
npm ci
```

Copy `.env.example` to `.env` (`Copy-Item .env.example .env` in PowerShell) and set `VITE_API_BASE_URL`, for example `http://localhost:3000`.

```bash
npm run dev       # Vite development server, normally http://localhost:5173
npm run build     # production build in dist/
npm run preview   # preview the built site
npm run lint      # ESLint
```

## Features

- Product catalog with server-side search, category filtering, sorting, and pagination
- Product detail, live aggregate ratings, and inventory-aware cart checkout
- Cart persistence across refreshes and browser tabs
- JWT login, profile management, order history, and admin dashboards
- Order status timelines and eligible user cancellation/refund requests
- Hosted Stripe test checkout; the API owns pricing and confirms payment via its signed webhook
- Shared loading/empty/error feedback, a global React Error Boundary, and dark/light theme

## Structure

```text
src/
  axiosConfig/  Axios interceptors and API client
  components/   Shared layout, product, loading, and feedback components
  Context/      Authentication, cart, and theme state
  Pages/        Storefront, checkout, account, and admin routes
  App.jsx       Router, providers, and lazy-loaded pages
  main.jsx      Browser entry point
```

Stripe secrets belong only in the backend `.env`; this frontend redirects to the Checkout URL returned by the API and does not collect or process card details.
