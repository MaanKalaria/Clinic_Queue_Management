function isAuthenticated(req, res, next) {
    if (req.session && req.session.user && req.session.token) {
        return next();
    }
    res.redirect('/login');
}

function isRole(roles) {
    return (req, res, next) => {
        if (!req.session.user) {
            return res.redirect('/login');
        }
        if (roles.includes(req.session.user.role)) {
            return next();
        }
        res.status(403).render('error', { 
            message: 'Access denied',
            user: req.session.user 
        });
    };
}

module.exports = { isAuthenticated, isRole };