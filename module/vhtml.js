var fs      = require('fs');
var path    = require('path');
var PluginError = require('plugin-error');
var EOL = require('node:os').EOL;
var through = require('../library/through');

var asset = {
    template1 : readFile('../asset/vhtml/template.1'),
    template2 : readFile('../asset/vhtml/template.2')
};

/**
 * 获取文件内容
 */

function readFile(name, dirname) {
    dirname = dirname || __dirname;
    return fs.readFileSync(path.join(dirname, name), 'utf-8').toString();
}

/**
 * 创建错误信息
 */

function pluginError(message) {
    return new PluginError('gulp-xmerge-vhtml', message);
}

/**
 * 注册扩展模块
 */

module.exports = function(option) {

    option = option || {};

    if (typeof option.newline !== 'string') {
        option.newline = EOL;
    }

    var first, cache = [];

    function bufferContent(file) {

        if (file.isNull()) {
            return;
        }

        if (file.isStream()) {
            throw pluginError('Streaming not supported');
        }

        //首次运行时设定
        first || (first = file);

        //应用到注册模板
        var code = asset.template1
            .replace('{{name}}', file.relative.replace(/\\/g, '/'))
            .replace('{{content}}', function() {
                var t = file.contents.toString();
                return t.replace(/[\r\n]+\s*/g, ' ').replace(/'/g, '\\\'');
            })
        ;

        //保存到内容列表
        cache.push(code);

    }

    function endStream() {

        if (!first) return;

        //应用到全局模板
        var code = asset.template2
            .replace(/{{register}}/g, function() {
                return cache.join(option.newline)
            })
        ;

        //创建全新文件流
        var file = first.clone({contents: false});
        file.contents = Buffer.from(code);

        //注册到当前任务
        this.push(file);

    }

    return through(bufferContent, endStream);

};
