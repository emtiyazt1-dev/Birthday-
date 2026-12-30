# The Fairytale of Tahu

A mobile-first birthday surprise website for **Tahita (Tahu)** — celebrating **2 January 2027**. Built with React, TypeScript, Vite, Tailwind CSS, Framer Motion, Lucide icons, Firebase Authentication (Google Sign-In only), and Cloud Firestore.

## Features

- **Strict Google Access Control**: Only `emtiyazt1@gmail.com` (admin) and verified emails listed in Firestore `allowed/{email}` can access the site. Removing an email revokes access immediately via real-time `onSnapshot`.
- **Admin Dashboard (`/admin`)**: Visible only to the admin. Manage allowed guest emails (add/list/remove with confirmation) and edit all captions, love notes, reasons, letter, promises, birthday wish, and chat messages stored in `content/main`.
- **Birthday Flow (1–10)**:
  1. Closed velvet curtain with countdown to `2027-01-02 00:00` local time (admin can open anytime for testing).
  2. Curtain tap starts YouTube song (`NZGHXy1IAHM`), opens the curtain, counts `3–2–1`, and fires confetti.
  3. "Happy Birthday, Tahu" with a single-loop photo ribbon.
  4. Six tilted polaroids with love-note modals and five animated butterflies to catch.
  5. 10-page 3D-flipping **TAHU** magazine with Back / Turn page buttons and touch swipe.
  6. Scroll-expanding rounded window photo.
  7. Masonry gallery of 12 photos (`public/photos/1.jpg`–`12.jpg`) with lightbox viewer.
  8. Swinging lanyard ID card ("Tahu, Queen of my heart").
  9. Birthday wish keepsake.
  10. Phone mockup with sequential chat messages and a "Read it again" button.

---

## Simple Banglish Setup & Deploy Guide

### 1. Chhobi (Photos) Add Kora
- `public/photos/` folder-e **12 ta photo** rakho:
  `1.jpg`, `2.jpg`, `3.jpg`, ... `12.jpg`
- Kono photo na thakle website automatic soft plum/rose/gold gradient placeholder dekhabe, kichu bhangbe na.

### 2. Firebase Project Setup (Jodi Nije Deploy Koro)
1. [Firebase Console](https://console.firebase.google.com/)-e giye notun project banao (ba ager ta use koro).
2. **Authentication → Sign-in method** → sudhu **Google** enable koro.
3. **Firestore Database** create koro (Production mode).
4. **Firestore → Rules** tab-e `firestore.rules` file-er exact code paste kore **Publish** koro.
5. **Authentication → Settings → Authorized domains**-e tomar Netlify/Vercel domain add koro.

### 3. Environment Variables (`.env`)
`.env.example` copy kore `.env` banao ebong Firebase Web App config boshao:

```env
VITE_FIREBASE_API_KEY="tomar_api_key"
VITE_FIREBASE_AUTH_DOMAIN="tomar_project.firebaseapp.com"
VITE_FIREBASE_PROJECT_ID="tomar_project_id"
VITE_FIREBASE_STORAGE_BUCKET="tomar_project.firebasestorage.app"
VITE_FIREBASE_MESSAGING_SENDER_ID="tomar_sender_id"
VITE_FIREBASE_APP_ID="tomar_app_id"
VITE_FIREBASE_FIRESTORE_DATABASE_ID="(default)"
```

*(Netlify / Vercel-e deploy korar somoy ei same variable-gulo Dashboard → Environment Variables-e add korbe.)*

### 4. Local Run & Build
```bash
npm install
npm run dev
npm run build
```

### 5. Deploy (Vercel / Netlify)
- **Vercel**: `vercel.json` already dewa ache, tai `/admin` refresh korleo 404 hobe na.
- **Netlify**: `public/_redirects` already dewa ache, tai `/admin` refresh korleo 404 hobe na.

### 6. Admin Panel Use Kora (`/admin`)
1. `emtiyazt1@gmail.com` diye Google sign-in koro.
2. Upore **Admin** button-e tap koro (ba `/admin`-e jao).
3. **Allowed Guests** tab-e Tahu-r (ba jake invite korbe) email add koro. Remove korle sathe sathe tar access bondho hoye jabe.
4. **Edit Story** tab-e sob caption, love note, letter, wish ar chat message edit kore **Save all changes** dao.
5. Main page-e admin chaile `2 January 2027`-er ageo **"Open the curtain"** button diye test korte parbe.
