const jwt = require('jsonwebtoken');
const rateLimitBuckets = new Map();

exports.verifyToken = (req, res, next) => {
    const Token = req.headers['authorization'];

    if (!Token) {
        return res.status(401).json({
            error: {
                code: 'Unauthorized',
                message: 'Token Not Found',
            },
        });
    }

    try {
        const decodedToken = jwt.verify(Token.replace(/^Bearer\s+/i, ''), process.env.JWT_SECRET);
        req.user = decodedToken;
        if (req.user) {
            next();
        }
    } catch (err) {
        return res.status(401).json({
            error: {
                code: 'Internal Server Error',
                message: 'Token Verification Failed',
            },
        });
    }
};

exports.RateLimit = async (req, res, next) => {
    const key = req.ip || req.socket.remoteAddress || 'unknown';
    const now = Date.now();
    const bucket = rateLimitBuckets.get(key);
    const count = bucket && now < bucket.resetAt ? bucket.count + 1 : 1;

    rateLimitBuckets.set(key, {
        count,
        resetAt: bucket && now < bucket.resetAt ? bucket.resetAt : now + 60_000,
    });

    if (rateLimitBuckets.size > 10_000) {
        for (const [ip, entry] of rateLimitBuckets) {
            if (now >= entry.resetAt) rateLimitBuckets.delete(ip);
        }
    }

    if (count > 10) {
        return res.status(429).json({
            code: {
                error: 'Too Many Requests',
                message: 'Please Try Again After Some Time',
            },
        });
    }

    return next();
};
