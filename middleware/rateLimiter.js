import rateLimit from "express-rate-limit";

export const authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000, 
    limit: Number(process.env.AUTH_RATE_LIMIT_MAX) || 10,
    standardHeaders: true, 
    legacyHeaders: false,
    handler: (req, res) => {
        res.status(429).json({
            message: "Too many attempts. Please try again in 15 minutes.",
            code: "RATE_LIMITED",
        });
    }
});