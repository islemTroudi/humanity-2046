// Serveur de signalisation minimal compatible y-webrtc.
// Rôle : mettre les pairs en relation (échange d'offres/réponses SDP et candidats ICE).
// Il ne stocke rien et ne voit jamais les données applicatives (elles passent en WebRTC).
const http = require("http");
const { WebSocketServer } = require("ws");

const PORT = process.env.PORT || 4444;
const topics = new Map(); // nom de salle -> Set de connexions

const server = http.createServer((req, res) => {
  // Endpoint de santé (utile pour Render et pour "réveiller" le service avant la démo)
  res.writeHead(200, { "Content-Type": "text/plain" });
  res.end("signaling ok");
});

const wss = new WebSocketServer({ noServer: true });
server.on("upgrade", (req, socket, head) => {
  wss.handleUpgrade(req, socket, head, (ws) => wss.emit("connection", ws, req));
});

const send = (conn, msg) => {
  if (conn.readyState !== 1) return conn.close();
  try { conn.send(JSON.stringify(msg)); } catch { conn.close(); }
};

wss.on("connection", (conn) => {
  const subscribed = new Set();
  let alive = true;

  const ping = setInterval(() => {
    if (!alive) { conn.terminate(); return clearInterval(ping); }
    alive = false;
    try { conn.ping(); } catch { conn.terminate(); }
  }, 30000);
  conn.on("pong", () => { alive = true; });

  conn.on("close", () => {
    clearInterval(ping);
    subscribed.forEach((t) => {
      const subs = topics.get(t);
      if (!subs) return;
      subs.delete(conn);
      if (subs.size === 0) topics.delete(t);
    });
    subscribed.clear();
  });

  conn.on("message", (raw) => {
    let msg;
    try { msg = JSON.parse(raw.toString()); } catch { return; }
    if (!msg || !msg.type) return;

    switch (msg.type) {
      case "subscribe":
        (msg.topics || []).forEach((t) => {
          if (typeof t !== "string") return;
          if (!topics.has(t)) topics.set(t, new Set());
          topics.get(t).add(conn);
          subscribed.add(t);
        });
        break;
      case "unsubscribe":
        (msg.topics || []).forEach((t) => {
          const subs = topics.get(t);
          if (subs) subs.delete(conn);
          subscribed.delete(t);
        });
        break;
      case "publish":
        if (msg.topic) {
          const receivers = topics.get(msg.topic);
          if (receivers) {
            msg.clients = receivers.size;
            receivers.forEach((r) => send(r, msg));
          }
        }
        break;
      case "ping":
        send(conn, { type: "pong" });
        break;
    }
  });
});

server.listen(PORT, () => console.log(`Signaling server on :${PORT}`));
