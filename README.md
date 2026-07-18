# WishCraft

WishCraft is a React + Vite digital letter creator for personalized digital letters with photos, music, themes, a live creator preview, and production-safe shareable receiver links.

## Technology Stack

- React 19
- Vite 8
- React Router
- Firebase Authentication with anonymous sign-in
- Cloud Firestore
- Cloudinary unsigned image uploads
- Framer Motion
- QR code generation with `qrcode.react`

## Local Setup

1. Install dependencies:

```bash
npm install
```

2. Create a local environment file:

```bash
cp .env.example .env
```

3. Fill in the required Vite environment variables in `.env`.

4. Start the development server:

```bash
npm run dev
```

5. Create a production build:

```bash
npm run build
```

## Required Environment Variables

```bash
VITE_FIREBASE_API_KEY=
VITE_FIREBASE_AUTH_DOMAIN=
VITE_FIREBASE_PROJECT_ID=
VITE_FIREBASE_STORAGE_BUCKET=
VITE_FIREBASE_MESSAGING_SENDER_ID=
VITE_FIREBASE_APP_ID=
VITE_CLOUDINARY_CLOUD_NAME=
VITE_CLOUDINARY_UPLOAD_PRESET=
```

Do not commit your real `.env` file. The frontend must not contain Firebase Admin credentials or a Cloudinary API secret.

## Firebase Setup

1. Create or use the existing Firebase project.
2. Enable Anonymous Authentication in Firebase Authentication.
3. Create the Firestore database and rules required by the app.
4. Copy only the public web app config values into the Vite variables listed above.
5. Do not add Firebase Admin SDK credentials to this frontend project.
6. Do not reintroduce Firebase Storage; images are uploaded through Cloudinary.

Firebase initialization is guarded with `getApps()` so the app initializes Firebase only once. If required Firebase variables are missing, WishCraft shows a readable configuration message instead of a blank screen.

## Cloudinary Setup

1. Create or use an existing Cloudinary cloud.
2. Create an unsigned upload preset for browser uploads.
3. Set `VITE_CLOUDINARY_CLOUD_NAME` to your Cloudinary cloud name.
4. Set `VITE_CLOUDINARY_UPLOAD_PRESET` to the unsigned upload preset name.
5. Never add a Cloudinary API secret to frontend code or Netlify public environment variables.

## Netlify Deployment

1. Push the repository to GitHub without the real `.env` file.
2. Create a Netlify site from the GitHub repository.
3. Set the build command to:

```bash
npm run build
```

4. Set the publish directory to:

```bash
dist
```

5. Add all required environment variables in Netlify Site settings.
6. Deploy the site.

The included `netlify.toml` configures the build, publish directory, SPA route fallback, and safe basic security headers.

## Generated Link Behaviour

WishCraft generates receiver links from the current runtime origin:

```js
`${window.location.origin}/view/${documentId}`
```

That means local development uses the current Vite dev-server origin, while production uses the deployed Netlify origin. Copy Link, Open Letter, QR Code, WhatsApp, email, and other share actions use this runtime origin behaviour.

## Routes

The app includes these public routes:

- `/`
- `/create`
- `/view/:id`
- `/privacy`
- `/terms`

Netlify's SPA fallback also allows direct refreshes for client-side routes such as `/view/test`, `/create`, `/admin`, `/admin/login`, `/privacy`, and `/terms` without returning a server-side 404.
