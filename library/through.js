const { Transform } = require('node:stream');

function through(write, end) {
    return new Transform({
        objectMode: true,
        transform(file, encoding, callback) {
            try {
                write.call(this, file);
                callback();
            } catch (error) {
                callback(error);
            }
        },
        flush(callback) {
            try {
                if (end) end.call(this);
                callback();
            } catch (error) {
                callback(error);
            }
        }
    });
}

module.exports = through;
module.exports.through = through;
