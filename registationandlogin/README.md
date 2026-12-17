# Creators.app — Creator Onboarding, Bookings & Calls Platform

A responsive React + Vite web application implementing the **Creators.app** creator onboarding flow, website builder preview, 1:1 call booking setup, and call management workflow.

## Flow Overview

1. **Landing & Authentication (`src/pages/Creator/`)**
   - **`LandingPage.jsx`**: Lo-fi landing page with responsive navigation drawer, `Sign In`, `Join as a Creator`, and `Get Started` triggers.
   - **`Login.jsx`**: Email / `+91` Mobile Number toggle, Google & Apple sign-in options, existing-user password sign-in (`aanya@example.com` / `Password@1`), forgot-password reset, and 6-digit OTP verification with a 30s resend countdown.
   - **`Register.jsx` & `ImageUploadModal.jsx`**: New-account password creation (8+ chars with letters, numbers, and symbols), profile completion (First Name, Last Name, URL-safe Username, required photo alert), image type/size/connection error recovery (`Upload failed`), and interactive circular cropper.
   - **`Dashboard.jsx`**: Interactive creator website preview (`creators.app/<username>`) with live **Color** (`Purple`, `Charcoal`, `Orange`, `Red`) and **Font** (`Geist`, `Figtree`, `DM Sans`, `Urbanist`) customization. Clicking **Complete Building the Website** or **Skip to Dashboard** opens the Bookings workspace.

2. **Bookings Setup & Fan/Brand Booking Flow (`src/pages/Booking/`)**
   - **`BookingLanding.jsx`**: Bookings intro hero card (`Get paid for your time, and let brands come to you`) with floating incoming request preview and unified 2-step onboarding checklist (`Set your hours & prices` and optional `Let AI take brand calls`).
   - **`Availability.jsx`**: Weekly hours checkboxes (`Monday`–`Sunday`), time-slot pills, inline **+ Add hours** custom `TimeDropdown` (marking overlapping slots as `In use`), **Copy hours** popover with matching-days detection, **Add unavailable days** calendar modal with conflict notice, booking rules with `Reset to recommended`, barter collaborations info, **Pricing** tab with minimum-rate validation, unsaved-changes confirmation modal (`Save changes to availability?`), and floating booking link pill.
   - **`BookingDetails.jsx`**: Public `creators.app/<username>/calls` booking page where fans or brands pick a call package, available date/slot, and submit validated booking details.
   - **`Confirmation.jsx`**: Booking request confirmation summary with direct navigation to the Calls view.

3. **Calls Management & Live Call Status (`src/pages/Calls/`)**
   - **`UpcomingCalls.jsx`**: Four KPI summary cards (`Total live streams`, `Total video calls`, `Total audio calls`, `Total bookings`), `NEEDS YOUR RESPONSE` request cards (`Accept` / `Decline` / `View details ›`), `UPCOMING` schedule list (`Starts in 8 min`, `Join`, `Cancel all upcoming calls`), `Past calls ›` toggle, dark `Next call` widget, AI brand summary card, and refund toast with `Undo`.
   - **`CallDetails.jsx`**: Slide-over request detail drawer and **Decline request** modal with pill reason selectors, message counter (`0 / 300`), booking-link re-invite checkbox, and automatic refund notice.
   - **`CallStatus.jsx`**: Floating top-right upcoming/started call notification banner (`Open lobby` / `Join now`) and interactive live call room with elapsed timer, mic/camera toggles, and `End Call`.

## Project Structure

```text
registationandlogin/
├── index.html
├── package.json
└── src/
    ├── components/
    │   ├── AuthIcons.jsx
    │   ├── AuthModal.css
    │   ├── authUtils.js
    │   ├── DashboardLayout.css
    │   ├── DashboardLayout.jsx
    │   ├── ImageUploadModal.css
    │   └── ImageUploadModal.jsx
    ├── pages/
    │   ├── Creator/
    │   │   ├── Dashboard.css
    │   │   ├── Dashboard.jsx
    │   │   ├── LandingPage.css
    │   │   ├── LandingPage.jsx
    │   │   ├── Login.jsx
    │   │   └── Register.jsx
    │   ├── Booking/
    │   │   ├── Availability.jsx
    │   │   ├── Booking.css
    │   │   ├── BookingDetails.jsx
    │   │   ├── BookingLanding.jsx
    │   │   └── Confirmation.jsx
    │   └── Calls/
    │       ├── CallDetails.jsx
    │       ├── CallStatus.jsx
    │       ├── Calls.css
    │       └── UpcomingCalls.jsx
    ├── App.jsx
    ├── index.css
    └── main.jsx
```

## Getting Started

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
- Responsive CSS with Google Fonts (`Geist`, `Figtree`, `DM Sans`, `Urbanist`)
