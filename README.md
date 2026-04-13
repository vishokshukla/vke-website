# V K Engineering – Website

A complete **React + Node.js** website for V K Engineering, fire protection specialists.

## Project Structure

```
vke-website/
├── client/          ← React frontend (Create React App)
│   ├── public/
│   └── src/
│       ├── components/   ← Navbar, Footer, Logo, ScrollToTop
│       ├── pages/        ← Home, About, Services, Projects, Contact
│       ├── App.js
│       └── index.css
├── server/          ← Express.js backend
│   ├── data/
│   │   └── projects.json
│   └── index.js
├── package.json     ← Root scripts
└── README.md
```

## 🚀 Quick Start (Development)

### 1. Install dependencies

```bash
# Install root + both client & server
npm run install:all
```

Or manually:
```bash
npm install
cd client && npm install
cd ../server && npm install
```

### 2. Run in development mode (both together)

```bash
npm run dev
```

This runs:
- React app at `http://localhost:3000`
- Node API at `http://localhost:5000`

The React client proxies API calls to port 5000 automatically.

---

## 🌐 Production Deployment

### Build and run

```bash
# Build React app
npm run build

# Start production server (serves React build + API)
npm start
```

Access at `http://localhost:5000`

### Environment Variables (optional)

Create `server/.env`:
```
PORT=5000
NODE_ENV=production
```

---

## 📡 API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/enquiry` | Submit contact form |
| GET | `/api/enquiries` | View all enquiries (protect in production) |
| GET | `/api/projects` | Get all projects data |

### POST `/api/enquiry` body:
```json
{
  "name": "string (required)",
  "phone": "string (required)",
  "email": "string (required)",
  "location": "string (required)",
  "service": "string (required)",
  "company": "string (optional)",
  "buildingType": "string (optional)",
  "message": "string (optional)"
}
```

---

## 📄 Pages

| Route | Page |
|-------|------|
| `/` | Home – Hero, services overview, featured projects, CTA |
| `/about` | About – History, proprietor message, team, company details |
| `/services` | Services – All 9 services with expandable descriptions |
| `/projects` | Projects – All 48 projects with filter & search |
| `/contact` | Contact – Enquiry form + contact information |

## 🛠 Services Covered

1. Conventional & Addressable Fire Alarm System  
2. Fire Pumps & Fire Hose Reels / Hydrant System  
3. Water & Foam Sprinkler Systems  
4. Portable & Mobile Fire Extinguishers  
5. **Fire Exhaust & Smoke Management Systems** *(NEW)*  
6. **Fire Doors & Fire-Rated Assemblies** *(NEW)*  
7. CO2 & Foam Suppression Systems  
8. Water Mist, Dry Powder & Deluge Systems  
9. FM-200 Gas Extinguishing System  

---

## 🌍 Hosting Options

### Option A – VPS / Cloud (Recommended)
Deploy to any VPS (DigitalOcean, AWS EC2, Hostinger VPS):
```bash
git clone <your-repo>
npm run install:all
npm run build
npm start
```
Use PM2 to keep it running:
```bash
npm install -g pm2
pm2 start server/index.js --name vke-website
```

### Option B – Vercel + Railway
- Deploy `client/` to Vercel
- Deploy `server/` to Railway
- Update the proxy in `client/package.json` to your Railway URL

### Option C – cPanel / Shared Hosting
- Run `npm run build` locally
- Upload `client/build/` to `public_html`
- Upload `server/` separately and run with Node.js support

---

## 📞 Contact Details in Website
- **Phone:** +91 8299138247 / +91 9839452401
- **Email:** shuklavinod751@gmail.com
- **Address:** Moh. Nichi Bhood, Ward No.8, Near PWD, Gola Gokarannath, Kheri, UP – 262802
- **GST:** 09CDLPS0999C1Z0
