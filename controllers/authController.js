import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { prisma } from "../lib/prisma.js";
import { sendWelcomeEmail } from "../lib/mailer.js";

const SALT_ROUNDS = 10;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function register(req, res) {
    try {
        const email =
        typeof req.body?.email === "string" ? req.body.email.trim().toLowerCase() : "";
        const password = req.body?.password;

        if (!EMAIL_REGEX.test(email) || email.length > 255) 
            return res.status(400).json({ message: "A valid email is required." });

        if ( typeof password !== "string" || password.length < 8 || password.length > 72) 
            return res.status(400).json({ message: "Password must be 8-72 characters." });
        

        const existing = await prisma.user.findUnique({ where: { email } });
        if (existing) return res.status(409).json({ message: "Email is already registered." });
        

        const hashed = await bcrypt.hash(password, SALT_ROUNDS);
        const user = await prisma.user.create({
            data: { email, password: hashed },
            select: { id: true, email: true, createdAt: true },
        });

        sendWelcomeEmail(user.email).catch((e) => console.error("Mail error:", e));
        res.status(201).json(user);
    } catch (error) {
        if (error.code === "P2002") return res.status(409).json({ message: "Email is already registered." });
        
        console.error(error);
        res.status(500).json({ message: "Internal server error." });
    }
}

export async function login(req, res) {
    try {
        const email = typeof req.body?.email === "string" ? req.body.email.trim().toLowerCase() : "";
        const password = req.body?.password;

        if (!email || typeof password !== "string" || !password)
            return res.status(400).json({ message: "Email and password are required." });
        

        const user = await prisma.user.findUnique({ where: { email } });
        const ok = user && (await bcrypt.compare(password, user.password));
        if (!ok) return res.status(401).json({ message: "Invalid email or password." });
        

        const token = jwt.sign({ userId: user.id }, process.env.JWT_SECRET, {
            expiresIn: process.env.JWT_EXPIRES_IN || "1h",
        });

        res.status(200).json({ token, user: { id: user.id, email: user.email } });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Internal server error." });
    }
}


export async function me(req, res) {
    try {
        const user = await prisma.user.findUnique({
        where: { id: req.user.id },
        select: { id: true, email: true, createdAt: true }});

        if (!user) return res.status(401).json({ message: "User no longer exists.", code: "USER_NOT_FOUND" });
        res.status(200).json(user);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Internal server error." });
    }
}