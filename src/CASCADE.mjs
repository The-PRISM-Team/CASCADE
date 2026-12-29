/*-----------------------------------*\
|           CASCADE by PRISM          |
|                v0.1.0               |
|                                     |
| Governed by the GNU AGPLv3 license, |
| see `../LICENSE` for more details.  |
\*-----------------------------------*/

// =============== Helpers =============== //
export async function SHA256(message) {
	const data = new TextEncoder().encode(message);
	const hashBuffer = await crypto.subtle.digest('SHA-256', data);
	const hashArray = Array.from(new Uint8Array(hashBuffer));
	return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
}
function randomInRange(min, max) {
	return (Math.random() * (max - min)) + min;
}
function getRange(k, offset = 0) {
	return {
		start: offset,
		end: 16**k + offset,
	}
}
function generateSeed(k, offset = 0) {
	const { start, end } = getRange(k, offset)
	return Math.floor(randomInRange(start, end));
}

// =============== CASCADE 1 =============== //
export function CASCADE1challenge() {
	const k = Math.round(randomInRange(4, 5)),
		offset = Math.floor(randomInRange(0, 2**32));

	const seed = generateSeed(k, offset);
	return { k, offset, seed };
}
export async function CASCADE1solve({ k, offset, seed } = {}) {
	const prefix = (await SHA256(seed.toString(10))).slice(0, k);

	for (let i = offset; i < offset + 10 * 16**k; i++) {
		if (i === seed) continue;

		const hash = await SHA256(i.toString(10));
		if (hash.startsWith(prefix))
			return { counterpart: i };
	}
	return false; // `false` should request a fresh challenge from the gate
}
export async function CASCADE1verify({ k, offset, seed, counterpart } = {}) {
	if (counterpart === seed) return false; // The counterpart cannot be the seed; it's a trivial case.
	if (counterpart < offset) return false; // The counterpart cannot be off-range.

	// Verify hash:
	const seedHash = await SHA256(seed.toString(10)),
		seedPrefix = seedHash.slice(0, k),
		counterpartHash = await SHA256(counterpart.toString(10)),
		counterpartPrefix = counterpartHash.slice(0, k);

	if (seedPrefix !== counterpartPrefix) return false; // The seed and the counterpart should have the same hashed prefix.

	return true; // Valid solution!
}
// =============== CASCADE 2 =============== //
export async function CASCADE2challenge() {
	const k = randomInRange(3, 5),
		offset = Math.floor(randomInRange(0, 2**32)),
		seed = offset + randomInRange(0, 16**k);

	const hash = await SHA256(seed.toString(10));
	return {
		offset,
		prefix: hash.slice(0, k),
	}
}
export async function CASCADE2solve({ offset, prefix } = {}) {
	const k = prefix.length;

	let a = offset;
	for (; a < offset + 10 * 16**k; a++) {
		const hash = await SHA256(a.toString(10));
		if (hash.startsWith(prefix)) break;

		if (a + 1 === offset + 10 * 16**k) return false; // No solution! Ask for a new challenge.
	}
	let b = a + 1;
	for (; b < offset + 10 * 16**k; b++) {
		const hash = await SHA256(b.toString(10));
		if (hash.startsWith(prefix)) break;

		if (b + 1 === offset + 10 * 16**k) return false; // No solution! Ask for a new challenge.
	}

	return { a, b };
}
export async function CASCADE2verify({ offset, prefix, a, b } = {}) {
	if (a === b) return false; // a cannot equal b; it's a trivial case.
	if (a < offset) return false; // a cannot be out of range.
	if (b < offset) return false; // b cannot be out of range.

	const k = prefix.length;
	const max = offset + 10 * 16**k; // A generous cap to reject arbitrary inputs.
	if (a >= max) return false;
	if (b >= max) return false;

	const hashA = await SHA256(a.toString(10)),
		hashB = await SHA256(b.toString(10));

	if (!hashA.startsWith(prefix)) return false; // The hash of a must start with the prefix.
	if (!hashB.startsWith(prefix)) return false; // The hash of b must start with the prefix.

	return true; // Valid solution!
}

const CASCADE1 = {
	challenge: CASCADE1challenge,
	solve: CASCADE1solve,
	verify: CASCADE1verify,
},
CASCADE2 = {
	challenge: CASCADE2challenge,
	solve: CASCADE2solve,
	verify: CASCADE2verify,
};
export { CASCADE1, CASCADE2 };
