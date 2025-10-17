import express from "express";
import webpush from "web-push";
import bodyParser from "body-parser";
import cors from "cors";
import fs from "fs";
import https from "https";
import dotenv from "dotenv";

dotenv.config();
const app = express();
app.use(cors());
app.use(bodyParser.json());
app.use(express.static("public"));

const PORT = process.env.PORT || 3000;
const EMAIL = process.env.EMAIL || "www7@gmx.de";

// VAPID Keys aus vapid.json laden
const vapid = JSON.parse(fs.readFileSync("./vapid.json", "utf8"));
webpush.setVapidDetails(`mailto:${EMAIL}`, vapid.publicKey, vapid.privateKey);

let subscriptions = [];

app.get("/vapidPublicKey", (req, res) => res.send(vapid.publicKey));
app.post("/subscribe", (req, res) => { subscriptions.push(req.body); res.status(201).json({}); });
app.post("/sendNotification", async (req, res) => {
  const payload = JSON.stringify({ title: "Hallo von deinem HTTPS-Server 👋", body: "Dies ist eine echte Push-Nachricht über sichere Verbindung!" });
  await Promise.all(subscriptions.map(sub => webpush.sendNotification(sub, payload).catch(err => console.error(err))));
  res.status(200).json({ message: "Push-Nachrichten gesendet" });
});

const sslOptions = { key: fs.readFileSync("./certs/key.pem"), cert: fs.readFileSync("./certs/cert.pem") };
https.createServer(sslOptions, app).listen(PORT, () => console.log(`🚀 HTTPS Server läuft auf https://localhost:${PORT}`));