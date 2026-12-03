import React from 'react';
import {C, FONT_DISPLAY, TEXT_SHADOW} from '../theme';

/** Grand texte blanc, italique et ombré, lisible sur n'importe quelle image. */
export const GrosTexte: React.FC<{
	children: React.ReactNode;
	taille?: number;
	couleur?: string;
	italique?: boolean;
	style?: React.CSSProperties;
}> = ({children, taille = 96, couleur = C.blanc, italique = true, style}) => (
	<div
		style={{
			fontFamily: FONT_DISPLAY,
			fontStyle: italique ? 'italic' : 'normal',
			fontSize: taille,
			lineHeight: 1.05,
			color: couleur,
			textAlign: 'center',
			textShadow: TEXT_SHADOW,
			letterSpacing: -1,
			...style,
		}}
	>
		{children}
	</div>
);

/** Étiquette sur fond plein (jaune signature par défaut). */
export const Etiquette: React.FC<{
	children: React.ReactNode;
	taille?: number;
	fond?: string;
	couleur?: string;
	style?: React.CSSProperties;
}> = ({children, taille = 64, fond = C.jaune, couleur = C.vertProfond, style}) => (
	<div
		style={{
			display: 'inline-block',
			fontFamily: FONT_DISPLAY,
			fontSize: taille,
			lineHeight: 1.1,
			color: couleur,
			backgroundColor: fond,
			padding: `${taille * 0.18}px ${taille * 0.36}px`,
			borderRadius: taille * 0.22,
			boxShadow: '0 10px 30px rgba(0,0,0,0.45)',
			textAlign: 'center',
			...style,
		}}
	>
		{children}
	</div>
);
