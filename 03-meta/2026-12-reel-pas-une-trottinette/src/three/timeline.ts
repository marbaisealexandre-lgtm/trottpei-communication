import * as THREE from 'three';
import {Easing, interpolate} from 'remotion';
import {clamp} from '../components/anim';
import {H, W} from '../theme';

// ─────────────────────────────────────────────────────────────
// Déroulé de la scène 3 (frames relatives à la scène, 30 fps)
// ─────────────────────────────────────────────────────────────
export const T = {
	apparition: [0, 60], // 10-12 s : arrivée + un tour complet
	fourche: [60, 120], // 12-14 s
	amorto: [120, 180], // 14-16 s
	moteurAv: [180, 210], // 16-17 s
	moteurAr: [210, 240], // 17-18 s
	final: [240, 300], // 18-20 s : dézoom, petit saut, ça tourne
} as const;
export const SAUT = [258, 274] as const;

// ─────────────────────────────────────────────────────────────
// Cotes relevées sur les photos de la flotte (mètres, avant vers +X, côté droit vers +Z)
// Pneus 24 x 4.0, empattement ≈ 1,30 m, guidon ≈ 1,25 m du sol.
// ─────────────────────────────────────────────────────────────
export const R_ROUE = 0.33;
export const EMPATTEMENT = 0.65; // demi-empattement
export const ANGLE_FOURCHE = 0.44; // ≈ 25°
export const AXE = new THREE.Vector3(-Math.sin(ANGLE_FOURCHE), Math.cos(ANGLE_FOURCHE), 0); // vers le haut
export const AXE_AV = new THREE.Vector3(EMPATTEMENT, R_ROUE, 0);
export const AXE_AR = new THREE.Vector3(-EMPATTEMENT, R_ROUE, 0);
export const le = (d: number, base = AXE_AV) => base.clone().addScaledVector(AXE, d);
export const TE = le(0.47); // té de fourche
export const Z_JAMBE = 0.1; // écart des jambes de fourche
export const PIVOT_AR = new THREE.Vector3(-0.28, 0.215, 0); // pivot du bras oscillant
export const AMORTO_AV = new THREE.Vector3(-0.01, 0.355, 0); // œil avant (sur le cadre)
export const AMORTO_AR = new THREE.Vector3(-0.235, 0.375, 0); // œil arrière (sur la boucle du bras)

export const YAW = -0.55; // trois-quarts avant, côté droit

// Points d'intérêt (repère de la trottinette) pour la caméra et les étiquettes
export const POINTS = {
	ensemble: new THREE.Vector3(0, 0.62, 0),
	fourche: le(0.3).add(new THREE.Vector3(0, 0, Z_JAMBE)),
	amorto: AMORTO_AV.clone().lerp(AMORTO_AR, 0.5),
	moteurAv: AXE_AV.clone().add(new THREE.Vector3(0, 0, 0.05)),
	moteurAr: AXE_AR.clone().add(new THREE.Vector3(0, 0, 0.05)),
	pneu: AXE_AV.clone().add(new THREE.Vector3(0.2, 0.25, 0.06)),
};

// ─────────────────────────────────────────────────────────────
// Transformation du modèle : arrivée en un tour, rotation lente à la fin, petit saut
// ─────────────────────────────────────────────────────────────
export const hauteurSaut = (f: number) => {
	if (f < SAUT[0] || f > SAUT[1]) return 0;
	const t = (f - SAUT[0]) / (SAUT[1] - SAUT[0]);
	return 0.26 * Math.sin(Math.PI * t);
};

export const modele = (f: number) => {
	const t = interpolate(f, [0, 36], [0, 1], {...clamp, easing: Easing.out(Easing.back(1.3))});
	const tour = interpolate(f, [0, 58], [0, 1], {...clamp, easing: Easing.out(Easing.cubic)});
	const fin = interpolate(f, [T.final[0] + 4, T.final[1]], [0, 1], {...clamp, easing: Easing.inOut(Easing.sin)});
	return {
		echelle: Math.max(0.0001, t),
		rotY: YAW - (1 - tour) * Math.PI * 2 + fin * 0.7,
		y: interpolate(f, [0, 30], [0.5, 0], {...clamp, easing: Easing.out(Easing.cubic)}) + hauteurSaut(f),
		cabre: f > SAUT[0] && f < SAUT[1] ? -0.08 * Math.sin((Math.PI * (f - SAUT[0])) / (SAUT[1] - SAUT[0])) : 0,
	};
};

export const versMonde = (p: THREE.Vector3, f: number) => {
	const m = modele(f);
	return p
		.clone()
		.applyAxisAngle(new THREE.Vector3(0, 0, 1), m.cabre)
		.multiplyScalar(m.echelle)
		.applyAxisAngle(new THREE.Vector3(0, 1, 0), m.rotY)
		.add(new THREE.Vector3(0, m.y, 0));
};

// ─────────────────────────────────────────────────────────────
// Suspensions : compression qui rebondit (amorti)
// ─────────────────────────────────────────────────────────────
const rebond = (f: number, start: number, enfonce = 0.06) => {
	const t = f - start;
	if (t < 0) return 0;
	if (t < 7) return enfonce * Easing.inOut(Easing.quad)(t / 7);
	const u = t - 7;
	return enfonce * Math.exp(-u / 9) * Math.cos(u * 0.42);
};
export const compressionAv = (f: number) =>
	rebond(f, T.fourche[0] + 18) + rebond(f, T.fourche[0] + 40, 0.04) + rebond(f, SAUT[1], 0.05);
export const compressionAr = (f: number) =>
	rebond(f, T.amorto[0] + 18) + rebond(f, T.amorto[0] + 40, 0.04) + rebond(f, SAUT[1], 0.05);

// ─────────────────────────────────────────────────────────────
// Moteurs : lueur électrique (0 → 1)
// ─────────────────────────────────────────────────────────────
const allume = (f: number, a: number, b: number) => interpolate(f, [a, a + 6, b - 4, b], [0, 1, 1, 0.15], clamp);
const ensemble = (f: number) => interpolate(f, [T.final[0] + 10, T.final[0] + 16], [0, 1], clamp);
export const lueurAv = (f: number) => Math.max(allume(f, T.moteurAv[0] + 6, T.moteurAv[1] + 4), ensemble(f));
export const lueurAr = (f: number) => Math.max(allume(f, T.moteurAr[0] + 6, T.moteurAr[1] + 2), ensemble(f));

/** Angle des roues : elles tournent quand leur moteur est allumé. */
export const angleRoue = (f: number, lueur: (f: number) => number) => {
	let a = 0;
	for (let i = 0; i < f; i++) a += lueur(i) * 0.17;
	return -a;
};

// ─────────────────────────────────────────────────────────────
// Caméra : plans clés + interpolation douce
// ─────────────────────────────────────────────────────────────
type Cle = {f: number; cible: THREE.Vector3; dir: THREE.Vector3; dist: number; fov: number};
const dir = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z).normalize();
const M = (p: THREE.Vector3) => versMonde(p, 200); // pose fixe pendant les zooms

const CENTRE = new THREE.Vector3(0, 0.66, 0);
const LARGE = {cible: CENTRE, dir: dir(0.15, 0.3, 1), dist: 6.0, fov: 30};

const CLES: Cle[] = [
	{f: 0, ...LARGE, dist: 6.8},
	{f: 54, ...LARGE},
	{f: 72, cible: M(POINTS.fourche), dir: dir(0.7, 0.22, 1), dist: 2.3, fov: 30},
	{f: 114, cible: M(POINTS.fourche), dir: dir(0.5, 0.18, 1), dist: 2.15, fov: 30},
	{f: 132, cible: M(POINTS.amorto), dir: dir(-0.25, 0.45, 1), dist: 1.7, fov: 30},
	{f: 174, cible: M(POINTS.amorto), dir: dir(-0.1, 0.4, 1), dist: 1.6, fov: 30},
	{f: 188, cible: M(POINTS.moteurAv), dir: dir(0.45, 0.12, 1), dist: 2.1, fov: 30},
	{f: 206, cible: M(POINTS.moteurAv), dir: dir(0.35, 0.1, 1), dist: 2.0, fov: 30},
	{f: 218, cible: M(POINTS.moteurAr), dir: dir(-0.4, 0.12, 1), dist: 2.1, fov: 30},
	{f: 236, cible: M(POINTS.moteurAr), dir: dir(-0.3, 0.1, 1), dist: 2.0, fov: 30},
	{f: 256, ...LARGE, cible: CENTRE.clone().add(new THREE.Vector3(0, 0.12, 0)), dist: 6.6},
	{f: 300, ...LARGE, cible: CENTRE.clone().add(new THREE.Vector3(0, 0.12, 0)), dir: dir(0.05, 0.26, 1), dist: 6.9},
];

export const camera = (f: number) => {
	let i = 0;
	while (i < CLES.length - 2 && f >= CLES[i + 1].f) i++;
	const a = CLES[i];
	const b = CLES[i + 1];
	const t = interpolate(f, [a.f, b.f], [0, 1], {...clamp, easing: Easing.inOut(Easing.cubic)});
	const cible = a.cible.clone().lerp(b.cible, t);
	const d = a.dir.clone().lerp(b.dir, t).normalize();
	const dist = a.dist + (b.dist - a.dist) * t;
	return {position: cible.clone().addScaledVector(d, dist), cible, fov: a.fov + (b.fov - a.fov) * t};
};

/** Projette un point du modèle à l'écran (pixels), pour accrocher les étiquettes. */
export const ecran = (p: THREE.Vector3, f: number) => {
	const c = camera(f);
	const cam = new THREE.PerspectiveCamera(c.fov, W / H, 0.05, 100);
	cam.position.copy(c.position);
	cam.lookAt(c.cible);
	cam.updateMatrixWorld();
	cam.updateProjectionMatrix();
	const v = versMonde(p, f).project(cam);
	return {x: ((v.x + 1) / 2) * W, y: ((1 - v.y) / 2) * H};
};
