// Couleurs et repères de la charte TROTT'PÉI (00-marque/charte-graphique.md)
export const C = {
	jaune: '#E3EF26', // signature (logo, étiquettes)
	vertProfond: '#003539', // fonds premium, fin de vidéo
	vertTropical: '#B4E214', // lime, vert tropical
	rougeVolcan: '#C8381E', // rouge terre volcanique : croix, ressorts
	orange: '#FF6900', // un seul élément émotion : le bandeau Noël
	blanc: '#FFFFFF',
	noir: '#000000',
};

export const W = 1080;
export const H = 1920;
export const FPS = 30;

// Zones couvertes par l'interface Reels / TikTok : rien d'important dedans
export const SAFE_TOP = 250;
export const SAFE_BOTTOM = 340;
export const SAFE_MAX_Y = H - SAFE_BOTTOM; // 1580

export const FONT_DISPLAY = 'TP Display'; // Inter Display Black (+ Italic)
export const FONT_BODY = 'TP Body'; // Inter ExtraBold

export const TEXT_SHADOW =
	'0 6px 18px rgba(0,0,0,0.65), 0 2px 4px rgba(0,0,0,0.8), 0 0 2px rgba(0,0,0,0.9)';
