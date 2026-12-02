import React, {useMemo} from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {useThree} from '@react-three/fiber';
import * as THREE from 'three';
import {RoomEnvironment} from 'three/examples/jsm/environments/RoomEnvironment.js';
import {Trottinette} from '../three/Trottinette';
import {
	POINTS,
	T,
	angleRoue,
	camera,
	compressionAr,
	compressionAv,
	ecran,
	lueurAr,
	lueurAv,
	modele,
} from '../three/timeline';
import {Etiquette, GrosTexte} from '../components/Texte';
import {Flash} from '../components/Flash';
import {clamp, ease, pop} from '../components/anim';
import {C, FONT_DISPLAY, H, SAFE_TOP, TEXT_SHADOW, W} from '../theme';
import {ReelProps} from '../types';

// SCÈNE 3 · Révélation 3D (10-20 s)

const Studio: React.FC = () => {
	const {gl, scene} = useThree();
	useMemo(() => {
		const pmrem = new THREE.PMREMGenerator(gl);
		scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
		scene.environmentIntensity = 0.42;
		pmrem.dispose();
	}, [gl, scene]);
	return null;
};

const Camera: React.FC<{f: number}> = ({f}) => {
	const cam = useThree((s) => s.camera) as THREE.PerspectiveCamera;
	const c = camera(f);
	cam.position.copy(c.position);
	cam.fov = c.fov;
	cam.near = 0.05;
	cam.far = 100;
	cam.lookAt(c.cible);
	cam.updateProjectionMatrix();
	return null;
};

const Monde: React.FC = () => {
	const f = useCurrentFrame();
	const m = modele(f);
	return (
		<>
			<Studio />
			<Camera f={f} />
			<ambientLight intensity={0.25} />
			<hemisphereLight args={['#dff7f0', '#0b2a2c', 0.5]} />
			<directionalLight
				position={[2.2, 4.5, 3]}
				intensity={2.4}
				castShadow
				shadow-mapSize-width={2048}
				shadow-mapSize-height={2048}
				shadow-camera-left={-2}
				shadow-camera-right={2}
				shadow-camera-top={2}
				shadow-camera-bottom={-2}
				shadow-bias={-0.0004}
				shadow-radius={6}
			/>
			{/* contre-jour vert tropical pour détacher la silhouette */}
			<directionalLight position={[-3, 2, -3]} intensity={1.6} color="#b4e214" />
			<directionalLight position={[3, 1.5, -2.5]} intensity={0.9} color="#7fd8ff" />
			{/* sol : ne garde que l'ombre portée */}
			<mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow position={[0, 0, 0]}>
				<planeGeometry args={[30, 30]} />
				<shadowMaterial opacity={0.55} />
			</mesh>
			{/* ombre de contact douce */}
			<mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.002, 0]} scale={[m.echelle, m.echelle, m.echelle]}>
				<circleGeometry args={[1.1, 48]} />
				<meshBasicMaterial color="#000" transparent opacity={0.28} depthWrite={false} />
			</mesh>
			<group position={[0, m.y, 0]} rotation={[0, m.rotY, 0]} scale={m.echelle}>
				<group rotation={[0, 0, m.cabre]}>
				<Trottinette
					compressionAv={compressionAv(f)}
					compressionAr={compressionAr(f)}
					angleAv={angleRoue(f, lueurAv)}
					angleAr={angleRoue(f, lueurAr)}
					lueurAv={lueurAv(f)}
					lueurAr={lueurAr(f)}
					temps={f}
				/>
				</group>
			</group>
		</>
	);
};

/** Étiquette reliée à la pièce par une ligne fine animée. */
const Legende: React.FC<{
	texte: string;
	point: THREE.Vector3;
	debut: number;
	fin: number;
	boite: {x: number; y: number};
	couleur?: string;
}> = ({texte, point, debut, fin, boite, couleur = C.jaune}) => {
	const f = useCurrentFrame();
	if (f < debut || f > fin) return null;
	const a = ecran(point, f);
	const ligne = ease(f, debut, debut + 10);
	const sortie = interpolate(f, [fin - 5, fin], [1, 0], clamp);
	const pb = pop(f, debut + 6);
	const bx = boite.x;
	const by = boite.y;
	const ex = a.x + (bx - a.x) * ligne;
	const ey = a.y + (by - a.y) * ligne;
	return (
		<AbsoluteFill style={{opacity: sortie}}>
			<svg width={W} height={H} style={{position: 'absolute'}}>
				<line x1={a.x} y1={a.y} x2={ex} y2={ey} stroke="rgba(0,0,0,0.5)" strokeWidth={7} />
				<line x1={a.x} y1={a.y} x2={ex} y2={ey} stroke={couleur} strokeWidth={4} />
				<circle cx={a.x} cy={a.y} r={12 + 4 * Math.sin(f * 0.4)} fill="none" stroke={couleur} strokeWidth={4} />
				<circle cx={a.x} cy={a.y} r={6} fill={couleur} />
			</svg>
			<div
				style={{
					position: 'absolute',
					left: bx,
					top: by,
					transform: `translate(-50%, -50%) scale(${pb})`,
					whiteSpace: 'nowrap',
				}}
			>
				<Etiquette taille={66} fond={couleur}>
					{texte}
				</Etiquette>
			</div>
		</AbsoluteFill>
	);
};

export const Scene3Revelation3D: React.FC<{props: ReelProps}> = ({props}) => {
	const f = useCurrentFrame();
	const titre1 = pop(f, 14);
	const titre2 = pop(f, 24);
	const titreOut = interpolate(f, [T.fourche[0] - 2, T.fourche[0] + 6], [1, 0], clamp);
	const final = pop(f, T.final[0] + 12);
	const specs = [
		props.PUISSANCE_MOTEURS.trim() && {k: 'Puissance', v: props.PUISSANCE_MOTEURS.trim()},
		props.AUTONOMIE.trim() && {k: 'Autonomie', v: props.AUTONOMIE.trim()},
	].filter(Boolean) as {k: string; v: string}[];

	return (
		<AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 55%, #0d4a4e 0%, #04282b 45%, #010d0f 100%)'}}>
			<ThreeCanvas width={W} height={H} shadows gl={{antialias: true}} camera={{fov: 32, position: [0, 1, 5]}}>
				<Monde />
			</ThreeCanvas>

			{/* 1. Apparition */}
			{f < T.fourche[0] + 6 && (
				<div style={{position: 'absolute', top: SAFE_TOP + 70, left: 40, right: 40, textAlign: 'center', opacity: titreOut}}>
					<div style={{transform: `scale(${titre1})`}}>
						<GrosTexte taille={74}>Une trottinette électrique</GrosTexte>
					</div>
					<div style={{height: 20}} />
					<div style={{transform: `scale(${titre2}) rotate(-2deg)`}}>
						<Etiquette taille={110}>TOUT-TERRAIN</Etiquette>
					</div>
				</div>
			)}

			{/* 2-4. Détails */}
			<Legende texte="Suspension avant" point={POINTS.fourche} debut={T.fourche[0] + 12} fin={T.fourche[1]} boite={{x: 540, y: 420}} />
			<Legende texte="Suspension arrière" point={POINTS.amorto} debut={T.amorto[0] + 12} fin={T.amorto[1]} boite={{x: 540, y: 420}} />
			<Legende texte="Moteur avant ⚡" point={POINTS.moteurAv} debut={T.moteurAv[0] + 2} fin={T.moteurAv[1]} boite={{x: 540, y: 420}} couleur={C.vertTropical} />
			<Legende texte="Moteur arrière ⚡" point={POINTS.moteurAr} debut={T.moteurAr[0] + 2} fin={T.moteurAr[1]} boite={{x: 540, y: 420}} couleur={C.vertTropical} />

			{/* 5. Vue d'ensemble */}
			{f >= T.final[0] + 12 && (
				<div style={{position: 'absolute', top: SAFE_TOP + 90, left: 40, right: 40, textAlign: 'center', transform: `scale(${final})`}}>
					<GrosTexte taille={104}>2 roues motrices</GrosTexte>
					<div style={{fontSize: 96, marginTop: 6, filter: 'drop-shadow(0 6px 14px rgba(0,0,0,0.6))'}}>⚡⚡</div>
				</div>
			)}
			<Legende texte="Pneus tout-terrain" point={POINTS.pneu} debut={T.final[0] + 22} fin={T.final[1] + 1} boite={{x: 620, y: 1450}} />
			{specs.length > 0 && f >= T.final[0] + 30 && (
				<div style={{position: 'absolute', top: SAFE_TOP + 355, left: 0, right: 0, display: 'flex', justifyContent: 'center', gap: 24, transform: `scale(${pop(f, T.final[0] + 30)})`}}>
					{specs.map((s) => (
						<div
							key={s.k}
							style={{
								fontFamily: FONT_DISPLAY,
								fontSize: 40,
								color: C.blanc,
								background: 'rgba(0,53,57,0.85)',
								border: `3px solid ${C.jaune}`,
								borderRadius: 18,
								padding: '12px 24px',
								textShadow: TEXT_SHADOW,
							}}
						>
							{s.k} : <span style={{color: C.jaune}}>{s.v}</span>
						</div>
					))}
				</div>
			)}
			<Flash />
		</AbsoluteFill>
	);
};
