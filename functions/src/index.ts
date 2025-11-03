// This is your final, correct "server.js" file, ready for Firebase.

import * as functions from "firebase-functions";
import * as admin from "firebase-admin";

// --- This fixes the 8 TypeScript errors ---
import express, { Request, Response } from "express";
import cors from "cors";
// --------------------------------------------------

// --- This fixes the "MODULE_NOT_FOUND" error ---
const serviceAccount = require("../firebase-key.json");
// ------------------------------------------------------

// --- IMPORTANT: Your Database URL ---
const DATABASE_URL = "https://nightsafecommute1-default-rtdb.firebaseio.com"; // Paste your same URL here

admin.initializeApp({
  credential: admin.credential.cert(serviceAccount),
  databaseURL: DATABASE_URL,
});

const db = admin.database();

// Create the main "app"
const app = express();
app.use(cors({ origin: true }));

// --- All of your API Endpoints ---

// We add the types: (req: Request, res: Response)
// AND we add the "return" keyword to every response
app.get("/rides/nurse/:id", async (req: Request, res: Response) => {
  try {
    const nurseId = req.params.id;
    const ref = db.ref("Nurses/" + nurseId);
    const snapshot = await ref.once("value");
    if (snapshot.exists()) {
      return res.json(snapshot.val()); // <-- ADDED RETURN
    } else {
      return res.status(404).json({ error: "Nurse not found" }); // <-- ADDED RETURN
    }
  } catch (err) {
    console.error("Database error:", err);
    return res.status(500).json({ error: "Database error" }); // <-- ADDED RETURN
  }
});

app.get("/rides/driver/:id", async (req: Request, res: Response) => {
  try {
    const driverId = req.params.id;
    const ref = db.ref("drivers/" + driverId);
    const snapshot = await ref.once("value");
    if (snapshot.exists()) {
      return res.json(snapshot.val()); // <-- ADDED RETURN
    } else {
      return res.status(404).json({ error: "Driver not found" }); // <-- ADDED RETURN
    }
  } catch (err) {
    console.error("Database error:", err);
    return res.status(500).json({ error: "Database error" }); // <-- ADDED RETURN
  }
});

app.get("/rides/all", async (req: Request, res: Response) => {
  try {
    const nursesSnapshot = await db.ref("Nurses").once("value");
    const driversSnapshot = await db.ref("drivers").once("value");
    const nurses = nursesSnapshot.val();
    const drivers = driversSnapshot.val();
    if (!nurses || !drivers) {
      return res.status(500).json({ error: "DB not populated" });
    }
    const nurse1 = nurses[Object.keys(nurses)[0]];
    const nurse2 = nurses[Object.keys(nurses)[1]];
    const driver1 = drivers[Object.keys(drivers)[0]];
    const driver2 = drivers[Object.keys(drivers)[1]];
    
    // --- THIS WAS THE LINE FROM YOUR ERROR ---
    return res.json([ // <-- ADDED RETURN
      { rideId: "ride_abc", nurseName: nurse1.name, driverName: driver1.name },
      { rideId: "ride_def", nurseName: nurse2.name, driverName: driver2.name },
    ]);

  } catch (err) {
    console.error("Database error:", err);
    return res.status(500).json({ error: "Database error" }); // <-- ADDED RETURN
  }
});

// --- This is the magic line ---
export const api = functions.https.onRequest(app);

