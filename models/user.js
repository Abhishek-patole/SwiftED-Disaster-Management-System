const {Schema,model} = require('mongoose');
const { createHmac, randomBytes } = require("node:crypto");
const { createTokenForUser , } = require("../services/authentication")

const userSchema = new Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true
  },
  salt: {
    type: String,        
},
password: {
    type: String,
    required: true,
},
  role: {
    type: String,
    enum: ['USER', 'AUTHORITY'], // Role can be either 'user' or 'authority'
    default: 'USER'
  },
  phone: {
    type: String,
    required: true,
    trim: true
  },
  location: {
    type: {
      lat: { type: Number },
      lng: { type: Number }
    },
    default: null
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
},{timestamps: true});


userSchema.pre("save", function (next) {
    const user = this;

    // If the password is not modified, skip hashing
    if (!user.isModified("password")) return ;

    // Correct the salt generation and hashing
    const salt = randomBytes(16).toString(); // Generate a 16-byte hex salt
    const hashedPassword = createHmac("sha256", salt)
        .update(user.password)
        .digest("hex");

    // Save the salt and the hashed password to the user document
    this.salt = salt;
    this.password = hashedPassword;

    next();
});

userSchema.static('matchPasswordAndGenerateToken', async function (email, password) {
    const user = await this.findOne({ email });
    if (!user) throw new Error("User not found");

    const salt = user.salt;
    const hashedPassword = user.password;

    // Hash the user-provided password with the stored salt
    const userProvidedHash = createHmac("sha256", salt)
        .update(password)  // Hash the raw password from the request, not the stored one
        .digest("hex");

    // Compare the hashed user input with the stored hashed password
    if (hashedPassword !== userProvidedHash) throw new Error("Incorrect Password");

    const token = createTokenForUser(user);
    return token;
});


const User = model('User', userSchema);
module.exports = User;
