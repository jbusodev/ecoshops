import { Carrot, Milk, Beef, Wine, ShoppingBasket, Sprout, HeartPulse, Pickaxe, HeartHandshake } from 'lucide-react';

export const BASE_API_URL = process.env.NEXT_PUBLIC_API_URL;
export const BASE_BACKEND_URL = process.env.NEXT_PUBLIC_BACKEND_URL;

export const INIT_LATITUDE = 46.979064;
export const INIT_LONGITUDE = 6.898312;

export const ALLOWED_LOCALES = ['de', 'en', 'fr', 'it'];

export const MAX_IMAGES = 5;
export const MIN_CATEGORIES = 1;

/** Used to referrence categories images. */
export const CATEGORIES_DICT: { [key: number]: string } = {
  1: 'vegetable',
  2: 'dairy-products',
  3: 'protein',
  4: 'alcohol',
  5: 'groceries',
  6: 'plants',
  7: 'health',
  8: 'craftsmanship',
  9: 'peer-to-peer',
} as const;

/* used for localization in SelectGroup. */
export const TYPES_INTL_DICT: { [key: number]: string } = {
  1: 'types.self-service',
  2: 'types.presence',
} as const;

/* used for localization in SelectGroup. */
export const CATEGORIES_INTL_DICT: { [key: number]: string } = {
  1: 'categories.vegetable',
  2: 'categories.dairy-products',
  3: 'categories.protein',
  4: 'categories.alcohol',
  5: 'categories.groceries',
  6: 'categories.plants',
  7: 'categories.health',
  8: 'categories.craftsmanship',
  9: 'categories.peer-to-peer',
} as const;


/* used for referrence in SelectGroup. */
export const LANGUAGE_INTL_DICT: { [key: string]: string } = {
  "de": 'languages.de',
  "en": 'languages.en',
  "fr": 'languages.fr',
  "it": 'languages.it'
} as const;

/* used for referrence in SelectGroup. */
export const REPORT_INTL_DICT: { [key: string]: string } = {
  "impersonification": 'reasons.impersonification',
  "fake": 'reasons.fake',
  "other": 'reasons.other',
} as const;

export const ICONS = {
  Carrot,
  Milk,
  Beef,
  Wine,
  ShoppingBasket,
  Sprout,
  HeartPulse,
  Pickaxe,
  HeartHandshake,
};

export const CH_STATES: string[] = ['AG', 'AI', 'AR', 'BE', 'BL', 'BS', 'FR', 'GE', 'GL', 'GR', 'JU', 'LU', 'NE', 'NW', 'OW', 'SG', 'SH', 'SO', 'SZ', 'TG', 'TI', 'UR', 'VD', 'VS', 'ZG', 'ZH'];

export const COUNTRIES = [
  { id: "CHE", name: "Suisse" },
  { id: "AUT", name: "Autriche" },
  { id: "DEU", name: "Allemagne" },
  { id: "FRA", name: "France" },
  { id: "ITA", name: "Italie" },
  { id: "BEL", name: "Belgique" },
  { id: "LUX", name: "Luxembourg" },
  { id: "Pays-Bas", name: "Pays-Bas" },
  { id: "MCO", name: "Monaco" },
  { id: "LCH", name: "Liechtenstein" },
  { id: "Andorre", name: "Andorre" },
  { id: "ESP", name: "Espagne" },
  { id: "POR", name: "Portugal" },
  { id: "Danemark", name: "Danemark" },
  { id: "Suède", name: "Suède" },
  { id: "Finlande", name: "Finlande" },
  { id: "Norvège", name: "Norvège" },
  { id: "Royaume-Uni", name: "Royaume-Uni" },
  { id: "Irlande", name: "Irlande" },
  { id: "Pologne", name: "Pologne" },
  { id: "Tchéquie", name: "Tchéquie" },
  { id: "Slovénie", name: "Slovénie" },
  { id: "SVK", name: "Slovaquie" },
  { id: "Hongrie", name: "Hongrie" },
  { id: "Croatie", name: "Croatie" },
  { id: "Serbie", name: "Serbie" },
  { id: "Bosnie-Herzégovine", name: "Bosnie-Herzégovine" },
  { id: "Monténégro", name: "Monténégro" },
  { id: "Kosovo", name: "Kosovo" },
  { id: "Macédoine du Nord", name: "Macédoine du Nord" },
  { id: "Albanie", name: "Albanie" },
  { id: "Grèce", name: "Grèce" },
  { id: "Roumanie", name: "Roumanie" },
  { id: "Bulgarie", name: "Bulgarie" },
  { id: "Moldavie", name: "Moldavie" },
  { id: "Turquie", name: "Turquie" },
  { id: "Chypre", name: "Chypre" },
  { id: "Ukraine", name: "Ukraine" },
  { id: "Biélorussie", name: "Biélorussie" },
  { id: "Lituanie", name: "Lituanie" },
  { id: "Lettonie", name: "Lettonie" },
  { id: "Estonie", name: "Estonie" },
  { id: "Arménie", name: "Arménie" },
  { id: "Azerbaïdjan", name: "Azerbaïdjan" },
  { id: "Géorgie", name: "Géorgie" },
  { id: "Israël", name: "Israël" },
  { id: "Égypte", name: "Égypte" },
  { id: "Liban", name: "Liban" },
  { id: "Jordanie", name: "Jordanie" },
  { id: "Syrie", name: "Syrie" },
  { id: "Irak", name: "Irak" },
  { id: "Iran", name: "Iran" },
  { id: "Pakistan", name: "Pakistan" },
  { id: "Afghanistan", name: "Afghanistan" },
  { id: "Inde", name: "Inde" },
  { id: "Chine", name: "Chine" },
  { id: "Mongolie", name: "Mongolie" },
  { id: "Corée du Sud", name: "Corée du Sud" },
  { id: "Japon", name: "Japon" },
  { id: "Sri Lanka", name: "Sri Lanka" },
  { id: "Malaisie", name: "Malaisie" },
  { id: "Singapour", name: "Singapour" },
  { id: "Indonésie", name: "Indonésie" },
  { id: "Thaïlande", name: "Thaïlande" },
  { id: "Vietnam", name: "Vietnam" },
  { id: "Myanmar", name: "Myanmar" },
  { id: "Cambodge", name: "Cambodge" },
  { id: "Laos", name: "Laos" },
  { id: "Bangladesh", name: "Bangladesh" },
  { id: "Népal", name: "Népal" },
  { id: "Bhoutan", name: "Bhoutan" },
  { id: "Maldives", name: "Maldives" },
  { id: "Timor-Leste", name: "Timor-Leste" },
  { id: "Papouasie-Nouvelle-Guinée", name: "Papouasie-Nouvelle-Guinée" },
  { id: "Fidji", name: "Fidji" },
  { id: "Vanuatu", name: "Vanuatu" },
  { id: "Samoa", name: "Samoa" },
  { id: "Tonga", name: "Tonga" },
  { id: "Nauru", name: "Nauru" },
  { id: "Kiribati", name: "Kiribati" },
  { id: "Rép. Démocratique du Congo", name: "Rép. Démocratique du Congo" },
  { id: "Cameroun", name: "Cameroun" },
  { id: "Nigeria", name: "Nigeria" },
  { id: "Ghana", name: "Ghana" },
  { id: "Togo", name: "Togo" },
  { id: "Bénin", name: "Bénin" },
  { id: "Burkina Faso", name: "Burkina Faso" },
  { id: "Mali", name: "Mali" },
  { id: "Niger", name: "Niger" },
  { id: "Sénégal", name: "Sénégal" },
  { id: "Côte d'Ivoire", name: "Côte d'Ivoire" },
  { id: "Guinée", name: "Guinée" },
  { id: "Liberia", name: "Liberia" },
  { id: "Sierra Leone", name: "Sierra Leone" },
  { id: "Gambie", name: "Gambie" },
  { id: "Mauritanie", name: "Mauritanie" },
  { id: "Algérie", name: "Algérie" },
  { id: "Tunisie", name: "Tunisie" },
  { id: "Libye", name: "Libye" }
]

export const AVAILABILITY = [
  { id: "1", name: "Épuisé" },
  { id: "2", name: "Disponible" },
]

export const CATEGORIES_ICONS_DICT: { index: number; name: keyof typeof ICONS; classes: string }[] = [
  { index: 1, name: 'Carrot', classes: 'bg-green-100 text-green-800' },
  { index: 2, name: 'Milk', classes: 'bg-blue-100 text-blue-800' },
  { index: 3, name: 'Beef', classes: 'bg-red-100 text-red-800' },
  { index: 4, name: 'Wine', classes: 'bg-purple-100 text-purple-800' },
  { index: 5, name: 'ShoppingBasket', classes: 'bg-yellow-100 text-yellow-800' },
  { index: 6, name: 'Sprout', classes: 'bg-green-100 text-green-800' },
  { index: 7, name: 'HeartPulse', classes: 'bg-pink-100 text-pink-800' },
  { index: 8, name: 'Pickaxe', classes: 'bg-gray-100 text-gray-800' },
  { index: 9, name: 'HeartHandshake', classes: 'bg-indigo-100 text-indigo-800' },
];