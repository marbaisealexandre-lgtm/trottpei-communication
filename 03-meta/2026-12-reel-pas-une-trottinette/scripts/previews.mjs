// Aperçus PNG (une frame clé par plan) dans out/previews/ + planche de contrôle des zones d'interface.
// Usage : npm run previews
import {execFileSync} from 'node:child_process';
import {mkdirSync} from 'node:fs';

const FRAMES = [
	['1-accroche', 60],
	['1-accroche-variante-pei', 75, {hook: 'pei'}],
	['2-devinette-vtt', 130],
	['2-devinette-quad', 180],
	['2-devinette-ville', 240],
	['2-devinette-cest-quoi', 282],
	['3-revelation-apparition', 350],
	['3-revelation-suspension-avant', 395],
	['3-revelation-suspension-arriere', 455],
	['3-revelation-moteur-avant', 500],
	['3-revelation-moteur-arriere', 530],
	['3-revelation-2-roues-motrices', 585],
	['4-message-pas-besoin', 670],
	['4-message-la-reunion-autrement', 780],
	['5-appel-a-l-action', 885],
];

mkdirSync('out/previews', {recursive: true});
for (const [nom, frame, props] of FRAMES) {
	const args = ['remotion', 'still', 'TrottpeiReel', `out/previews/${nom}.png`, `--frame=${frame}`];
	if (props) args.push(`--props=${JSON.stringify(props)}`);
	console.log(`→ ${nom} (frame ${frame})`);
	execFileSync('npx', args, {stdio: ['ignore', 'ignore', 'inherit']});
}
console.log('Aperçus prêts dans out/previews/');
