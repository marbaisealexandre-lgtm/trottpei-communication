import React from 'react';
import {Audio, Sequence, interpolate, staticFile} from 'remotion';
import {MUSIQUE, SFX, VOIX_OFF, VOIX_OFF_PEI} from './media';
import {DEVINETTE} from './scenes/Scene2Devinette';
import {SAUT, T} from './three/timeline';
import {ReelProps} from './types';
import {SCENES} from './scenes';

// Bruitages (générés avec ElevenLabs, dans assets/sfx). Pour en changer un :
// remplace le fichier du même nom, ou supprime-le pour le couper.
// Volume général (le mix sort autour de -14 LUFS, le niveau des réseaux)
const GAIN = 0.68;

const Son: React.FC<{f: number; src: string; dispo: string[]; volume?: number}> = ({f, src, dispo, volume = 0.8}) =>
	dispo.includes(src) ? (
		<Sequence from={Math.max(0, Math.round(f))} layout="none">
			<Audio src={staticFile(src)} volume={volume * GAIN} />
		</Sequence>
	) : null;

export const Sons: React.FC<{props: ReelProps}> = ({props}) => {
	const {dispo} = props;
	const s2 = SCENES.devinette.from;
	const s3 = SCENES.revelation.from;
	const s5 = SCENES.action.from;
	const d = DEVINETTE;
	const musique = dispo.includes(MUSIQUE);
	const fichierVoix = props.hook === 'pei' && dispo.includes(VOIX_OFF_PEI) ? VOIX_OFF_PEI : VOIX_OFF;
	const voix = props.voixOff && dispo.includes(fichierVoix);
	const base = (voix ? 0.28 : 0.5) * GAIN;
	return (
		<>
			{musique && (
				<Audio
					src={staticFile(MUSIQUE)}
					volume={(f) =>
						interpolate(f, [0, 8, 870, 899], [0, base, base, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}) *
						// la musique se fait discrète pendant le suspense
						interpolate(f, [s2 + d.quoi.from, s2 + d.quoi.from + 6, s3 - 2, s3 + 4], [1, 0.35, 0.35, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})
					}
				/>
			)}
			{voix && <Audio src={staticFile(fichierVoix)} volume={1} />}

			{/* scène 1 */}
			<Son f={4} src={SFX.impact} dispo={dispo} volume={0.6} />
			{/* scène 2 */}
			{[d.vtt, d.quad, d.ville, d.quoi].map((x, i) => (
				<Son key={i} f={s2 + x.from} src={SFX.whoosh} dispo={dispo} volume={0.7} />
			))}
			<Son f={s2 + d.vtt.from + d.vtt.croix} src={SFX.buzzer} dispo={dispo} />
			<Son f={s2 + d.quad.from + d.quad.croix} src={SFX.buzzer} dispo={dispo} />
			<Son f={s2 + d.ville.from + d.ville.rire} src={SFX.pop} dispo={dispo} volume={0.5} />
			<Son f={s2 + d.ville.from + d.ville.croix} src={SFX.buzzer} dispo={dispo} />
			<Son f={s2 + d.quoi.from + 2} src={SFX.suspense} dispo={dispo} volume={0.9} />
			{/* scène 3 */}
			<Son f={s3} src={SFX.impact} dispo={dispo} volume={0.8} />
			<Son f={s3 + T.fourche[0] + 18} src={SFX.boing} dispo={dispo} volume={0.6} />
			<Son f={s3 + T.amorto[0] + 18} src={SFX.boing} dispo={dispo} volume={0.6} />
			<Son f={s3 + T.moteurAv[0] + 8} src={SFX.zap} dispo={dispo} volume={0.6} />
			<Son f={s3 + T.moteurAr[0] + 8} src={SFX.zap} dispo={dispo} volume={0.6} />
			<Son f={s3 + T.final[0] + 10} src={SFX.zap} dispo={dispo} volume={0.8} />
			<Son f={s3 + SAUT[0]} src={SFX.whoosh} dispo={dispo} volume={0.5} />
			<Son f={s3 + SAUT[1]} src={SFX.boing} dispo={dispo} volume={0.6} />
			{/* scène 4 */}
			<Son f={SCENES.message.from} src={SFX.whoosh} dispo={dispo} volume={0.5} />
			{/* scène 5 */}
			<Son f={s5} src={SFX.whoosh} dispo={dispo} volume={0.6} />
			<Son f={s5 + 6} src={SFX.pop} dispo={dispo} volume={0.7} />
		</>
	);
};
