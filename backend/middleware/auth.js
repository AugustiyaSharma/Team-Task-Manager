export const checkAuth = (req, res, next) => {
    if (!req.session || !req.session.user) {
        return res.status(401).json({ message: 'Unauthorized. Please login.' });
    }
    next();
};

export const requireRole = (role) => {
    return (req, res, next) => {
        if (!req.session || !req.session.user) {
            return res.status(401).json({ message: 'Unauthorized' });
        }

        if (req.session.user.role !== role && role !== 'any') {
            return res.status(403).json({ message: 'Forbidden. Insufficient permissions.' });
        }

        next();
    };
};

export const errorHandler = (err, req, res, next) => {
    console.error('Error:', err.message);

    const status = err.status || 500;
    const message = err.message || 'Internal Server Error';

    res.status(status).json({
        error: message,
        status,
    });
};
