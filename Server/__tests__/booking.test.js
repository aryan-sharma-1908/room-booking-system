require("dotenv").config();
const request = require("supertest");
const mongoose = require("mongoose");
const app = require("../src/app");
const Room = require("../src/models/Room");
const User = require("../src/models/User");
const Booking = require("../src/models/Booking");

let token, room;
const day = new Date(Date.now() + 2 * 24 * 60 * 60 * 1000).toLocaleDateString(
  "en-CA",
  { timeZone: "Asia/Kolkata" },
);
const at = (t) => `${day}T${t}:00+05:30`;

const book = (start, end, body = {}) =>
  request(app)
    .post("/api/bookings")
    .set("Authorization", `Bearer ${token}`)
    .send({
      room: room._id,
      title: "Test",
      start: at(start),
      end: at(end),
      ...body,
    });

beforeAll(async () => {
  await Promise.all([
    User.deleteMany(),
    Room.deleteMany(),
    Booking.deleteMany(),
  ]);
  await Booking.init(); // make sure the unique index exists
  room = await Room.create({ name: "Test Room", capacity: 5 });
  await request(app)
    .post("/api/auth/register")
    .send({ name: "Tester", email: "tester@test.com", password: "Test@12345" });
  const res = await request(app)
    .post("/api/auth/login")
    .send({ email: "tester@test.com", password: "Test@12345" });
  token = res.body.token;
});

test('rooms require login', async () => {
  expect((await request(app).get('/api/rooms')).status).toBe(401)
})

test('rejects a 100-character password', async () => {
  const res = await request(app).post('/api/auth/register')
    .send({ name: 'Long', email: 'long@test.com', password: 'a'.repeat(100) })
  expect(res.status).toBe(400)
})

test("rejects booking without login", async () => {
  const res = await request(app).post("/api/bookings").send({});
  expect(res.status).toBe(401);
});

test("creates a booking", async () => {
  expect((await book("10:00", "11:00")).status).toBe(201);
});

test("rejects the same time slot", async () => {
  expect((await book("10:00", "11:00")).status).toBe(409);
});

test("rejects an overlapping booking", async () => {
  expect((await book("10:30", "11:30")).status).toBe(409);
});

test("allows a back-to-back booking", async () => {
  expect((await book("11:00", "12:00")).status).toBe(201);
});

test("rejects end time before start time", async () => {
  expect((await book("14:00", "13:00")).status).toBe(400);
});

test("cancelling frees the slot", async () => {
  const mine = await request(app)
    .get("/api/bookings/mine")
    .set("Authorization", `Bearer ${token}`);
  const first = mine.body.find((b) => b.status === "active");
  const cancel = await request(app)
    .patch(`/api/bookings/${first._id}/cancel`)
    .set("Authorization", `Bearer ${token}`);
  expect(cancel.status).toBe(200);
  expect((await book("10:00", "11:00")).status).toBe(201);
});
