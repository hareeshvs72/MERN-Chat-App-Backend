const express = require("express");
const cors = require("cors");
require("dotenv").config();
require("./DB/connection");

const http = require("http");
const { Server } = require("socket.io");
const router = require("./Routers/router");

const app = express();
const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: "*",
  },
});

/**
 * onlineUsers structure:
 * Map<userId, Set<socketId>>
 */
const onlineUsers = new Map();

io.on("connection", (socket) => {
  console.log("🟢 Socket connected:", socket.id);

  /* ================= USER ONLINE ================= */
  socket.on("userOnline", (userId) => {
    if (!onlineUsers.has(userId)) {
      onlineUsers.set(userId, new Set());
    }

    onlineUsers.get(userId).add(socket.id);

    console.log("🟢 Online users:", Array.from(onlineUsers.keys()));

    io.emit("onlineUsers", Array.from(onlineUsers.keys()));
  });

  /* ================= SEND MESSAGE ================= */
  socket.on("sendMessage", (message) => {
    const receiverSockets = onlineUsers.get(message.receiverId);
    const senderSockets = onlineUsers.get(message.senderId);

    // 🔹 receiver gets message + unseen
    if (receiverSockets) {
      receiverSockets.forEach((sockId) => {
        io.to(sockId).emit("receiveMessage", message);
        io.to(sockId).emit("sidebarUpdate", {
          userId: message.senderId,
          message,
          increaseUnseen: true,
        });
      });
    }

    // 🔹 sender gets sidebar update ONLY (no unseen)
    if (senderSockets) {
      senderSockets.forEach((sockId) => {
        io.to(sockId).emit("sidebarUpdate", {
          userId: message.receiverId,
          message,
          increaseUnseen: false,
        });
      });
    }
  });

  /* ================= DISCONNECT ================= */
  socket.on("disconnect", () => {
    console.log("🔴 Socket disconnected:", socket.id);

    for (const [userId, sockets] of onlineUsers.entries()) {
      sockets.delete(socket.id);

      // remove user if no sockets left
      if (sockets.size === 0) {
        onlineUsers.delete(userId);
      }
    }

    console.log("🟢 Remaining online users:", Array.from(onlineUsers.keys()));
    io.emit("onlineUsers", Array.from(onlineUsers.keys()));
  });
});

/* ================= EXPRESS ================= */
app.use(cors());
app.use(express.json());
app.use(router);

const PORT = 3000;
server.listen(PORT, () => {
  console.log("🚀 Server running on port", PORT);
});

app.get("/", (req, res) => {
  res.send("<h1>Server is running</h1>");
});
