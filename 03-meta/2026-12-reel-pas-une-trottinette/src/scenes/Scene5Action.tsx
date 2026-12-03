import React from 'react';
import {AbsoluteFill, Img, interpolate, staticFile, useCurrentFrame} from 'remotion';
import {Etiquette, GrosTexte} from '../components/Texte';
import {clamp, ease, pop} from '../components/anim';
import {LOGO} from '../media';
import {C, FONT_BODY, FONT_DISPLAY} from '../theme';
import {ReelProps} from '../types';

// SCÈNE 5 · Appel à l'action (27-30 s)
export const Scene5Action: React.FC<{props: ReelProps}> = ({props}) => {
	const frame = useCurrentFrame();
	const volet = interpolate(frame, [0, 8], [1920, 0], {...clamp});
	const logo = pop(frame, 5, 9);
	const respire = 1 + Math.sin(Math.max(0, frame - 25) * 0.18) * 0.015;
	const slogan = ease(frame, 16, 26);
	const cta = pop(frame, 24);
	const bandeau = pop(frame, 38, 12);
	const aLogo = props.dispo.includes(LOGO);

	return (
		<AbsoluteFill>
			<AbsoluteFill
				style={{
					transform: `translateY(${volet}px)`,
					background: `radial-gradient(ellipse at 50% 38%, #0a5a5f 0%, ${C.vertProfond} 55%, #001c1f 100%)`,
				}}
			>
				<AbsoluteFill style={{alignItems: 'center'}}>
					<div style={{position: 'absolute', top: 420, transform: `scale(${logo * respire})`}}>
						{aLogo ? (
							<Img src={staticFile(LOGO)} style={{width: 860, height: 480, objectFit: 'contain'}} />
						) : (
							<div style={{height: 480, display: 'flex', alignItems: 'center'}}>
								<GrosTexte taille={150} couleur={C.jaune} italique={false}>
									TROTT'PÉI
								</GrosTexte>
							</div>
						)}
					</div>
					<div
						style={{
							position: 'absolute',
							top: 975,
							fontFamily: FONT_BODY,
							fontSize: 44,
							color: C.blanc,
							opacity: slogan * 0.9,
							letterSpacing: 0.5,
						}}
					>
						Explorez La Réunion autrement.
					</div>
					<div style={{position: 'absolute', top: 1085, transform: `scale(${cta})`, textAlign: 'center'}}>
						<Etiquette taille={82}>Réserve ta balade</Etiquette>
						<div style={{fontFamily: FONT_DISPLAY, fontStyle: 'italic', fontSize: 58, color: C.blanc, marginTop: 18}}>
							lien en bio 👆
						</div>
					</div>
					{props.noel && (
						<div
							style={{
								position: 'absolute',
								top: 1370,
								left: 60,
								right: 60,
								transform: `translateY(${(1 - bandeau) * 60}px) scale(${0.9 + 0.1 * bandeau})`,
								opacity: Math.min(1, bandeau * 1.5),
								backgroundColor: C.orange,
								borderRadius: 22,
								padding: '22px 26px',
								textAlign: 'center',
								fontFamily: FONT_DISPLAY,
								fontSize: 48,
								lineHeight: 1.2,
								color: C.blanc,
								boxShadow: '0 12px 30px rgba(0,0,0,0.4)',
							}}
						>
							🎁 Idée cadeau de Noël :<br />
							bons cadeaux disponibles
						</div>
					)}
				</AbsoluteFill>
			</AbsoluteFill>
		</AbsoluteFill>
	);
};
