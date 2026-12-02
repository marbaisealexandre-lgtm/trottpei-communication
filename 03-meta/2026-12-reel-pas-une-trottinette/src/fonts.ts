import {continueRender, delayRender, staticFile} from 'remotion';
import {FONT_BODY, FONT_DISPLAY} from './theme';

// Polices de la marque, livrées dans assets/fonts (pas de téléchargement)
const FONTS: [string, string, string][] = [
	[FONT_DISPLAY, 'fonts/InterDisplay-Black.otf', 'normal'],
	[FONT_DISPLAY, 'fonts/InterDisplay-BlackItalic.otf', 'italic'],
	[FONT_BODY, 'fonts/Inter-ExtraBold.otf', 'normal'],
];

let loaded = false;
export const loadBrandFonts = () => {
	if (loaded || typeof document === 'undefined') return;
	loaded = true;
	const handle = delayRender('Polices TROTT\'PÉI');
	Promise.all(
		FONTS.map(async ([family, file, style]) => {
			const face = new FontFace(family, `url(${staticFile(file)})`, {style, weight: '900'});
			await face.load();
			document.fonts.add(face);
		}),
	)
		.then(() => continueRender(handle))
		.catch((e) => {
			console.error(e);
			continueRender(handle);
		});
};
