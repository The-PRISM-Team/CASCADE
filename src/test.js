const { CASCADE1, CASCADE2 } = require('./CASCADE.mjs');

function printHeader(header) {
	let output = '';
	output += '='.repeat(Math.ceil(process.stdout.columns / 2) - (header.length / 2) - 1);
	output += ' ';
	output += header;
	output += ' ';
	output += '='.repeat(Math.floor(process.stdout.columns / 2) - (header.length / 2) - 1);

	console.log(output);
}

;(async () => {
	// =============== CASCADE1 =============== //
	printHeader('Unit tests: CASCADE1');

	console.log('Generating challenge...');
	const challenge = CASCADE1.challenge();
	console.log(`Challenge:\n${JSON.stringify(challenge, null, 4)}`);

	console.log('Solving...');
	let solution;
	for (let i = 0; i < 3; i++) {
		solution = await CASCADE1.solve(challenge);
		if (solution !== false) break;

		if (i === 2) {
			console.error(`Could not generate a plausible solution to the following CASCADE2 challenge in 3 tries:\n${JSON.stringify(challenge, null, 4)}`);
			process.exit(1);
			break;
		}
	}
	console.log(`Solution found!\n${JSON.stringify(solution)}`);

	console.log('Verifying solution...');
	const isValid = await CASCADE1.verify({ ...challenge, ...solution });
	if (!isValid) {
		console.error(`Could not generate a valid solution to the following CASCADE1:\n${JSON.stringify(challenge, null, 4)}`);
		console.debug(`Proposed solution:\n${JSON.stringify(solution, null, 4)}`);
		process.exit(1);
	} else {
		console.log('Solution valid!');
	}
})().then(async () => {
	// =============== CASCADE2 =============== //
	printHeader('Unit tests: CASCADE2');

	console.log('Generating challenge...');
	const challenge = await CASCADE2.challenge();
	console.log(`Challenge:\n${JSON.stringify(challenge, null, 4)}`);

	console.log('Solving...');
	let solution;
	for (let i = 0; i < 3; i++) {
		solution = await CASCADE2.solve(challenge);
		if (solution !== false) break;

		if (i === 2) {
			console.error(`Could not generate a plausible solution to the following CASCADE2 challenge in 3 tries:\n${JSON.stringify(challenge, null, 4)}`);
			process.exit(1);
			break;
		}
	}
	console.log(`Solution found!\n${JSON.stringify(solution)}`);

	console.log('Verifying solution...');
	const isValid = await CASCADE2.verify({ ...challenge, ...solution });
	if (!isValid) {
		console.error(`Could not generate a valid solution to the following CASCADE2 challenge:\n${JSON.stringify(challenge, null, 4)}`);
		console.debug(`Proposed solution:\n${JSON.stringify(solution, null, 4)}`);
		process.exit(1);
	} else {
		console.log('Solution valid!');
	}

	process.exit(0);
});
