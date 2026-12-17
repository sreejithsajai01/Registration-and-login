# Creators.app — Registration, Sign-In & Website Builder Flow

A responsive React + Vite web application implementing the **Creators.app** onboarding flow: a lo-fi landing page, multi-step sign-in and registration modals with full client-side validation, circular profile photo upload and cropping, and an interactive creator website preview & customization dashboard.

## Features

- **Landing Page (`src/page/LandingPage.jsx`)**
  - Clean header with navigation links, responsive mobile menu drawer, **Sign In**, and **Join as a Creator** actions.
  - Hero section with **Get Started** and **Learn More** CTAs that launch the authentication flow over a blurred landing backdrop.

- **Authentication & Onboarding (`src/page/SignInPage.jsx`)**
  - **Email & Mobile Sign-In / Sign-Up**: Toggle seamlessly between Email (with Google and Apple sign-in options) and Mobile Number (`+91` auto-formatting).
  - **Smart Email Routing**: Existing accounts (including pre-seeded demo account `aanya@example.com` / `Password@1`) proceed to **Enter your password** (with password visibility toggle and **Forgot password?** reset flow), while new emails proceed to **Create a password**.
  - **Password Validation**: Requires 8+ characters with a mix of letters, numbers, and symbols on account creation.
  - **6-Digit OTP Verification**: Individual digit boxes with auto-focus, backspace navigation, 6-digit paste support, a 30-second resend countdown (`Resend in 00:30`), and code validation (rejects incomplete entries or `000000`).
  - **Profile Completion**: Validates first name, last name, lowercase URL-safe username (`creators.app/<username>` live preview), and required profile photo (`A profile photo is required` alert state).

- **Profile Photo Upload & Crop Modal (`src/page/ImageUploadModal.jsx`)**
  - Validates file type (`PNG`, `JPG`, `WEBP`), file size (`≤ 5 MB`), offline connection status, and image readability, showing the **Upload failed** recovery view with **Try Again** on error.
  - Interactive circular cropper with drag-to-pan positioning, zoom slider, low-resolution warning when under `300 × 300px`, and HTML5 `<canvas>` export.

- **Creator Website Preview & Dashboard (`src/page/DashboardPage.jsx`)**
  - Live browser frame preview at `creators.app/<username>` displaying the creator's name and cropped avatar.
  - Real-time **Color** theme switcher (`Purple`, `Charcoal`, `Orange`, `Red`) and **Font** switcher (`Geist`, `Figtree`, `DM Sans`, `Urbanist`).
  - Interactive post feed filters (`All`, `Members Only`, `Public`) and **Complete Building the Website** / **Skip to Dashboard** actions.

## Project Structure

```text
registationandlogin/
├── index.html
├── package.json
└── src/
    ├── App.jsx
    ├── index.css
    ├── main.jsx
    ├── assets/
    │   └── images.png
    └── page/
        ├── LandingPage.jsx
        ├── LandingPage.css
        ├── SignInPage.jsx
        ├── SignInPage.css
        ├── ImageUploadModal.jsx
        ├── ImageUploadModal.css
        ├── DashboardPage.jsx
        └── DashboardPage.css
```

## Getting Started

### Prerequisites

- Node.js (v18+ recommended)
- npm

### Installation & Development

```bash
cd registationandlogin
npm install
npm run dev
```

### Linting & Production Build

```bash
npm run lint
npm run build
npm run preview
```

## Tech Stack

- **React 19**
- **Vite 8**
- **Oxlint**
- Plain CSS with responsive layouts and Google Fonts (`Geist`, `Figtree`, `DM Sans`, `Urbanist`)
