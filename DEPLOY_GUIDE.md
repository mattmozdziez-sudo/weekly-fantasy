# Weekly Fantasy PWA — Hosting, Live Sync & Push Notifications Guide

## 1. Deploy Free on Vercel
1. Unzip this folder and push it to a free GitHub repo (or import it directly in [vercel.com](https://vercel.com) → **Add New → Project**).
2. Vercel automatically installs `web-push` from `package.json` and hosts `/api/push`, `/api/vapid`, and `/api/stats`.

## 2. Enable Live Multi-Phone Sync (Free Firebase Realtime Database)
1. Go to [console.firebase.google.com](https://console.firebase.google.com) → **Create a project** (free Spark plan).
2. Open **Build → Realtime Database → Create Database** (start in **Test mode**).
3. Copy the database URL (looks like `https://your-project-default-rtdb.firebaseio.com`).
4. Open your hosted app, tap the **Lock** icon (top-right), enter PIN **`2026`** (change it right away!), paste your Firebase URL under **Security & Multi-Device Sync**, and tap **Connect**.

## 3. Turn On Lock-Screen Push Notifications (iPhone & Android)
1. Generate a free VAPID key pair once on your computer (or any online Web Push VAPID generator):
   ```bash
   npx web-push generate-vapid-keys
   ```
2. In your Vercel project dashboard, go to **Settings → Environment Variables** and add:
   - `VAPID_PUBLIC_KEY` = your generated Public Key
   - `VAPID_PRIVATE_KEY` = your generated Private Key
   - `VAPID_CONTACT` = `mailto:your-email@example.com`
3. Redeploy once in Vercel so the keys take effect.
4. Each friend installs the app on their phone:
   - **iPhone (Safari)**: Open the URL → **Share** → **Add to Home Screen** → open the installed app → pick their name → tap **Alerts** in the top bar.
   - **Android (Chrome)**: Open the URL → **Install App** → pick their name → tap **Alerts** in the top bar.
5. In the **Commish** panel, tap **Send Test Push** to confirm every phone receives lock-screen alerts before the draft starts!
