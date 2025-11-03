// --- NEW Backend Code (server.js) with REALTIME DATABASE ---

// 1. "Import" the packages
const express = require('express');
const cors = require('cors');
const admin = require('firebase-admin'); // <-- This is our new database "driver"

// 2. Create our "app"
const app = express();
app.use(cors());
const PORT = 3000;

// --- !!! IMPORTANT: FILL THIS IN !!! ---
// 1. Get this from your Realtime Database "Data" tab
const DATABASE_URL = "https://nightsafecommute1-default-rtdb.firebaseio.com/"; // e.g., "https://nightsafecommute1-default-rtdb.firebaseio.com/" 
// 2. This must match the name of your key file in the 'backend' folder
const serviceAccount = require('./firebase-key.json');
// -----------------------------------------

// Initialize our connection to Firebase
admin.initializeApp({
  credential: admin.credential.cert(serviceAccount),
  databaseURL: DATABASE_URL
});

// Get a reference to our database (the "whiteboard")
const db = admin.database();

// --- API Endpoints (The "Doors" for the apps) ---

// Door for the Nurse App
// e.g., /api/rides/nurse/1
app.get('/api/rides/nurse/:id', async (req, res) => {
  try {
    const nurseId = req.params.id;
    // This is a REAL query to your Firebase database
    // Note: It uses "Nurses" (capital N) to match your data
    const ref = db.ref('Nurses/' + nurseId); 
    const snapshot = await ref.once('value'); // "once" means "get the value one time"

    if (snapshot.exists()) {
      res.json(snapshot.val()); // Send back the nurse data
    } else {
      res.status(404).json({ error: 'Nurse not found' });
    }
  } catch (err) {
    console.error("Database error:", err);
    res.status(500).json({ error: 'Database error' });
  }
});

// Door for the Driver App
// e.g., /api/rides/driver/2
app.get('/api/rides/driver/:id', async (req, res) => {
  try {
    const driverId = req.params.id;
    // Real Firebase query
    // Note: It uses "drivers" (lowercase d) to match your data
    const ref = db.ref('drivers/' + driverId);
    const snapshot = await ref.once('value');

    if (snapshot.exists()) {
      res.json(snapshot.val()); // Send back the driver data
    } else {
      res.status(44).json({ error: 'Driver not found' });
    }
  } catch (err) {
    console.error("Database error:", err);
    res.status(500).json({ error: 'Database error' });
  }
});

// Door for the Admin Webpage
app.get('/api/rides/all', async (req, res) => {
    try {
        // Get all nurses and drivers
        // Note: It uses "Nurses" (capital N) to match your data
        const nursesSnapshot = await db.ref('Nurses').once('value');
        const driversSnapshot = await db.ref('drivers').once('value');

        const nurses = nursesSnapshot.val();
        const drivers = driversSnapshot.val();
        
        // Check if data exists before trying to access it
        if (!nurses || !drivers) {
          return res.status(500).json({ error: "Database is not populated with nurses or drivers." });
        }

        // Get the first two nurses/drivers for mock ride data
        // Your keys are "1" and "2". This code will get "1".
        const nurse1 = nurses[Object.keys(nurses)[0]]; // Gets Jane Doe
        const nurse2 = nurses[Object.keys(nurses)[1]]; // Gets Bob Ross
        const driver1 = drivers[Object.keys(drivers)[0]]; // Gets Bob Carr
        const driver2 = drivers[Object.keys(drivers)[1]]; // Gets Rob Carr

        // Send back placeholder ride data using your real names!
        res.json([
          { rideId: "ride_abc", nurseName: nurse1 ? nurse1.name : "N/A", driverName: driver1 ? driver1.name : "N/A", status: "SCHEDULED" },
          { rideId: "ride_def", nurseName: nurse2 ? nurse2.name : "N/A", driverName: driver2 ? driver2.name : "N/A", status: "IN_PROGRESS" }
        ]);
        
    } catch (err) {
        console.error("Database error:", err);
        res.status(500).json({ error: 'Database error' });
    }
});


// --- Start the server ---
app.listen(PORT, () => {
  console.log(`NightSafe Backend running on port ${PORT}`);
  console.log('Attempting to connect to Firebase Realtime Database...');
  // We'll run a test query to be sure it's connected
  db.ref('.info/connected').once('value', (snapshot) => {
      if (snapshot.val() === true) {
          console.log('SUCCESS: Connected to Firebase Realtime Database!');
      } else {
          console.log('ERROR: Could not connect to Firebase.');
      }
  });
});

