# Workout Tracker — Deployment Guide

## What this app does
- Tracks all 36 sessions (12 weeks × Workout A, B, C)
- Auto-calculates next session target weight based on your last performance
- Rest timer between sets
- Full workout history and lift progression
- Works as a PWA — add to phone home screen

---

## Deploy to Vercel (10 minutes, free forever)

### Step 1 — Create a GitHub account
Go to https://github.com and sign up (free).

### Step 2 — Create a new repository
1. Click the "+" icon top right → "New repository"
2. Name it: `workout-tracker`
3. Set to Public
4. Click "Create repository"

### Step 3 — Upload the code
1. On your new repository page, click "uploading an existing file"
2. Drag and drop the entire `workout-app` folder contents
   (upload everything inside the folder — package.json, src/, public/, vercel.json)
3. Click "Commit changes"

### Step 4 — Create a Vercel account
Go to https://vercel.com and sign up with your GitHub account (free).

### Step 5 — Deploy
1. On Vercel dashboard, click "Add New Project"
2. Select your `workout-tracker` repository
3. Click "Deploy" — Vercel detects it's a React app automatically
4. Wait ~2 minutes for the build

### Step 6 — Open on your phone
1. Vercel gives you a URL like `workout-tracker-abc.vercel.app`
2. Open this URL in Safari (iPhone) or Chrome (Android)
3. Tap Share → "Add to Home Screen"
4. It installs as an app icon — no App Store needed

---

## Updating the workout programme

When you want to change an exercise, weight, or anything about the workouts:

1. Open `src/data/workouts.js` in your GitHub repository
   (go to the file, click the pencil icon to edit)
2. Find the exercise you want to change
3. Edit the relevant fields:
   - `startWeight` — starting weight in kg
   - `repRange: [min, max]` — rep range e.g. [8, 12]
   - `sets` — number of sets
   - `increment` — how many kg to add when progressing
   - `cue` — the form reminder shown during the session
   - `restSeconds` — rest timer duration in seconds
4. Click "Commit changes"
5. Vercel automatically rebuilds and deploys in ~2 minutes

Ask Claude for the exact lines to change whenever you want to update the programme.

---

## Data persistence
Your workout history is stored in your phone's browser localStorage.
It persists through normal phone use — app updates, phone restarts etc.
It is NOT synced across devices — it lives on whichever phone/browser you use.
To back up: in the future, Claude can add an export feature.
