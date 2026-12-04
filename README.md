# Pulse — Real-time Chat

Multi-room chat app with instant messaging over WebSockets.

## Features
- Live messaging with Socket.io (no page refresh, no polling)
- Four rooms (#general, #dev, #design, #random) with instant switching
- Online-users list and "X is typing…" indicator per room
- Last 100 messages per room replayed when you join
- Input sanitising (length limits, whitespace collapse) and XSS-safe rendering (DOM `textContent`, no innerHTML for user text)
- Responsive layout; automated socket test with two simulated users

## Tech stack
Node.js · Express 5 · Socket.io 4 · vanilla JavaScript

## Run
```bash
npm install
npm start      # http://localhost:3001 — open two browser windows to chat with yourself
npm test
```

## Deploy (free)
Render or Railway web service: build `npm install`, start `npm start`. (WebSockets are supported on both.)

## What I'd add next
Persistent history in a database, auth, direct messages, file/image sharing.
