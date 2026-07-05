import type { Place, PlaceType } from '../lib/types';
import { useLivePlacesStore } from '../store/useLivePlacesStore';

const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

function P(
  destId: string, type: PlaceType, name: string, area: string,
  lat: number, lng: number, rating: number, reviews: number, price: number,
  tags: string[], desc: string,
): Place {
  return { id: `${destId}-${slug(name)}`, destId, type, name, area, lat, lng, rating, reviews, price, tags, desc };
}

export const PLACES: Place[] = [
  /* ---------------- Paris ---------------- */
  P('paris', 'hotel', 'Le Meurice', '1st arr. · Tuileries', 48.8656, 2.3286, 4.8, 2140, 980, ['Palace', 'Iconic', 'Spa'], 'A palace hotel facing the Tuileries with Versailles-inspired salons and impeccable service.'),
  P('paris', 'hotel', 'Hôtel des Grands Boulevards', '2nd arr.', 48.8718, 2.3432, 4.6, 890, 260, ['Boutique', 'Design', 'Central'], 'Playful, intimate boutique rooms above one of the city’s best-value bistro courtyards.'),
  P('paris', 'hotel', 'Generator Paris', '10th arr. · Canal', 48.8794, 2.3707, 4.2, 3120, 95, ['Budget', 'Social', 'Rooftop'], 'Design-led budget stay near Canal Saint-Martin with a rooftop bar overlooking Sacré-Cœur.'),
  P('paris', 'restaurant', 'Septime', '11th arr.', 48.8531, 2.3838, 4.7, 1650, 4, ['Modern French', 'Tasting menu'], 'Casual-brilliant modern French cooking; one of the toughest tables in town — book ahead.'),
  P('paris', 'restaurant', 'L’As du Fallafel', 'Le Marais', 48.8575, 2.3591, 4.5, 9800, 1, ['Street food', 'Iconic'], 'The Marais falafel institution — expect a queue, take it to Place des Vosges.'),
  P('paris', 'restaurant', 'Bouillon Chartier', '9th arr.', 48.8721, 2.3431, 4.3, 22000, 2, ['Classic', 'Historic'], 'An 1896 workers’ canteen serving classic French dishes at almost unbelievable prices.'),
  P('paris', 'attraction', 'Eiffel Tower', 'Champ de Mars', 48.8584, 2.2945, 4.7, 140000, 2, ['Iconic', 'Views'], 'Book the summit at sunset and watch the city switch its lights on beneath you.'),
  P('paris', 'attraction', 'Louvre Museum', '1st arr.', 48.8606, 2.3376, 4.8, 210000, 2, ['Art', 'Museum'], 'The world’s most visited museum — pick two wings, not ten, and enter via Porte des Lions.'),
  P('paris', 'attraction', 'Montmartre & Sacré-Cœur', '18th arr.', 48.8867, 2.3431, 4.7, 88000, 1, ['Views', 'Historic quarter'], 'Winding village streets, artist squares and the white basilica with the best free view in Paris.'),
  P('paris', 'experience', 'Seine Evening Cruise', 'Port de la Bourdonnais', 48.8608, 2.2926, 4.6, 31000, 2, ['Romantic', 'Night'], 'Glide past Notre-Dame and the Eiffel Tower’s hourly sparkle from the water.'),
  P('paris', 'experience', 'Le Marais Food Walk', 'Le Marais', 48.8592, 2.3617, 4.9, 2400, 3, ['Food tour', 'Small group'], 'Three hours of cheese, charcuterie, pastry and history in the city’s liveliest quarter.'),

  /* ---------------- Tokyo ---------------- */
  P('tokyo', 'hotel', 'Park Hyatt Tokyo', 'Shinjuku', 35.6853, 139.6905, 4.8, 3400, 720, ['Luxury', 'Views', 'Iconic'], 'The Lost in Translation classic — skyline views, a legendary bar and serene service above Shinjuku.'),
  P('tokyo', 'hotel', 'Hoshinoya Tokyo', 'Ōtemachi', 35.6866, 139.7645, 4.8, 980, 850, ['Ryokan', 'Onsen', 'Luxury'], 'A vertical ryokan in the financial district with tatami floors and a rooftop onsen.'),
  P('tokyo', 'hotel', 'The Millennials Shibuya', 'Shibuya', 35.6621, 139.7013, 4.3, 2100, 70, ['Capsule', 'Tech', 'Budget'], 'Smart-pod capsule hotel with co-working space, free happy hour and a perfect Shibuya location.'),
  P('tokyo', 'restaurant', 'Sushi Saito', 'Roppongi', 35.6641, 139.7315, 4.9, 410, 4, ['Sushi', 'Michelin'], 'Three Michelin stars, eight seats — perhaps the hardest and most rewarding reservation in Tokyo.'),
  P('tokyo', 'restaurant', 'Ichiran Shibuya', 'Shibuya', 35.6613, 139.7003, 4.4, 18000, 1, ['Ramen', 'Solo booths'], 'Order tonkotsu ramen by vending machine and slurp it in your own focus booth. Open late.'),
  P('tokyo', 'restaurant', 'Gonpachi Nishi-Azabu', 'Nishi-Azabu', 35.6588, 139.7242, 4.3, 9400, 3, ['Izakaya', 'Iconic'], 'The soaring izakaya that inspired Kill Bill’s showdown scene — skewers, soba and sake.'),
  P('tokyo', 'attraction', 'Sensō-ji Temple', 'Asakusa', 35.7148, 139.7967, 4.7, 96000, 1, ['Temple', 'Historic'], 'Tokyo’s oldest temple, approached through the Thunder Gate and a lantern-lit market street.'),
  P('tokyo', 'attraction', 'Shibuya Crossing & Sky', 'Shibuya', 35.6595, 139.7005, 4.6, 52000, 2, ['Iconic', 'Views'], 'Watch a thousand people cross at once, then see it from above at Shibuya Sky at dusk.'),
  P('tokyo', 'attraction', 'teamLab Planets', 'Toyosu', 35.6494, 139.7898, 4.7, 41000, 2, ['Immersive art', 'Family'], 'Barefoot, knee-deep, mirror-infinite digital art you walk through. Book timed entry early.'),
  P('tokyo', 'experience', 'Tsukiji Outer Market Tour', 'Tsukiji', 35.6654, 139.7707, 4.8, 5300, 2, ['Food tour', 'Morning'], 'Graze tamagoyaki, tuna and street sushi with a guide who knows every stall.'),
  P('tokyo', 'experience', 'Golden Gai Bar Hop', 'Shinjuku', 35.6938, 139.7048, 4.6, 1900, 2, ['Nightlife', 'Local'], 'Six tiny bars, two hundred stories — a guided crawl through Shinjuku’s lantern-lit alleys.'),

  /* ---------------- Rome ---------------- */
  P('rome', 'hotel', 'Hotel de Russie', 'Piazza del Popolo', 41.9109, 12.4769, 4.7, 1850, 780, ['Luxury', 'Garden'], 'Terraced secret gardens between the Spanish Steps and Piazza del Popolo.'),
  P('rome', 'hotel', 'The Beehive', 'Termini', 41.9014, 12.5036, 4.5, 2300, 90, ['Budget', 'Eco', 'Social'], 'A beloved eco-minded guesthouse with a garden café, steps from Termini station.'),
  P('rome', 'hotel', 'G-Rough', 'Piazza Navona', 41.8975, 12.4718, 4.6, 640, 340, ['Boutique', 'Design'], 'Ten suites of raw plaster, vintage Italian design and Navona at the doorstep.'),
  P('rome', 'restaurant', 'Roscioli', 'Campo de’ Fiori', 41.894, 12.4747, 4.6, 7800, 3, ['Roman', 'Deli', 'Wine'], 'Salumeria-meets-restaurant: the carbonara and burrata that launch a thousand pilgrimages.'),
  P('rome', 'restaurant', 'Da Enzo al 29', 'Trastevere', 41.8873, 12.4772, 4.6, 6100, 2, ['Trattoria', 'Classic'], 'Tiny Trastevere trattoria doing cacio e pepe and amatriciana exactly right. Queue early.'),
  P('rome', 'restaurant', 'Pizzarium', 'Prati', 41.9073, 12.4459, 4.5, 11000, 1, ['Pizza al taglio', 'Street food'], 'Gabriele Bonci’s legendary pizza by the slice — creative toppings, perfect crumb.'),
  P('rome', 'attraction', 'Colosseum & Forum', 'Centro Storico', 41.8902, 12.4922, 4.8, 250000, 2, ['Ancient', 'Iconic'], 'The amphitheatre of empire — combine with the Forum and Palatine Hill on one ticket.'),
  P('rome', 'attraction', 'Vatican Museums & St. Peter’s', 'Vatican City', 41.9065, 12.4536, 4.7, 190000, 2, ['Art', 'Museum'], 'Four miles of galleries ending at the Sistine Chapel; climb the dome for the view.'),
  P('rome', 'attraction', 'Trevi Fountain & Pantheon Walk', 'Centro Storico', 41.9009, 12.4833, 4.8, 160000, 1, ['Iconic', 'Free'], 'Rome’s greatest hits in a single evening stroll — go after 10pm for elbow room.'),
  P('rome', 'experience', 'Pasta Masterclass', 'Trastevere', 41.8896, 12.4694, 4.9, 3800, 2, ['Cooking class', 'Small group'], 'Roll tonnarelli with a Roman nonna, then eat your homework with local wine.'),

  /* ---------------- Barcelona ---------------- */
  P('barcelona', 'hotel', 'Hotel Casa Fuster', 'Gràcia', 41.4001, 2.1521, 4.6, 2200, 380, ['Modernist', 'Rooftop'], 'A modernist landmark at the top of Passeig de Gràcia with a jazz club and skyline roof.'),
  P('barcelona', 'hotel', 'W Barcelona', 'Barceloneta', 41.3683, 2.19, 4.5, 8900, 420, ['Beachfront', 'Design', 'Pool'], 'The sail-shaped icon rising straight out of the Mediterranean at the end of the boardwalk.'),
  P('barcelona', 'hotel', 'Casa Gracia', 'Gràcia', 41.3956, 2.1615, 4.4, 3100, 85, ['Budget', 'Social'], 'A stylish hostel-hotel hybrid in a modernist building with terraces and nightly events.'),
  P('barcelona', 'restaurant', 'Disfrutar', 'Eixample', 41.3877, 2.1531, 4.9, 2900, 4, ['Avant-garde', 'Tasting menu'], 'El Bulli’s heirs at play — currently among the very best restaurants in the world.'),
  P('barcelona', 'restaurant', 'Can Solé', 'Barceloneta', 41.3757, 2.1857, 4.5, 3300, 3, ['Paella', 'Classic'], 'Since 1903, the paella and arròs negre that locals actually cross town for.'),
  P('barcelona', 'restaurant', 'El Xampanyet', 'El Born', 41.3853, 2.1807, 4.5, 5600, 2, ['Tapas', 'Cava'], 'Standing-room cava bar pouring house bubbles with anchovies since 1929.'),
  P('barcelona', 'attraction', 'Sagrada Família', 'Eixample', 41.4036, 2.1744, 4.9, 290000, 2, ['Gaudí', 'Iconic'], 'Gaudí’s unfinished basilica — the nave’s stone forest is worth planning a trip around.'),
  P('barcelona', 'attraction', 'Park Güell', 'Gràcia hills', 41.4145, 2.1527, 4.6, 130000, 1, ['Gaudí', 'Views'], 'Mosaic terraces and gingerbread lodges above the city; book the first morning slot.'),
  P('barcelona', 'attraction', 'Gothic Quarter & La Boqueria', 'Ciutat Vella', 41.3833, 2.1777, 4.7, 74000, 1, ['Old town', 'Market'], 'Medieval lanes spilling into Europe’s most photogenic food market.'),
  P('barcelona', 'experience', 'Sunset Sailing', 'Port Vell', 41.3751, 2.1839, 4.8, 2100, 3, ['Boat', 'Romantic'], 'Two hours under sail with vermouth in hand as the city turns gold.'),

  /* ---------------- New York ---------------- */
  P('new-york', 'hotel', 'The Standard, High Line', 'Meatpacking', 40.7409, -74.008, 4.5, 6100, 450, ['Design', 'Views', 'Nightlife'], 'Floor-to-ceiling windows straddling the High Line, with the Top of the Standard up top.'),
  P('new-york', 'hotel', 'The Plaza', 'Central Park South', 40.7645, -73.974, 4.6, 5200, 895, ['Iconic', 'Luxury'], 'The Beaux-Arts grande dame at the corner of Central Park — afternoon tea included in the myth.'),
  P('new-york', 'hotel', 'Pod 51', 'Midtown East', 40.7557, -73.9689, 4.2, 7800, 130, ['Budget', 'Rooftop'], 'Smart micro-rooms and a rooftop deck at a price that leaves budget for Broadway.'),
  P('new-york', 'restaurant', 'Le Bernardin', 'Midtown', 40.7615, -73.9819, 4.8, 3200, 4, ['Seafood', 'Michelin'], 'Eric Ripert’s temple of seafood — three stars held for decades, and it shows.'),
  P('new-york', 'restaurant', 'Katz’s Delicatessen', 'Lower East Side', 40.7223, -73.9874, 4.5, 34000, 2, ['Deli', 'Iconic'], 'Hand-carved pastrami on rye since 1888. Take the ticket, tip the cutter.'),
  P('new-york', 'restaurant', 'Joe’s Pizza', 'Greenwich Village', 40.7306, -74.0022, 4.6, 21000, 1, ['Pizza', 'Late night'], 'The classic New York slice, folded and eaten on the sidewalk like it’s meant to be.'),
  P('new-york', 'attraction', 'Central Park', 'Manhattan', 40.7829, -73.9654, 4.9, 280000, 1, ['Park', 'Iconic'], '843 acres of lawns, lakes and bridges — rent bikes or row boats at the Loeb Boathouse.'),
  P('new-york', 'attraction', 'The Met', 'Museum Mile', 40.7794, -73.9632, 4.8, 150000, 2, ['Art', 'Museum'], 'Five thousand years of art; the rooftop garden bar is a summer secret.'),
  P('new-york', 'attraction', 'Brooklyn Bridge at Dawn', 'DUMBO', 40.7061, -73.9969, 4.8, 120000, 1, ['Iconic', 'Photography'], 'Walk it at sunrise toward Manhattan for the skyline with almost nobody in your shot.'),
  P('new-york', 'experience', 'Broadway Show Night', 'Theater District', 40.759, -73.9845, 4.8, 46000, 3, ['Theatre', 'Night'], 'Rush tickets, lottery apps or splurge seats — either way, see something live.'),
  P('new-york', 'experience', 'Greenwich Village Food Tour', 'Greenwich Village', 40.7336, -74.0027, 4.8, 3900, 2, ['Food tour', 'Walking'], 'Slices, cannoli and speakeasy history in the neighborhood that fed the beats.'),

  /* ---------------- Bali ---------------- */
  P('bali', 'hotel', 'Four Seasons Sayan', 'Ubud', -8.4871, 115.2474, 4.9, 1400, 780, ['Jungle', 'Luxury', 'Spa'], 'A lotus-pond arrival bridge into deep jungle luxury above the Ayung River.'),
  P('bali', 'hotel', 'The Kayon Jungle Resort', 'Ubud', -8.4489, 115.2891, 4.8, 1900, 320, ['Infinity pool', 'Romantic'], 'Three-tier infinity pools staring into the rainforest canopy.'),
  P('bali', 'hotel', 'Puri Garden Hotel', 'Ubud center', -8.5063, 115.2592, 4.6, 2800, 45, ['Budget', 'Pool', 'Social'], 'Lush budget favorite with a pool bar two minutes from the Monkey Forest.'),
  P('bali', 'restaurant', 'Locavore NXT', 'Ubud', -8.5069, 115.2625, 4.7, 2100, 4, ['Tasting menu', 'Local produce'], 'Bali’s most ambitious kitchen — hyper-local tasting menus that made the world’s-best lists.'),
  P('bali', 'restaurant', 'Warung Babi Guling Ibu Oka', 'Ubud', -8.5063, 115.2624, 4.4, 9700, 1, ['Balinese', 'Iconic'], 'The famous suckling pig warung opposite Ubud Palace — go before it sells out.'),
  P('bali', 'restaurant', 'La Brisa', 'Canggu', -8.6598, 115.1284, 4.5, 6200, 2, ['Beach club', 'Seafood'], 'Driftwood beach club on Echo Beach — sunset seafood grills and swing seats over the sand.'),
  P('bali', 'attraction', 'Tegallalang Rice Terraces', 'Ubud north', -8.4271, 115.2789, 4.6, 45000, 1, ['Nature', 'Photography'], 'The postcard rice terraces — arrive by 7am to beat the heat and the crowds.'),
  P('bali', 'attraction', 'Uluwatu Temple & Kecak Dance', 'Bukit Peninsula', -8.8291, 115.0849, 4.7, 52000, 1, ['Temple', 'Sunset'], 'Clifftop temple 70 meters above the surf; stay for the fire dance at sunset.'),
  P('bali', 'attraction', 'Sacred Monkey Forest', 'Ubud', -8.5194, 115.2586, 4.5, 61000, 1, ['Nature', 'Family'], 'Mossy temples and 1,200 long-tailed macaques — hold onto your sunglasses.'),
  P('bali', 'experience', 'Mount Batur Sunrise Trek', 'Kintamani', -8.2422, 115.3775, 4.8, 12000, 2, ['Hike', 'Sunrise'], 'A 2am start, a volcano summit, and sunrise over a sea of clouds with hot breakfast.'),
  P('bali', 'experience', 'Canggu Surf Lesson', 'Batu Bolong', -8.6597, 115.1305, 4.8, 4300, 2, ['Surf', 'Beginner-friendly'], 'Stand up on your first wave at Bali’s friendliest beach break.'),

  /* ---------------- Santorini ---------------- */
  P('santorini', 'hotel', 'Katikies Oia', 'Oia', 36.4623, 25.3755, 4.8, 1100, 890, ['Caldera view', 'Luxury', 'Pool'], 'Whitewashed cave suites stacked on the caldera edge with famous infinity pools.'),
  P('santorini', 'hotel', 'Caveland Hostel', 'Karterados', 36.4155, 25.4485, 4.7, 1600, 60, ['Budget', 'Unique'], 'A converted winery of cave dorms around a garden pool — Santorini on a budget, genuinely.'),
  P('santorini', 'restaurant', 'Ammoudi Fish Tavern', 'Ammoudi Bay', 36.4609, 25.369, 4.6, 4100, 3, ['Seafood', 'Waterfront'], 'Octopus drying in the sun, tables at the water’s edge below Oia’s cliffs.'),
  P('santorini', 'restaurant', 'Metaxi Mas', 'Exo Gonia', 36.3855, 25.4437, 4.8, 5200, 2, ['Greek', 'Local favorite'], 'The taverna every local names first — fava, tomato fritters and views to Anafi.'),
  P('santorini', 'attraction', 'Oia Sunset', 'Oia', 36.4618, 25.3753, 4.8, 98000, 1, ['Iconic', 'Sunset'], 'The most photographed sunset in Greece — claim a spot at the castle ruins early.'),
  P('santorini', 'attraction', 'Akrotiri Ruins', 'Akrotiri', 36.3517, 25.4034, 4.6, 21000, 1, ['Ancient', 'Museum'], 'A Bronze-Age city preserved in volcanic ash — the “Pompeii of the Aegean”.'),
  P('santorini', 'attraction', 'Red Beach', 'Akrotiri', 36.348, 25.3944, 4.4, 30000, 1, ['Beach', 'Photography'], 'Rust-red cliffs plunging into deep blue water a short walk from Akrotiri.'),
  P('santorini', 'experience', 'Caldera Catamaran Cruise', 'Vlychada', 36.3339, 25.4358, 4.8, 8700, 3, ['Boat', 'Swim stops'], 'Swim the hot springs, grill lunch aboard and watch the sunset from the water.'),
  P('santorini', 'experience', 'Santo Wines Tasting', 'Pyrgos', 36.3819, 25.4477, 4.6, 6100, 2, ['Wine', 'Views'], 'Assyrtiko flights on a terrace hanging over the caldera.'),

  /* ---------------- Kyoto ---------------- */
  P('kyoto', 'hotel', 'The Ritz-Carlton Kyoto', 'Kamogawa riverside', 35.0146, 135.7719, 4.8, 1300, 950, ['Luxury', 'Riverside'], 'Low-slung riverside luxury blending kaiseki, gardens and Kyoto craftsmanship.'),
  P('kyoto', 'hotel', 'Len Kyoto Kawaramachi', 'Downtown', 35.0021, 135.7669, 4.5, 1900, 75, ['Budget', 'Café-bar'], 'Hostel, café, bar and lounge in a machiya townhouse — the traveler crossroads of Kyoto.'),
  P('kyoto', 'restaurant', 'Kikunoi Honten', 'Higashiyama', 34.9986, 135.7815, 4.8, 780, 4, ['Kaiseki', 'Michelin'], 'Third-generation kaiseki artistry beside Kōdai-ji — a meal that doubles as theatre.'),
  P('kyoto', 'restaurant', 'Nishiki Market Grazing', 'Downtown', 35.005, 135.7649, 4.5, 26000, 1, ['Market', 'Street food'], '“Kyoto’s kitchen” — 400 meters of skewers, pickles, tofu doughnuts and knife shops.'),
  P('kyoto', 'restaurant', 'Ippudo Nishikikoji', 'Downtown', 35.0047, 135.7635, 4.4, 5100, 1, ['Ramen', 'Casual'], 'Reliable, rich tonkotsu steps from Nishiki when temple legs need refueling.'),
  P('kyoto', 'attraction', 'Fushimi Inari Shrine', 'Fushimi', 34.9671, 135.7727, 4.9, 130000, 1, ['Iconic', 'Hike'], 'Ten thousand vermilion torii winding up the mountain — go at dawn or after dusk.'),
  P('kyoto', 'attraction', 'Arashiyama Bamboo Grove', 'Arashiyama', 35.017, 135.671, 4.6, 84000, 1, ['Nature', 'Photography'], 'Towering green corridors; pair with the Togetsukyō Bridge and monkey park.'),
  P('kyoto', 'attraction', 'Kinkaku-ji (Golden Pavilion)', 'Kita', 35.0394, 135.7292, 4.7, 110000, 1, ['Temple', 'Iconic'], 'The gold-leaf pavilion floating over its mirror pond — best light in the morning.'),
  P('kyoto', 'experience', 'Gion Evening Walk', 'Gion', 35.0037, 135.778, 4.7, 4400, 2, ['Culture', 'Night'], 'Lantern-lit teahouse lanes with a guide who can explain what you’re (respectfully) seeing.'),
  P('kyoto', 'experience', 'Tea Ceremony in a Machiya', 'Higashiyama', 34.9981, 135.7787, 4.9, 2900, 2, ['Culture', 'Hands-on'], 'Whisk your own matcha in a century-old townhouse with a tea master.'),

  /* ---------------- Lisbon ---------------- */
  P('lisbon', 'hotel', 'Memmo Alfama', 'Alfama', 38.7115, -9.129, 4.6, 1700, 240, ['Boutique', 'Views', 'Pool'], 'A red-tiled terrace pool hidden in Alfama with river views over the rooftops.'),
  P('lisbon', 'hotel', 'The Independente', 'Bairro Alto', 38.7147, -9.1443, 4.4, 2600, 80, ['Budget', 'Design', 'Social'], 'A grand old ambassador’s residence turned stylish hostel-hotel above the Glória funicular.'),
  P('lisbon', 'restaurant', 'Belcanto', 'Chiado', 38.7098, -9.1421, 4.8, 1900, 4, ['Michelin', 'Portuguese'], 'José Avillez’s two-star reinvention of Portuguese cooking in the heart of Chiado.'),
  P('lisbon', 'restaurant', 'Time Out Market', 'Cais do Sodré', 38.7071, -9.1458, 4.4, 89000, 2, ['Food hall', 'Variety'], 'Lisbon’s best chefs under one 19th-century market roof — perfect first-night sampler.'),
  P('lisbon', 'restaurant', 'Pastéis de Belém', 'Belém', 38.6975, -9.2033, 4.7, 61000, 1, ['Pastry', 'Iconic'], 'The original custard tart, warm from the oven since 1837. Eat two.'),
  P('lisbon', 'attraction', 'Belém Tower & Jerónimos', 'Belém', 38.6916, -9.216, 4.7, 68000, 1, ['UNESCO', 'Historic'], 'Manueline masterpieces from the Age of Discoveries along the riverfront.'),
  P('lisbon', 'attraction', 'Alfama & São Jorge Castle', 'Alfama', 38.7139, -9.1335, 4.6, 74000, 1, ['Old town', 'Views'], 'Get lost in the medieval maze, then watch sunset from the castle ramparts.'),
  P('lisbon', 'attraction', 'Tram 28 Ride', 'Graça → Estrela', 38.7163, -9.1332, 4.5, 42000, 1, ['Iconic', 'Scenic ride'], 'The rattling yellow tram through every postcard neighborhood — board early at Martim Moniz.'),
  P('lisbon', 'experience', 'Fado Night in Alfama', 'Alfama', 38.7118, -9.1301, 4.8, 3300, 2, ['Music', 'Dinner'], 'Candlelit saudade with petiscos — the soul of Lisbon in an hour of song.'),
  P('lisbon', 'experience', 'Sintra Day Trip', 'Sintra', 38.7876, -9.3906, 4.8, 15000, 2, ['Day trip', 'Palaces'], 'Pena Palace’s candy-colored towers and misty forest gardens, 40 minutes by train.'),

  /* ---------------- Marrakech ---------------- */
  P('marrakech', 'hotel', 'La Mamounia', 'Hivernage', 31.6236, -7.9979, 4.8, 3100, 650, ['Palace', 'Iconic', 'Spa'], 'The legendary palace hotel of Churchill and Hitchcock — gardens, hammams, perfection.'),
  P('marrakech', 'hotel', 'Riad Yasmine', 'Medina north', 31.6349, -7.9904, 4.7, 1200, 140, ['Riad', 'Photogenic', 'Pool'], 'The Instagram-famous green-tiled courtyard pool — book months ahead.'),
  P('marrakech', 'hotel', 'Equity Point Hostel', 'Medina', 31.6291, -7.9884, 4.3, 2100, 35, ['Budget', 'Pool', 'Terrace'], 'A riad-style hostel with a courtyard pool and rooftop, deep in the medina.'),
  P('marrakech', 'restaurant', 'Nomad', 'Medina · Spice Square', 31.63, -7.986, 4.5, 8200, 2, ['Modern Moroccan', 'Rooftop'], 'Modern takes on Moroccan classics over four rooftop terraces above the spice market.'),
  P('marrakech', 'restaurant', 'Le Jardin', 'Medina', 31.6312, -7.9857, 4.4, 5900, 2, ['Courtyard', 'Lunch'], 'A banana-green courtyard oasis for tagines and mint lemonade mid-souk.'),
  P('marrakech', 'restaurant', 'Jemaa el-Fnaa Food Stalls', 'Jemaa el-Fnaa', 31.6258, -7.9891, 4.3, 30000, 1, ['Street food', 'Night market'], 'Smoke, drums and a hundred grills — follow the longest local queues.'),
  P('marrakech', 'attraction', 'Jardin Majorelle & YSL Museum', 'Gueliz', 31.6417, -8.0035, 4.6, 71000, 2, ['Garden', 'Design'], 'Cobalt-blue villa and cactus garden restored by Yves Saint Laurent.'),
  P('marrakech', 'attraction', 'Bahia Palace', 'Medina south', 31.6218, -7.9824, 4.5, 46000, 1, ['Palace', 'Historic'], 'Zellige, carved cedar and quiet courtyards built for a 19th-century grand vizier.'),
  P('marrakech', 'attraction', 'The Souks', 'Medina', 31.6287, -7.9891, 4.5, 55000, 1, ['Shopping', 'Maze'], 'Lanterns, leather, carpets and brass — haggle with a smile and get gloriously lost.'),
  P('marrakech', 'experience', 'Agafay Desert Sunset Camp', 'Agafay', 31.4331, -8.1503, 4.8, 4700, 3, ['Desert', 'Dinner show'], 'Camel rides, Berber dinner and stargazing in the stone desert 45 minutes from town.'),
  P('marrakech', 'experience', 'Traditional Hammam Ritual', 'Medina', 31.6265, -7.9905, 4.7, 3600, 2, ['Wellness', 'Local'], 'Steam, black soap scrub and argan oil — leave with brand-new skin.'),

  /* ---------------- Reykjavík ---------------- */
  P('reykjavik', 'hotel', 'The Reykjavik EDITION', 'Harbor', 64.1505, -21.9323, 4.7, 900, 480, ['Design', 'Luxury', 'Harbor'], 'Sleek harborside luxury next to Harpa with a rooftop bar over the bay.'),
  P('reykjavik', 'hotel', 'Kex Hostel', 'Downtown', 64.1445, -21.9187, 4.4, 3400, 65, ['Budget', 'Social', 'Gastropub'], 'A biscuit factory turned beloved social hub with sea views and live music.'),
  P('reykjavik', 'restaurant', 'Dill', 'Downtown', 64.1436, -21.9268, 4.7, 720, 4, ['New Nordic', 'Michelin'], 'Iceland’s first Michelin star — moss, skyr and birch reimagined as fine dining.'),
  P('reykjavik', 'restaurant', 'Baejarins Beztu Pylsur', 'Harbor', 64.1484, -21.9345, 4.4, 14000, 1, ['Hot dog', 'Iconic'], 'The famous harbor hot-dog stand — order “one with everything” like Bill Clinton did.'),
  P('reykjavik', 'restaurant', 'Kaffi Loki', 'Hallgrímskirkja', 64.1413, -21.9252, 4.4, 3900, 2, ['Icelandic', 'Casual'], 'Rye bread ice cream and traditional plates facing the great church.'),
  P('reykjavik', 'attraction', 'Hallgrímskirkja', 'City center', 64.1417, -21.9266, 4.7, 45000, 1, ['Iconic', 'Views'], 'The rocket-shaped church — ride the tower lift for rainbow-roof panoramas.'),
  P('reykjavik', 'attraction', 'Blue Lagoon', 'Grindavík', 63.8804, -22.4495, 4.6, 92000, 3, ['Geothermal', 'Wellness'], 'Milky-blue silica waters in a black lava field — book the pre-flight soak.'),
  P('reykjavik', 'attraction', 'Golden Circle', 'Þingvellir → Geysir → Gullfoss', 64.2558, -21.1299, 4.8, 67000, 2, ['Day trip', 'Nature'], 'Tectonic rift valley, erupting geysers and a thundering two-tier waterfall in one loop.'),
  P('reykjavik', 'experience', 'Northern Lights Hunt', 'Departs Reykjavík', 64.1466, -21.9426, 4.6, 21000, 2, ['Aurora', 'Night'], 'Chase clear skies with expert guides — free retry if the lights don’t show.'),
  P('reykjavik', 'experience', 'Sky Lagoon Ritual', 'Kársnes', 64.1291, -21.9444, 4.8, 8800, 3, ['Geothermal', 'Sunset'], 'Seven-step spa ritual in an infinity edge lagoon that melts into the Atlantic.'),

  /* ---------------- Cape Town ---------------- */
  P('cape-town', 'hotel', 'One&Only Cape Town', 'V&A Waterfront', -33.9086, 18.4157, 4.7, 1600, 590, ['Luxury', 'Marina'], 'Island spa, vineyard wine walls and Table Mountain framed from your balcony.'),
  P('cape-town', 'hotel', 'Once in Cape Town', 'Kloof Street', -33.9304, 18.4108, 4.5, 2700, 55, ['Budget', 'Social'], 'Boutique backpackers on buzzing Kloof Street with a courtyard bar.'),
  P('cape-town', 'restaurant', 'La Colombe', 'Constantia', -34.0244, 18.4223, 4.8, 3100, 4, ['Fine dining', 'Vineyard'], 'Theatrical tasting menus in the Constantia winelands — consistently world-ranked.'),
  P('cape-town', 'restaurant', 'Kloof Street House', 'Gardens', -33.9296, 18.4103, 4.6, 6800, 3, ['Victorian villa', 'Cocktails'], 'Fairy-lit Victorian garden dining and late-night jazz in a heritage villa.'),
  P('cape-town', 'restaurant', 'The Old Biscuit Mill', 'Woodstock', -33.9276, 18.4571, 4.5, 12000, 2, ['Market', 'Weekend'], 'Saturday’s Neighbourgoods Market — craft food stalls, local design and live music.'),
  P('cape-town', 'attraction', 'Table Mountain Cableway', 'Table Mountain', -33.9628, 18.4098, 4.8, 110000, 2, ['Iconic', 'Views'], 'Rotating cable cars to the flat summit — or hike Platteklip Gorge and ride down.'),
  P('cape-town', 'attraction', 'Boulders Beach Penguins', 'Simon’s Town', -34.1975, 18.4508, 4.7, 48000, 1, ['Wildlife', 'Beach'], 'Board-walks through a colony of African penguins on sheltered granite coves.'),
  P('cape-town', 'attraction', 'Cape Point & Chapman’s Peak', 'Cape Peninsula', -34.3568, 18.474, 4.8, 39000, 2, ['Scenic drive', 'Nature'], 'The peninsula loop — cliff-hugging roads to the storied meeting point of oceans.'),
  P('cape-town', 'attraction', 'Kirstenbosch Gardens', 'Newlands', -33.9875, 18.4327, 4.8, 44000, 1, ['Garden', 'Picnic'], 'Botanical gardens on the mountain’s eastern slopes; summer sunset concerts are magic.'),
  P('cape-town', 'experience', 'Winelands Day: Stellenbosch & Franschhoek', 'Cape Winelands', -33.9321, 18.8602, 4.8, 9100, 3, ['Wine', 'Day trip'], 'Cellar tastings, Cape Dutch estates and the wine tram through the valley.'),
];

export const placeById = (id: string): Place | undefined =>
  PLACES.find((p) => p.id === id) ?? useLivePlacesStore.getState().byId[id];
export const placesFor = (destId: string, type?: PlaceType) =>
  PLACES.filter((p) => p.destId === destId && (!type || p.type === type));

export const PLACE_TYPE_META: Record<PlaceType, { label: string; plural: string; color: string }> = {
  hotel: { label: 'Hotel', plural: 'Hotels', color: '#0ea5e9' },
  restaurant: { label: 'Restaurant', plural: 'Restaurants', color: '#f97316' },
  attraction: { label: 'Attraction', plural: 'Attractions', color: '#8b5cf6' },
  experience: { label: 'Experience', plural: 'Experiences', color: '#14b8a6' },
};
