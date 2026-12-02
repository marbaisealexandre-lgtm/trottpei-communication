import React from 'react';
import {Composition, staticFile} from 'remotion';
import {FICHIERS_A_VERIFIER} from './media';
import {Reel} from './Reel';
import {DUREE_TOTALE} from './scenes';
import {FPS, H, W} from './theme';
import {ReelProps} from './types';

// ─────────────────────────────────────────────────────────────
// PARAMÈTRES DU REEL (modifiables ici ou dans le Studio)
// ─────────────────────────────────────────────────────────────
export const PARAMETRES: ReelProps = {
	hook: 'magritte', // 'magritte' ou 'pei'
	noel: true,
	PUISSANCE_MOTEURS: '1500 W', // vide = non affiché
	AUTONOMIE: '50 km', // vide = non affiché
	voixOff: true, // true = joue assets/voixoff.mp3 (ou voixoff-pei.mp3 si hook = 'pei')
	dispo: [],
};

/** Regarde quels fichiers sont présents dans ./assets avant le rendu. */
const verifierAssets = async (): Promise<string[]> => {
	const res = await Promise.all(
		FICHIERS_A_VERIFIER.map(async (f) => {
			try {
				const r = await fetch(staticFile(f), {method: 'HEAD'});
				return r.ok ? f : null;
			} catch {
				return null;
			}
		}),
	);
	return res.filter((x): x is string => x !== null);
};

export const RemotionRoot: React.FC = () => (
	<Composition
		id="TrottpeiReel"
		component={Reel}
		durationInFrames={DUREE_TOTALE}
		fps={FPS}
		width={W}
		height={H}
		defaultProps={PARAMETRES}
		calculateMetadata={async ({props}) => ({props: {...props, dispo: await verifierAssets()}})}
	/>
);
