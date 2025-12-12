const jwt = require("jsonwebtoken");
const axios = require("axios");

exports.protect = async (req, res, next) => {
  try {
    const token = req.cookies.token;

    if (!token) {
      return res.status(401).json({ message: "Not authorized, no token" });
    }

    // Verify token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // Fetch user from auth service
    try {
      const response = await axios.get(
        `${process.env.AUTH_SERVICE_URL}/api/auth/me`,
        {
          headers: {
            Cookie: `token=${token}`,
          },
        }
      );

      req.user = {
        id: decoded.id,
        role: decoded.role,
        ...response.data.user,
      };

      next();
    } catch (error) {
      return res.status(401).json({ message: "User not found" });
    }
  } catch (error) {
    console.error("Auth error:", error);
    res.status(401).json({ message: "Not authorized, invalid token" });
  }
};

exports.authorize = (...roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      const roleList = roles.join(" or ");
      return res.status(403).json({
        message: `Access denied. Only ${roleList} can perform this action. You are logged in as ${req.user.role}.`,
      });
    }
    next();
  };
};
