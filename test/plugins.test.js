const { test } = require('node:test');
const assert = require('node:assert/strict');
const { Readable } = require('node:stream');
const { pipeline } = require('node:stream/promises');
const Vinyl = require('vinyl');
const { replace, rename, js, tpl } = require('..');

const file = (name, content) => new Vinyl({ cwd: '/src', base: '/src', path: '/src/' + name, contents: Buffer.from(content) });
const collect = async (plugin, files) => {
    const result = [];
    await pipeline(Readable.from(files), plugin, async function (source) {
        for await (const output of source) result.push(output);
    });
    return result;
};

test('replace and rename transform Vinyl buffers', async () => {
    const [replaced] = await collect(replace(/foo/g, 'bar'), [file('a.txt', 'foo foo')]);
    assert.equal(replaced.contents.toString(), 'bar bar');
    const [renamed] = await collect(rename('b.txt'), [replaced]);
    assert.equal(renamed.relative, 'b.txt');
});

test('JS and template aggregators produce buffered output', async () => {
    const [script] = await collect(js(), [file('a.js', 'module.exports = 123;')]);
    assert.match(script.contents.toString(), /module\.exports = 123/);
    const [template] = await collect(tpl(), [file('a.html', '<p>hello</p>')]);
    assert.match(template.contents.toString(), /<p>hello<\/p>/);
    assert.deepEqual(await collect(js(), []), []);
    assert.deepEqual(await collect(tpl(), []), []);
});

test('all plugins reject streaming Vinyl consistently', async () => {
    for (const plugin of [replace(/a/, 'b'), rename('b'), js(), tpl()]) {
        const stream = new Vinyl({ path: '/src/a', contents: Readable.from(['a']) });
        await assert.rejects(collect(plugin, [stream]), /Streaming not supported/);
    }
});
