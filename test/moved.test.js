// Old links to the admin are in chats and bookmarks. Each one must still arrive at its page in Megaphone.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const PAGES = {'index.html': 'visits', 'queue/index.html': 'clips', 'bot/index.html': 'bot'};

for (const [file, page] of Object.entries(PAGES)) {
	test(`/admin/${file} goes to ${page}`, () => {
		const html = fs.readFileSync(path.join(__dirname, '..', 'site', 'admin', file), 'utf8');
		const url = `https://megaphone.stardustlabs.io/${page}/?product=blunderellaman`;
		assert.ok(html.includes(`content="0; url=${url}"`));
		assert.ok(html.includes(`<a href="${url}">`));
	});
}
