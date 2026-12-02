import React, {useLayoutEffect, useMemo, useRef} from 'react';
import * as THREE from 'three';
import {
	ANGLE_FOURCHE,
	AXE,
	AXE_AR,
	AXE_AV,
	BAS_AMORTO,
	HAUT_AMORTO,
	HAUT_FOURREAU,
	PIVOT_AR,
	R_ROUE,
	TE,
	le,
} from './timeline';

// Trottinette électrique tout-terrain stylisée (low-poly propre), inspirée de la flotte TROTT'PÉI :
// cadre vert sauge, panneau vert foncé, touches jaunes, gros pneus crantés, fourche suspendue,
// bras oscillant + amortisseur arrière, deux moteurs-moyeux.

const MAT = {
	cadre: new THREE.MeshStandardMaterial({color: '#7fa58a', roughness: 0.45, metalness: 0.25}),
	panneau: new THREE.MeshStandardMaterial({color: '#173a30', roughness: 0.5, metalness: 0.2}),
	jaune: new THREE.MeshStandardMaterial({color: '#E3EF26', roughness: 0.4, metalness: 0.1}),
	pneu: new THREE.MeshStandardMaterial({color: '#1d1d1d', roughness: 0.92, metalness: 0}),
	noir: new THREE.MeshStandardMaterial({color: '#151515', roughness: 0.6, metalness: 0.3}),
	metal: new THREE.MeshStandardMaterial({color: '#c9cdd2', roughness: 0.25, metalness: 0.9}),
	plongeur: new THREE.MeshStandardMaterial({color: '#d9a93b', roughness: 0.2, metalness: 0.85}),
	ressort: new THREE.MeshStandardMaterial({color: '#C8381E', roughness: 0.35, metalness: 0.5}),
	disque: new THREE.MeshStandardMaterial({color: '#b0b4b8', roughness: 0.3, metalness: 0.95}),
};

const Y = new THREE.Vector3(0, 1, 0);

/** Cylindre tendu entre deux points. */
const Lien: React.FC<{a: THREE.Vector3; b: THREE.Vector3; r: number; mat: THREE.Material; seg?: number}> = ({a, b, r, mat, seg = 12}) => {
	const d = b.clone().sub(a);
	const q = new THREE.Quaternion().setFromUnitVectors(Y, d.clone().normalize());
	const mid = a.clone().add(b).multiplyScalar(0.5);
	return (
		<mesh position={mid} quaternion={q} material={mat} castShadow receiveShadow>
			<cylinderGeometry args={[r, r, d.length(), seg]} />
		</mesh>
	);
};

/** Ressort hélicoïdal entre deux points (sa longueur suit la compression). */
const Ressort: React.FC<{a: THREE.Vector3; b: THREE.Vector3; rayon: number; spires: number; fil?: number}> = ({a, b, rayon, spires, fil = 0.009}) => {
	const d = b.clone().sub(a);
	const L = d.length();
	const geo = useMemo(() => {
		const pts: THREE.Vector3[] = [];
		const n = spires * 24;
		for (let i = 0; i <= n; i++) {
			const t = i / n;
			const ang = t * spires * Math.PI * 2;
			pts.push(new THREE.Vector3(Math.cos(ang) * rayon, t * L - L / 2, Math.sin(ang) * rayon));
		}
		return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), n, fil, 6, false);
	}, [L, rayon, spires, fil]);
	const q = new THREE.Quaternion().setFromUnitVectors(Y, d.clone().normalize());
	return <mesh geometry={geo} position={a.clone().add(b).multiplyScalar(0.5)} quaternion={q} material={MAT.ressort} castShadow />;
};

/** Halo lumineux (texture radiale générée, sans fichier). */
const useHalo = () =>
	useMemo(() => {
		const c = document.createElement('canvas');
		c.width = c.height = 256;
		const g = c.getContext('2d')!;
		const grad = g.createRadialGradient(128, 128, 0, 128, 128, 128);
		grad.addColorStop(0, 'rgba(220,255,255,1)');
		grad.addColorStop(0.2, 'rgba(60,240,210,0.85)');
		grad.addColorStop(0.5, 'rgba(30,160,255,0.3)');
		grad.addColorStop(1, 'rgba(0,80,255,0)');
		g.fillStyle = grad;
		g.fillRect(0, 0, 256, 256);
		const t = new THREE.CanvasTexture(c);
		t.colorSpace = THREE.SRGBColorSpace;
		return t;
	}, []);

/** Roue complète : pneu cranté, jante, rayons, disque, moteur-moyeu. */
const Roue: React.FC<{angle: number; lueur: number; temps: number}> = ({angle, lueur, temps}) => {
	const crampons = useRef<THREE.InstancedMesh>(null);
	const R0 = R_ROUE - 0.065;
	const r = 0.065;
	const rangs = [-0.62, 0, 0.62];
	const N = 34;
	useLayoutEffect(() => {
		const m = crampons.current;
		if (!m) return;
		const mat = new THREE.Matrix4();
		let k = 0;
		rangs.forEach((psi, j) => {
			for (let i = 0; i < N; i++) {
				const phi = ((i + (j === 1 ? 0.5 : 0)) / N) * Math.PI * 2;
				const n = new THREE.Vector3(Math.cos(psi) * Math.cos(phi), Math.cos(psi) * Math.sin(phi), Math.sin(psi));
				const p = new THREE.Vector3((R0 + r * Math.cos(psi)) * Math.cos(phi), (R0 + r * Math.cos(psi)) * Math.sin(phi), r * Math.sin(psi));
				const t = new THREE.Vector3(-Math.sin(phi), Math.cos(phi), 0);
				const b = new THREE.Vector3().crossVectors(t, n);
				mat.makeBasis(t, n, b).setPosition(p);
				m.setMatrixAt(k++, mat);
			}
		});
		m.instanceMatrix.needsUpdate = true;
	}, []);
	const halo = useHalo();
	const rayons = useMemo(
		() =>
			Array.from({length: 18}, (_, i) => {
				const a = (i / 18) * Math.PI * 2;
				const z = i % 2 ? 0.035 : -0.035;
				return {a: new THREE.Vector3(Math.cos(a) * 0.075, Math.sin(a) * 0.075, z), b: new THREE.Vector3(Math.cos(a + 0.25) * 0.19, Math.sin(a + 0.25) * 0.19, 0)};
			}),
		[],
	);
	const pulse = 1 + 0.12 * Math.sin(temps * 0.9);
	const emissif = new THREE.Color('#2cf5c8').multiplyScalar(lueur * 2.2);
	return (
		<group>
			<group rotation={[0, 0, angle]}>
				<mesh material={MAT.pneu} castShadow receiveShadow>
					<torusGeometry args={[R0, r, 14, 48]} />
				</mesh>
				<instancedMesh ref={crampons} args={[undefined, undefined, rangs.length * N]} material={MAT.pneu} castShadow>
					<boxGeometry args={[0.034, 0.026, 0.04]} />
				</instancedMesh>
				<mesh material={MAT.noir}>
					<torusGeometry args={[0.195, 0.016, 8, 40]} />
				</mesh>
				{rayons.map((s, i) => (
					<Lien key={i} a={s.a} b={s.b} r={0.0045} mat={MAT.metal} seg={5} />
				))}
				<mesh position={[0, 0, -0.065]} rotation={[Math.PI / 2, 0, 0]} material={MAT.disque}>
					<cylinderGeometry args={[0.105, 0.105, 0.006, 32]} />
				</mesh>
				{/* repères sur le moyeu pour voir la roue tourner */}
				{[0, 1, 2].map((i) => (
					<mesh key={i} position={[Math.cos((i * 2 * Math.PI) / 3) * 0.06, Math.sin((i * 2 * Math.PI) / 3) * 0.06, 0.052]} material={MAT.jaune}>
						<boxGeometry args={[0.018, 0.018, 0.006]} />
					</mesh>
				))}
			</group>
			{/* moteur-moyeu */}
			<mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
				<cylinderGeometry args={[0.088, 0.088, 0.1, 28]} />
				<meshStandardMaterial color="#2a2f33" roughness={0.35} metalness={0.7} emissive={emissif} />
			</mesh>
			<mesh position={[0, 0, 0.051]}>
				<torusGeometry args={[0.07, 0.008, 8, 32]} />
				<meshStandardMaterial color="#9aa0a6" metalness={0.8} roughness={0.3} emissive={new THREE.Color('#7dffe9').multiplyScalar(lueur * 3)} />
			</mesh>
			{lueur > 0.01 && (
				<>
					<sprite position={[0, 0, 0.09]} scale={[0.45 * pulse, 0.45 * pulse, 1]}>
						<spriteMaterial map={halo} transparent opacity={lueur} blending={THREE.AdditiveBlending} depthWrite={false} />
					</sprite>
					{/* onde électrique qui s'élargit */}
					{[0, 1].map((k) => {
						const ph = ((temps * 0.06 + k * 0.5) % 1 + 1) % 1;
						return (
							<mesh key={k} position={[0, 0, 0.06]}>
								<torusGeometry args={[0.09 + ph * 0.16, 0.005, 6, 48]} />
								<meshBasicMaterial color="#5fffe0" transparent opacity={lueur * (1 - ph) * 0.9} blending={THREE.AdditiveBlending} depthWrite={false} />
							</mesh>
						);
					})}
					<pointLight position={[0, 0, 0.25]} color="#3cf0d0" intensity={lueur * 1.6} distance={1.2} decay={2} />
				</>
			)}
		</group>
	);
};

type Props = {
	compressionAv: number;
	compressionAr: number;
	angleAv: number;
	angleAr: number;
	lueurAv: number;
	lueurAr: number;
	temps: number;
};

export const Trottinette: React.FC<Props> = (p) => {
	// Masse suspendue : elle s'abaisse à l'avant / à l'arrière selon la compression
	const tangage = (p.compressionAr - p.compressionAv) / (AXE_AV.x - AXE_AR.x);
	const descente = -(p.compressionAv + p.compressionAr) / 2;
	const suspendu = useMemo(() => new THREE.Matrix4(), []);
	suspendu.makeRotationZ(tangage).setPosition(0, descente, 0);
	const S = (v: THREE.Vector3) => v.clone().applyMatrix4(suspendu);

	// Cadre (courbe du tube principal)
	const tube = useMemo(() => {
		const c = new THREE.QuadraticBezierCurve3(new THREE.Vector3(0.24, 0.3, 0), new THREE.Vector3(0.34, 0.45, 0), le(TE, 0.08));
		return new THREE.TubeGeometry(c, 24, 0.062, 8, false);
	}, []);

	const haut = le(AXE_AV, 0.98); // haut de la colonne
	const fourreauHaut = le(AXE_AV, HAUT_FOURREAU);
	const zJ = 0.12; // écart des jambes de fourche

	// Fourche : plongeurs (suspendus) + fourreaux (avec la roue)
	const jambes = [-zJ, zJ];

	return (
		<group>
			{/* ───── Partie suspendue ───── */}
			<group matrixAutoUpdate={false} matrix={suspendu}>
				{/* plateau */}
				<mesh position={[-0.02, 0.27, 0]} material={MAT.panneau} castShadow receiveShadow>
					<boxGeometry args={[0.62, 0.05, 0.25]} />
				</mesh>
				<mesh position={[-0.02, 0.297, 0]} material={MAT.cadre} receiveShadow>
					<boxGeometry args={[0.6, 0.006, 0.23]} />
				</mesh>
				{/* trous antidérapants */}
				{Array.from({length: 18}, (_, i) => (
					<mesh key={i} position={[-0.26 + (i % 6) * 0.09, 0.301, -0.07 + Math.floor(i / 6) * 0.07]} rotation={[0, 0, 0]} material={MAT.noir}>
						<cylinderGeometry args={[0.014, 0.014, 0.004, 10]} />
					</mesh>
				))}
				{/* bande jaune le long du plateau */}
				<mesh position={[-0.02, 0.27, 0.127]} material={MAT.jaune}>
					<boxGeometry args={[0.6, 0.012, 0.004]} />
				</mesh>
				{/* tube principal + batterie */}
				<mesh geometry={tube} material={MAT.cadre} castShadow receiveShadow />
				<mesh position={[0.33, 0.47, 0]} rotation={[0, 0, 0.98]} material={MAT.panneau} castShadow>
					<boxGeometry args={[0.36, 0.11, 0.135]} />
				</mesh>
				<mesh position={[0.33, 0.47, 0.069]} rotation={[0, 0, 0.98]} material={MAT.jaune}>
					<boxGeometry args={[0.3, 0.018, 0.004]} />
				</mesh>
				{/* tube de direction + colonne + guidon */}
				<Lien a={le(TE, -0.02)} b={le(TE, 0.17)} r={0.042} mat={MAT.cadre} />
				<Lien a={le(TE, 0.17)} b={haut} r={0.026} mat={MAT.noir} />
				<Lien a={haut} b={haut.clone().add(new THREE.Vector3(-0.05, 0.05, 0))} r={0.022} mat={MAT.noir} />
				<group position={haut.clone().add(new THREE.Vector3(-0.05, 0.05, 0))}>
					<Lien a={new THREE.Vector3(0.02, 0.0, -0.36)} b={new THREE.Vector3(0.02, 0.0, 0.36)} r={0.016} mat={MAT.noir} />
					{[-1, 1].map((s) => (
						<React.Fragment key={s}>
							<Lien a={new THREE.Vector3(0.02, 0, s * 0.24)} b={new THREE.Vector3(0.02, 0, s * 0.37)} r={0.024} mat={MAT.pneu} />
							<Lien a={new THREE.Vector3(0.03, 0.01, s * 0.2)} b={new THREE.Vector3(0.12, -0.01, s * 0.3)} r={0.007} mat={MAT.metal} />
						</React.Fragment>
					))}
					{/* petit écran */}
					<mesh position={[0.02, 0.035, 0]} rotation={[0, 0, 0.5]} material={MAT.noir}>
						<boxGeometry args={[0.05, 0.012, 0.08]} />
					</mesh>
				</group>
				{/* té de fourche */}
				<group position={TE} rotation={[0, 0, ANGLE_FOURCHE]}>
					<mesh material={MAT.noir} castShadow>
						<boxGeometry args={[0.07, 0.045, 2 * zJ + 0.07]} />
					</mesh>
				</group>
				{/* plongeurs */}
				{jambes.map((z) => (
					<Lien key={z} a={le(TE, 0).add(new THREE.Vector3(0, 0, z))} b={le(AXE_AV, 0.2).add(new THREE.Vector3(0, 0, z))} r={0.019} mat={MAT.plongeur} />
				))}
				{/* support arrière (garde-boue + fixation amortisseur) */}
				{[-0.13, 0.13].map((z) => (
					<Lien key={z} a={new THREE.Vector3(-0.3, 0.3, z)} b={new THREE.Vector3(HAUT_AMORTO.x, HAUT_AMORTO.y, z)} r={0.018} mat={MAT.cadre} />
				))}
				<Lien a={new THREE.Vector3(HAUT_AMORTO.x, HAUT_AMORTO.y, -0.13)} b={new THREE.Vector3(HAUT_AMORTO.x, HAUT_AMORTO.y, 0.17)} r={0.016} mat={MAT.cadre} />
				{/* garde-boue arrière */}
				<mesh position={AXE_AR} rotation={[0, 0, 0.35]} scale={[1, 1, 5]} material={MAT.noir} castShadow>
					<torusGeometry args={[0.37, 0.016, 6, 24, 1.9]} />
				</mesh>
			</group>

			{/* ───── Partie non suspendue : avant ───── */}
			{jambes.map((z) => (
				<React.Fragment key={z}>
					<Lien a={AXE_AV.clone().add(new THREE.Vector3(0, 0, z))} b={fourreauHaut.clone().add(new THREE.Vector3(0, 0, z))} r={0.03} mat={MAT.noir} />
					{/* ressort visible autour du plongeur */}
					<Ressort a={fourreauHaut.clone().add(new THREE.Vector3(0, 0, z))} b={S(le(TE, -0.035)).add(new THREE.Vector3(0, 0, z))} rayon={0.034} spires={7} />
				</React.Fragment>
			))}
			<Lien a={AXE_AV.clone().add(new THREE.Vector3(0, 0, -zJ))} b={AXE_AV.clone().add(new THREE.Vector3(0, 0, zJ))} r={0.012} mat={MAT.metal} />
			<group position={AXE_AV}>
				<Roue angle={p.angleAv} lueur={p.lueurAv} temps={p.temps} />
			</group>

			{/* ───── Partie non suspendue : arrière (bras oscillant + amortisseur) ───── */}
			{[-0.11, 0.11].map((z) => (
				<Lien key={z} a={S(PIVOT_AR).add(new THREE.Vector3(0, 0, z))} b={AXE_AR.clone().add(new THREE.Vector3(0, 0, z))} r={0.022} mat={MAT.cadre} />
			))}
			<Lien a={S(PIVOT_AR).add(new THREE.Vector3(0, 0, -0.13))} b={S(PIVOT_AR).add(new THREE.Vector3(0, 0, 0.13))} r={0.02} mat={MAT.noir} />
			<Lien a={BAS_AMORTO.clone().add(new THREE.Vector3(0, -0.03, -0.02))} b={BAS_AMORTO} r={0.012} mat={MAT.cadre} />
			<Amortisseur haut={S(HAUT_AMORTO)} bas={BAS_AMORTO} />
			<Lien a={AXE_AR.clone().add(new THREE.Vector3(0, 0, -0.12))} b={AXE_AR.clone().add(new THREE.Vector3(0, 0, 0.12))} r={0.012} mat={MAT.metal} />
			<group position={AXE_AR}>
				<Roue angle={p.angleAr} lueur={p.lueurAr} temps={p.temps} />
			</group>
		</group>
	);
};

/** Amortisseur arrière : corps, tige chromée et ressort qui se comprime. */
const Amortisseur: React.FC<{haut: THREE.Vector3; bas: THREE.Vector3}> = ({haut, bas}) => {
	const d = bas.clone().sub(haut).normalize();
	const corpsFin = haut.clone().addScaledVector(d, 0.11);
	return (
		<>
			<Lien a={haut} b={corpsFin} r={0.022} mat={MAT.noir} />
			<Lien a={corpsFin} b={bas} r={0.009} mat={MAT.metal} />
			<Lien a={haut.clone().addScaledVector(d, 0.03)} b={haut.clone().addScaledVector(d, 0.045)} r={0.038} mat={MAT.jaune} />
			<Lien a={bas.clone().addScaledVector(d, -0.03)} b={bas} r={0.03} mat={MAT.noir} />
			<Ressort a={haut.clone().addScaledVector(d, 0.045)} b={bas.clone().addScaledVector(d, -0.03)} rayon={0.03} spires={8} fil={0.0075} />
		</>
	);
};
