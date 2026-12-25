import {
  randomBytes,
  scrypt as scryptCallback,
  timingSafeEqual,
} from "node:crypto";
import { promisify } from "node:util";
import jwt from "jsonwebtoken";
import User from "../models/User.js";

const scrypt = promisify(scryptCallback);

function publicUser(user) {
  return {
    id: String(user._id),
    name: user.name,
    email: user.email,
    phone: user.phone,
    role: user.role,
    profile: user.profile,
  };
}

function createToken(user) {
  if (!process.env.JWT_SECRET) throw new Error("JWT_SECRET is required");
  return jwt.sign(
    {
      sub: String(user._id),
      version: user.sessionVersion ?? 0,
      role: user.role,
      email: user.email,
      name: user.name,
    },
    process.env.JWT_SECRET,
    { expiresIn: "7d" },
  );
}

export async function hashPassword(password) {
  const salt = randomBytes(16).toString("hex");
  const hash = await scrypt(password, salt, 64);
  return { passwordSalt: salt, passwordHash: hash.toString("hex") };
}

async function matchesPassword(password, user) {
  const candidate = await scrypt(password, user.passwordSalt, 64);
  const stored = Buffer.from(user.passwordHash, "hex");
  return (
    stored.length === candidate.length && timingSafeEqual(stored, candidate)
  );
}

function validPassword(password) {
  return (
    typeof password === "string" &&
    password.length >= 8 &&
    password.length <= 128
  );
}

export async function registerStudent(req, res) {
  try {
    const { fullName, email, phone = "", password } = req.body;
    if (
      typeof fullName !== "string" ||
      fullName.trim().length < 2 ||
      !validPassword(password)
    ) {
      return res
        .status(400)
        .json({
          message: "Enter a valid name and a password of at least 8 characters",
        });
    }
    if (typeof email !== "string" || !/^\S+@\S+\.\S+$/.test(email.trim())) {
      return res.status(400).json({ message: "Enter a valid email address" });
    }

    const normalizedEmail = email.trim().toLowerCase();
    if (await User.exists({ email: normalizedEmail })) {
      return res
        .status(409)
        .json({ message: "An account with this email already exists" });
    }

    const credentials = await hashPassword(password);
    const user = await User.create({
      name: fullName.trim(),
      email: normalizedEmail,
      phone: String(phone).trim(),
      role: "Student",
      ...credentials,
    });
    return res
      .status(201)
      .json({ token: createToken(user), user: publicUser(user) });
  } catch (error) {
    if (error.code === 11000)
      return res
        .status(409)
        .json({ message: "An account with this email already exists" });
    console.error(error);
    return res.status(500).json({ message: "Unable to create the account" });
  }
}

export async function login(req, res) {
  try {
    const { email, password, role } = req.body;
    const user = await User.findOne({
      email: String(email || "")
        .trim()
        .toLowerCase(),
    }).select("+passwordSalt +passwordHash");
    if (!user || user.disabled || !(await matchesPassword(String(password || ""), user))) {
      return res
        .status(401)
        .json({ message: "Email or password is incorrect" });
    }
    if (role && role !== user.role) {
      return res
        .status(403)
        .json({ message: "This account does not have the selected role" });
    }
    return res.json({ token: createToken(user), user: publicUser(user) });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "Unable to sign in" });
  }
}

export function getCurrentUser(req, res) {
  return res.json({ user: publicUser(req.userRecord) });
}

export async function updateCurrentUser(req, res) {
  try {
    const allowed = ["name", "phone"];
    for (const key of allowed) {
      if (req.body[key] !== undefined)
        req.userRecord[key] = String(req.body[key]).trim();
    }
    if (req.body.email !== undefined) {
      const email = String(req.body.email).trim().toLowerCase();
      if (!/^\S+@\S+\.\S+$/.test(email))
        return res.status(400).json({ message: "Enter a valid email address" });
      if (await User.exists({ email, _id: { $ne: req.userRecord._id } })) {
        return res
          .status(409)
          .json({ message: "An account with this email already exists" });
      }
      req.userRecord.email = email;
    }
    if (req.body.profile && typeof req.body.profile === "object") {
      req.userRecord.profile = {
        ...req.userRecord.profile,
        ...req.body.profile,
      };
    }
    await req.userRecord.save();
    return res.json({ user: publicUser(req.userRecord) });
  } catch (error) {
    console.error(error);
    return res.status(400).json({ message: "Unable to update the profile" });
  }
}

export async function changePassword(req, res) {
  try {
    const { currentPassword, newPassword } = req.body;
    if (!validPassword(newPassword)) {
      return res
        .status(400)
        .json({ message: "New password must be at least 8 characters" });
    }
    const user = await User.findById(req.userRecord._id).select(
      "+passwordSalt +passwordHash",
    );
    if (!(await matchesPassword(String(currentPassword || ""), user))) {
      return res.status(400).json({ message: "Current password is incorrect" });
    }
    const credentials = await hashPassword(newPassword);
    user.passwordSalt = credentials.passwordSalt;
    user.passwordHash = credentials.passwordHash;
    await user.save();
    return res.json({ updated: true });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "Unable to change the password" });
  }
}
