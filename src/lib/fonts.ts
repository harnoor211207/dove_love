/** Single source of truth for web fonts: used by the page <head> and by the PNG exporter. */
export const FONT_CSS_URL =
  "https://fonts.googleapis.com/css2?" +
  [
    "family=Cormorant+Garamond:ital,wght@0,400;0,500;0,600;1,400;1,500",
    "family=DM+Sans:wght@400;500;600;700",
    "family=Caveat:wght@400;500;600",
    "family=Pinyon+Script",
    "family=Playfair+Display:ital,wght@0,400;0,500;0,600;1,400;1,500;1,600",
    "family=Cinzel:wght@500;600;700",
  ].join("&") +
  "&display=swap";

/** Families the cards rely on; the exporter waits for each before rendering. */
export const CARD_FONTS = [
  '400 40px "Cormorant Garamond"',
  'italic 400 40px "Cormorant Garamond"',
  '500 40px "Cormorant Garamond"',
  '400 20px "DM Sans"',
  '600 20px "DM Sans"',
  '500 40px "Caveat"',
  '400 40px "Pinyon Script"',
  '400 40px "Playfair Display"',
  '500 40px "Playfair Display"',
  'italic 400 40px "Playfair Display"',
  'italic 600 40px "Playfair Display"',
  '600 40px "Cinzel"',
];
