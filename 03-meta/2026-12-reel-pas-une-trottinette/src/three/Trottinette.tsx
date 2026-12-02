import React, {useLayoutEffect, useMemo, useRef} from 'react';
import * as THREE from 'three';
import {staticFile} from 'remotion';
import {useLoader} from '@react-three/fiber';
import {AMORTO_AR, AMORTO_AV, ANGLE_FOURCHE, AXE_AR, AXE_AV, PIVOT_AR, R_ROUE, TE, Z_JAMBE, le} from './timeline';

// La trottinette de la flotte TROTT'PÉI, modélisée d'après les photos :
// cadre vert sauge (colonne inclinée + plateau), panneau vert foncé TROTT'PÉI, bande jaune,
// fourche suspendue à arceau, bras oscillant à boucle + amortisseur à air horizontal,
// pneus 24 x 4.0 à gros crampons, jantes noires à rayons, deux gros moteurs-moyeux, freins à disque.

const MAT = {
	sauge: new THREE.MeshStandardMaterial({color: '#5f8169', roughness: 0.55, metalness: 0.15}),
	jaune: new THREE.MeshStandardMaterial({color: '#E3EF26', roughness: 0.45, metalness: 0.05}),
	pneu: new THREE.MeshStandardMaterial({color: '#202020', roughness: 0.95, metalness: 0}),
	noir: new THREE.MeshStandardMaterial({color: '#141414', roughness: 0.45, metalness: 0.35}),
	noirMat: new THREE.MeshStandardMaterial({color: '#1b1b1b', roughness: 0.8, metalness: 0.1}),
	plongeur: new THREE.MeshStandardMaterial({color: '#3a3d40', roughness: 0.2, metalness: 0.9}),
	chrome: new THREE.MeshStandardMaterial({color: '#d8dcdf', roughness: 0.15, metalness: 1}),
	disque: new THREE.MeshStandardMaterial({color: '#a9adb1', roughness: 0.3, metalness: 0.95}),
	rouge: new THREE.MeshStandardMaterial({color: '#d0202a', roughness: 0.4, metalness: 0.4}),
	bleu: new THREE.MeshStandardMaterial({color: '#1e6fd9', roughness: 0.4, metalness: 0.4}),
	orange: new THREE.MeshStandardMaterial({color: '#ff8a00', roughness: 0.3, metalness: 0.1, emissive: '#5a2a00'}),
	plaque: new THREE.MeshStandardMaterial({color: '#cfd3d6', roughness: 0.35, metalness: 0.8}),
};

const Y = new THREE.Vector3(0, 1, 0);
const v = (x: number, y: number, z = 0) => new THREE.Vector3(x, y, z);

/** Cylindre tendu entre deux points. */
const Lien: React.FC<{a: THREE.Vector3; b: THREE.Vector3; r: number; r2?: number; mat: THREE.Material; seg?: number}> = ({a, b, r, r2, mat, seg = 14}) => {
	const d = b.clone().sub(a);
	const q = new THREE.Quaternion().setFromUnitVectors(Y, d.clone().normalize());
	return (
		<mesh position={a.clone().add(b).multiplyScalar(0.5)} quaternion={q} material={mat} castShadow receiveShadow>
			<cylinderGeometry args={[r2 ?? r, r, d.length(), seg]} />
		</mesh>
	);
};

/** Tube courbe passant par des points. */
const Tube: React.FC<{pts: THREE.Vector3[]; r: number; mat: THREE.Material}> = ({pts, r, mat}) => {
	const geo = useMemo(() => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 40, r, 10, false), [pts, r]);
	return <mesh geometry={geo} material={mat} castShadow receiveShadow />;
};

/** Profil de côté extrudé en largeur (z), centré. */
const Profil: React.FC<{pts: [number, number][]; largeur: number; mat: THREE.Material; biseau?: number}> = ({pts, largeur, mat, biseau = 0.012}) => {
	const geo = useMemo(() => {
		const s = new THREE.Shape(pts.map(([x, y]) => new THREE.Vector2(x, y)));
		const g = new THREE.ExtrudeGeometry(s, {depth: largeur - 2 * biseau, bevelEnabled: true, bevelThickness: biseau, bevelSize: biseau, bevelSegments: 3, curveSegments: 12});
		g.translate(0, 0, -(largeur - 2 * biseau) / 2);
		g.computeVertexNormals();
		return g;
	}, [pts, largeur, biseau]);
	return <mesh geometry={geo} material={mat} castShadow receiveShadow />;
};

/** Texture chargée depuis assets/ (Suspense : le rendu de la 3D attend qu'elle soit prête). */
const useTexture = (fichier: string) => {
	const t = useLoader(THREE.TextureLoader, staticFile(fichier));
	t.colorSpace = THREE.SRGBColorSpace;
	t.anisotropy = 8;
	return t;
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

// ───────────────────────── Roue 24 x 4.0 + moteur-moyeu ─────────────────────────
const Roue: React.FC<{angle: number; lueur: number; temps: number; avant: boolean}> = ({angle, lueur, temps, avant}) => {
	const crampons = useRef<THREE.InstancedMesh>(null);
	const r = 0.052;
	const R0 = R_ROUE - r;
	const rangs = [-1.15, -0.58, 0, 0.58, 1.15];
	const N = 46;
	useLayoutEffect(() => {
		const m = crampons.current;
		if (!m) return;
		const mat = new THREE.Matrix4();
		let k = 0;
		rangs.forEach((psi, j) => {
			for (let i = 0; i < N; i++) {
				const phi = ((i + (j % 2 ? 0.5 : 0)) / N) * Math.PI * 2;
				const n = v(Math.cos(psi) * Math.cos(phi), Math.cos(psi) * Math.sin(phi), Math.sin(psi));
				const p = v((R0 + r * Math.cos(psi)) * Math.cos(phi), (R0 + r * Math.cos(psi)) * Math.sin(phi), r * Math.sin(psi));
				const t = v(-Math.sin(phi), Math.cos(phi), 0);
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
			Array.from({length: 36}, (_, i) => {
				const a = (i / 36) * Math.PI * 2;
				const cote = i % 2 ? 1 : -1;
				return {a: v(Math.cos(a) * 0.07, Math.sin(a) * 0.07, cote * 0.045), b: v(Math.cos(a + cote * 0.32) * 0.245, Math.sin(a + cote * 0.32) * 0.245, cote * 0.012)};
			}),
		[],
	);
	const pulse = 1 + 0.12 * Math.sin(temps * 0.9);
	const emissif = new THREE.Color('#2cf5c8').multiplyScalar(lueur * 1.6);
	return (
		<group>
			<group rotation={[0, 0, angle]}>
				<mesh material={MAT.pneu} castShadow receiveShadow>
					<torusGeometry args={[R0, r, 16, 64]} />
				</mesh>
				<instancedMesh ref={crampons} args={[undefined, undefined, rangs.length * N]} material={MAT.pneu} castShadow>
					<boxGeometry args={[0.03, 0.02, 0.026]} />
				</instancedMesh>
				{/* jante noire large */}
				<mesh rotation={[Math.PI / 2, 0, 0]} material={MAT.noir}>
					<cylinderGeometry args={[0.25, 0.25, 0.085, 48, 1, true]} />
				</mesh>
				{[-0.042, 0.042].map((z) => (
					<mesh key={z} position={[0, 0, z]} material={MAT.noir}>
						<torusGeometry args={[0.25, 0.008, 6, 48]} />
					</mesh>
				))}
				{rayons.map((s, i) => (
					<Lien key={i} a={s.a} b={s.b} r={0.003} mat={MAT.chrome} seg={4} />
				))}
				{/* disque de frein côté gauche */}
				<mesh position={[0, 0, -0.07]} rotation={[Math.PI / 2, 0, 0]} material={MAT.disque}>
					<cylinderGeometry args={[0.09, 0.09, 0.004, 36]} />
				</mesh>
				{/* catadioptre orange sur les rayons */}
				<mesh position={[0.16, 0.04, 0.02]} rotation={[0, 0, 0.25]} material={MAT.orange}>
					<boxGeometry args={[0.025, 0.05, 0.01]} />
				</mesh>
				{/* repères du moyeu pour voir la roue tourner */}
				{[0, 1, 2, 3, 4, 5].map((i) => (
					<mesh key={i} position={[Math.cos((i * Math.PI) / 3) * 0.075, Math.sin((i * Math.PI) / 3) * 0.075, 0.046]} material={MAT.chrome}>
						<cylinderGeometry args={[0.006, 0.006, 0.006, 8]} />
					</mesh>
				))}
			</group>
			{/* moteur-moyeu */}
			<mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
				<cylinderGeometry args={[avant ? 0.09 : 0.098, avant ? 0.09 : 0.098, 0.085, 36]} />
				<meshStandardMaterial color="#1c1f22" roughness={0.35} metalness={0.75} emissive={emissif} />
			</mesh>
			<mesh position={[0, 0, 0.043]}>
				<torusGeometry args={[0.072, 0.007, 8, 36]} />
				<meshStandardMaterial color="#8c9298" metalness={0.8} roughness={0.3} emissive={new THREE.Color('#7dffe9').multiplyScalar(lueur * 3)} />
			</mesh>
			<mesh position={[0, 0, 0.046]} rotation={[Math.PI / 2, 0, 0]} material={MAT.chrome}>
				<cylinderGeometry args={[0.018, 0.018, 0.012, 16]} />
			</mesh>
			{/* étrier de frein */}
			<mesh position={[-0.06, 0.06, -0.072]} rotation={[0, 0, 0.8]} material={MAT.noir}>
				<boxGeometry args={[0.05, 0.03, 0.03]} />
			</mesh>
			{lueur > 0.01 && (
				<>
					<sprite position={[0, 0, 0.1]} scale={[0.5 * pulse, 0.5 * pulse, 1]}>
						<spriteMaterial map={halo} transparent opacity={lueur * 0.9} blending={THREE.AdditiveBlending} depthWrite={false} />
					</sprite>
					{[0, 1].map((k) => {
						const ph = (((temps * 0.06 + k * 0.5) % 1) + 1) % 1;
						return (
							<mesh key={k} position={[0, 0, 0.06]}>
								<torusGeometry args={[0.1 + ph * 0.17, 0.005, 6, 48]} />
								<meshBasicMaterial color="#5fffe0" transparent opacity={lueur * (1 - ph) * 0.9} blending={THREE.AdditiveBlending} depthWrite={false} />
							</mesh>
						);
					})}
					<pointLight position={[0, 0, 0.25]} color="#3cf0d0" intensity={lueur * 1.4} distance={1.2} decay={2} />
				</>
			)}
		</group>
	);
};

// ───────────────────────── Cadre ─────────────────────────
// Colonne inclinée (profil relevé sur la photo de côté)
const COLONNE: [number, number][] = [
	[0.02, 0.22],
	[0.205, 0.8],
	[0.225, 0.848],
	[0.27, 0.885],
	[0.33, 0.905],
	[0.375, 0.9],
	[0.425, 0.79],
	[0.4, 0.752],
	[0.35, 0.735],
	[0.31, 0.712],
	[0.15, 0.235],
	[0.125, 0.2],
];
// Plateau avec son nez relevé
const PLATEAU: [number, number][] = [
	[-0.31, 0.185],
	[0.11, 0.185],
	[0.17, 0.2],
	[0.198, 0.245],
	[0.188, 0.278],
	[0.162, 0.272],
	[0.135, 0.25],
	[-0.31, 0.25],
];
const ANGLE_COLONNE = Math.atan2(0.48, 0.16); // ≈ 71,6°

// Bras oscillant (position au repos, côté droit ; le gauche est symétrique)
const bras = (z: number) => ({
	bas: [PIVOT_AR.clone().setZ(z), AXE_AR.clone().setZ(z)],
	haut: [AXE_AR.clone().setZ(z), v(-0.55, 0.43, z), v(-0.42, 0.425, z), v(-0.33, 0.4, z * 0.98)],
	jambe: [v(-0.37, 0.405, z), v(-0.29, 0.24, z)],
});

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
	const decal = useTexture('decal-panneau.png');

	// Masse suspendue : elle s'abaisse à l'avant / à l'arrière selon la compression
	const tangage = (p.compressionAr - p.compressionAv) / (AXE_AV.x - AXE_AR.x);
	const descente = -(p.compressionAv + p.compressionAr) / 2;
	const suspendu = new THREE.Matrix4().makeRotationZ(tangage).setPosition(0, descente, 0);
	const S = (x: THREE.Vector3) => x.clone().applyMatrix4(suspendu);

	// Bras oscillant : il pivote sur le cadre, la roue arrière reste au sol
	const pivot = S(PIVOT_AR);
	const a0 = Math.atan2(AXE_AR.y - PIVOT_AR.y, AXE_AR.x - PIVOT_AR.x);
	const a1 = Math.atan2(AXE_AR.y - pivot.y, AXE_AR.x - pivot.x);
	const brasM = new THREE.Matrix4()
		.makeTranslation(pivot.x, pivot.y, 0)
		.multiply(new THREE.Matrix4().makeRotationZ(a1 - a0))
		.multiply(new THREE.Matrix4().makeTranslation(-PIVOT_AR.x, -PIVOT_AR.y, 0));
	const B = (x: THREE.Vector3) => x.clone().applyMatrix4(brasM);

	const cotes = [-0.09, 0.09];
	const brasPts = useMemo(() => cotes.map(bras), []);
	const boucle = useMemo(() => {
		const pts: THREE.Vector3[] = [];
		for (let i = 0; i <= 16; i++) {
			const t = (i / 16) * Math.PI;
			pts.push(v(-0.33 + 0.095 * Math.sin(t), 0.4 - 0.025 * Math.sin(t), -0.088 * Math.cos(t)));
		}
		return pts;
	}, []);
	const guidon = useMemo(
		() => [v(-0.075, 0.085, -0.37), v(-0.05, 0.08, -0.25), v(-0.01, 0.035, -0.13), v(0, 0, 0), v(-0.01, 0.035, 0.13), v(-0.05, 0.08, 0.25), v(-0.075, 0.085, 0.37)],
		[],
	);
	const potence = le(0.92);
	const cables = useMemo(
		() => [
			[potence.clone().add(v(-0.04, 0.05, 0.12)), v(0.33, 1.05, 0.14), v(0.3, 0.93, 0.05), v(0.29, 0.86, 0.02)],
			[potence.clone().add(v(-0.04, 0.05, -0.12)), v(0.36, 1.0, -0.13), v(0.31, 0.9, -0.04), v(0.3, 0.86, -0.02)],
		],
		[],
	);

	return (
		<group>
			{/* ───────── Partie suspendue : cadre, direction, plongeurs ───────── */}
			<group matrixAutoUpdate={false} matrix={suspendu}>
				<Profil pts={COLONNE} largeur={0.11} mat={MAT.sauge} />
				<Profil pts={PLATEAU} largeur={0.2} mat={MAT.sauge} biseau={0.008} />
				{/* panneau TROTT'PÉI des deux côtés de la colonne */}
				{[1, -1].map((s) => (
					<mesh key={s} position={[0.173, 0.5, s * 0.0575]} rotation={[0, s > 0 ? 0 : Math.PI, s > 0 ? ANGLE_COLONNE : -ANGLE_COLONNE + Math.PI]}>
						<planeGeometry args={[0.43, 0.088]} />
						<meshStandardMaterial map={decal} roughness={0.5} metalness={0.05} />
					</mesh>
				))}
				{/* bande jaune sur la face avant de la colonne */}
				<mesh position={[0.232, 0.476, 0]} rotation={[0, 0, ANGLE_COLONNE]}>
					<boxGeometry args={[0.47, 0.006, 0.05]} />
					<meshStandardMaterial color="#E3EF26" roughness={0.45} />
				</mesh>
				{/* rebords du plateau + perforations */}
				{[-0.098, 0.098].map((z) => (
					<mesh key={z} position={[-0.08, 0.262, z]} material={MAT.sauge} castShadow>
						<boxGeometry args={[0.46, 0.028, 0.012]} />
					</mesh>
				))}
				{Array.from({length: 22}, (_, i) => {
					const col = i % 11;
					const row = Math.floor(i / 11);
					return (
						<mesh key={i} position={[-0.29 + col * 0.026 + (row ? 0.013 : 0), 0.2505, row ? 0.07 : -0.07]} material={MAT.noirMat}>
							<cylinderGeometry args={[0.008, 0.008, 0.002, 10]} />
						</mesh>
					);
				})}
				{Array.from({length: 12}, (_, i) => (
					<mesh key={`n${i}`} position={[0.03 + (i % 4) * 0.026, 0.2505, -0.06 + Math.floor(i / 4) * 0.06]} material={MAT.noirMat}>
						<cylinderGeometry args={[0.009, 0.009, 0.002, 10]} />
					</mesh>
				))}
				{/* boîtier électronique + plaque */}
				<mesh position={[-0.12, 0.282, 0]} material={MAT.sauge} castShadow>
					<boxGeometry args={[0.24, 0.065, 0.1]} />
				</mesh>
				<mesh position={[-0.11, 0.282, 0.0505]} material={MAT.plaque}>
					<boxGeometry args={[0.13, 0.035, 0.002]} />
				</mesh>
				{/* patte de l'amortisseur */}
				{[-0.022, 0.022].map((z) => (
					<mesh key={z} position={[AMORTO_AV.x - 0.005, 0.33, z]} material={MAT.sauge} castShadow>
						<boxGeometry args={[0.05, 0.06, 0.008]} />
					</mesh>
				))}
				{/* béquille */}
				<Lien a={v(-0.04, 0.19, -0.085)} b={v(-0.13, 0.005, -0.14)} r={0.009} mat={MAT.noir} />

				{/* tube de direction + bande jaune */}
				<Lien a={le(0.49)} b={le(0.68)} r={0.04} r2={0.036} mat={MAT.sauge} />
				<group position={le(0.585)} rotation={[0, 0, ANGLE_FOURCHE]}>
					<mesh position={[0.039, 0, 0]}>
						<boxGeometry args={[0.006, 0.15, 0.05]} />
						<meshStandardMaterial color="#E3EF26" roughness={0.45} />
					</mesh>
				</group>
				{/* pivot, entretoises, potence, cintre */}
				<Lien a={le(0.68)} b={le(0.76)} r={0.02} mat={MAT.noir} />
				<Lien a={le(0.76)} b={potence} r={0.017} mat={MAT.noir} />
				<group position={potence} rotation={[0, 0, ANGLE_FOURCHE * 0.3]}>
					<mesh material={MAT.noir} castShadow>
						<boxGeometry args={[0.07, 0.04, 0.045]} />
					</mesh>
					<Tube pts={guidon} r={0.012} mat={MAT.noir} />
					{[-1, 1].map((s) => (
						<React.Fragment key={s}>
							<Lien a={v(-0.07, 0.084, s * 0.25)} b={v(-0.076, 0.086, s * 0.375)} r={0.019} mat={MAT.noirMat} />
							<Lien a={v(-0.06, 0.088, s * 0.22)} b={v(0.05, 0.06, s * 0.3)} r={0.006} mat={MAT.noir} />
							<mesh position={[-0.055, 0.085, s * 0.215]} material={MAT.noir}>
								<boxGeometry args={[0.04, 0.03, 0.03]} />
							</mesh>
						</React.Fragment>
					))}
					{/* sonnette + écran */}
					<mesh position={[-0.02, 0.06, 0.16]} material={MAT.noir}>
						<sphereGeometry args={[0.018, 12, 8]} />
					</mesh>
					<mesh position={[-0.01, 0.045, -0.1]} rotation={[0, 0, 0.6]} material={MAT.noir}>
						<boxGeometry args={[0.04, 0.012, 0.06]} />
					</mesh>
				</group>
				{cables.map((c, i) => (
					<Tube key={i} pts={c} r={0.004} mat={MAT.noir} />
				))}
				{/* té de fourche + plongeurs */}
				<group position={TE} rotation={[0, 0, ANGLE_FOURCHE]}>
					<mesh material={MAT.noir} castShadow>
						<boxGeometry args={[0.075, 0.05, 2 * Z_JAMBE + 0.07]} />
					</mesh>
					{[-1, 1].map((s) => (
						<mesh key={s} position={[0, 0.032, s * Z_JAMBE]} material={MAT.noir}>
							<cylinderGeometry args={[0.012, 0.012, 0.02, 8]} />
						</mesh>
					))}
				</group>
				{[-Z_JAMBE, Z_JAMBE].map((z) => (
					<Lien key={z} a={le(0.47).setZ(z)} b={le(0.17).setZ(z)} r={0.019} mat={MAT.plongeur} />
				))}
			</group>

			{/* ───────── Avant non suspendu : fourreaux, arceau, roue ───────── */}
			{[-Z_JAMBE, Z_JAMBE].map((z) => (
				<React.Fragment key={z}>
					<Lien a={AXE_AV.clone().setZ(z)} b={le(0.27).setZ(z)} r={0.027} r2={0.03} mat={MAT.noir} />
					<Lien a={le(0.262).setZ(z)} b={le(0.282).setZ(z)} r={0.024} mat={MAT.noirMat} />
				</React.Fragment>
			))}
			<group position={le(0.2)} rotation={[0, 0, ANGLE_FOURCHE]}>
				<mesh position={[0.045, 0, 0]} rotation={[0, Math.PI / 2, 0]} material={MAT.noir} castShadow>
					<torusGeometry args={[Z_JAMBE, 0.015, 10, 32, Math.PI]} />
				</mesh>
			</group>
			<Lien a={AXE_AV.clone().setZ(-Z_JAMBE - 0.02)} b={AXE_AV.clone().setZ(Z_JAMBE + 0.02)} r={0.011} mat={MAT.chrome} />
			<group position={AXE_AV}>
				<Roue avant angle={p.angleAv} lueur={p.lueurAv} temps={p.temps} />
			</group>

			{/* ───────── Arrière : bras oscillant à boucle + amortisseur ───────── */}
			<group matrixAutoUpdate={false} matrix={brasM}>
				{brasPts.map((b, i) => (
					<React.Fragment key={i}>
						<Lien a={b.bas[0]} b={b.bas[1]} r={0.022} mat={MAT.sauge} />
						<Tube pts={b.haut} r={0.017} mat={MAT.sauge} />
						<Lien a={b.jambe[0]} b={b.jambe[1]} r={0.017} mat={MAT.sauge} />
					</React.Fragment>
				))}
				<Tube pts={boucle} r={0.017} mat={MAT.sauge} />
				<Lien a={PIVOT_AR.clone().setZ(-0.11)} b={PIVOT_AR.clone().setZ(0.11)} r={0.018} mat={MAT.chrome} />
				<Lien a={AXE_AR.clone().setZ(-0.105)} b={AXE_AR.clone().setZ(0.105)} r={0.011} mat={MAT.chrome} />
				{/* patte arrière de l'amortisseur sur la boucle */}
				<Lien a={AMORTO_AR.clone().add(v(-0.005, 0.02, 0))} b={AMORTO_AR.clone().add(v(-0.005, -0.015, 0))} r={0.013} mat={MAT.sauge} />
			</group>
			<Amortisseur avant={S(AMORTO_AV)} arriere={B(AMORTO_AR)} />
			<group position={AXE_AR}>
				<Roue avant={false} angle={p.angleAr} lueur={p.lueurAr} temps={p.temps} />
			</group>
		</group>
	);
};

/** Amortisseur à air (corps noir, bague bleue, molette rouge, tige chromée qui coulisse). */
const Amortisseur: React.FC<{avant: THREE.Vector3; arriere: THREE.Vector3}> = ({avant, arriere}) => {
	const d = arriere.clone().sub(avant).normalize();
	const P = (t: number) => avant.clone().addScaledVector(d, t);
	const L = arriere.distanceTo(avant);
	return (
		<>
			{/* yeux de fixation */}
			{[avant, arriere].map((o, i) => (
				<mesh key={i} position={o} rotation={[Math.PI / 2, 0, 0]} material={MAT.noir}>
					<cylinderGeometry args={[0.014, 0.014, 0.05, 14]} />
				</mesh>
			))}
			<Lien a={P(0.01)} b={P(0.13)} r={0.021} mat={MAT.noir} />
			<Lien a={P(0.025)} b={P(0.09)} r={0.029} mat={MAT.noir} />
			<Lien a={P(0.09)} b={P(0.1)} r={0.03} mat={MAT.bleu} />
			<Lien a={P(0.13)} b={P(L - 0.012)} r={0.0085} mat={MAT.chrome} />
			<Lien a={P(L - 0.04)} b={P(L - 0.01)} r={0.016} mat={MAT.noir} />
			{/* molette rouge */}
			<Lien a={P(0.035).add(v(0, 0.025, 0))} b={P(0.035).add(v(0, 0.045, 0))} r={0.011} mat={MAT.rouge} />
		</>
	);
};
