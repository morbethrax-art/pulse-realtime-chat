// Pulse — real-time multi-room chat (Express + Socket.io)
const path = require("node:path");
const http = require("node:http");
const express = require("express");
const { Server } = require("socket.io");

const ROOMS = ["general", "dev", "design", "random"];
const HISTORY = 100;

function createServer() {
  const app = express();
  app.use(express.static(path.join(__dirname, "public")));
  app.get("/api/rooms", (_req, res) => res.json(ROOMS));

  const server = http.createServer(app);
  const io = new Server(server);

  const history = Object.fromEntries(ROOMS.map((r) => [r, []]));
  const users = new Map(); // socket.id -> { name, room, color }
  const palette = ["#7c5cff", "#22d3a6", "#f5b544", "#4ea1ff", "#ff5c7a", "#c084fc", "#34d399"];

  const online = (room) =>
    [...users.values()].filter((u) => u.room === room).map(({ name, color }) => ({ name, color }));

  const clean = (s, max) => String(s ?? "").replace(/\s+/g, " ").trim().slice(0, max);

  io.on("connection", (socket) => {
    socket.on("join", ({ name, room }, ack) => {
      name = clean(name, 24);
      if (!name || !ROOMS.includes(room)) return ack?.({ error: "Pick a name and a valid room" });
      const prev = users.get(socket.id);
      if (prev) {
        socket.leave(prev.room);
        io.to(prev.room).emit("system", `${prev.name} left #${prev.room}`);
        io.to(prev.room).emit("online", online(prev.room).filter((u) => u.name !== prev.name));
      }
      const color = palette[[...name].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7) % palette.length];
      users.set(socket.id, { name, room, color });
      socket.join(room);
      ack?.({ ok: true, history: history[room], color });
      socket.to(room).emit("system", `${name} joined #${room}`);
      io.to(room).emit("online", online(room));
    });

    socket.on("message", (text, ack) => {
      const u = users.get(socket.id);
      text = clean(text, 1000);
      if (!u || !text) return ack?.({ error: "Not sent" });
      const msg = { id: Date.now() + Math.random(), name: u.name, color: u.color, text, at: new Date().toISOString() };
      const h = history[u.room];
      h.push(msg);
      if (h.length > HISTORY) h.shift();
      io.to(u.room).emit("message", msg);
      ack?.({ ok: true });
    });

    socket.on("typing", (isTyping) => {
      const u = users.get(socket.id);
      if (u) socket.to(u.room).emit("typing", { name: u.name, isTyping: !!isTyping });
    });

    socket.on("disconnect", () => {
      const u = users.get(socket.id);
      if (!u) return;
      users.delete(socket.id);
      io.to(u.room).emit("system", `${u.name} left #${u.room}`);
      io.to(u.room).emit("online", online(u.room));
    });
  });

  return server;
}

if (require.main === module) {
  const port = process.env.PORT || 3001;
  createServer().listen(port, () => console.log(`Pulse chat on http://localhost:${port}`));
}

module.exports = { createServer };
