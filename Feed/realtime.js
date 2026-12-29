const subscribers = new Set();

const publishFeedUpdate = (type, postID, userID = null, senderID = null) => {
    const event = `data: ${JSON.stringify({ type, postID, userID, senderID, timestamp: Date.now() })}\n\n`;

    for (const response of subscribers) {
        try {
            response.write(event);
        } catch {
            subscribers.delete(response);
        }
    }
};

const subscribeToFeedUpdates = (req, res) => {
    res.status(200);
    res.set({
        'Content-Type': 'text/event-stream',
        'Cache-Control': 'no-cache, no-transform',
        Connection: 'keep-alive',
        'X-Accel-Buffering': 'no',
    });
    res.flushHeaders?.();
    res.write(`data: ${JSON.stringify({ type: 'connected', timestamp: Date.now() })}\n\n`);
    subscribers.add(res);

    const heartbeat = setInterval(() => {
        if (res.destroyed) {
            clearInterval(heartbeat);
            subscribers.delete(res);
            return;
        }
        try {
            res.write(': keep-alive\n\n');
        } catch {
            clearInterval(heartbeat);
            subscribers.delete(res);
        }
    }, 20_000);

    req.on('close', () => {
        clearInterval(heartbeat);
        subscribers.delete(res);
    });
};

module.exports = { publishFeedUpdate, subscribeToFeedUpdates };
