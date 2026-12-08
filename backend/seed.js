require("dotenv").config();
const mongoose = require("mongoose");
const bcrypt = require("bcrypt");
const Doctor = require("./models/Doctor");
const User = require("./models/User");

async function seedDatabase() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("Connected to MongoDB for seeding...");

    const doctorCount = await Doctor.countDocuments();
    if (doctorCount === 0) {
      await Doctor.insertMany([
        {
          name: "Dr. Asha Patel",
          specialization: "General Physician",
          consultationFee: 500,
          isAvailable: true,
        },
        {
          name: "Dr. Rohan Mehta",
          specialization: "Cardiologist",
          consultationFee: 800,
          isAvailable: true,
        },
        {
          name: "Dr. Priya Shah",
          specialization: "Dermatologist",
          consultationFee: 600,
          isAvailable: false,
        },
      ]);
      console.log("Seeded 3 doctors (1 unavailable).");
    } else {
      await Doctor.updateOne(
        { name: "Dr. Priya Shah" },
        { $set: { isAvailable: false } }
      );
      console.log("Doctors already present; ensured Dr. Priya Shah isAvailable: false.");
    }

    const existingDoctorUser = await User.findOne({
      email: "doctor@medislot.com",
    });
    if (!existingDoctorUser) {
      const hashedPassword = await bcrypt.hash("doctor123", 10);
      await User.create({
        name: "Dr. Asha Patel",
        email: "doctor@medislot.com",
        password: hashedPassword,
        phone: "9876543210",
        role: "doctor",
      });
      console.log("Seeded doctor login: doctor@medislot.com / doctor123");
    }

    console.log("Seeding complete.");
    process.exit(0);
  } catch (error) {
    console.error("Seed error:", error.message);
    process.exit(1);
  }
}

seedDatabase();
