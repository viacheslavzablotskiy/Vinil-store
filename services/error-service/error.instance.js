class HttpError extends Error {
    constructor(message, status) {
        super(message);
        this.status = status;

        Object.setPrototypeOf(this, HttpError.prototype);
    }
}

module.exports = HttpError;
