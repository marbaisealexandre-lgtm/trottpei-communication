import * as THREE from 'three';
import {Easing, interpolate} from 'remotion';
import {clamp} from '../components/anim';
import {H, W} from '../theme';

// ─────────────────────────────────────────────────────────────
// Déroulé de la scène 3 (frames relatives à la scène, 30 fps)
// ─────────────────────────────────────────────────────────────
export const T = {
	apparition: [0, 60], // 10-12 s
	fourche: [60, 120], // 12-14 s
	amorto: [120, 180], // 14-16 s
	moteurAv: [180, 210], // 16-17 s
	moteurAr: [210, 240], // 17-18 s
	final: [240, 300], // 18-20 s
} as const;

// ─────────────────────────────────────────────────────────────
// Géométrie de référence (mètres, avant de la trottinette vers +X)
// ─────────────────────────────────────────────────────────────
export const R_ROUE = 0.32;
export const EMPATTEMENT = 0.68; // demi-empattement
export const ANGLE_FOURCHE = 0.31; // inclinaison de la colonne (rad)
export const AXE = new THREE.Vector3(-Math.sin(ANGLE_FOURCHE), Math.cos(ANGLE_FOURCHE), 0); // vers le haut
export const AXE_AV = new THREE.Vector3(EMPATTEMENT, R_ROUE, 0);
export const AXE_AR = new THREE.Vector3(-EMPATTEMENT, R_ROUE, 0);
export const le = (base: THREE.Vector3, d: number) => base.clone().addScaledVector(AXE, d);
export const TE = le(AXE_AV, 0.52); // té de fourche
export const HAUT_FOURREAU = 0.3; // haut des fourreaux (depuis l'axe de roue)
export const PIVOT_AR = new THREE.Vector3(-0.3, 0.29, 0);
export const Z_AMORTO = 0.15;
export const HAUT_AMORTO = new THREE.Vector3(-0.4, 0.64, Z_AMORTO);
export const BAS_AMORTO = new THREE.Vector3(-0.56, 0.37, Z_AMORTO - 0.02);

export const YAW = -0.55; // trois-quarts avant, côté amortisseur visible

// Points d'intérêt (repère de la trottinette) pour la caméra et les étiquettes
export const POINTS = {
	ensemble: new THREE.Vector3(0, 0.6, 0),
	ressortAv: le(AXE_AV, 0.41).add(new THREE.Vector3(0, 0, 0.12)),
	amorto: HAUT_AMORTO.clone().lerp(BAS_AMORTO, 0.5),
	moteurAv: AXE_AV.clone().add(new THREE.Vector3(0, 0, 0.05)),
	moteurAr: AXE_AR.clone().add(new THREE.Vector3(0, 0, 0.05)),
	pneu: AXE_AV.clone().add(new THREE.Vector3(0.18, 0.24, 0.06)),
};

// ─────────────────────────────────────────────────────────────
// Transformation du modèle (apparition : échelle + rotation)
// ─────────────────────────────────────────────────────────────
export const modele = (f: number) => {
	const t = interpolate(f, [0, 42], [0, 1], {...clamp, easing: Easing.out(Easing.back(1.4))});
	const r = interpolate(f, [0, 50], [0, 1], {...clamp, easing: Easing.out(Easing.cubic)});
	return {
		echelle: Math.max(0.0001, t),
		rotY: YAW - (1 - r) * Math.PI * 2.2,
		y: interpolate(f, [0, 30], [0.4, 0], {...clamp, easing: Easing.out(Easing.cubic)}),
	};
};

export const versMonde = (p: THREE.Vector3, f: number) => {
	const m = modele(f);
	return p
		.clone()
		.multiplyScalar(m.echelle)
		.applyAxisAngle(new THREE.Vector3(0, 1, 0), m.rotY)
		.add(new THREE.Vector3(0, m.y, 0));
};

// ─────────────────────────────────────────────────────────────
// Suspensions : compression qui rebondit (amorti)
// ─────────────────────────────────────────────────────────────
const rebond = (f: number, start: number) => {
	const t = f - start;
	if (t < 0) return 0;
	const enfonce = 0.075;
	if (t < 7) return enfonce * Easing.inOut(Easing.quad)(t / 7);
	const u = t - 7;
	return enfonce * Math.exp(-u / 9) * Math.cos(u * 0.42);
};
export const compressionAv = (f: number) => rebond(f, T.fourche[0] + 18) + rebond(f, T.fourche[0] + 42) * 0.6;
export const compressionAr = (f: number) => rebond(f, T.amorto[0] + 18) + rebond(f, T.amorto[0] + 42) * 0.6;

// ─────────────────────────────────────────────────────────────
// Moteurs : lueur électrique (0 → 1)
// ─────────────────────────────────────────────────────────────
const allume = (f: number, a: number, b: number) =>
	interpolate(f, [a, a + 6, b - 4, b], [0, 1, 1, 0.15], clamp);
export const lueurAv = (f: number) =>
	Math.max(allume(f, T.moteurAv[0] + 8, T.moteurAv[1] + 4), f >= T.final[0] + 10 ? interpolate(f, [T.final[0] + 10, T.final[0] + 16], [0, 1], clamp) : 0);
export const lueurAr = (f: number) =>
	Math.max(allume(f, T.moteurAr[0] + 8, T.moteurAr[1] + 2), f >= T.final[0] + 10 ? interpolate(f, [T.final[0] + 10, T.final[0] + 16], [0, 1], clamp) : 0);

/** Angle des roues : elles tournent quand leur moteur est allumé. */
export const angleRoue = (f: number, lueur: (f: number) => number) => {
	let a = 0;
	for (let i = 0; i < f; i++) a += lueur(i) * 0.16;
	return -a;
};

// ─────────────────────────────────────────────────────────────
// Caméra : plans clés + interpolation douce
// ─────────────────────────────────────────────────────────────
type Cle = {f: number; cible: THREE.Vector3; dir: THREE.Vector3; dist: number; fov: number};
const dir = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z).normalize();
const M = (p: THREE.Vector3) => versMonde(p, 999); // position finale du modèle

const LARGE = {cible: M(POINTS.ensemble).add(new THREE.Vector3(0, 0.02, 0)), dir: dir(0.15, 0.32, 1), dist: 6.2, fov: 30};

const CLES: Cle[] = [
	{f: 0, ...LARGE, dist: 7.0},
	{f: 52, ...LARGE},
	{f: 72, cible: M(POINTS.ressortAv), dir: dir(0.55, 0.25, 1), dist: 2.5, fov: 30},
	{f: 112, cible: M(POINTS.ressortAv), dir: dir(0.4, 0.2, 1), dist: 2.35, fov: 30},
	{f: 132, cible: M(POINTS.amorto), dir: dir(-0.35, 0.3, 1), dist: 2.35, fov: 30},
	{f: 172, cible: M(POINTS.amorto), dir: dir(-0.2, 0.25, 1), dist: 2.2, fov: 30},
	{f: 190, cible: M(POINTS.moteurAv), dir: dir(0.45, 0.12, 1), dist: 2.2, fov: 30},
	{f: 206, cible: M(POINTS.moteurAv), dir: dir(0.35, 0.1, 1), dist: 2.1, fov: 30},
	{f: 220, cible: M(POINTS.moteurAr), dir: dir(-0.35, 0.12, 1), dist: 2.2, fov: 30},
	{f: 236, cible: M(POINTS.moteurAr), dir: dir(-0.3, 0.1, 1), dist: 2.1, fov: 30},
	{f: 256, ...LARGE, dir: dir(0.05, 0.3, 1), dist: 6.1},
	{f: 300, ...LARGE, dir: dir(-0.05, 0.28, 1), dist: 5.9},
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
	return {
		position: cible.clone().addScaledVector(d, dist),
		cible,
		fov: a.fov + (b.fov - a.fov) * t,
	};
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
