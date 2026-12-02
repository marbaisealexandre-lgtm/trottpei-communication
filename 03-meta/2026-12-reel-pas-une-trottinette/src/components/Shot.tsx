import React from 'react';
import {AbsoluteFill, Img, OffthreadVideo, interpolate, staticFile, useCurrentFrame} from 'remotion';
import {Plan, trouver} from '../media';
import {C, FONT_DISPLAY} from '../theme';
import {clamp} from './anim';

type Props = {
	plan: Plan;
	dispo: string[];
	duree: number; // en frames, pour le zoom lent
	zoomDe?: number;
	zoomA?: number;
	punch?: boolean; // coupe « punch » : léger zoom arrière rapide au début
	glisse?: number; // déplacement horizontal lent (px) pour le côté Ken Burns
	flou?: number;
};

export const Shot: React.FC<Props> = ({plan, dispo, duree, zoomDe = 1, zoomA = 1.08, punch, glisse = 0, flou = 0}) => {
	const frame = useCurrentFrame();
	const fichier = trouver(plan, dispo);
	const lent = interpolate(frame, [0, duree], [zoomDe, zoomA], clamp);
	const coup = punch ? interpolate(frame, [0, 6], [1.12, 1], clamp) : 1;
	const x = interpolate(frame, [0, duree], [0, glisse], clamp);
	const style: React.CSSProperties = {
		width: '100%',
		height: '100%',
		objectFit: 'cover',
		objectPosition: plan.cadrage ?? '50% 50%',
		transform: `translateX(${x}px) scale(${lent * coup})`,
		filter: flou ? `blur(${flou}px)` : undefined,
	};

	if (!fichier) {
		return (
			<AbsoluteFill
				style={{
					background: `linear-gradient(160deg, ${plan.couleur}, #111)`,
					justifyContent: 'center',
					alignItems: 'center',
					padding: 90,
				}}
			>
				<div
					style={{
						border: `6px dashed ${C.jaune}`,
						borderRadius: 24,
						padding: '40px 36px',
						color: C.blanc,
						fontFamily: FONT_DISPLAY,
						fontSize: 54,
						lineHeight: 1.15,
						textAlign: 'center',
					}}
				>
					À REMPLACER :<br />
					<span style={{color: C.jaune}}>{plan.description}</span>
					<div style={{fontSize: 30, marginTop: 24, opacity: 0.8}}>assets/{plan.fichiers[2]}</div>
				</div>
			</AbsoluteFill>
		);
	}

	const video = /\.(mp4|mov)$/i.test(fichier);
	return (
		<AbsoluteFill style={{overflow: 'hidden', backgroundColor: '#000'}}>
			{video ? (
				<OffthreadVideo src={staticFile(fichier)} muted style={style} />
			) : (
				<Img src={staticFile(fichier)} style={style} />
			)}
		</AbsoluteFill>
	);
};
