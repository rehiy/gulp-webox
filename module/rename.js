var PluginError = require('plugin-error');
var through = require('../library/through');

/**
 * 注册扩展模块
 */

module.exports = function(name, callback) {

    function bufferContent(file) {

        if (file.isNull()) {
            return;
        }

        if (file.isStream()) {
            throw new PluginError('gulp-webox-rename', 'Streaming not supported');
        }

        file.path = file.path.replace(/[^\/\\]+$/, name);
        
        this.push(file);

    }

    return through(bufferContent);

};
