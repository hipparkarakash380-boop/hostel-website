const bcrypt = require("bcrypt");

async function createPassword() {

    const password = "Student@123";

    const hash = await bcrypt.hash(password, 10);

    console.log("Password:", password);
    console.log("Password Hash:");
    console.log(hash);
}

createPassword();