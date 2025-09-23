const express = require("express");
const cors = require("cors");
const config = require("dotenv/config");
const pkg = require("livekit-server-sdk");
const API_KEY = process.env.LIVEKIT_API_KEY;
const API_SECRET = process.env.LIVEKIT_API_SECRET;

const { AccessToken } = pkg;

const app = express();
app.use(cors());

app.get("/get-token", async (req, res) => {
  try {
    const roomName = "chatbot-room";
    const participantName = "user-" + Math.floor(Math.random() * 1000);

    const at = new AccessToken(
      API_KEY,
      API_SECRET,
      { identity: participantName }
    );

    console.log("at", at);
    at.addGrant({ roomJoin: true, room: roomName });

    // must CALL the function
    const jwt = await at.toJwt();
    console.log("jwt", jwt);

    res.json({ token: jwt });
  } catch (err) {
    console.error("Error generating token:", err);
    res.status(500).json({ error: "Token generation failed" });
  }
});

app.listen(3001, () => console.log("Token server running on :3001"));

/* const express = require("express");
const cors = require("cors");
const AccessToken = require("livekit-server-sdk")

const app = express();
app.use(cors());

app.get("/get-token", (req, res) => {
  const roomName = "chatbot-room"; // your bot’s room
  const participantName = "user-" + Math.floor(Math.random() * 1000);

  const at = new AccessToken(process.env.LIVEKIT_API_KEY, process.env.LIVEKIT_API_SECRET, {
    identity: participantName,
  });
  at.addGrant({ room: roomName, roomJoin: true });

  res.json({ token: at.toJwt() });
});

app.listen(3001, () => console.log("Token server running on :3001"));
 */