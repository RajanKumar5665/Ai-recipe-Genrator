import jwt from "jsonwebtoken";

export const isAtuhenticated = (req, res, next) => {
      try {
            const token = req.headers.authorization?.split(" ")[1];

            if (!token) {
                  return res.status(401).json({
                        success: false,
                        message: "User not authenticated",
                  });
            }

            const decoded = jwt.verify(token, process.env.JWT_SECRET);
            if(!decoded) {
                  return res.status(401).json({
                        success: false,
                        message: "Invalid token",
                  });
            }

            req.user = { id: decoded.id, _id: decoded.id };
            next();

      } catch (error) {
            return res.status(401).json({
                  success: false,
                  message: "Invalid token",
            });
      }
}