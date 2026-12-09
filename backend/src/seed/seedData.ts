// Exact catalog mirrored from src/data/travelData.ts
type Destination = Record<string, unknown> & { id: string };
type TourPackage = Record<string, unknown> & { id: string };
type HotelStay = Record<string, unknown> & { id: string };

export const DESTINATIONS: Destination[] = [
  {
    id: 'switzerland',
    name: 'Zermatt & Swiss Alps',
    country: 'Switzerland',
    region: 'Europe',
    category: 'Alpine & Nature',
    tagline: 'Glacier panoramas beneath the Matterhorn',
    description:
      'Board panoramic cogwheel railways above emerald alpine valleys, stay in timber-and-stone chalets, and dine at 3,100 meters overlooking eternal snowfields.',
    price: 2490,
    rating: 4.96,
    reviews: 428,
    duration: '7 Days',
    bestSeason: 'Jun â€“ Sep / Dec â€“ Mar',
    flightTime: '8h 40m',
    airportCode: 'ZRH',
    lat: 46.0207,
    lng: 7.7491,
    image: 'https://images.unsplash.com/photo-1530122037265-a5f1f91d3b99?auto=format&fit=crop&w=1400&q=85',
    gallery: [
      'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1527668752968-14dc70a27c95?auto=format&fit=crop&w=1200&q=80'
    ],
    highlights: ['Gornergrat Summit Railway', 'Private Helicopter Glacier Landing', 'Lake Brienz Cruise'],
    itinerary: [
      { day: 'Day 01â€“02', title: 'Zurich to Lake Lucerne', detail: 'First-class panoramic rail transfer and private Riva boat charter.' },
      { day: 'Day 03â€“05', title: 'Zermatt & Matterhorn Ridge', detail: 'Guided high-altitude traverse, igloo fondue tasting, and thermal spa recovery.' },
      { day: 'Day 06â€“07', title: 'Glacier Express to St. Moritz', detail: 'Excellence Class dining car journey across 291 bridges.' }
    ]
  },
  {
    id: 'bali',
    name: 'Ubud & Uluwatu',
    country: 'Bali',
    region: 'Asia',
    category: 'Beach & Islands',
    tagline: 'Emerald jungle sanctuaries and limestone cliffs',
    description:
      'Wake above misty Ayung River gorges in private infinity villas before trading terraced rice highlands for Indian Ocean surf breaks and cliffside sunset temples.',
    price: 1480,
    rating: 4.92,
    reviews: 615,
    duration: '8 Days',
    bestSeason: 'Apr â€“ Oct',
    flightTime: '11h 15m',
    airportCode: 'DPS',
    lat: -8.4095,
    lng: 115.1889,
    image: 'https://images.unsplash.com/photo-1537996194471-e657df975ab4?auto=format&fit=crop&w=1400&q=85',
    gallery: [
      'https://images.unsplash.com/photo-1518548419970-58e3b4079ab2?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1555400038-63f5ba517a47?auto=format&fit=crop&w=1200&q=80'
    ],
    highlights: ['Tirta Empul Water Blessing', 'Tegalalang Sunrise Walk', 'Uluwatu Cliff Private Yacht'],
    itinerary: [
      { day: 'Day 01â€“03', title: 'Ubud Rainforest Canopy', detail: 'Private pool villa in Sayan Ridge with Balinese herbal spa ritual.' },
      { day: 'Day 04â€“06', title: 'Mount Batur & Sidemen Valley', detail: 'Dawn caldera jeep ascent and artisan silversmith workshop.' },
      { day: 'Day 07â€“08', title: 'Uluwatu Peninsula', detail: 'Kecak fire dance at sunset and seafood dinner on Jimbaran Bay.' }
    ]
  },
  {
    id: 'paris',
    name: 'Paris & Champagne',
    country: 'Paris',
    region: 'Europe',
    category: 'Culture & Heritage',
    tagline: 'Haussmann boulevards, private ateliers, and grand cru cellars',
    description:
      'Experience Paris after hours with private Louvre curatorial access, Seine twilight cruising, and chauffeured vineyard tastings in Reims.',
    price: 2190,
    rating: 4.94,
    reviews: 534,
    duration: '6 Days',
    bestSeason: 'Apr â€“ Jun / Sep â€“ Nov',
    flightTime: '7h 30m',
    airportCode: 'CDG',
    lat: 48.8566,
    lng: 2.3522,
    image: 'https://images.unsplash.com/photo-1502602898657-3e91760cbb34?auto=format&fit=crop&w=1400&q=85',
    gallery: [
      'https://images.unsplash.com/photo-1499856871958-5b9627545d1a?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1511739001486-6bfe10ce785f?auto=format&fit=crop&w=1200&q=80'
    ],
    highlights: ['After-Hours Louvre Salon', 'Private Seine Mahogany Launch', 'Reims Chalk Cellar Tasting'],
    itinerary: [
      { day: 'Day 01â€“02', title: 'Saint-Germain & Left Bank', detail: 'Architectural walk, pastry masterclass, and rooftop Eiffel dinner.' },
      { day: 'Day 03â€“04', title: 'Versailles & Marais Galleries', detail: 'Private access to the Royal Opera and contemporary art studios.' },
      { day: 'Day 05â€“06', title: 'Champagne Day Excursion', detail: 'Chauffeured tour through Ã‰pernay and historic chalk caves.' }
    ]
  },
  {
    id: 'maldives',
    name: 'Baa Atoll Overwater',
    country: 'Maldives',
    region: 'Asia',
    category: 'Beach & Islands',
    tagline: 'Bioluminescent lagoons and private seaplane sanctuaries',
    description:
      'Touch down by twin-otter seaplane onto coral-ringed turquoise waters, diving alongside manta rays in UNESCO biosphere reefs.',
    price: 3290,
    rating: 4.99,
    reviews: 389,
    duration: '6 Days',
    bestSeason: 'Nov â€“ Apr',
    flightTime: '13h 20m',
    airportCode: 'MLE',
    lat: 5.1142,
    lng: 72.9999,
    image: 'https://images.unsplash.com/photo-1514282401047-d79a71a590e8?auto=format&fit=crop&w=1400&q=85',
    gallery: [
      'https://images.unsplash.com/photo-1573843981267-be1999ff37cd?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1540202404-a2f29016b523?auto=format&fit=crop&w=1200&q=80'
    ],
    highlights: ['Hanifaru Bay Manta Snorkel', 'Private Sandbank Starlight Dinner', 'Submerged Coral Observatory'],
    itinerary: [
      { day: 'Day 01â€“02', title: 'Seaplane Arrival & Lagoon Villa', detail: 'Direct reef entry from your overwater deck and sunset dhoni sail.' },
      { day: 'Day 03â€“04', title: 'Marine Biologist Reef Safari', detail: 'Guided drift snorkel with sea turtles and coral restoration dive.' },
      { day: 'Day 05â€“06', title: 'Castaway Sandbank Retreat', detail: 'Private chef picnic on an uninhabited white-sand cay.' }
    ]
  },
  {
    id: 'dubai',
    name: 'Dubai & Rub al Khali',
    country: 'Dubai',
    region: 'Middle East',
    category: 'Cosmopolitan',
    tagline: 'Futuristic skyline icons and golden desert conservation reserves',
    description:
      'Pair architectural marvels and marina superyacht charters with private Bedouin astronomy camps nestled inside protected Arabian dunes.',
    price: 1890,
    rating: 4.89,
    reviews: 472,
    duration: '5 Days',
    bestSeason: 'Oct â€“ Apr',
    flightTime: '6h 50m',
    airportCode: 'DXB',
    lat: 25.2048,
    lng: 55.2708,
    image: 'https://images.unsplash.com/photo-1512453979798-5ea266f8880c?auto=format&fit=crop&w=1400&q=85',
    gallery: [
      'https://images.unsplash.com/photo-1518684079-3c830dcef090?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1546412414-e1885259563a?auto=format&fit=crop&w=1200&q=80'
    ],
    highlights: ['Al Maha Dune Reserve Safari', 'Burj Khalifa Sky Lounge', 'Palm Jumeirah Twilight Yacht'],
    itinerary: [
      { day: 'Day 01â€“02', title: 'Downtown Skyline & Old Creek', detail: 'Private abra crossing through spice souks and sky-deck sunset.' },
      { day: 'Day 03â€“04', title: 'Arabian Desert Sanctuary', detail: 'Sunrise falconry display, Arabian oryx tracking, and stargazing.' },
      { day: 'Day 05', title: 'Dubai Marina Charter', detail: 'Half-day catamaran cruise past Ain Dubai and Burj Al Arab.' }
    ]
  },
  {
    id: 'japan',
    name: 'Kyoto & Mount Fuji',
    country: 'Japan',
    region: 'Asia',
    category: 'Culture & Heritage',
    tagline: 'Shinkansen precision, cedar shrines, and ryokan hot springs',
    description:
      'Travel from Tokyoâ€™s neon culinary alleys to Kyotoâ€™s moss-draped zen gardens and private onsen suites facing snow-crowned Mount Fuji.',
    price: 2680,
    rating: 4.98,
    reviews: 690,
    duration: '9 Days',
    bestSeason: 'Mar â€“ May / Oct â€“ Nov',
    flightTime: '12h 05m',
    airportCode: 'HND',
    lat: 35.0116,
    lng: 135.7681,
    image: 'https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?auto=format&fit=crop&w=1400&q=85',
    gallery: [
      'https://images.unsplash.com/photo-1528360983277-13d401cdc186?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1545569341-9eb8b30979d9?auto=format&fit=crop&w=1200&q=80'
    ],
    highlights: ['Private Arashiyama Bamboo Dawn', 'Hakone Open-Air Onsen Ryokan', 'Tsukiji Omakase Masterclass'],
    itinerary: [
      { day: 'Day 01â€“03', title: 'Tokyo Design & Gastronomy', detail: 'Ginza architecture tour, teamLab exhibition, and counter omakase.' },
      { day: 'Day 04â€“05', title: 'Hakone & Mount Fuji', detail: 'Private cedar-wood hot spring suite and Lake Ashi cruise.' },
      { day: 'Day 06â€“09', title: 'Kyoto Temples & Nara', detail: 'Tea ceremony with a Kyoto grandmaster and Fushimi Inari hike.' }
    ]
  },
  {
    id: 'egypt',
    name: 'Cairo, Luxor & Nile',
    country: 'Egypt',
    region: 'Africa',
    category: 'Culture & Heritage',
    tagline: 'Five millennia of monumental history along the Nile',
    description:
      'Stand beside the Great Pyramids with an Egyptologist before boarding an intimate dahabiya sailing vessel between Luxor and Aswan.',
    price: 1950,
    rating: 4.91,
    reviews: 342,
    duration: '8 Days',
    bestSeason: 'Oct â€“ Apr',
    flightTime: '9h 10m',
    airportCode: 'CAI',
    lat: 30.0444,
    lng: 31.2357,
    image: 'https://images.unsplash.com/photo-1539650116574-8efeb43e2750?auto=format&fit=crop&w=1400&q=85',
    gallery: [
      'https://images.unsplash.com/photo-1503177119275-0aa32b3a9368?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1553913861-c0fddf2619ee?auto=format&fit=crop&w=1200&q=80'
    ],
    highlights: ['Giza Plateau Dawn Entry', 'Grand Egyptian Museum Tour', 'Private Nile Dahabiya Sail'],
    itinerary: [
      { day: 'Day 01â€“03', title: 'Cairo & Giza Pyramids', detail: 'Private Sphinx enclosure access and curated Grand Egyptian Museum walkthrough.' },
      { day: 'Day 04â€“06', title: 'Luxor to Edfu Sailing', detail: 'Valley of the Kings tombs and candlelit temple visits along the Nile.' },
      { day: 'Day 07â€“08', title: 'Aswan & Philae Island', detail: 'Nubian village felucca sail and island sanctuary exploration.' }
    ]
  },
  {
    id: 'morocco',
    name: 'Marrakech & Sahara',
    country: 'Morocco',
    region: 'Africa',
    category: 'Culture & Heritage',
    tagline: 'Ochre medinas, Atlas cedar passes, and Erg Chebbi dunes',
    description:
      'Stay inside lantern-lit courtyard riads, cross the High Atlas mountains, and sleep beneath Saharan constellations in luxury desert tents.',
    price: 1690,
    rating: 4.93,
    reviews: 410,
    duration: '7 Days',
    bestSeason: 'Mar â€“ May / Sep â€“ Nov',
    flightTime: '7h 45m',
    airportCode: 'RAK',
    lat: 31.6295,
    lng: -7.9811,
    image: 'https://images.unsplash.com/photo-1539020140153-e479b8c22e70?auto=format&fit=crop&w=1400&q=85',
    gallery: [
      'https://images.unsplash.com/photo-1489749798305-4fea3ae63d43?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1548013146-72479768bada?auto=format&fit=crop&w=1200&q=80'
    ],
    highlights: ['Jardin Majorelle Morning Entry', 'Atlas Berber Village Lunch', 'Erg Chebbi Luxury Dune Camp'],
    itinerary: [
      { day: 'Day 01â€“02', title: 'Marrakech Medina & Riads', detail: 'Guided souk craft trail, Bahia Palace, and rooftop saffron tasting.' },
      { day: 'Day 03â€“05', title: 'Dades Gorge & Merzouga Dunes', detail: '4x4 expedition across kasbah valleys to sunset camel ridges.' },
      { day: 'Day 06â€“07', title: 'Atlas Retreat & Hammam', detail: 'Restorative cedar-and-argan spa ritual overlooking snow peaks.' }
    ]
  },
  {
    id: 'new-york',
    name: 'New York City',
    country: 'New York',
    region: 'Americas',
    category: 'Cosmopolitan',
    tagline: 'Architectural penthouses, gallery openings, and Hudson twilight',
    description:
      'Immerse yourself in Manhattanâ€™s creative pulse with private MoMA tours, Tribeca loft stays, Broadway house seats, and Hudson helicopter flights.',
    price: 2150,
    rating: 4.88,
    reviews: 518,
    duration: '5 Days',
    bestSeason: 'Apr â€“ Jun / Sep â€“ Dec',
    flightTime: '7h 55m',
    airportCode: 'JFK',
    lat: 40.7128,
    lng: -74.006,
    image: 'https://images.unsplash.com/photo-1496442226666-8d4d0e62e6e9?auto=format&fit=crop&w=1400&q=85',
    gallery: [
      'https://images.unsplash.com/photo-1534430480872-3498386e7856?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1522083165195-3424ed129620?auto=format&fit=crop&w=1200&q=80'
    ],
    highlights: ['Doors-Off Hudson Helicopter', 'Chelsea Private Gallery Walk', 'Central Park Carriage & Picnic'],
    itinerary: [
      { day: 'Day 01â€“02', title: 'SoHo, Tribeca & High Line', detail: 'Architectural loft check-in, curated gallery tour, and West Village dinner.' },
      { day: 'Day 03â€“04', title: 'Midtown Icons & Broadway', detail: 'Private museum preview, Central Park rowing, and orchestra seats.' },
      { day: 'Day 05', title: 'Brooklyn DUMBO & Harbor Sail', detail: 'Artisan coffee crawl and sunset schooner past Lady Liberty.' }
    ]
  },
  {
    id: 'italy',
    name: 'Amalfi & Dolomites',
    country: 'Italy',
    region: 'Europe',
    category: 'Coastal Escape',
    tagline: 'Cliffside lemon groves, Riva boats, and jagged limestone spires',
    description:
      'Cruise Positanoâ€™s pastel coves aboard a vintage wooden Riva before heading north to South Tyrolâ€™s dramatic alpine meadows and Michelin mountain huts.',
    price: 2390,
    rating: 4.97,
    reviews: 583,
    duration: '8 Days',
    bestSeason: 'May â€“ Oct',
    flightTime: '8h 25m',
    airportCode: 'NAP',
    lat: 40.6333,
    lng: 14.6029,
    image: 'https://images.unsplash.com/photo-1533105079780-92b9be482077?auto=format&fit=crop&w=1400&q=85',
    gallery: [
      'https://images.unsplash.com/photo-1516483638261-f4dbaf036963?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1523906834658-6e24ef2386f9?auto=format&fit=crop&w=1200&q=80'
    ],
    highlights: ['Capri Blue Grotto Private Boat', 'Ravello Cliffside Villa Concert', 'Seceda Ridgeline Heli-Hike'],
    itinerary: [
      { day: 'Day 01â€“04', title: 'Positano, Capri & Ravello', detail: 'Private wooden motorboat charter, cliffside cooking class, and coastal vineyards.' },
      { day: 'Day 05â€“08', title: 'Cortina & Alta Badia', detail: 'Scenic transfer to the Dolomites for alpine spa lodges and ridge trails.' }
    ]
  }
];

export const TOURS: TourPackage[] = [
  {
    id: 'alpine-grand-rail',
    title: 'Grand Glacier & Alpine Peaks Expedition',
    destination: 'Zermatt, St. Moritz & Lake Como',
    country: 'Switzerland',
    category: 'Alpine Adventure',
    durationDays: 8,
    groupSize: 'Max 10 Guests',
    price: 3150,
    rating: 4.97,
    reviews: 194,
    image: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?auto=format&fit=crop&w=1400&q=85',
    summary:
      'Traverse Europeâ€™s highest rail corridors in Excellence Class with private mountain guides, glacier helicopter flights, and lakeside palace stays.',
    included: ['Excellence Class Rail Passes', '5-Star Alpine Chalet Suites', 'Private Mountain Guide', 'Daily Gourmet Breakfast & 4 Dinners'],
    schedule: [
      { day: 'Days 1â€“3', focus: 'Lucerne & Jungfraujoch', notes: 'Private lake steamer and Europeâ€™s highest railway station.' },
      { day: 'Days 4â€“6', focus: 'Zermatt & Gornergrat', notes: 'Sunrise Matterhorn photography and glacier ridge trek.' },
      { day: 'Days 7â€“8', focus: 'Bernina Express to Como', notes: 'Cross the Brusio spiral viaduct into northern Italy.' }
    ]
  },
  {
    id: 'kyoto-samurai-trail',
    title: 'Imperial Kyoto & Nakasendo Heritage Trail',
    destination: 'Tokyo, Hakone & Kyoto',
    country: 'Japan',
    category: 'Cultural Immersion',
    durationDays: 10,
    groupSize: 'Max 8 Guests',
    price: 3690,
    rating: 4.99,
    reviews: 248,
    image: 'https://images.unsplash.com/photo-1528360983277-13d401cdc186?auto=format&fit=crop&w=1400&q=85',
    summary:
      'Walk preserved Edo-era post towns, stay in historic cedar ryokans, and unlock private temple sanctuaries normally closed to the public.',
    included: ['Green Car Shinkansen Tickets', 'Luxury Onsen Ryokans', 'Private Cultural Historian', 'Kaiseki & Omakase Dining'],
    schedule: [
      { day: 'Days 1â€“3', focus: 'Tokyo Architecture & Craft', notes: 'Private swordsmith visit and Ginza culinary walk.' },
      { day: 'Days 4â€“6', focus: 'Kiso Valley & Magome', notes: 'Guided cedar forest walk along the historic Nakasendo route.' },
      { day: 'Days 7â€“10', focus: 'Kyoto Zen Sanctuaries', notes: 'Private meditation at Daitoku-ji and Arashiyama boat ride.' }
    ]
  },
  {
    id: 'amalfi-capri-yacht',
    title: 'Tyrrhenian Coast & Capri Private Yacht Odyssey',
    destination: 'Amalfi, Positano & Capri',
    country: 'Italy',
    category: 'Coastal Escape',
    durationDays: 7,
    groupSize: 'Max 12 Guests',
    price: 2890,
    rating: 4.95,
    reviews: 176,
    image: 'https://images.unsplash.com/photo-1516483638261-f4dbaf036963?auto=format&fit=crop&w=1400&q=85',
    summary:
      'Sail between hidden sea caves, cliffside lemon orchards, and Michelin-starred coastal terraces with a dedicated skipper and sommelier.',
    included: ['Private 65ft Motor Yacht', 'Cliffside Boutique Hotels', 'Campania Vineyard Tastings', 'VIP Transfers'],
    schedule: [
      { day: 'Days 1â€“3', focus: 'Positano & Li Galli Islands', notes: 'Private cove anchoring and cliffside sunset aperitivo.' },
      { day: 'Days 4â€“5', focus: 'Capri & Anacapri', notes: 'Early Blue Grotto entry and Monte Solaro chairlift.' },
      { day: 'Days 6â€“7', focus: 'Ravello & Amalfi', notes: 'Villa Cimbrone gardens and artisanal limoncello estate.' }
    ]
  },
  {
    id: 'sahara-atlas-expedition',
    title: 'Atlas Peaks to Sahara Starlight Caravan',
    destination: 'Marrakech, Ait Benhaddou & Merzouga',
    country: 'Morocco',
    category: 'Luxury Expedition',
    durationDays: 8,
    groupSize: 'Max 10 Guests',
    price: 2290,
    rating: 4.94,
    reviews: 162,
    image: 'https://images.unsplash.com/photo-1489749798305-4fea3ae63d43?auto=format&fit=crop&w=1400&q=85',
    summary:
      'Journey in custom luxury 4x4 cruisers from Marrakechâ€™s royal palaces across snow-dusted Berber passes to private desert dune pavilions.',
    included: ['Private 4x4 Land Cruisers', 'Heritage Riads & Desert Tents', 'Astronomer & Berber Guides', 'All Meals & Private Transfers'],
    schedule: [
      { day: 'Days 1â€“2', focus: 'Marrakech Royal Medina', notes: 'Private palace access and spice market culinary tour.' },
      { day: 'Days 3â€“5', focus: 'Draa Valley & Erg Chebbi', notes: 'Sunset camel ridge trek and acoustic desert fireside dinner.' },
      { day: 'Days 6â€“8', focus: 'High Atlas Kasbah', notes: 'Mountain village trekking and traditional hammam spa.' }
    ]
  }
];

export const HOTELS: HotelStay[] = [
  {
    id: 'cervo-zermatt',
    name: 'CERVO Mountain Boutique Resort',
    city: 'Zermatt',
    country: 'Switzerland',
    tier: 'Alpine Sanctuary' as any,
    pricePerNight: 680,
    rating: 4.96,
    reviews: 312,
    image: 'https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?auto=format&fit=crop&w=1400&q=85',
    amenities: ['Matterhorn View Terrace', 'Onsen Thermal Pools', 'Ski-In Access', 'Alpine Herb Spa'],
    suiteType: 'Nomad Matterhorn Loft'
  },
  {
    id: 'soneva-fushi',
    name: 'Soneva Fushi Overwater Reserve',
    city: 'Baa Atoll',
    country: 'Maldives',
    tier: 'Ultra Luxury',
    pricePerNight: 1290,
    rating: 4.99,
    reviews: 418,
    image: 'https://images.unsplash.com/photo-1573843981267-be1999ff37cd?auto=format&fit=crop&w=1400&q=85',
    amenities: ['Retractable Star Roof', 'Lagoon Water Slide', 'Private Barefoot Butler', 'Observatory Dining'],
    suiteType: 'Water Reserve with Slide'
  },
  {
    id: 'aman-kyoto',
    name: 'Aman Kyoto Forest Pavilion',
    city: 'Kyoto',
    country: 'Japan',
    tier: 'Eco Sanctuary',
    pricePerNight: 980,
    rating: 4.98,
    reviews: 275,
    image: 'https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?auto=format&fit=crop&w=1400&q=85',
    amenities: ['Private Hinoki Onsen', 'Moss Garden Sanctuary', 'Kaiseki Pavilion', 'Tea Ceremony Room'],
    suiteType: 'Washigamine Pavilion'
  },
  {
    id: 'la-mamounia',
    name: 'La Mamounia Royal Palace & Gardens',
    city: 'Marrakech',
    country: 'Morocco',
    tier: 'Ultra Luxury',
    pricePerNight: 740,
    rating: 4.95,
    reviews: 364,
    image: 'https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1400&q=85',
    amenities: ['17-Acre Royal Gardens', 'Marble Hammam Spa', 'Atlas Mountain Views', 'Private Riad Option'],
    suiteType: 'Koutoubia Prestige Suite'
  },
  {
    id: 'le-sirenuse',
    name: 'Le Sirenuse Cliffside Palazzo',
    city: 'Positano',
    country: 'Italy',
    tier: 'Boutique Design',
    pricePerNight: 890,
    rating: 4.97,
    reviews: 298,
    image: 'https://images.unsplash.com/photo-1551882547-ff40c63fe5fa?auto=format&fit=crop&w=1400&q=85',
    amenities: ['Michelin Star La Sponda', 'Riva Boat Fleet', 'Lemon Terrace Pool', 'Aveda Sea Spa'],
    suiteType: 'Sea View Junior Suite'
  },
  {
    id: 'capella-ubud',
    name: 'Capella Ubud Rainforest Tented Camp',
    city: 'Ubud',
    country: 'Bali',
    tier: 'Eco Sanctuary',
    pricePerNight: 790,
    rating: 4.94,
    reviews: 339,
    image: 'https://images.unsplash.com/photo-1582719508461-905c673771fd?auto=format&fit=crop&w=1400&q=85',
    amenities: ['Private Saltwater Pool', 'Jungle Canopy Deck', '24h Capella Culturist', 'Campfire Dining'],
    suiteType: 'Keliki Valley Tent'
  }
];

