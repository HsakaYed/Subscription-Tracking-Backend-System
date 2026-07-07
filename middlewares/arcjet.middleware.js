import aj from "../config/arcjet.js";

const arcjetMiddleware = async (req, res, next) => {
    try {
        /* deduct one toke from the bucket */
        const decision = await aj.protect(req,
            /* deduct one token from the bucket */
            { requested: 1 });

        if (decision.isDenied()) {
            if (decision.reason.isRateLimit()) {
                return res.status(429).json({
                    error: 'Rate limit exceeded'
                });
            }

            if (decision.reason.isBot()) {
                return res.status(403).json({
                    error: 'Bot detected'
                });
            }

            return res.status(403).json({
                error: 'Access Denied'
            })
        }

        next();
    }
    catch (error) {
        console.log(`Arcjet Middleware Error: ${error.message}`);
        next(error);
    }
}

export default arcjetMiddleware;