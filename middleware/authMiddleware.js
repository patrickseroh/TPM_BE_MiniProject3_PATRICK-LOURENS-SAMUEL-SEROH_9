import jwt from "jsonwebtoken"

export function authenticate(req, res, next){
    console.log("AUTH", req.method, req.originalUrl, "| header:", req.headers.authorization?.slice(0, 20));
    const header = req.header.authorization

    if(!header)
        return res.status(401).json({ message: "Authorization header is missing.", code: "TOKEN_MISSING" });

    const [scheme, token] = header.split(" ");
    if (scheme !== "Bearer" || !token)
        return res.status(401).json({ message: "Use the format: Bearer <token>.", code: "TOKEN_MALFORMED" });

    try {
        const payload = jwt.verify(token, process.env.JWT_SECRET);
        req.user = { id: payload.userId };
        next();
    } catch (error) {
        if (error.name === "TokenExpiredError") 
            return res.status(401).json({ message: "Token has expired. Please log in again.", code: "TOKEN_EXPIRED" });
    
        if (error.name === "JsonWebTokenError") 
            return res.status(401).json({ message: "Token is invalid.", code: "TOKEN_INVALID" });
    
        console.error(error);
        res.status(500).json({ message: "Internal server error." });
  }
}