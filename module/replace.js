var PluginError = require('plugin-error');
var through = require('../library/through');

/**
 * 注册扩展模块
 */

module.exports = function(expr, callback) {

    function bufferContent(file) {

        if (file.isNull()) {
            return;
        }

        if (file.isStream()) {
            throw new PluginError('gulp-webox-replace', 'Streaming not supported');
        }
        
        var code;

        code = file.contents.toString();
        code = code.replace(expr, callback);

        file.contents = Buffer.from(code);
        
        this.push(file);

    }

    return through(bufferContent);

};
