const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken"); // 1. JWT Import kiya
const pool = require("../config/db");

const login = async (req, res) => {
    try {
        const { username, password } = req.body;

        // Validation
        if (!username || !password) {
            return res.status(400).json({
                success: false,
                message: "Username and Password are required."
            });
        }

        // Username clean
        const cleanUsername = username.trim().toLowerCase();
        const cleanPassword = password.trim();

        // User Find
        const result = await pool.query(
            `SELECT
                li.pk_userid,
                li.v_username,
                li.v_password,
                li.fk_roleid,
                li.fk_commonuserid,
                rl.v_rolename
            FROM tbl_logininformation li
            LEFT JOIN tbl_role_m rl
                ON rl.pk_role_m = li.fk_roleid
            WHERE LOWER(TRIM(li.v_username)) = $1
            LIMIT 1`,
            [cleanUsername]
        );

        // User Not Found
        if (result.rows.length === 0) {
            return res.status(401).json({
                success: false,
                message: "Username or Password is Incorrect!"
            });
        }

        const user = result.rows[0];

        // Password Compare
        const isMatch = await bcrypt.compare(cleanPassword, user.v_password);

        if (!isMatch) {
            return res.status(401).json({
                success: false,
                message: "Username or Password is Incorrect!"
            });
        }

        // ==========================================
        // 2. JWT Token Generate Karna (NAYA LOGIC)
        // ==========================================
        // Payload mein hum user ki zaroori details daalte hain taaki baad mein pehchan sakein
        const tokenPayload = {
            userid: user.pk_userid,
            commonuserid: user.fk_commonuserid,
            role: user.v_rolename
        };

        // Token ko ek "Secret Key" se sign karte hain. (Real app mein ise .env mein rakhein)
        const jwtSecretKey = process.env.JWT_SECRET || "MY_SUPER_SECRET_KEY_123";

        const token = jwt.sign(tokenPayload, jwtSecretKey, {
            expiresIn: "8h" // Session 8 ghante mein expire ho jayega
        });
        // ==========================================

        // Login Success
        return res.json({
            success: true,
            message: "Login successful",
            user: {
                userid: user.pk_userid,
                commonuserid: user.fk_commonuserid,
                username: user.v_username,
                roleid: user.fk_roleid,
                role: user.v_rolename
            },
            token: token // 3. Token ko frontend ko bhej diya
        });

    } catch (err) {
        console.log("========== LOGIN ERROR ==========");
        console.log("Message :", err.message);
        console.log("Code    :", err.code);
        console.log("================================");

        return res.status(500).json({
            success: false,
            message: "Internal Server Error"
        });
    }
};

module.exports = { login };