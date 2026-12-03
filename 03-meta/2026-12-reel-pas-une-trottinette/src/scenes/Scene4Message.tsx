import React from 'react';
import {AbsoluteFill, Sequence, interpolate, useCurrentFrame} from 'remotion';
import {Shot} from '../components/Shot';
import {Etiquette, GrosTexte} from '../components/Texte';
import {clamp, ease, pop} from '../components/anim';
import {PLANS} from '../media';
import {ReelProps} from '../types';

// SCÈNE 4 · Le vrai message (20-27 s) : 4 plans de balade en fondu
const PLANS_BALADE = [
	{plan: PLANS.paysage, glisse: -60},
	{plan: PLANS.balade, glisse: 50},
	{plan: PLANS.vue, glisse: -40},
	{plan: PLANS.sourire, glisse: 0},
];
const FONDU = 12;

export const Scene4Message: React.FC<{props: ReelProps; duree: number}> = ({props, duree}) => {
	const frame = useCurrentFrame();
	const pas = duree / PLANS_BALADE.length;
	const t1 = pop(frame, 8);
	const t1out = interpolate(frame, [96, 104], [1, 0], clamp);
	const coupure = 106;
	const t2a = ease(frame, coupure, coupure + 10);
	const t2b = pop(frame, coupure + 14);

	return (
		<AbsoluteFill style={{backgroundColor: '#000'}}>
			{PLANS_BALADE.map((p, i) => {
				const from = Math.round(i * pas);
				const len = Math.round(duree - from);
				return (
					<Sequence key={p.plan.id} from={from} durationInFrames={len}>
						<Fondu actif={i > 0}>
							<Shot plan={p.plan} dispo={props.dispo} duree={len} zoomDe={1.04} zoomA={1.12} glisse={p.glisse} />
						</Fondu>
					</Sequence>
				);
			})}
			{/* dégradé vert profond en bas, pour poser le texte (charte) */}
			<AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(0,53,57,0) 45%, rgba(0,53,57,0.55) 70%, rgba(0,53,57,0.85) 100%)'}} />

			{frame < 104 && (
				<div style={{position: 'absolute', top: 1180, left: 50, right: 50, transform: `scale(${t1})`, opacity: t1out}}>
					<GrosTexte taille={104}>
						Pas besoin
						<br />
						d'être sportif.
					</GrosTexte>
				</div>
			)}
			{frame >= coupure && (
				<div style={{position: 'absolute', top: 1110, left: 40, right: 40, textAlign: 'center'}}>
					<div style={{opacity: t2a, transform: `translateY(${(1 - t2a) * 40}px)`}}>
						<GrosTexte taille={76}>Juste l'envie de voir</GrosTexte>
					</div>
					<div style={{height: 22}} />
					<div style={{transform: `scale(${t2b}) rotate(-2deg)`}}>
						<Etiquette taille={84}>La Réunion autrement.</Etiquette>
					</div>
				</div>
			)}
		</AbsoluteFill>
	);
};

const Fondu: React.FC<{actif: boolean; children: React.ReactNode}> = ({actif, children}) => {
	const frame = useCurrentFrame();
	const o = actif ? interpolate(frame, [0, FONDU], [0, 1], clamp) : 1;
	return <AbsoluteFill style={{opacity: o}}>{children}</AbsoluteFill>;
};
