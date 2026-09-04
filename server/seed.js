// ─── Run ONCE to initialise the database ───────────────────
// Usage: node seed.js
// Never run again unless you want to reset defaults

require('dotenv').config();
const mongoose = require('mongoose');

const User         = require('./models/User');
const Settings     = require('./models/Settings');
const Project      = require('./models/Project');
const Service      = require('./models/Service');
const Staff        = require('./models/Staff');

// ── 1. Admin user ───────────────────────────────────────────
async function seedAdmin() {
  const existing = await User.findOne({ role: 'admin' });
  if (existing) { console.log('ℹ️  Admin already exists:', existing.email); return; }
  await User.create({
    name: 'Admin', email: 'admin@vkengineering.in',
    phone: '9839452401', password: 'Admin@1234',
    role: 'admin', isVerified: true,
  });
  console.log('✅ Admin created  → admin@vkengineering.in / Admin@1234');
  console.log('   ⚠️  Change password immediately after first login!');
}

// ── 2. Settings (notification credentials + company info) ───
async function seedSettings() {
  const defaults = [
    // Notifications — values from .env so they're live immediately
    { key:'GMAIL_USER',       value: process.env.GMAIL_USER       || '', group:'notifications', label:'Gmail Address',          sensitive:false },
    { key:'GMAIL_PASS',       value: process.env.GMAIL_PASS       || '', group:'notifications', label:'Gmail App Password',      sensitive:true  },
    { key:'NOTIFY_EMAIL',     value: process.env.NOTIFY_EMAIL     || '', group:'notifications', label:'Alert Recipient Email',   sensitive:false },
    { key:'NOTIFY_PHONE',     value: process.env.NOTIFY_PHONE     || '', group:'notifications', label:'Alert Phone (SMS)',       sensitive:false },
    { key:'FAST2SMS_KEY',     value: process.env.FAST2SMS_KEY     || '', group:'notifications', label:'Fast2SMS API Key',        sensitive:true  },
    { key:'CALLMEBOT_PHONE',  value: process.env.CALLMEBOT_PHONE  || '', group:'notifications', label:'CallMeBot Phone',         sensitive:false },
    { key:'CALLMEBOT_APIKEY', value: process.env.CALLMEBOT_APIKEY || '', group:'notifications', label:'CallMeBot API Key',       sensitive:true  },
    { key:'TWILIO_SID',       value: process.env.TWILIO_SID       || '', group:'notifications', label:'Twilio Account SID',      sensitive:true  },
    { key:'TWILIO_TOKEN',     value: process.env.TWILIO_TOKEN     || '', group:'notifications', label:'Twilio Auth Token',       sensitive:true  },
    { key:'TWILIO_WA_FROM',   value: process.env.TWILIO_WA_FROM   || '', group:'notifications', label:'Twilio WhatsApp From',    sensitive:false },
    { key:'TWILIO_WA_TO',     value: process.env.TWILIO_WA_TO     || '', group:'notifications', label:'Twilio WhatsApp To',      sensitive:false },
    // Company
    { key:'COMPANY_NAME',     value: 'V K Engineering',             group:'company', label:'Company Name',    sensitive:false },
    { key:'COMPANY_PHONE1',   value: '8299138247',                  group:'company', label:'Phone 1',         sensitive:false },
    { key:'COMPANY_PHONE2',   value: '9839452401',                  group:'company', label:'Phone 2',         sensitive:false },
    { key:'COMPANY_EMAIL',    value: 'shuklavinod751@gmail.com',    group:'company', label:'Company Email',   sensitive:false },
    { key:'COMPANY_ADDRESS',  value: 'Moh. Nichi Bhood, Ward No.8, Near PWD, Gola Gokarannath, Kheri, UP – 262802', group:'company', label:'Address', sensitive:false },
    { key:'GST',              value: '09CDLPS0999C1Z0',             group:'company', label:'GST Number',      sensitive:false },
    { key:'PAN',              value: 'CDLPS0999C',                  group:'company', label:'PAN Number',      sensitive:false },
    { key:'PF',               value: 'UPLKO1694564000',             group:'company', label:'PF Number',       sensitive:false },
    { key:'ESIC',             value: '30000662580001019',           group:'company', label:'ESIC Number',     sensitive:false },
    // SLA
    { key:'SLA_RESPONSE_HOURS',  value: 24, group:'sla', label:'Response SLA (hours)',         sensitive:false },
    { key:'SLA_ESCALATION_DAYS', value: 2,  group:'sla', label:'Auto-escalation trigger (days)',sensitive:false },
  ];

  let created = 0;
  for (const s of defaults) {
    const exists = await Settings.findOne({ key: s.key });
    if (!exists) { await Settings.create(s); created++; }
  }
  console.log(`✅ Settings: ${created} created, ${defaults.length - created} already existed`);
}

// ── 3. Staff ────────────────────────────────────────────────
async function seedStaff() {
  const count = await Staff.countDocuments();
  if (count > 0) { console.log(`ℹ️  Staff already seeded (${count})`); return; }
  await Staff.insertMany([
    { role:'Supervisor', quantity:4,  icon:'👷', order:1 },
    { role:'Fitter',     quantity:4,  icon:'🔧', order:2 },
    { role:'Welder',     quantity:6,  icon:'⚡', order:3 },
    { role:'Helper',     quantity:15, icon:'🦺', order:4 },
    { role:'Khalasi',    quantity:6,  icon:'🏗️', order:5 },
  ]);
  console.log('✅ Staff seeded (5 roles, 35 total)');
}

// ── 4. Services ─────────────────────────────────────────────
async function seedServices() {
  const count = await Service.countDocuments();
  if (count > 0) { console.log(`ℹ️  Services already seeded (${count})`); return; }
  await Service.insertMany([
    { no:1, icon:'🔔', title:'Conventional & Addressable Fire Alarm System', summary:'Complete fire alarm solutions from basic zone panels to fully addressable intelligent systems.', body:'Fire alarms are a legal requirement for commercial buildings. We provide the complete supply, installation and maintenance of both conventional zone-based and modern addressable fire alarm systems, ensuring your premises meet all legal and contractual obligations.', tags:['Conventional','Addressable','Supply','Installation','AMC'], order:1 },
    { no:2, icon:'🚒', title:'Fire Pumps & Fire Hose Reels / Hydrant System', summary:'Wet & dry riser systems, hose reels, pump sets and complete fire hydrant networks.', body:'We offer complete installation of wet and dry riser fire hydrant systems, hose reel systems and sprinkler systems. Services include design, supply, installation, testing and maintenance.', tags:['Wet Riser','Dry Riser','Hose Reels','Jockey Pumps','Design & Testing'], order:2 },
    { no:3, icon:'💧', title:'Water & Foam Sprinkler Systems', summary:'Automatic sprinkler systems that react instantly to suppress fires before they spread.', body:'Properly installed automatic fire sprinkler systems help save lives. We install upright, pendant, sidewall and concealed types across all building categories.', tags:['Upright','Pendant','Sidewall','Concealed','Foam Sprinkler'], order:3 },
    { no:4, icon:'🧯', title:'Portable & Mobile Fire Extinguishers', summary:'All classes of fire extinguishers supplied, installed and serviced.', body:'We supply foam, water, CO2, dry powder, automatic and wet chemical extinguishers. Refilling, testing and AMC services also available.', tags:['Foam','Water','CO2','Powder','Wet Chemical','Automatic'], order:4 },
    { no:5, icon:'🌬️', title:'Fire Exhaust & Smoke Management Systems', summary:'Mechanical smoke extraction and fire exhaust ventilation for safe evacuation.', body:'Fire exhaust systems extract toxic smoke from occupied spaces — keeping escape routes clear during evacuation. We design, supply and install complete duct systems, pressurisation systems and smoke spill systems conforming to NBC codes.', tags:['Smoke Extraction','Duct Systems','Pressurisation','Atrium','NBC Compliant'], order:5 },
    { no:6, icon:'🚪', title:'Fire Doors & Fire-Rated Assemblies', summary:'Certified fire-rated door supply and installation for all occupancy types.', body:'Fire doors compartmentalise buildings preventing spread of fire and smoke for 30, 60 or 120 minutes. We supply steel and timber fire doors conforming to IS 3614 standards, including frames, hardware, panic bars and glazed panels.', tags:['30/60/120 min rated','Steel','Timber','IS 3614','Inspection'], order:6 },
    { no:7, icon:'☁️', title:'CO2 & Foam Suppression Systems', summary:'Fixed CO2 and foam systems for industrial and chemical fire risks.', body:'Foam fire protection forms a coherent floating blanket on flammable liquids to prevent fires by excluding air and cooling the fuel. CO2 total flooding systems protect enclosed electrical spaces.', tags:['High Expansion Foam','Fixed CO2','Tank Farm','Transformer Rooms'], order:7 },
    { no:8, icon:'🌊', title:'Water Mist, Dry Powder & Deluge Systems', summary:'Advanced suppression systems for specialised fire risks and large hazard areas.', body:'Water Mist systems force water through micro nozzles at very high pressure. Deluge systems open all heads simultaneously for rapid application. Kitchen Hood systems suppress grease fires instantly.', tags:['Water Mist','Dry Powder','Deluge','Kitchen Hood','High-Hazard'], order:8 },
    { no:9, icon:'⚗️', title:'FM-200 Gas Extinguishing System', summary:'Clean agent fire suppression with zero damage to sensitive equipment.', body:'FM-200 is stored as a liquid, vaporizes and floods the hazard area as a gas — extinguishing fire in seconds without damaging electronics or leaving residue. Ideal for server rooms, data centres and switch rooms.', tags:['Clean Agent','Server Rooms','Data Centres','Switchgear','No Residue'], order:9 },
  ]);
  console.log('✅ Services seeded (9)');
}

// ── 5. Projects ─────────────────────────────────────────────
async function seedProjects() {
  const count = await Project.countDocuments();
  if (count > 0) { console.log(`ℹ️  Projects already seeded (${count})`); return; }
  const PROJECTS = [
    {no:1, name:'Bajaj Hindusthan Limited',location:'Paliya, Gola, Khambharkhera, Kumbhi, Hariyanva',system:'Fabrication, Erection & Pipeline Installation',tags:['fabrication'],status:'completed'},
    {no:2, name:'Punjab National Bank',location:'Gomti Nagar, Lucknow',system:'Fire Hydrant and Sprinkler System',tags:['hydrant','sprinkler'],status:'completed'},
    {no:3, name:'Dr. Shakuntala Mishra University',location:'Lucknow',system:'Fire Hydrant and Sprinkler System',tags:['hydrant','sprinkler'],status:'completed'},
    {no:4, name:'N.C.C.',location:'Gomti Nagar, Lucknow',system:'Fire Hydrant and Sprinkler System',tags:['hydrant','sprinkler'],status:'completed'},
    {no:5, name:'Babu Banarasi Das University',location:'Gomti Nagar, Lucknow',system:'Fire Hydrant and Sprinkler System',tags:['hydrant','sprinkler'],status:'completed'},
    {no:6, name:'Eveready',location:'Aishbagh, Lucknow',system:'Fire Hydrant System',tags:['hydrant'],status:'completed'},
    {no:7, name:'S.L.D.C.',location:'Gomti Nagar, Lucknow',system:'Fire Hydrant and Sprinkler System',tags:['hydrant','sprinkler'],status:'completed'},
    {no:8, name:'Local Body',location:'Gomti Nagar, Lucknow',system:'Fire Hydrant System',tags:['hydrant'],status:'completed'},
    {no:9, name:'Town & Country Planning Dept.',location:'Lucknow',system:'Fire Hydrant System',tags:['hydrant'],status:'completed'},
    {no:10,name:'Vivekananda Hospital',location:'Lucknow',system:'Fire Hydrant System',tags:['hydrant'],status:'completed'},
    {no:11,name:'Savvy – Grand Hotel',location:'Lucknow',system:'Fire Hydrant and Sprinkler System',tags:['hydrant','sprinkler'],status:'completed'},
    {no:12,name:'Eldeco Corporate Tower',location:'Gomti Nagar, Lucknow',system:'Fire Hydrant and Sprinkler System',tags:['hydrant','sprinkler'],status:'completed'},
    {no:13,name:'Ansal Mendos',location:'Lucknow',system:'Fire Hydrant and Sprinkler System',tags:['hydrant','sprinkler'],status:'completed'},
    {no:14,name:'RG Euphoria',location:'Vrindavan, Lucknow',system:'Fire Hydrant and Sprinkler System',tags:['hydrant','sprinkler'],status:'completed'},
    {no:15,name:'Antas Mall',location:'Gomti Nagar, Lucknow',system:'Fire Hydrant and Sprinkler System',tags:['hydrant','sprinkler'],status:'completed'},
    {no:16,name:'200 Bed Hospital',location:'Gomti Nagar, Lucknow',system:'Fire Hydrant and Sprinkler System',tags:['hydrant','sprinkler'],status:'completed'},
    {no:17,name:'Aravali',location:'Vrindavan, Lucknow',system:'Fire Hydrant and Sprinkler System',tags:['hydrant','sprinkler'],status:'completed'},
    {no:18,name:'Madhav Kuteer (Vrindavan Chandrodaya Mandir)',location:'Vrindavan, Mathura',system:'Fire Hydrant System',tags:['hydrant'],status:'completed'},
    {no:19,name:'The Akshayapatra Foundation',location:'Lucknow',system:'Fire Hydrant, Fire Alarm & Sprinkler System',tags:['hydrant','sprinkler','alarm'],status:'completed'},
    {no:20,name:'Lucknow Metro Rail Corporation',location:'Lucknow',system:'Fire Hydrant and Sprinkler System',tags:['hydrant','sprinkler'],status:'completed',isFeatured:true},
    {no:21,name:'Harjas Hotel',location:'Gola Gokarannath, Kheri',system:'Fire Hydrant System',tags:['hydrant'],status:'completed'},
    {no:22,name:'Sri Narayan Auto',location:'Gola Gokarannath, Kheri',system:'Fire Hydrant System',tags:['hydrant'],status:'completed'},
    {no:23,name:'Sri Siddhi Vinayak Palace',location:'Gola Gokarannath, Kheri',system:'Fire Hydrant System',tags:['hydrant'],status:'completed'},
    {no:24,name:'Mosaram Enterprises Limited',location:'Lakhimpur, Kheri',system:'Fire Hydrant System',tags:['hydrant'],status:'completed'},
    {no:25,name:'B. R. Cold Storage',location:'Gola Gokarannath, Kheri',system:'Fire Hydrant and Sprinkler System',tags:['hydrant','sprinkler'],status:'completed'},
    {no:26,name:'Varanasi Convention Centre',location:'Sigra, Varanasi',system:'Fire Hydrant and Sprinkler System',tags:['hydrant','sprinkler'],status:'completed',isFeatured:true},
    {no:27,name:'Kanpur Metro',location:'Kanpur',system:'Fire Hydrant and Sprinkler System',tags:['hydrant','sprinkler'],status:'completed',isFeatured:true},
    {no:28,name:'Chandrani Hospital',location:'Lakhimpur, Kheri',system:'Fire Hydrant, Sprinkler & Fire Alarm',tags:['hydrant','sprinkler','alarm'],status:'completed'},
    {no:29,name:'Srajan Institute of Pharmacy',location:'Oel, Lakhimpur',system:'Fire Hydrant and Sprinkler System',tags:['hydrant','sprinkler'],status:'completed'},
    {no:30,name:'Chaudhary Bechelal College',location:'Dhaurahara, Lakhimpur',system:'Fire Hydrant System',tags:['hydrant'],status:'completed'},
    {no:31,name:'Prerna Hospital',location:'Palia Kalan, Lakhimpur',system:'Fire Hydrant, Sprinkler & Fire Alarm',tags:['hydrant','sprinkler','alarm'],status:'completed'},
    {no:32,name:'Vedanta Hospital',location:'Lakhimpur Kheri',system:'Fire Hydrant, Sprinkler & Fire Alarm',tags:['hydrant','sprinkler','alarm'],status:'completed'},
    {no:33,name:'District Hospital',location:'Oel, Lakhimpur',system:'Fire Hydrant System',tags:['hydrant'],status:'completed'},
    {no:34,name:'Jungle Heritage Resort',location:'Bhira, Lakhimpur',system:'Fire Hydrant System',tags:['hydrant'],status:'completed'},
    {no:35,name:'Tiger Lily Resort',location:'Bhira, Lakhimpur',system:'Fire Hydrant System',tags:['hydrant'],status:'completed'},
    {no:36,name:'Reliance Smart Bazar',location:'Gola, Lakhimpur',system:'Fire Hydrant, Sprinkler & Fire Alarm',tags:['hydrant','sprinkler','alarm'],status:'completed',isFeatured:true},
    {no:37,name:'V-Mart',location:'Gola, Lakhimpur',system:'Fire Hydrant, Sprinkler & Fire Alarm',tags:['hydrant','sprinkler','alarm'],status:'completed'},
    {no:38,name:'Sanjeevani Hospital',location:'Gola, Lakhimpur',system:'Fire Hydrant & Sprinkler System',tags:['hydrant','sprinkler'],status:'completed'},
    {no:39,name:'Sunshine Hospital & Trauma Centre',location:'Gola & Sitapur',system:'Fire Hydrant & Sprinkler System',tags:['hydrant','sprinkler'],status:'completed'},
    {no:40,name:'Shifa College of Medical Sciences',location:'Lakhimpur Kheri',system:'Fire Hydrant System',tags:['hydrant'],status:'completed'},
    {no:41,name:'Anant Hospital',location:'Lakhimpur Kheri',system:'Fire Hydrant & Sprinkler System',tags:['hydrant','sprinkler'],status:'completed'},
    {no:42,name:'Srajan Hospital',location:'Lakhimpur Kheri',system:'Fire Hydrant & Sprinkler System',tags:['hydrant','sprinkler'],status:'completed'},
    {no:43,name:'Gola Fun City Water Park',location:'Gola, Lakhimpur',system:'Fire Hydrant System',tags:['hydrant'],status:'completed'},
    {no:44,name:'Harkishan Degree College',location:'Gola, Lakhimpur',system:'Fire Hydrant System',tags:['hydrant'],status:'completed'},
    {no:45,name:'Mamaji Namkeen Factory',location:'Gola, Lakhimpur',system:'Fire Hydrant System',tags:['hydrant'],status:'completed'},
    {no:46,name:'Dasmesh Charitable Eye Hospital',location:'Mahegapur, Palia Kalan',system:'Fire Hydrant & Sprinkler System',tags:['hydrant','sprinkler'],status:'completed',isFeatured:true},
    {no:47,name:'One Beat Medical College',location:'Bhira, Lakhimpur',system:'Fire Hydrant and Sprinkler System',tags:['hydrant','sprinkler'],status:'ongoing'},
    {no:48,name:'Alluring Resort',location:'Palia Kalan, Lakhimpur',system:'Fire Hydrant and Sprinkler System',tags:['hydrant','sprinkler'],status:'ongoing'},
  ];
  await Project.insertMany(PROJECTS);
  console.log(`✅ Projects seeded (${PROJECTS.length}), 5 featured`);
}

// ── Run all ─────────────────────────────────────────────────
async function main() {
  if (!process.env.MONGODB_URI) {
    console.error('❌ MONGODB_URI not set in server/.env');
    process.exit(1);
  }
  console.log('\n🔥 VKE Database Seed\n──────────────────────────────');
  await mongoose.connect(process.env.MONGODB_URI, { serverSelectionTimeoutMS: 10000 });
  console.log('✅ MongoDB connected\n');

  await seedAdmin();
  await seedSettings();
  await seedStaff();
  await seedServices();
  await seedProjects();

  await mongoose.disconnect();
  console.log('\n──────────────────────────────');
  console.log('🎉 Seed complete!\n');
  console.log('Next steps:');
  console.log('  1. npm run dev');
  console.log('  2. Go to http://localhost:3000/admin');
  console.log('  3. Login: admin@vkengineering.in / Admin@1234');
  console.log('  4. Change admin password immediately!\n');
}

main().catch(err => { console.error('Seed failed:', err.message); process.exit(1); });
