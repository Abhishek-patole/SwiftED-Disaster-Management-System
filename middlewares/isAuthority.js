

function isAuthority(req, res, next) {
    // Assuming req.user is set after authentication and contains the user's role
    if (req.user && req.user.role === 'AUTHORITY') {
        return next();
    } else {
        return res.status(403).json({ message: 'Access denied. Only authorities allowed.' });
    }
}

module.exports = {
    isAuthority,
}