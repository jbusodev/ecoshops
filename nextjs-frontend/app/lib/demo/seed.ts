/**
 * Demo seed data.
 *
 * Every shop, product and person below is fictional. The data mirrors the shape
 * returned by the Laravel API (see /backend) so that the frontend can run as a
 * fully static site with an in-browser demo backend.
 */

export type SeedProduct = {
    name: string;
    description: string;
    unit: string;
    price_min?: number;
    price_max?: number;
    /** 0 = out of stock, 1 = available, >1 = quantity in stock */
    available: number;
};

export type SeedShop = {
    name: string;
    description: string;
    address: string;
    zip: string;
    city: string;
    state: string;
    latitude: number;
    longitude: number;
    openingTime: string | null;
    phone: string;
    website: string | null;
    type_id: 1 | 2;
    categories_ids: number[];
    /** id of the owning user, null when the shop is unclaimed */
    user_id: number | null;
    created_by: number;
    covers: string[];
    products: SeedProduct[];
};

export const DEMO_TYPES = [
    { id: 1, name: 'Self-service' },
    { id: 2, name: 'Présence' },
];

export const DEMO_CATEGORIES = [
    { id: 1, name: 'Fruits & légumes', imgName: 'vegetable.png' },
    { id: 2, name: 'Produits laitiers, oeuf, ...', imgName: 'dairy-products.png' },
    { id: 3, name: 'Viandes et poissons', imgName: 'protein.png' },
    { id: 4, name: 'Boissons', imgName: 'alcohol.png' },
    { id: 5, name: 'Epicerie', imgName: 'groceries.png' },
    { id: 6, name: 'Fleures, plantes, ...', imgName: 'plants.png' },
    { id: 7, name: 'Soins du corps et bien-être', imgName: 'health.png' },
    { id: 8, name: 'Artisanat', imgName: 'craftsmanship.png' },
    { id: 9, name: 'Deuxième main', imgName: 'peer-to-peer.png' },
];

/** Demo account shown on the login page. */
export const DEMO_ACCOUNT = {
    email: 'demo@ecoshops.dev',
    password: 'Demo-1234',
};

export const DEMO_USERS = [
    {
        id: 1,
        politeness: 'Madame',
        firstname: 'Alex',
        lastname: 'Demo',
        email: DEMO_ACCOUNT.email,
        password: DEMO_ACCOUNT.password,
        company: 'Ferme des Trois Tilleuls',
        address: 'Chemin des Tilleuls 3',
        city: 'Boudry',
        zip: '2017',
        state: 'NE',
        country: 'CHE',
        phone: '+41320000101',
        locale: 'fr',
        verified: true,
    },
    {
        id: 2,
        politeness: 'Monsieur',
        firstname: 'Sam',
        lastname: 'Example',
        email: 'sam@example.com',
        password: 'Example-1234',
        company: null,
        address: null,
        city: 'Neuchâtel',
        zip: '2000',
        state: 'NE',
        country: 'CHE',
        phone: '+41320000102',
        locale: 'en',
        verified: true,
    },
];

export const DEMO_SHOPS: SeedShop[] = [
    {
        name: 'Ferme des Trois Tilleuls',
        description: "Petite ferme familiale au pied des vignes. Légumes de saison, oeufs de poules en plein air et jus de pomme pressé sur place. Libre-service ouvert tous les jours, paiement par TWINT ou caisse.",
        address: 'Chemin des Tilleuls 3', zip: '2017', city: 'Boudry', state: 'NE',
        latitude: 46.9531, longitude: 6.8390,
        openingTime: 'Tous les jours 7h - 20h',
        phone: '+41320000201', website: null,
        type_id: 1, categories_ids: [1, 2, 4],
        user_id: 1, created_by: 1,
        covers: ['vegetable', 'dairy-products'],
        products: [
            { name: 'Oeufs plein air', description: 'Boîte de 6 oeufs frais.', unit: 'boîte de 6', price_min: 4.8, available: 12 },
            { name: 'Courges', description: 'Butternut, potimarron et courge musquée selon la récolte.', unit: 'pièce', price_min: 3, price_max: 6, available: 1 },
            { name: 'Jus de pomme', description: 'Pressé et pasteurisé à la ferme.', unit: '1 litre', price_min: 3.5, available: 20 },
            { name: 'Pommes de terre', description: 'Variété Agria, idéale pour les frites.', unit: 'kg', price_min: 2.2, available: 0 },
        ],
    },
    {
        name: 'Le Panier du Littoral',
        description: "Épicerie de producteurs au bord du lac. Fromages, charcuterie, pain au levain et produits secs en vrac de la région.",
        address: 'Quai des Pêcheurs 14', zip: '2000', city: 'Neuchâtel', state: 'NE',
        latitude: 46.9896, longitude: 6.9293,
        openingTime: 'Mar - Sam 9h - 18h30',
        phone: '+41320000202', website: 'https://example.com/panier-littoral',
        type_id: 2, categories_ids: [5, 2, 3],
        user_id: null, created_by: 2,
        covers: ['groceries'],
        products: [
            { name: 'Pain au levain', description: 'Cuit chaque matin au feu de bois.', unit: '500 g', price_min: 5.5, available: 1 },
            { name: 'Gruyère d’alpage', description: 'Affiné 14 mois.', unit: '100 g', price_min: 3.9, available: 1 },
            { name: 'Lentilles vertes', description: 'Vrac, cultivées dans le Seeland.', unit: 'kg', price_min: 7.5, available: 1 },
        ],
    },
    {
        name: 'Distillerie du Val',
        description: "Absinthe et eaux-de-vie artisanales du Val-de-Travers. Dégustation sur rendez-vous.",
        address: 'Rue de la Gare 22', zip: '2105', city: 'Travers', state: 'NE',
        latitude: 46.9407, longitude: 6.6745,
        openingTime: 'Ven - Sam 14h - 18h',
        phone: '+41320000203', website: 'https://example.com/distillerie-du-val',
        type_id: 2, categories_ids: [4],
        user_id: null, created_by: 2,
        covers: ['alcohol'],
        products: [
            { name: 'Absinthe blanche', description: '53% vol., distillée selon une recette de 1890.', unit: '50 cl', price_min: 42, available: 1 },
            { name: 'Eau-de-vie de poire', description: 'Williams du Valais.', unit: '35 cl', price_min: 29, available: 1 },
        ],
    },
    {
        name: 'Les Jardins de Cortaillod',
        description: "Maraîcher bio en libre-service. Salades, tomates anciennes et herbes aromatiques cueillies le jour même.",
        address: 'Route des Jardins 8', zip: '2016', city: 'Cortaillod', state: 'NE',
        latitude: 46.9440, longitude: 6.8475,
        openingTime: 'Lun - Sam 8h - 19h',
        phone: '+41320000204', website: null,
        type_id: 1, categories_ids: [1, 6],
        user_id: null, created_by: 2,
        covers: ['vegetable', 'plants'],
        products: [
            { name: 'Salade batavia', description: 'Cueillie le matin.', unit: 'pièce', price_min: 2.5, available: 1 },
            { name: 'Tomates anciennes', description: 'Coeur de boeuf, noire de Crimée, ananas.', unit: 'kg', price_min: 8, price_max: 11, available: 1 },
            { name: 'Basilic en pot', description: 'Plantons bio.', unit: 'pot', price_min: 4, available: 6 },
        ],
    },
    {
        name: 'Boucherie de la Côte',
        description: "Viande de bœuf et d'agneau de pâturages neuchâtelois, saucisses maison et terrines.",
        address: 'Grand-Rue 41', zip: '2034', city: 'Peseux', state: 'NE',
        latitude: 46.9870, longitude: 6.8890,
        openingTime: 'Mar - Ven 8h - 12h / 14h - 18h30, Sam 8h - 16h',
        phone: '+41320000205', website: null,
        type_id: 2, categories_ids: [3],
        user_id: null, created_by: 2,
        covers: ['protein'],
        products: [
            { name: 'Saucisse neuchâteloise', description: 'Fumée au bois de hêtre.', unit: 'pièce ~300 g', price_min: 9.5, available: 1 },
            { name: 'Entrecôte de bœuf', description: 'Rassie 3 semaines.', unit: '100 g', price_min: 6.2, available: 1 },
        ],
    },
    {
        name: 'Atelier Bois & Laine',
        description: "Créations artisanales en bois local et laine de mouton : planches à découper, bols tournés, bonnets et chaussettes tricotés main.",
        address: 'Chemin du Moulin 5', zip: '2088', city: 'Cressier', state: 'NE',
        latitude: 47.0490, longitude: 7.0350,
        openingTime: 'Sam 10h - 17h',
        phone: '+41320000206', website: 'https://example.com/bois-et-laine',
        type_id: 2, categories_ids: [8],
        user_id: null, created_by: 2,
        covers: ['craftsmanship'],
        products: [
            { name: 'Planche à découper en noyer', description: 'Pièce unique.', unit: 'pièce', price_min: 45, price_max: 80, available: 4 },
            { name: 'Bonnet en laine', description: 'Tricoté main.', unit: 'pièce', price_min: 35, available: 0 },
        ],
    },
    {
        name: 'Fromagerie du Haut-Plateau',
        description: "Fromagerie villageoise : tomme, sérac et beurre de crème de lait cru. Distributeur automatique 24h/24.",
        address: 'Rue du Village 2', zip: '2316', city: 'Les Ponts-de-Martel', state: 'NE',
        latitude: 46.9970, longitude: 6.7310,
        openingTime: 'Distributeur 24h/24',
        phone: '+41320000207', website: null,
        type_id: 1, categories_ids: [2],
        user_id: null, created_by: 2,
        covers: ['dairy-products'],
        products: [
            { name: 'Tomme fleurette', description: 'Pâte molle, lait cru.', unit: 'pièce ~180 g', price_min: 5.8, available: 1 },
            { name: 'Beurre de crème', description: 'Baratté à l’ancienne.', unit: '200 g', price_min: 4.6, available: 1 },
        ],
    },
    {
        name: 'Herboristerie des Roches',
        description: "Tisanes, savons et baumes fabriqués à partir de plantes cueillies dans le Jura.",
        address: 'Rue des Roches 17', zip: '2300', city: 'La Chaux-de-Fonds', state: 'NE',
        latitude: 47.1035, longitude: 6.8270,
        openingTime: 'Mer - Sam 10h - 18h',
        phone: '+41320000208', website: 'https://example.com/herboristerie',
        type_id: 2, categories_ids: [7, 6],
        user_id: null, created_by: 2,
        covers: ['health', 'plants'],
        products: [
            { name: 'Tisane digestive', description: 'Mélisse, menthe, fenouil.', unit: '40 g', price_min: 8.5, available: 1 },
            { name: 'Savon au lait de chèvre', description: 'Saponifié à froid.', unit: 'pièce', price_min: 9, available: 1 },
        ],
    },
    {
        name: 'Recyclerie du Lac',
        description: "Seconde main : vêtements, vaisselle, livres et petits meubles remis en état par des bénévoles.",
        address: 'Avenue de la Gare 9', zip: '2502', city: 'Biel/Bienne', state: 'BE',
        latitude: 47.1368, longitude: 7.2468,
        openingTime: 'Mar - Sam 10h - 18h',
        phone: '+41320000209', website: null,
        type_id: 2, categories_ids: [9],
        user_id: null, created_by: 2,
        covers: ['peer-to-peer'],
        products: [
            { name: 'Lot de livres', description: 'Romans et BD.', unit: 'lot de 5', price_min: 10, available: 1 },
        ],
    },
    {
        name: 'Vergers de la Broye',
        description: "Arboriculteurs : pommes, poires, cerises et nectar de fruits. Self-service à l'entrée du verger.",
        address: 'Route de Payerne 30', zip: '1530', city: 'Payerne', state: 'VD',
        latitude: 46.8215, longitude: 6.9380,
        openingTime: 'Tous les jours 8h - 20h',
        phone: '+41260000210', website: null,
        type_id: 1, categories_ids: [1, 4],
        user_id: null, created_by: 2,
        covers: ['vegetable'],
        products: [
            { name: 'Pommes Gala', description: 'Cueillies à maturité.', unit: 'kg', price_min: 3.8, available: 1 },
            { name: 'Nectar de poire', description: 'Sans sucre ajouté.', unit: '75 cl', price_min: 4.5, available: 1 },
        ],
    },
    {
        name: 'Rucher des Tourbières',
        description: "Miel de montagne, propolis et bougies en cire d'abeille.",
        address: 'Les Taillères 4', zip: '2406', city: 'La Brévine', state: 'NE',
        latitude: 46.9790, longitude: 6.6050,
        openingTime: 'Sur rendez-vous',
        phone: '+41320000211', website: null,
        type_id: 2, categories_ids: [5, 8],
        user_id: null, created_by: 2,
        covers: ['groceries', 'craftsmanship'],
        products: [
            { name: 'Miel de montagne', description: 'Récolte de juillet.', unit: '500 g', price_min: 16, available: 1 },
            { name: 'Bougie en cire', description: 'Coulée à la main.', unit: 'pièce', price_min: 12, available: 8 },
        ],
    },
    {
        name: 'Domaine des Pierres Blanches',
        description: "Vigneron-encaveur : chasselas, oeil-de-perdrix et pinot noir. Caveau ouvert le week-end.",
        address: 'Chemin des Vignes 12', zip: '2012', city: 'Auvernier', state: 'NE',
        latitude: 46.9745, longitude: 6.8790,
        openingTime: 'Ven 16h - 19h, Sam 10h - 16h',
        phone: '+41320000212', website: 'https://example.com/pierres-blanches',
        type_id: 2, categories_ids: [4],
        user_id: 1, created_by: 1,
        covers: ['alcohol'],
        products: [
            { name: 'Chasselas', description: 'Sec et minéral.', unit: '75 cl', price_min: 14, available: 1 },
            { name: 'Oeil-de-perdrix', description: 'Rosé de pinot noir.', unit: '75 cl', price_min: 17, available: 1 },
            { name: 'Pinot noir', description: 'Élevé en fût.', unit: '75 cl', price_min: 22, available: 0 },
        ],
    },
    {
        name: 'Pépinière Les Saules',
        description: "Plantons de légumes, arbustes fruitiers et fleurs vivaces cultivés sans pesticides.",
        address: 'Route de Lyss 50', zip: '3236', city: 'Gampelen', state: 'BE',
        latitude: 47.0115, longitude: 7.0590,
        openingTime: 'Avr - Oct, Lun - Sam 8h - 18h',
        phone: '+41320000213', website: null,
        type_id: 2, categories_ids: [6],
        user_id: null, created_by: 2,
        covers: ['plants'],
        products: [
            { name: 'Plantons de tomates', description: '12 variétés.', unit: 'pot', price_min: 3.5, available: 1 },
            { name: 'Framboisier', description: 'Remontant.', unit: 'pot 2 l', price_min: 14, available: 1 },
        ],
    },
    {
        name: 'La Petite Laiterie',
        description: "Yogourts, lait pasteurisé en bouteille consignée et glaces artisanales.",
        address: 'Rue Centrale 6', zip: '1400', city: 'Yverdon-les-Bains', state: 'VD',
        latitude: 46.7785, longitude: 6.6410,
        openingTime: 'Lun - Sam 7h - 12h',
        phone: '+41240000214', website: null,
        type_id: 2, categories_ids: [2],
        user_id: null, created_by: 2,
        covers: ['dairy-products'],
        products: [
            { name: 'Yogourt nature', description: 'Pot en verre consigné.', unit: '180 g', price_min: 1.6, available: 1 },
            { name: 'Glace vanille', description: 'Vanille de Madagascar.', unit: '500 ml', price_min: 9.5, available: 1 },
        ],
    },
    {
        name: 'Marché paysan de Fribourg',
        description: "Collectif de producteurs fribourgeois : légumes, viande, fromage et pain réunis sous un même toit.",
        address: 'Place du Marché 1', zip: '1700', city: 'Fribourg', state: 'FR',
        latitude: 46.8065, longitude: 7.1620,
        openingTime: 'Mer et Sam 7h - 13h',
        phone: '+41260000215', website: 'https://example.com/marche-fribourg',
        type_id: 2, categories_ids: [1, 2, 3, 5],
        user_id: null, created_by: 2,
        covers: ['groceries', 'vegetable'],
        products: [
            { name: 'Vacherin fribourgeois', description: 'AOP.', unit: '100 g', price_min: 3.6, available: 1 },
            { name: 'Cuchaule', description: 'Brioche au safran.', unit: 'pièce', price_min: 9, available: 1 },
        ],
    },
    {
        name: 'Hofladen Sonnenberg',
        description: "Hofladen mit Selbstbedienung: Gemüse, Eier, Sirup und Konfitüren vom Hof.",
        address: 'Sonnenbergweg 7', zip: '3007', city: 'Bern', state: 'BE',
        latitude: 46.9370, longitude: 7.4290,
        openingTime: 'Täglich 7 - 21 Uhr',
        phone: '+41310000216', website: null,
        type_id: 1, categories_ids: [1, 2, 5],
        user_id: null, created_by: 2,
        covers: ['vegetable', 'groceries'],
        products: [
            { name: 'Holundersirup', description: 'Hausgemacht.', unit: '5 dl', price_min: 8, available: 1 },
            { name: 'Freilandeier', description: '6 Stück.', unit: 'Schachtel', price_min: 5, available: 1 },
        ],
    },
    {
        name: 'Cave du Lavaux',
        description: "Domaine en terrasses au-dessus du Léman. Dégustation et vente directe.",
        address: 'Route de la Corniche 18', zip: '1098', city: 'Epesses', state: 'VD',
        latitude: 46.4920, longitude: 6.7480,
        openingTime: 'Jeu - Dim 11h - 19h',
        phone: '+41210000217', website: 'https://example.com/cave-lavaux',
        type_id: 2, categories_ids: [4],
        user_id: null, created_by: 2,
        covers: ['alcohol'],
        products: [
            { name: 'Chasselas Grand Cru', description: 'Terroir de Lavaux.', unit: '75 cl', price_min: 24, available: 1 },
        ],
    },
    {
        name: 'Orto di Sorengo',
        description: "Orto biologico: verdure di stagione, castagne e farina di mais per la polenta.",
        address: 'Via dei Campi 3', zip: '6924', city: 'Sorengo', state: 'TI',
        latitude: 46.0005, longitude: 8.9330,
        openingTime: 'Lun - Sab 8 - 18',
        phone: '+41910000218', website: null,
        type_id: 1, categories_ids: [1, 5],
        user_id: null, created_by: 2,
        covers: ['vegetable'],
        products: [
            { name: 'Farina per polenta', description: 'Mais rosso del Ticino.', unit: 'kg', price_min: 7, available: 1 },
            { name: 'Castagne', description: 'Raccolta autunnale.', unit: 'kg', price_min: 9, available: 0 },
        ],
    },
];
