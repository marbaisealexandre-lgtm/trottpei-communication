export type ReelProps = {
	/** Accroche : « magritte » = Ceci n'est pas une trottinette. / « pei » = Lé pa in trottinette… lé in TROTT'PÉI ! */
	hook: 'magritte' | 'pei';
	/** Bandeau « Idée cadeau de Noël » sur l'écran de fin */
	noel: boolean;
	/** Ex. "2 x 1000 W". Laisser vide pour ne rien afficher. */
	PUISSANCE_MOTEURS: string;
	/** Ex. "40 km". Laisser vide pour ne rien afficher. */
	AUTONOMIE: string;
	/** Joue assets/voixoff.mp3 (les textes restent à l'écran comme sous-titres) */
	voixOff: boolean;
	/** Rempli automatiquement : fichiers trouvés dans ./assets */
	dispo: string[];
};
