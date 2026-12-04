const { test } = require("node:test");
const assert = require("node:assert");
const { io } = require("socket.io-client");
const { createServer } = require("../server");

test("two users exchange messages in a room", async () => {
  const server = createServer().listen(0);
  const url = `http://localhost:${server.address().port}`;
  const a = io(url), b = io(url);
  try {
    assert.ok((await a.emitWithAck("join", { name: "Asha", room: "dev" })).ok);
    assert.ok((await b.emitWithAck("join", { name: "Ben", room: "dev" })).ok);
    const got = new Promise((r) => b.on("message", r));
    await a.emitWithAck("message", "  hello   world ");
    const m = await got;
    assert.equal(m.text, "hello world");
    assert.equal(m.name, "Asha");
    assert.ok((await a.emitWithAck("join", { name: "", room: "dev" })).error);
  } finally { a.close(); b.close(); server.close(); }
});
