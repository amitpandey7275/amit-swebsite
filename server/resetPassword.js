
require("dotenv").config();

const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const readline = require("readline");
const User = require("./models/user");

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

async function resetPassword() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("MongoDB connected");

    rl.question("Enter admin email: ", async (email) => {
      rl.question("ATPY7275: ", async (password) => {
        try {
          if (!password || password.length < 8) {
            console.log("Password must be at least 8 characters.");
            return;
          }

          const hashedPassword = await bcrypt.hash(password, 10);

          const user = await User.findOneAndUpdate(
            { email: email.trim().toLowerCase(), role: "admin" },
            { password: hashedPassword },
            { new: true }
          );

          if (user) {
            console.log("Admin password updated successfully!");
          } else {
            console.log("Admin account not found.");
          }
        } catch (error) {
          console.log("Error:", error.message);
        } finally {
          rl.close();
          await mongoose.disconnect();
        }
      });
    });
  } catch (error) {
    console.log("Database error:", error.message);
    rl.close();
  }
}

resetPassword();
