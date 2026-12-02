// ─────────────────────────────────────────────────────────────
// PLANS ET MÉDIAS
// Pour remplacer un média : dépose un fichier dans ./assets avec l'un des
// noms listés dans `fichiers` (le premier trouvé est utilisé, une vidéo .mp4
// passe avant la photo .jpg). Sinon, un écran coloré « À REMPLACER » s'affiche.
// `cadrage` = point de la photo gardé au centre quand on la recadre en 9:16
// (ex. '30% 50%' = on garde plutôt la gauche).
// ─────────────────────────────────────────────────────────────
export type Plan = {
	id: string;
	description: string;
	fichiers: string[];
	cadrage?: string;
	couleur: string;
};

const variantes = (nom: string) => [`${nom}.mp4`, `${nom}.mov`, `${nom}.jpg`, `${nom}.jpeg`, `${nom}.png`];

export const PLANS = {
	roue: {
		id: 'roue',
		description: 'gros plan roue crantée dans la terre ou sur un sentier',
		fichiers: variantes('s1-roue-crantee'),
		cadrage: '50% 50%',
		couleur: '#5b3a29',
	},
	vtt: {
		id: 'vtt',
		description: 'plan qui fait penser à un VTT (pied sur le plateau, gros pneu)',
		fichiers: variantes('s2-vtt'),
		cadrage: '50% 50%',
		couleur: '#2f4f3a',
	},
	quad: {
		id: 'quad',
		description: 'plan qui fait penser à un quad (rangée de grosses roues)',
		fichiers: variantes('s2-quad'),
		cadrage: '45% 50%',
		couleur: '#6b2d1f',
	},
	ville: {
		id: 'ville',
		description: 'trottinette sur du bitume, façon trottinette de ville',
		fichiers: variantes('s2-trottinette-ville'),
		cadrage: '42% 50%',
		couleur: '#3d4a55',
	},
	suspense: {
		id: 'suspense',
		description: 'détail mystère (logo sur le cadre) pour le suspense',
		fichiers: variantes('s2-suspense-logo'),
		cadrage: '68% 50%',
		couleur: '#1c2b2c',
	},
	paysage: {
		id: 'paysage',
		description: 'grand paysage (Volcan, sentier) avec les trottinettes',
		fichiers: variantes('s4-paysage-volcan'),
		cadrage: '30% 50%',
		couleur: '#7a4a2a',
	},
	balade: {
		id: 'balade',
		description: 'le groupe en balade sur le sentier',
		fichiers: variantes('s4-balade-groupe'),
		cadrage: '55% 50%',
		couleur: '#4a5d3a',
	},
	vue: {
		id: 'vue',
		description: 'le groupe qui admire la vue',
		fichiers: variantes('s4-groupe-vue'),
		cadrage: '60% 50%',
		couleur: '#3a5a6a',
	},
	sourire: {
		id: 'sourire',
		description: 'un grand sourire en balade',
		fichiers: variantes('s4-grand-sourire'),
		cadrage: '42% 40%',
		couleur: '#8a6a2a',
	},
} satisfies Record<string, Plan>;

export const LOGO = 'logo.png';
export const MUSIQUE = 'musique.mp3';
export const VOIX_OFF = 'voixoff.mp3';
export const VOIX_OFF_PEI = 'voixoff-pei.mp3';
export const SFX = {
	buzzer: 'sfx/buzzer.mp3',
	whoosh: 'sfx/whoosh.mp3',
	impact: 'sfx/impact.mp3',
	suspense: 'sfx/suspense.mp3',
	boing: 'sfx/boing.mp3',
	zap: 'sfx/zap.mp3',
	pop: 'sfx/pop.mp3',
};

// Tous les fichiers dont on vérifie la présence avant le rendu
export const FICHIERS_A_VERIFIER: string[] = [
	...Object.values(PLANS).flatMap((p) => p.fichiers),
	LOGO,
	MUSIQUE,
	VOIX_OFF,
	VOIX_OFF_PEI,
	...Object.values(SFX),
];

export const trouver = (plan: Plan, dispo: string[]) => plan.fichiers.find((f) => dispo.includes(f));
