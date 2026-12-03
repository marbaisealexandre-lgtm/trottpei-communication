// Découpage du reel (30 fps) : début et durée de chaque scène, en frames
export const SCENES = {
	accroche: {from: 0, duree: 90}, // 0-3 s
	devinette: {from: 90, duree: 210}, // 3-10 s
	revelation: {from: 300, duree: 300}, // 10-20 s
	message: {from: 600, duree: 210}, // 20-27 s
	action: {from: 810, duree: 90}, // 27-30 s
};
export const DUREE_TOTALE = 900;
