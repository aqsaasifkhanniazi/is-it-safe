# Is It Safe? - Crowdsourced City Safety Map

A web app where people share and view safety reports on an interactive map.

## Features
- Interactive map (Leaflet + OpenStreetMap) with colour-coded markers
- Register / login (JWT)
- Safety reports, reviews and ratings
- Day and night safety score
- Emergency SOS (WhatsApp / SMS location, free call buttons 15, 1122, 16)
- Nearby police, hospitals and pharmacies (Overpass API)
- Safe route finder (counts unsafe reports near each route)
- Admin verification and delete of reports
- English and Urdu language support

## Tech Stack
React (Vite), Node.js, Express, MongoDB, Leaflet, OpenStreetMap

## How to run
1. Install Node.js and MongoDB.
2. Server:
   cd server
   npm install
   Create a .env file with:
   PORT=5000
   MONGO_URI=mongodb://127.0.0.1:27017/isitsafe
   JWT_SECRET=your_secret
   npm run dev
3. Client:
   cd client
   npm install
   npm run dev
4. Open http://localhost:5173

## Limitations
- Nearby services depend on the public Overpass API and may be slow or busy.
- SMS needs mobile balance; free emergency calls work on phones only.