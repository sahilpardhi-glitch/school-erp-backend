const bcrypt = require("bcryptjs");

// "mukund123" ko encrypt (hash) karne ke liye code:
bcrypt.hash("mukund123", 10).then(hash => {
    console.log("mukund123 ki Encrypted Value (Hash) ye hai:");
    console.log(hash);
});