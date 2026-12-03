import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {Etiquette, GrosTexte} from '../components/Texte';
import {Shot} from '../components/Shot';
import {pop} from '../components/anim';
import {PLANS} from '../media';
import {C} from '../theme';
import {ReelProps} from '../types';

// SCÈNE 1 · Accroche (0-3 s)
export const Scene1Accroche: React.FC<{props: ReelProps; duree: number}> = ({props, duree}) => {
	const frame = useCurrentFrame();
	const p1 = pop(frame, 6);
	const p2 = pop(frame, props.hook === 'pei' ? 40 : 18);

	return (
		<AbsoluteFill>
			<Shot plan={PLANS.roue} dispo={props.dispo} duree={duree} zoomDe={1.02} zoomA={1.14} />
			{/* voile sombre pour la lisibilité */}
			<AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 48%, rgba(0,0,0,0.15), rgba(0,0,0,0.55))'}} />
			<AbsoluteFill style={{justifyContent: 'center', alignItems: 'center', paddingBottom: 80}}>
				{props.hook === 'pei' ? (
					<>
						<GrosTexte taille={104} style={{transform: `scale(${p1})`, opacity: Math.min(1, p1 * 2)}}>
							Lé pa in
							<br />
							trottinette…
						</GrosTexte>
						<div style={{height: 34}} />
						<div style={{transform: `scale(${p2}) rotate(-3deg)`, opacity: Math.min(1, p2 * 2)}}>
							<Etiquette taille={92}>lé in TROTT'PÉI !</Etiquette>
						</div>
					</>
				) : (
					<>
						<GrosTexte taille={110} style={{transform: `scale(${p1})`, opacity: Math.min(1, p1 * 2)}}>
							Ceci n'est pas
						</GrosTexte>
						<div style={{height: 26}} />
						<div style={{transform: `scale(${p2}) rotate(-3deg)`, opacity: Math.min(1, p2 * 2)}}>
							<Etiquette taille={100} fond={C.jaune}>
								une trottinette.
							</Etiquette>
						</div>
					</>
				)}
			</AbsoluteFill>
		</AbsoluteFill>
	);
};
