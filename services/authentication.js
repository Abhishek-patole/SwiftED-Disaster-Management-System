const JWT = require("jsonwebtoken")

const secret = "$uperman@234";

function createTokenForUser( user){
    const payload ={
        _id : user._id,
        email : user.email,
        role : user.role,
        name: user.name,   // Include name in the token
        phone: user.phone
    }
    const token = JWT.sign(payload, secret);
    return token;
}

function validateToken(token){
    const payload = JWT.verify(token, secret);
    return payload;
}

module.exports = {
    createTokenForUser,
    validateToken,
}