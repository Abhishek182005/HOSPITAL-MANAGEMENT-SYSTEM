require("dotenv").config({
  path: require("path").join(__dirname, "../../.env"),
});
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const User = require("../models/User");

const connectDB = async () => {
  await mongoose.connect(process.env.MONGO_URI);
  console.log("✅ MongoDB Connected");
};

const seedUsers = [
  {
    name: "Admin User",
    email: "admin@hospital.com",
    password: "password123",
    role: "admin",
    phone: "+91 9000000001",
    isActive: true,
  },
  {
    name: "Dr. Sarah Johnson",
    email: "doctor@hospital.com",
    password: "password123",
    role: "doctor",
    phone: "+91 9000000002",
    isActive: true,
  },
  {
    name: "Staff Member",
    email: "staff@hospital.com",
    password: "password123",
    role: "staff",
    phone: "+91 9000000003",
    isActive: true,
  },
  {
    name: "Patient User",
    email: "patient@hospital.com",
    password: "password123",
    role: "patient",
    phone: "+91 9000000004",
    isActive: true,
  },
];

const run = async () => {
  try {
    await connectDB();

    for (const userData of seedUsers) {
      const existing = await User.findOne({ email: userData.email });
      if (existing) {
        console.log(`⏭  Skipped (already exists): ${userData.email}`);
        continue;
      }
      await User.create(userData); // pre-save hook hashes password
      console.log(`✅ Created: ${userData.role.padEnd(8)} → ${userData.email}`);
    }

    console.log("\n🎉 Seed complete! Demo credentials:");
    console.log("   admin@hospital.com   / password123");
    console.log("   doctor@hospital.com  / password123");
    console.log("   staff@hospital.com   / password123");
    console.log("   patient@hospital.com / password123");
  } catch (err) {
    console.error("❌ Seed failed:", err.message);
    process.exit(1);
  } finally {
    await mongoose.disconnect();
    process.exit(0);
  }
};

run();
