import React from 'react';
import {AbsoluteFill, Sequence, interpolate, useCurrentFrame} from 'remotion';
import {Croix} from '../components/Croix';
import {Flash} from '../components/Flash';
import {Shot} from '../components/Shot';
import {GrosTexte} from '../components/Texte';
import {clamp, pop} from '../components/anim';
import {PLANS, Plan} from '../media';
import {ReelProps} from '../types';

// SCÈNE 2 · Devinette (3-10 s) : 4 répliques, une coupe à chaque fois
// Les débuts (en frames, relatifs à la scène) sont repris dans Sons.tsx
export const DEVINETTE = {
	vtt: {from: 0, duree: 50, croix: 18},
	quad: {from: 50, duree: 50, croix: 18},
	ville: {from: 100, duree: 62, rire: 10, croix: 26},
	quoi: {from: 162, duree: 48},
};

const Question: React.FC<{texte: React.ReactNode; at?: number}> = ({texte, at = 2}) => {
	const frame = useCurrentFrame();
	const p = pop(frame, at);
	return (
		<div style={{position: 'absolute', top: 430, left: 60, right: 60, transform: `scale(${p})`, opacity: Math.min(1, p * 2)}}>
			<GrosTexte taille={118}>{texte}</GrosTexte>
		</div>
	);
};

const Voile: React.FC = () => (
	<AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(0,0,0,0.55) 0%, rgba(0,0,0,0.1) 45%, rgba(0,0,0,0.35) 100%)'}} />
);

const Plan1: React.FC<{plan: Plan; dispo: string[]; duree: number; texte: React.ReactNode; croix?: number}> = ({plan, dispo, duree, texte, croix}) => (
	<AbsoluteFill>
		<Shot plan={plan} dispo={dispo} duree={duree} punch zoomA={1.06} />
		<Voile />
		<Question texte={texte} />
		{croix !== undefined && <Croix at={croix} y={1080} />}
		<Flash />
	</AbsoluteFill>
);

const Ville: React.FC<{dispo: string[]}> = ({dispo}) => {
	const frame = useCurrentFrame();
	const d = DEVINETTE.ville;
	const rire = pop(frame, d.rire, 9);
	const rireOut = interpolate(frame, [d.croix - 2, d.croix + 4], [1, 0], clamp);
	const wobble = Math.sin(frame * 0.9) * 8;
	return (
		<AbsoluteFill>
			<Shot plan={PLANS.ville} dispo={dispo} duree={d.duree} punch zoomA={1.06} />
			<Voile />
			<Question texte={<>Une trottinette<br />de ville ?</>} />
			{frame >= d.rire && (
				<div
					style={{
						position: 'absolute',
						top: 860,
						width: '100%',
						textAlign: 'center',
						fontSize: 260,
						transform: `scale(${rire}) rotate(${wobble}deg)`,
						opacity: rireOut,
						filter: 'drop-shadow(0 10px 20px rgba(0,0,0,0.5))',
					}}
				>
					😂
				</div>
			)}
			<Croix at={d.croix} x={330} y={1100} taille={420} angle={-6} />
			<Croix at={d.croix + 6} x={750} y={1100} taille={420} angle={5} />
			<Flash />
		</AbsoluteFill>
	);
};

const Quoi: React.FC<{dispo: string[]}> = ({dispo}) => {
	const frame = useCurrentFrame();
	const d = DEVINETTE.quoi;
	// zoom de suspense qui accélère + vignette qui se referme
	const zoom = interpolate(frame, [0, d.duree], [0, 1], clamp);
	const scale = 1 + 0.55 * zoom * zoom;
	const vignette = interpolate(frame, [0, d.duree], [0.2, 0.85], clamp);
	const p = pop(frame, 2, 8);
	const tremble = frame > 24 ? Math.sin(frame * 3.1) * 4 : 0;
	return (
		<AbsoluteFill>
			<AbsoluteFill style={{transform: `scale(${scale})`}}>
				<Shot plan={PLANS.suspense} dispo={dispo} duree={d.duree} punch zoomA={1.0} />
			</AbsoluteFill>
			<AbsoluteFill style={{background: `radial-gradient(ellipse at 50% 50%, rgba(0,0,0,0) 20%, rgba(0,0,0,${vignette}) 75%)`}} />
			<AbsoluteFill style={{justifyContent: 'center', alignItems: 'center'}}>
				<div style={{transform: `scale(${p * (1 + zoom * 0.15)}) translateX(${tremble}px)`}}>
					<GrosTexte taille={128}>
						Alors
						<br />
						c'est quoi ?!
					</GrosTexte>
				</div>
			</AbsoluteFill>
			<Flash />
		</AbsoluteFill>
	);
};

export const Scene2Devinette: React.FC<{props: ReelProps}> = ({props}) => {
	const d = DEVINETTE;
	return (
		<AbsoluteFill>
			<Sequence from={d.vtt.from} durationInFrames={d.vtt.duree}>
				<Plan1 plan={PLANS.vtt} dispo={props.dispo} duree={d.vtt.duree} texte="Un VTT ?" croix={d.vtt.croix} />
			</Sequence>
			<Sequence from={d.quad.from} durationInFrames={d.quad.duree}>
				<Plan1 plan={PLANS.quad} dispo={props.dispo} duree={d.quad.duree} texte="Un quad ?" croix={d.quad.croix} />
			</Sequence>
			<Sequence from={d.ville.from} durationInFrames={d.ville.duree}>
				<Ville dispo={props.dispo} />
			</Sequence>
			<Sequence from={d.quoi.from} durationInFrames={d.quoi.duree}>
				<Quoi dispo={props.dispo} />
			</Sequence>
		</AbsoluteFill>
	);
};
