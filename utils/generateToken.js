const jwt = require("jsonwebtoken");
const { getJwtSecret } = require("./jwtSecret");

const generateToken = (user) => {
  return jwt.sign(
    { userId: user._id, role: user.user_role },
    getJwtSecret(),
    { expiresIn: "3h" },
  );
};

module.exports = generateToken;
