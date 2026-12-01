import { t as createClient } from "../_libs/supabase__supabase-js.mjs";
import { t as defineTask } from "../_chunks/task.mjs";
//#region src/integrations/supabase/client.server.ts
function isNewSupabaseApiKey(value) {
	return value.startsWith("sb_publishable_") || value.startsWith("sb_secret_");
}
function createSupabaseFetch(supabaseKey) {
	return (input, init) => {
		const headers = new Headers(typeof Request !== "undefined" && input instanceof Request ? input.headers : void 0);
		if (init?.headers) new Headers(init.headers).forEach((value, key) => headers.set(key, value));
		if (isNewSupabaseApiKey(supabaseKey) && headers.get("Authorization") === `Bearer ${supabaseKey}`) headers.delete("Authorization");
		headers.set("apikey", supabaseKey);
		return fetch(input, {
			...init,
			headers
		});
	};
}
function createSupabaseAdminClient() {
	const SUPABASE_URL = process.env["SUPABASE_URL"];
	const SUPABASE_SERVICE_ROLE_KEY = process.env["SUPABASE_SERVICE_ROLE_KEY"];
	if (!SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY) {
		const message = `Missing Supabase environment variable(s): ${[...!SUPABASE_URL ? ["SUPABASE_URL"] : [], ...!SUPABASE_SERVICE_ROLE_KEY ? ["SUPABASE_SERVICE_ROLE_KEY"] : []].join(", ")}. Connect Supabase in Lovable Cloud.`;
		console.error(`[Supabase] ${message}`);
		throw new Error(message);
	}
	return createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, {
		global: { fetch: createSupabaseFetch(SUPABASE_SERVICE_ROLE_KEY) },
		auth: {
			storage: void 0,
			persistSession: false,
			autoRefreshToken: false
		}
	});
}
var _supabaseAdmin;
var supabaseAdmin = new Proxy({}, { get(_, prop, receiver) {
	if (!_supabaseAdmin) _supabaseAdmin = createSupabaseAdminClient();
	return Reflect.get(_supabaseAdmin, prop, receiver);
} });
//#endregion
//#region src/data/us-listings.ts
var usListings = [
	{
		id: "miami-8b6814094f",
		sourceUrl: "https://www.auction.com/details/1801-nw-83rd-ter-miami-fl-2221718",
		lastCheckedAt: "2026-11-30",
		title: "1801 NW 83rd Ter, Miami, FL 33147, Miami-Dade County | Auction.com",
		location: "Miami, Florida",
		prefecture: "Florida",
		regionSlug: "florida",
		prefectureSlug: "florida",
		categorySlug: "foreclosure-sale",
		priceUsd: 0,
		addedDaysAgo: 14,
		images: ["https://adc-tenbox-prod.imgix.net/resi/propertyImages/1486868/5038980ord00859475_1-edited.v1.jpeg?auto=compress%2Cformat&width=955"],
		tags: ["Foreclosure Sale", "Investment"],
		extraTags: 0,
		bedrooms: 2,
		floorArea: 978,
		amenity: "Miami, Florida",
		description: "Foreclosure property in Miami, Florida. Auction scheduled for Nov 30, 2026.",
		auctionDate: "Nov 30, 2026",
		propertyType: "Foreclosure Sale"
	},
	{
		id: "miami-24c4737542",
		sourceUrl: "https://www.auction.com/details/801-nw-96th-st-miami-fl-2197040",
		lastCheckedAt: "2026-11-30",
		title: "801 NW 96 Street, Miami, FL 33150, Miami-Dade County | Auction.com",
		location: "Miami, Florida",
		prefecture: "Florida",
		regionSlug: "florida",
		prefectureSlug: "florida",
		categorySlug: "foreclosure-sale",
		priceUsd: 0,
		addedDaysAgo: 12,
		images: ["https://adc-tenbox-prod.imgix.net/resi/propertyImages/1338005/4997203ord00855115_1.v1.jpeg?auto=compress%2Cformat&width=955"],
		tags: ["Foreclosure Sale", "Investment"],
		extraTags: 0,
		bedrooms: 4,
		floorArea: 1715,
		amenity: "Miami, Florida",
		description: "Foreclosure property in Miami, Florida. Auction scheduled for Dec 02, 2026.",
		auctionDate: "Dec 02, 2026",
		propertyType: "Foreclosure Sale"
	},
	{
		id: "miami-e8e41242b0",
		sourceUrl: "https://www.auction.com/details/4330-nw-11th-ave-miami-fl-2236488",
		lastCheckedAt: "2026-11-30",
		title: "4330 Northwest 11th Avenue, Miami, FL 33127, Miami-Dade County | Auction.com",
		location: "Miami, Florida",
		prefecture: "Florida",
		regionSlug: "florida",
		prefectureSlug: "florida",
		categorySlug: "foreclosure-sale",
		priceUsd: 0,
		addedDaysAgo: 7,
		images: ["https://adc-tenbox-prod.imgix.net/resi/propertyImages/17117/5162394ord00872110_1.v1.jpeg?auto=compress%2Cformat&width=955"],
		tags: ["Foreclosure Sale", "Investment"],
		extraTags: 0,
		bedrooms: 2,
		floorArea: 2086,
		amenity: "Miami, Florida",
		description: "Foreclosure property in Miami, Florida. Auction scheduled for Dec 07, 2026.",
		auctionDate: "Dec 07, 2026",
		propertyType: "Foreclosure Sale"
	},
	{
		id: "miami-988e8233ba",
		sourceUrl: "https://www.auction.com/details/24680-sw-119th-ct-homestead-fl-2219511",
		lastCheckedAt: "2026-11-30",
		title: "24680 SW 119 Ct, Miami, FL 33032, Miami-Dade County | Auction.com",
		location: "Miami, Florida",
		prefecture: "Florida",
		regionSlug: "florida",
		prefectureSlug: "florida",
		categorySlug: "foreclosure-sale",
		priceUsd: 426982,
		addedDaysAgo: 7,
		images: ["https://adc-tenbox-prod.imgix.net/resi/propertyImages/1500985/5150428ord00871919_1.v1.jpeg?auto=compress%2Cformat&width=955"],
		tags: ["Foreclosure Sale", "Investment"],
		extraTags: 0,
		bedrooms: 3,
		floorArea: 1442,
		amenity: "Miami, Florida",
		description: "Foreclosure property in Miami, Florida. Auction scheduled for Dec 07, 2026.",
		auctionDate: "Dec 07, 2026",
		propertyType: "Foreclosure Sale"
	},
	{
		id: "miami-e1b1eb3c01",
		sourceUrl: "https://www.auction.com/details/20832-sw-125th-avenue-rd-miami-fl-2223318",
		lastCheckedAt: "2026-11-30",
		title: "20832 SW 125th Ave Rd, Miami, FL 33177, Miami-Dade County | Auction.com",
		location: "Miami, Florida",
		prefecture: "Florida",
		regionSlug: "florida",
		prefectureSlug: "florida",
		categorySlug: "foreclosure-sale",
		priceUsd: 496045,
		addedDaysAgo: 7,
		images: ["https://adc-tenbox-prod.imgix.net/resi/propertyImages/97177/ORD00728268_13863546.v1.jpeg?auto=compress%2Cformat&width=955"],
		tags: ["Foreclosure Sale", "Investment"],
		extraTags: 0,
		bedrooms: 3,
		floorArea: 1322,
		amenity: "Miami, Florida",
		description: "Foreclosure property in Miami, Florida. Auction scheduled for Dec 07, 2026.",
		auctionDate: "Dec 07, 2026",
		propertyType: "Foreclosure Sale"
	},
	{
		id: "miami-a851126d9b",
		sourceUrl: "https://www.auction.com/details/1790-nw-112th-st-miami-fl-2245462",
		lastCheckedAt: "2026-11-30",
		title: "1790 NW 112th St, Miami, FL 33167, Miami-Dade County | Auction.com",
		location: "Miami, Florida",
		prefecture: "Florida",
		regionSlug: "florida",
		prefectureSlug: "florida",
		categorySlug: "foreclosure-sale",
		priceUsd: 357341,
		addedDaysAgo: 7,
		images: ["https://adc-tenbox-prod.imgix.net/resi/propertyImages/no_image_available.v1.jpg?auto=compress%2Cformat&width=955"],
		tags: ["Foreclosure Sale", "Investment"],
		extraTags: 0,
		bedrooms: 2,
		floorArea: 1228,
		amenity: "Miami, Florida",
		description: "Foreclosure property in Miami, Florida. Auction scheduled for Dec 07, 2026.",
		auctionDate: "Dec 07, 2026",
		propertyType: "Foreclosure Sale"
	},
	{
		id: "miami-3837bb8b91",
		sourceUrl: "https://www.auction.com/details/11800-sw-18th-st-miami-fl-2201774",
		lastCheckedAt: "2026-11-30",
		title: "11800 SW 18th Street, #210, Miami, FL 33175, Miami-Dade County | Auction.com",
		location: "Miami, Florida",
		prefecture: "Florida",
		regionSlug: "florida",
		prefectureSlug: "florida",
		categorySlug: "foreclosure-sale",
		priceUsd: 276172,
		addedDaysAgo: 0,
		images: ["https://adc-tenbox-prod.imgix.net/resi/propertyImages/1433887/4999682ord00853426_1.v1.jpeg?auto=compress%2Cformat&width=955"],
		tags: ["Foreclosure Sale", "Investment"],
		extraTags: 0,
		bedrooms: 3,
		floorArea: 1294,
		amenity: "Miami, Florida",
		description: "Foreclosure property in Miami, Florida. Auction scheduled for Dec 14, 2026.",
		auctionDate: "Dec 14, 2026",
		propertyType: "Foreclosure Sale"
	},
	{
		id: "miami-c08e101a21",
		sourceUrl: "https://www.auction.com/details/9920-sw-231st-ln-miami-fl-2230963",
		lastCheckedAt: "2026-11-30",
		title: "9920 SW 231st Ln, Miami, FL 33190, Miami-Dade County | Auction.com",
		location: "Miami, Florida",
		prefecture: "Florida",
		regionSlug: "florida",
		prefectureSlug: "florida",
		categorySlug: "foreclosure-sale",
		priceUsd: 417523,
		addedDaysAgo: 0,
		images: ["https://adc-tenbox-prod.imgix.net/resi/propertyImages/1494193/5092169ord00865114_1.v1.jpeg?auto=compress%2Cformat&width=955"],
		tags: ["Foreclosure Sale", "Investment"],
		extraTags: 0,
		bedrooms: 3,
		floorArea: 1260,
		amenity: "Miami, Florida",
		description: "Foreclosure property in Miami, Florida. Auction scheduled for Dec 14, 2026.",
		auctionDate: "Dec 14, 2026",
		propertyType: "Foreclosure Sale"
	},
	{
		id: "miami-33c8340770",
		sourceUrl: "https://www.auction.com/details/1750-n-bayshore-dr-miami-fl-2222913",
		lastCheckedAt: "2026-11-30",
		title: "1750 North Bayshore Drive, #1508, Miami, FL 33132, Miami-Dade County | Auction.com",
		location: "Miami, Florida",
		prefecture: "Florida",
		regionSlug: "florida",
		prefectureSlug: "florida",
		categorySlug: "foreclosure-sale",
		priceUsd: 268203,
		addedDaysAgo: 0,
		images: ["https://adc-tenbox-prod.imgix.net/resi/propertyImages/no_image_available.v1.jpg?auto=compress%2Cformat&width=955"],
		tags: ["Foreclosure Sale", "Investment"],
		extraTags: 0,
		bedrooms: 0,
		floorArea: 503,
		amenity: "Miami, Florida",
		description: "Foreclosure property in Miami, Florida. Auction scheduled for Dec 14, 2026.",
		auctionDate: "Dec 14, 2026",
		propertyType: "Foreclosure Sale"
	},
	{
		id: "miami-89b678c4b6",
		sourceUrl: "https://www.auction.com/details/2705-nw-30th-ave-miami-fl-2245340",
		lastCheckedAt: "2026-11-30",
		title: "2705 NW 30th Ave, Miami, FL 33142, Miami-Dade County | Auction.com",
		location: "Miami, Florida",
		prefecture: "Florida",
		regionSlug: "florida",
		prefectureSlug: "florida",
		categorySlug: "foreclosure-sale",
		priceUsd: 0,
		addedDaysAgo: 0,
		images: ["https://adc-tenbox-prod.imgix.net/resi/propertyImages/521330/5174186ord00874405_1.v1.jpeg?auto=compress%2Cformat&width=955"],
		tags: ["Foreclosure Sale", "Investment"],
		extraTags: 0,
		bedrooms: 3,
		floorArea: 1348,
		amenity: "Miami, Florida",
		description: "Foreclosure property in Miami, Florida. Auction scheduled for Dec 14, 2026.",
		auctionDate: "Dec 14, 2026",
		propertyType: "Foreclosure Sale"
	},
	{
		id: "tampa-4e98e90368",
		sourceUrl: "https://www.auction.com/details/3405-n-garrison-st-tampa-fl-2220162",
		lastCheckedAt: "2026-11-30",
		title: "3405 N Garrison St, Tampa, FL 33619, Hillsborough County | Auction.com",
		location: "Tampa, Florida",
		prefecture: "Florida",
		regionSlug: "florida",
		prefectureSlug: "florida",
		categorySlug: "foreclosure-sale",
		priceUsd: 0,
		addedDaysAgo: 13,
		images: ["https://adc-tenbox-prod.imgix.net/resi/propertyImages/1417554/4929478ord00848636_1.v1.jpeg?auto=compress%2Cformat&width=955"],
		tags: ["Foreclosure Sale", "Investment"],
		extraTags: 0,
		bedrooms: 3,
		floorArea: 1014,
		amenity: "Tampa, Florida",
		description: "Foreclosure property in Tampa, Florida. Auction scheduled for Dec 01, 2026.",
		auctionDate: "Dec 01, 2026",
		propertyType: "Foreclosure Sale"
	},
	{
		id: "tampa-ae6f21f2bf",
		sourceUrl: "https://www.auction.com/details/3007-n-76th-st-tampa-fl-2206748",
		lastCheckedAt: "2026-11-30",
		title: "3007 76th St, Tampa, FL 33619, Hillsborough County | Auction.com",
		location: "Tampa, Florida",
		prefecture: "Florida",
		regionSlug: "florida",
		prefectureSlug: "florida",
		categorySlug: "foreclosure-sale",
		priceUsd: 228717,
		addedDaysAgo: 12,
		images: ["https://adc-tenbox-prod.imgix.net/resi/propertyImages/1333411/5143538ord00870783_1.v1.jpeg?auto=compress%2Cformat&width=955"],
		tags: ["Foreclosure Sale", "Investment"],
		extraTags: 0,
		bedrooms: 2,
		floorArea: 1038,
		amenity: "Tampa, Florida",
		description: "Foreclosure property in Tampa, Florida. Auction scheduled for Dec 02, 2026.",
		auctionDate: "Dec 02, 2026",
		propertyType: "Foreclosure Sale"
	},
	{
		id: "tampa-39f33599a5",
		sourceUrl: "https://www.auction.com/details/20443-autumn-fern-ave-tampa-fl-2218664",
		lastCheckedAt: "2026-11-30",
		title: "20443 Autumn Fern Ave, Tampa, FL 33647, Hillsborough County | Auction.com",
		location: "Tampa, Florida",
		prefecture: "Florida",
		regionSlug: "florida",
		prefectureSlug: "florida",
		categorySlug: "foreclosure-sale",
		priceUsd: 433445,
		addedDaysAgo: 4,
		images: ["https://adc-tenbox-prod.imgix.net/resi/propertyImages/246878/2858242-1-G.v1.jpg?auto=compress%2Cformat&width=955"],
		tags: ["Foreclosure Sale", "Investment"],
		extraTags: 0,
		bedrooms: 5,
		floorArea: 2320,
		amenity: "Tampa, Florida",
		description: "Foreclosure property in Tampa, Florida. Auction scheduled for Dec 07, 2026.",
		auctionDate: "Dec 07, 2026",
		propertyType: "Foreclosure Sale"
	},
	{
		id: "tampa-b43108923c",
		sourceUrl: "https://www.auction.com/details/6308-newtown-cir-tampa-fl-2226872",
		lastCheckedAt: "2026-11-30",
		title: "6308 Newtown Circle Apt 8c1, Tampa, FL 33615, Hillsborough County | Auction.com",
		location: "Tampa, Florida",
		prefecture: "Florida",
		regionSlug: "florida",
		prefectureSlug: "florida",
		categorySlug: "foreclosure-sale",
		priceUsd: 114082,
		addedDaysAgo: 7,
		images: ["https://adc-tenbox-prod.imgix.net/resi/propertyImages/1504016/5157401ord00871929_1-edited.v1.jpeg?auto=compress%2Cformat&width=955"],
		tags: ["Foreclosure Sale", "Investment"],
		extraTags: 0,
		bedrooms: 2,
		floorArea: 1068,
		amenity: "Tampa, Florida",
		description: "Foreclosure property in Tampa, Florida. Auction scheduled for Dec 07, 2026.",
		auctionDate: "Dec 07, 2026",
		propertyType: "Foreclosure Sale"
	},
	{
		id: "tampa-dfdc8769a4",
		sourceUrl: "https://www.auction.com/details/6513-w-comanche-ave-tampa-fl-2235695",
		lastCheckedAt: "2026-11-30",
		title: "6513 W Comanche Avenue, Tampa, FL 33634, Hillsborough County | Auction.com",
		location: "Tampa, Florida",
		prefecture: "Florida",
		regionSlug: "florida",
		prefectureSlug: "florida",
		categorySlug: "foreclosure-sale",
		priceUsd: 0,
		addedDaysAgo: 7,
		images: ["https://adc-tenbox-prod.imgix.net/backup/resi/propertyImages/641441/2984181-1-G.v1.jpg?auto=compress%2Cformat&width=955"],
		tags: ["Foreclosure Sale", "Investment"],
		extraTags: 0,
		bedrooms: 3,
		floorArea: 1291,
		amenity: "Tampa, Florida",
		description: "Foreclosure property in Tampa, Florida. Auction scheduled for Dec 07, 2026.",
		auctionDate: "Dec 07, 2026",
		propertyType: "Foreclosure Sale"
	},
	{
		id: "tampa-74d286b05d",
		sourceUrl: "https://www.auction.com/details/8616-n-16th-st-tampa-fl-2148918",
		lastCheckedAt: "2026-11-30",
		title: "8616 N 16th Street, Tampa, FL 33604, Hillsborough County | Auction.com",
		location: "Tampa, Florida",
		prefecture: "Florida",
		regionSlug: "florida",
		prefectureSlug: "florida",
		categorySlug: "foreclosure-sale",
		priceUsd: 310232,
		addedDaysAgo: 6,
		images: ["https://adc-tenbox-prod.imgix.net/resi/propertyImages/1078094/5148284ord00872116_1.v1.jpeg?auto=compress%2Cformat&width=955"],
		tags: ["Foreclosure Sale", "Investment"],
		extraTags: 0,
		bedrooms: 3,
		floorArea: 1220,
		amenity: "Tampa, Florida",
		description: "Foreclosure property in Tampa, Florida. Auction scheduled for Dec 08, 2026.",
		auctionDate: "Dec 08, 2026",
		propertyType: "Foreclosure Sale"
	},
	{
		id: "tampa-38488d94b5",
		sourceUrl: "https://www.auction.com/details/106-w-powhatan-ave-tampa-fl-2249904",
		lastCheckedAt: "2026-11-30",
		title: "106w Powhatan Ave, Tampa, FL 33604, Hillsborough County | Auction.com",
		location: "Tampa, Florida",
		prefecture: "Florida",
		regionSlug: "florida",
		prefectureSlug: "florida",
		categorySlug: "foreclosure-sale",
		priceUsd: 555249,
		addedDaysAgo: 6,
		images: ["https://adc-tenbox-prod.imgix.net/resi/propertyImages/1513972/5167742ord00874847_1.v1.jpeg?auto=compress%2Cformat&width=955"],
		tags: ["Foreclosure Sale", "Investment"],
		extraTags: 0,
		bedrooms: 3,
		floorArea: 1508,
		amenity: "Tampa, Florida",
		description: "Foreclosure property in Tampa, Florida. Auction scheduled for Dec 08, 2026.",
		auctionDate: "Dec 08, 2026",
		propertyType: "Foreclosure Sale"
	},
	{
		id: "tampa-1b63ea8683",
		sourceUrl: "https://www.auction.com/details/5000-culbreath-key-way-tampa-fl-2201718",
		lastCheckedAt: "2026-11-30",
		title: "5000 Culbreath Key Way, Tampa, FL 33611, Hillsborough County | Auction.com",
		location: "Tampa, Florida",
		prefecture: "Florida",
		regionSlug: "florida",
		prefectureSlug: "florida",
		categorySlug: "foreclosure-sale",
		priceUsd: 192432,
		addedDaysAgo: 5,
		images: ["https://adc-tenbox-prod.imgix.net/resi/propertyImages/1347027/5144004ord00872741_1.v1.jpeg?auto=compress%2Cformat&width=955"],
		tags: ["Foreclosure Sale", "Investment"],
		extraTags: 0,
		bedrooms: 1,
		floorArea: 654,
		amenity: "Tampa, Florida",
		description: "Foreclosure property in Tampa, Florida. Auction scheduled for Dec 09, 2026.",
		auctionDate: "Dec 09, 2026",
		propertyType: "Foreclosure Sale"
	},
	{
		id: "tampa-4368b13cfa",
		sourceUrl: "https://www.auction.com/details/6745-citrus-creek-ln-tampa-fl-2206360",
		lastCheckedAt: "2026-11-30",
		title: "6745 Citrus Creek Ln, Tampa, FL 33625, Hillsborough County | Auction.com",
		location: "Tampa, Florida",
		prefecture: "Florida",
		regionSlug: "florida",
		prefectureSlug: "florida",
		categorySlug: "foreclosure-sale",
		priceUsd: 360730,
		addedDaysAgo: 4,
		images: ["https://adc-tenbox-prod.imgix.net/resi/propertyImages/1495339/5158527ord00872935_1.v1.jpeg?auto=compress%2Cformat&width=955"],
		tags: ["Foreclosure Sale", "Investment"],
		extraTags: 0,
		bedrooms: 3,
		floorArea: 1626,
		amenity: "Tampa, Florida",
		description: "Foreclosure property in Tampa, Florida. Auction scheduled for Dec 10, 2026.",
		auctionDate: "Dec 10, 2026",
		propertyType: "Foreclosure Sale"
	},
	{
		id: "orlando-c52c05d882",
		sourceUrl: "https://www.auction.com/details/3600-tam-dr-orlando-fl-2203764",
		lastCheckedAt: "2026-11-30",
		title: "3600 Tam Dr, Orlando, FL 32808, Orange County | Auction.com",
		location: "Orlando, Florida",
		prefecture: "Florida",
		regionSlug: "florida",
		prefectureSlug: "florida",
		categorySlug: "foreclosure-sale",
		priceUsd: 281424,
		addedDaysAgo: 14,
		images: ["https://adc-tenbox-prod.imgix.net/resi/propertyImages/1406096/5130821ord00868972_3.v1.jpeg?auto=compress%2Cformat&width=955"],
		tags: ["Foreclosure Sale", "Investment"],
		extraTags: 0,
		bedrooms: 3,
		floorArea: 1250,
		amenity: "Orlando, Florida",
		description: "Foreclosure property in Orlando, Florida. Auction scheduled for Nov 30, 2026.",
		auctionDate: "Nov 30, 2026",
		propertyType: "Foreclosure Sale"
	},
	{
		id: "orlando-16f81e4820",
		sourceUrl: "https://www.auction.com/details/5440-amazon-st-orlando-fl-2158591",
		lastCheckedAt: "2026-11-30",
		title: "5440 Amazon St, Orlando, FL 32810, Orange County | Auction.com",
		location: "Orlando, Florida",
		prefecture: "Florida",
		regionSlug: "florida",
		prefectureSlug: "florida",
		categorySlug: "foreclosure-sale",
		priceUsd: 377469,
		addedDaysAgo: 5,
		images: ["https://adc-tenbox-prod.imgix.net/resi/propertyImages/1008854/5146008ord00869333_1.v1.jpeg?auto=compress%2Cformat&width=955"],
		tags: ["Foreclosure Sale", "Investment"],
		extraTags: 0,
		bedrooms: 3,
		floorArea: 1671,
		amenity: "Orlando, Florida",
		description: "Foreclosure property in Orlando, Florida. Auction scheduled for Dec 01, 2026.",
		auctionDate: "Dec 01, 2026",
		propertyType: "Foreclosure Sale"
	},
	{
		id: "orlando-29fd312db4",
		sourceUrl: "https://www.auction.com/details/10422-autumn-glen-ct-orlando-fl-2150665",
		lastCheckedAt: "2026-11-30",
		title: "10422 Autumn Glen Ct, Orlando, FL 32836, Orange County | Auction.com",
		location: "Orlando, Florida",
		prefecture: "Florida",
		regionSlug: "florida",
		prefectureSlug: "florida",
		categorySlug: "foreclosure-sale",
		priceUsd: 795007,
		addedDaysAgo: 3,
		images: ["https://adc-tenbox-prod.imgix.net/resi/propertyImages/101070/5144725ord00869616_1-edited.v1.jpeg?auto=compress%2Cformat&width=955"],
		tags: ["Foreclosure Sale", "Investment"],
		extraTags: 0,
		bedrooms: 4,
		floorArea: 2792,
		amenity: "Orlando, Florida",
		description: "Foreclosure property in Orlando, Florida. Auction scheduled for Dec 02, 2026.",
		auctionDate: "Dec 02, 2026",
		propertyType: "Foreclosure Sale"
	},
	{
		id: "orlando-d2934d7c07",
		sourceUrl: "https://www.auction.com/details/113-w-wallace-st-orlando-fl-2235601",
		lastCheckedAt: "2026-11-30",
		title: "113 W Wallace Street, Orlando, FL 32809, Orange County | Auction.com",
		location: "Orlando, Florida",
		prefecture: "Florida",
		regionSlug: "florida",
		prefectureSlug: "florida",
		categorySlug: "foreclosure-sale",
		priceUsd: 261494,
		addedDaysAgo: 11,
		images: ["https://adc-tenbox-prod.imgix.net/resi/propertyImages/1299384/4734080ord00827763_1-edited.v1.jpeg?auto=compress%2Cformat&width=955"],
		tags: ["Foreclosure Sale", "Investment"],
		extraTags: 0,
		bedrooms: 3,
		floorArea: 888,
		amenity: "Orlando, Florida",
		description: "Foreclosure property in Orlando, Florida. Auction scheduled for Dec 03, 2026.",
		auctionDate: "Dec 03, 2026",
		propertyType: "Foreclosure Sale"
	},
	{
		id: "orlando-781612a9f2",
		sourceUrl: "https://www.auction.com/details/11011-sylvan-pond-cir-orlando-fl-2214518",
		lastCheckedAt: "2026-11-30",
		title: "11011 Sylvan Pond Cir, Orlando, FL 32825, Orange County | Auction.com",
		location: "Orlando, Florida",
		prefecture: "Florida",
		regionSlug: "florida",
		prefectureSlug: "florida",
		categorySlug: "foreclosure-sale",
		priceUsd: 364632,
		addedDaysAgo: 10,
		images: ["https://adc-tenbox-prod.imgix.net/resi/propertyImages/1122642/5148962ord00871215_1.v1.jpeg?auto=compress%2Cformat&width=955"],
		tags: ["Foreclosure Sale", "Investment"],
		extraTags: 0,
		bedrooms: 3,
		floorArea: 1766,
		amenity: "Orlando, Florida",
		description: "Foreclosure property in Orlando, Florida. Auction scheduled for Dec 04, 2026.",
		auctionDate: "Dec 04, 2026",
		propertyType: "Foreclosure Sale"
	},
	{
		id: "orlando-9c7ece0dcb",
		sourceUrl: "https://www.auction.com/details/1211-flowers-pointe-ln-orlando-fl-2239325",
		lastCheckedAt: "2026-11-30",
		title: "1211 Flowers Pointe Ln, Orlando, FL 32825, Orange County | Auction.com",
		location: "Orlando, Florida",
		prefecture: "Florida",
		regionSlug: "florida",
		prefectureSlug: "florida",
		categorySlug: "foreclosure-sale",
		priceUsd: 345223,
		addedDaysAgo: 6,
		images: ["https://adc-tenbox-prod.imgix.net/resi/propertyImages/1363870/4528474ord00804993_1.v1.jpeg?auto=compress%2Cformat&width=955"],
		tags: ["Foreclosure Sale", "Investment"],
		extraTags: 0,
		bedrooms: 3,
		floorArea: 1360,
		amenity: "Orlando, Florida",
		description: "Foreclosure property in Orlando, Florida. Auction scheduled for Dec 08, 2026.",
		auctionDate: "Dec 08, 2026",
		propertyType: "Foreclosure Sale"
	},
	{
		id: "orlando-261ba678fe",
		sourceUrl: "https://www.auction.com/details/6039-strada-isle-way-orlando-fl-2231192",
		lastCheckedAt: "2026-11-30",
		title: "6039 Strada Isle Way, Orlando, FL 32835, Orange County | Auction.com",
		location: "Orlando, Florida",
		prefecture: "Florida",
		regionSlug: "florida",
		prefectureSlug: "florida",
		categorySlug: "foreclosure-sale",
		priceUsd: 245225,
		addedDaysAgo: 4,
		images: ["https://adc-tenbox-prod.imgix.net/resi/propertyImages/1406740/5161876ord00872833_1.v1.jpeg?auto=compress%2Cformat&width=955"],
		tags: ["Foreclosure Sale", "Investment"],
		extraTags: 0,
		bedrooms: 3,
		floorArea: 1591,
		amenity: "Orlando, Florida",
		description: "Foreclosure property in Orlando, Florida. Auction scheduled for Dec 10, 2026.",
		auctionDate: "Dec 10, 2026",
		propertyType: "Foreclosure Sale"
	},
	{
		id: "orlando-af6d6fa5c6",
		sourceUrl: "https://www.auction.com/details/860-n-6th-st-orlando-fl-2249213",
		lastCheckedAt: "2026-11-30",
		title: "860 N 6th St, Orlando, FL 32820, Orange County | Auction.com",
		location: "Orlando, Florida",
		prefecture: "Florida",
		regionSlug: "florida",
		prefectureSlug: "florida",
		categorySlug: "foreclosure-sale",
		priceUsd: 227116,
		addedDaysAgo: 0,
		images: ["https://adc-tenbox-prod.imgix.net/resi/propertyImages/no_image_available.v1.jpg?auto=compress%2Cformat&width=955"],
		tags: ["Foreclosure Sale", "Investment"],
		extraTags: 0,
		bedrooms: 3,
		floorArea: 1064,
		amenity: "Orlando, Florida",
		description: "Foreclosure property in Orlando, Florida. Auction scheduled for Dec 14, 2026.",
		auctionDate: "Dec 14, 2026",
		propertyType: "Foreclosure Sale"
	},
	{
		id: "houston-e48805f601",
		sourceUrl: "https://www.auction.com/details/4826-anice-st-houston-tx-2178293",
		lastCheckedAt: "2026-11-30",
		title: "4826 Anice St,, Houston, TX 77039, Harris County | Auction.com",
		location: "Houston, Texas",
		prefecture: "Texas",
		regionSlug: "texas",
		prefectureSlug: "texas",
		categorySlug: "foreclosure-sale",
		priceUsd: 216324,
		addedDaysAgo: 20,
		images: ["https://adc-tenbox-prod.imgix.net/resi/propertyImages/1473338/5159927ord00869932_1-edited.v1.jpeg?auto=compress%2Cformat&width=955"],
		tags: ["Foreclosure Sale", "Investment"],
		extraTags: 0,
		bedrooms: 3,
		floorArea: 1665,
		amenity: "Houston, Texas",
		description: "Foreclosure property in Houston, Texas. Auction scheduled for Dec 01, 2026.",
		auctionDate: "Dec 01, 2026",
		propertyType: "Foreclosure Sale"
	},
	{
		id: "houston-ee1f4a04e2",
		sourceUrl: "https://www.auction.com/details/10107-pear-limb-dr-houston-tx-2181644",
		lastCheckedAt: "2026-11-30",
		title: "10107 Pear Limb Drive, Houston, TX 77099, Harris County | Auction.com",
		location: "Houston, Texas",
		prefecture: "Texas",
		regionSlug: "texas",
		prefectureSlug: "texas",
		categorySlug: "foreclosure-sale",
		priceUsd: 0,
		addedDaysAgo: 1,
		images: ["https://adc-tenbox-prod.imgix.net/resi/propertyImages/1190741/ORD00714823_13723732.v1.jpeg?auto=compress%2Cformat&width=955"],
		tags: ["Foreclosure Sale", "Investment"],
		extraTags: 0,
		bedrooms: 3,
		floorArea: 2298,
		amenity: "Houston, Texas",
		description: "Foreclosure property in Houston, Texas. Auction scheduled for Dec 01, 2026.",
		auctionDate: "Dec 01, 2026",
		propertyType: "Foreclosure Sale"
	},
	{
		id: "houston-b48e94cbb8",
		sourceUrl: "https://www.auction.com/details/2219-bivens-brook-dr-houston-tx-2184372",
		lastCheckedAt: "2026-11-30",
		title: "2219 Bivens Brook Dr, Houston, TX 77067, Harris County | Auction.com",
		location: "Houston, Texas",
		prefecture: "Texas",
		regionSlug: "texas",
		prefectureSlug: "texas",
		categorySlug: "foreclosure-sale",
		priceUsd: 226277,
		addedDaysAgo: 19,
		images: ["https://adc-tenbox-prod.imgix.net/resi/propertyImages/1485581/5166153ord00870080_1-edited.v1.jpeg?auto=compress%2Cformat&width=955"],
		tags: ["Foreclosure Sale", "Investment"],
		extraTags: 0,
		bedrooms: 4,
		floorArea: 1555,
		amenity: "Houston, Texas",
		description: "Foreclosure property in Houston, Texas. Auction scheduled for Dec 01, 2026.",
		auctionDate: "Dec 01, 2026",
		propertyType: "Foreclosure Sale"
	},
	{
		id: "houston-6abe64c0c7",
		sourceUrl: "https://www.auction.com/details/1654-cardiff-hills-dr-houston-tx-2187035",
		lastCheckedAt: "2026-11-30",
		title: "1654 Cardiff Hills Drive, Houston, TX 77073, Harris County | Auction.com",
		location: "Houston, Texas",
		prefecture: "Texas",
		regionSlug: "texas",
		prefectureSlug: "texas",
		categorySlug: "foreclosure-sale",
		priceUsd: 288973,
		addedDaysAgo: 19,
		images: ["https://adc-tenbox-prod.imgix.net/resi/propertyImages/538840/3906953ord00735383_1.v1.jpeg?auto=compress%2Cformat&width=955"],
		tags: ["Foreclosure Sale", "Investment"],
		extraTags: 0,
		bedrooms: 4,
		floorArea: 2350,
		amenity: "Houston, Texas",
		description: "Foreclosure property in Houston, Texas. Auction scheduled for Dec 01, 2026.",
		auctionDate: "Dec 01, 2026",
		propertyType: "Foreclosure Sale"
	},
	{
		id: "houston-fe6fb38e84",
		sourceUrl: "https://www.auction.com/details/16363-royal-stone-ln-houston-tx-2187978",
		lastCheckedAt: "2026-11-30",
		title: "16363 Royal Stone Lane, Houston, TX 77073, Harris County | Auction.com",
		location: "Houston, Texas",
		prefecture: "Texas",
		regionSlug: "texas",
		prefectureSlug: "texas",
		categorySlug: "foreclosure-sale",
		priceUsd: 224845,
		addedDaysAgo: 4,
		images: ["https://adc-tenbox-prod.imgix.net/resi/propertyImages/408736/3967051ord00741627_1.v1.jpeg?auto=compress%2Cformat&width=955"],
		tags: ["Foreclosure Sale", "Investment"],
		extraTags: 0,
		bedrooms: 3,
		floorArea: 1775,
		amenity: "Houston, Texas",
		description: "Foreclosure property in Houston, Texas. Auction scheduled for Dec 01, 2026.",
		auctionDate: "Dec 01, 2026",
		propertyType: "Foreclosure Sale"
	},
	{
		id: "houston-d709226a8d",
		sourceUrl: "https://www.auction.com/details/1915-augusta-dr-houston-tx-2190957",
		lastCheckedAt: "2026-11-30",
		title: "1915 Augusta Dr Unit 4, Houston, TX 77057, Harris County | Auction.com",
		location: "Houston, Texas",
		prefecture: "Texas",
		regionSlug: "texas",
		prefectureSlug: "texas",
		categorySlug: "foreclosure-sale",
		priceUsd: 0,
		addedDaysAgo: 16,
		images: ["https://adc-tenbox-prod.imgix.net/resi/propertyImages/1488718/5163731ord00870158_9.v1.jpeg?auto=compress%2Cformat&width=955"],
		tags: ["Foreclosure Sale", "Investment"],
		extraTags: 0,
		bedrooms: 2,
		floorArea: 1294,
		amenity: "Houston, Texas",
		description: "Foreclosure property in Houston, Texas. Auction scheduled for Dec 01, 2026.",
		auctionDate: "Dec 01, 2026",
		propertyType: "Foreclosure Sale"
	},
	{
		id: "houston-2f9250dfc2",
		sourceUrl: "https://www.auction.com/details/10547-logger-pine-trails-houston-tx-2191343",
		lastCheckedAt: "2026-11-30",
		title: "10547 Logger Pine Trails, Houston, TX 77088, Harris County | Auction.com",
		location: "Houston, Texas",
		prefecture: "Texas",
		regionSlug: "texas",
		prefectureSlug: "texas",
		categorySlug: "foreclosure-sale",
		priceUsd: 221495,
		addedDaysAgo: 16,
		images: ["https://adc-tenbox-prod.imgix.net/resi/propertyImages/644194/2987564-1-G.v1.jpg?auto=compress%2Cformat&width=955"],
		tags: ["Foreclosure Sale", "Investment"],
		extraTags: 0,
		bedrooms: 3,
		floorArea: 1562,
		amenity: "Houston, Texas",
		description: "Foreclosure property in Houston, Texas. Auction scheduled for Dec 01, 2026.",
		auctionDate: "Dec 01, 2026",
		propertyType: "Foreclosure Sale"
	},
	{
		id: "houston-9a16601e22",
		sourceUrl: "https://www.auction.com/details/16514-craighurst-dr-houston-tx-2195872",
		lastCheckedAt: "2026-11-30",
		title: "16514 Craighurst Dr, Houston, TX 77059, Harris County | Auction.com",
		location: "Houston, Texas",
		prefecture: "Texas",
		regionSlug: "texas",
		prefectureSlug: "texas",
		categorySlug: "foreclosure-sale",
		priceUsd: 399534,
		addedDaysAgo: 16,
		images: ["https://adc-tenbox-prod.imgix.net/resi/propertyImages/1441893/4870773ord00840929_1.v1.jpeg?auto=compress%2Cformat&width=955"],
		tags: ["Foreclosure Sale", "Investment"],
		extraTags: 0,
		bedrooms: 5,
		floorArea: 3084,
		amenity: "Houston, Texas",
		description: "Foreclosure property in Houston, Texas. Auction scheduled for Dec 01, 2026.",
		auctionDate: "Dec 01, 2026",
		propertyType: "Foreclosure Sale"
	},
	{
		id: "houston-108215e707",
		sourceUrl: "https://www.auction.com/details/15714-youpon-valley-dr-houston-tx-2197831",
		lastCheckedAt: "2026-11-30",
		title: "15714 Youpon Valley Drive, Houston, TX 77073, Harris County | Auction.com",
		location: "Houston, Texas",
		prefecture: "Texas",
		regionSlug: "texas",
		prefectureSlug: "texas",
		categorySlug: "foreclosure-sale",
		priceUsd: 219231,
		addedDaysAgo: 1,
		images: ["https://adc-tenbox-prod.imgix.net/resi/propertyImages/1209566/ORD00709157_13670955.v1.jpeg?auto=compress%2Cformat&width=955"],
		tags: ["Foreclosure Sale", "Investment"],
		extraTags: 0,
		bedrooms: 3,
		floorArea: 1756,
		amenity: "Houston, Texas",
		description: "Foreclosure property in Houston, Texas. Auction scheduled for Dec 01, 2026.",
		auctionDate: "Dec 01, 2026",
		propertyType: "Foreclosure Sale"
	},
	{
		id: "houston-6237fb823e",
		sourceUrl: "https://www.auction.com/details/10111-larch-creek-ct-houston-tx-2198123",
		lastCheckedAt: "2026-11-30",
		title: "10111 Larch Creek Court, Houston, TX 77044, Harris County | Auction.com",
		location: "Houston, Texas",
		prefecture: "Texas",
		regionSlug: "texas",
		prefectureSlug: "texas",
		categorySlug: "foreclosure-sale",
		priceUsd: 286617,
		addedDaysAgo: 1,
		images: ["https://adc-tenbox-prod.imgix.net/resi/propertyImages/496094/4864547ord00840778_8-edited.v1.jpeg?auto=compress%2Cformat&width=955"],
		tags: ["Foreclosure Sale", "Investment"],
		extraTags: 0,
		bedrooms: 4,
		floorArea: 2830,
		amenity: "Houston, Texas",
		description: "Foreclosure property in Houston, Texas. Auction scheduled for Dec 01, 2026.",
		auctionDate: "Dec 01, 2026",
		propertyType: "Foreclosure Sale"
	},
	{
		id: "houston-916bee4838",
		sourceUrl: "https://www.auction.com/details/5738-easthampton-dr-houston-tx-2198259",
		lastCheckedAt: "2026-11-30",
		title: "5738 Easthampton Dr, Houston, TX 77039, Harris County | Auction.com",
		location: "Houston, Texas",
		prefecture: "Texas",
		regionSlug: "texas",
		prefectureSlug: "texas",
		categorySlug: "foreclosure-sale",
		priceUsd: 0,
		addedDaysAgo: 16,
		images: ["https://adc-tenbox-prod.imgix.net/resi/propertyImages/1343058/4434873ord00794433_1-edited.v1.jpeg?auto=compress%2Cformat&width=955"],
		tags: ["Foreclosure Sale", "Investment"],
		extraTags: 0,
		bedrooms: 2,
		floorArea: 1493,
		amenity: "Houston, Texas",
		description: "Foreclosure property in Houston, Texas. Auction scheduled for Dec 01, 2026.",
		auctionDate: "Dec 01, 2026",
		propertyType: "Foreclosure Sale"
	},
	{
		id: "dallas-251986c528",
		sourceUrl: "https://www.auction.com/details/3511-s-trunk-ave-dallas-tx-2176733",
		lastCheckedAt: "2026-11-30",
		title: "3511 S Trunk Ave, Dallas, TX 75215, Dallas County | Auction.com",
		location: "Dallas, Texas",
		prefecture: "Texas",
		regionSlug: "texas",
		prefectureSlug: "texas",
		categorySlug: "foreclosure-sale",
		priceUsd: 284422,
		addedDaysAgo: 20,
		images: ["https://adc-tenbox-prod.imgix.net/resi/propertyImages/1410249/4656625ord00818240_1.v1.jpeg?auto=compress%2Cformat&width=955"],
		tags: ["Foreclosure Sale", "Investment"],
		extraTags: 0,
		bedrooms: 4,
		floorArea: 1499,
		amenity: "Dallas, Texas",
		description: "Foreclosure property in Dallas, Texas. Auction scheduled for Dec 01, 2026.",
		auctionDate: "Dec 01, 2026",
		propertyType: "Foreclosure Sale"
	},
	{
		id: "dallas-2fcac684bd",
		sourceUrl: "https://www.auction.com/details/8740-charing-cross-ln-dallas-tx-2183977",
		lastCheckedAt: "2026-11-30",
		title: "8740 Charing Cross Ln, Dallas, TX 75238, Dallas County | Auction.com",
		location: "Dallas, Texas",
		prefecture: "Texas",
		regionSlug: "texas",
		prefectureSlug: "texas",
		categorySlug: "foreclosure-sale",
		priceUsd: 452176,
		addedDaysAgo: 5,
		images: ["https://adc-tenbox-prod.imgix.net/resi/propertyImages/1441109/4858570ord00840918_1.v1.jpeg?auto=compress%2Cformat&width=955"],
		tags: ["Foreclosure Sale", "Investment"],
		extraTags: 0,
		bedrooms: 4,
		floorArea: 2012,
		amenity: "Dallas, Texas",
		description: "Foreclosure property in Dallas, Texas. Auction scheduled for Dec 01, 2026.",
		auctionDate: "Dec 01, 2026",
		propertyType: "Foreclosure Sale"
	},
	{
		id: "dallas-c57df2abb4",
		sourceUrl: "https://www.auction.com/details/2639-lenway-st-dallas-tx-2185180",
		lastCheckedAt: "2026-11-30",
		title: "2636 Lenway Street, Dallas, TX 75215, Dallas County | Auction.com",
		location: "Dallas, Texas",
		prefecture: "Texas",
		regionSlug: "texas",
		prefectureSlug: "texas",
		categorySlug: "foreclosure-sale",
		priceUsd: 0,
		addedDaysAgo: 1,
		images: ["https://adc-tenbox-prod.imgix.net/resi/propertyImages/1250957/ord00870712_99.v1.png?auto=compress%2Cformat&width=955"],
		tags: ["Foreclosure Sale", "Investment"],
		extraTags: 0,
		bedrooms: 2,
		floorArea: 1399,
		amenity: "Dallas, Texas",
		description: "Foreclosure property in Dallas, Texas. Auction scheduled for Dec 01, 2026.",
		auctionDate: "Dec 01, 2026",
		propertyType: "Foreclosure Sale"
	},
	{
		id: "dallas-d8747c2e64",
		sourceUrl: "https://www.auction.com/details/462-alcorn-ave-dallas-tx-2187750",
		lastCheckedAt: "2026-11-30",
		title: "462 Alcorn Ave, Dallas, TX 75217, Dallas County | Auction.com",
		location: "Dallas, Texas",
		prefecture: "Texas",
		regionSlug: "texas",
		prefectureSlug: "texas",
		categorySlug: "foreclosure-sale",
		priceUsd: 219126,
		addedDaysAgo: 20,
		images: ["https://adc-tenbox-prod.imgix.net/resi/propertyImages/1424356/ord00869804_99.v1.png?auto=compress%2Cformat&width=955"],
		tags: ["Foreclosure Sale", "Investment"],
		extraTags: 0,
		bedrooms: 3,
		floorArea: 1224,
		amenity: "Dallas, Texas",
		description: "Foreclosure property in Dallas, Texas. Auction scheduled for Dec 01, 2026.",
		auctionDate: "Dec 01, 2026",
		propertyType: "Foreclosure Sale"
	},
	{
		id: "dallas-a655b0dde5",
		sourceUrl: "https://www.auction.com/details/1825-canelo-dr-dallas-tx-2191152",
		lastCheckedAt: "2026-11-30",
		title: "1825 Canelo Drive, Dallas, TX 75232, Dallas County | Auction.com",
		location: "Dallas, Texas",
		prefecture: "Texas",
		regionSlug: "texas",
		prefectureSlug: "texas",
		categorySlug: "foreclosure-sale",
		priceUsd: 258566,
		addedDaysAgo: 1,
		images: ["https://adc-tenbox-prod.imgix.net/resi/propertyImages/1121548/4851907ord00840328_1.v1.jpeg?auto=compress%2Cformat&width=955"],
		tags: ["Foreclosure Sale", "Investment"],
		extraTags: 0,
		bedrooms: 3,
		floorArea: 1508,
		amenity: "Dallas, Texas",
		description: "Foreclosure property in Dallas, Texas. Auction scheduled for Dec 01, 2026.",
		auctionDate: "Dec 01, 2026",
		propertyType: "Foreclosure Sale"
	},
	{
		id: "dallas-f136f676a9",
		sourceUrl: "https://www.auction.com/details/1466-barrel-dr-dallas-tx-2191416",
		lastCheckedAt: "2026-11-30",
		title: "1466 Barrel Drive, Dallas, TX 75253, Dallas County | Auction.com",
		location: "Dallas, Texas",
		prefecture: "Texas",
		regionSlug: "texas",
		prefectureSlug: "texas",
		categorySlug: "foreclosure-sale",
		priceUsd: 269219,
		addedDaysAgo: 5,
		images: ["https://adc-tenbox-prod.imgix.net/resi/propertyImages/1489052/5122483ord00870170_1.v1.jpeg?auto=compress%2Cformat&width=955"],
		tags: ["Foreclosure Sale", "Investment"],
		extraTags: 0,
		bedrooms: 4,
		floorArea: 1604,
		amenity: "Dallas, Texas",
		description: "Foreclosure property in Dallas, Texas. Auction scheduled for Dec 01, 2026.",
		auctionDate: "Dec 01, 2026",
		propertyType: "Foreclosure Sale"
	},
	{
		id: "dallas-24050873b2",
		sourceUrl: "https://www.auction.com/details/18843-park-grove-ln-dallas-tx-2191791",
		lastCheckedAt: "2026-11-30",
		title: "18843 Park Grove Ln, Dallas, TX 75287, Collin County | Auction.com",
		location: "Dallas, Texas",
		prefecture: "Texas",
		regionSlug: "texas",
		prefectureSlug: "texas",
		categorySlug: "foreclosure-sale",
		priceUsd: 474555,
		addedDaysAgo: 16,
		images: ["https://adc-tenbox-prod.imgix.net/resi/propertyImages/1265124/5129732ord00870722_1.v1.jpeg?auto=compress%2Cformat&width=955"],
		tags: ["Foreclosure Sale", "Investment"],
		extraTags: 0,
		bedrooms: 4,
		floorArea: 2245,
		amenity: "Dallas, Texas",
		description: "Foreclosure property in Dallas, Texas. Auction scheduled for Dec 01, 2026.",
		auctionDate: "Dec 01, 2026",
		propertyType: "Foreclosure Sale"
	},
	{
		id: "dallas-ac99291c07",
		sourceUrl: "https://www.auction.com/details/2647-materhorn-dr-dallas-tx-2194002",
		lastCheckedAt: "2026-11-30",
		title: "2647 Materhorn Dr, Dallas, TX 75228, Dallas County | Auction.com",
		location: "Dallas, Texas",
		prefecture: "Texas",
		regionSlug: "texas",
		prefectureSlug: "texas",
		categorySlug: "foreclosure-sale",
		priceUsd: 388960,
		addedDaysAgo: 16,
		images: ["https://adc-tenbox-prod.imgix.net/resi/propertyImages/1360072/4712999ord00825549_1.v1.jpeg?auto=compress%2Cformat&width=955"],
		tags: ["Foreclosure Sale", "Investment"],
		extraTags: 0,
		bedrooms: 4,
		floorArea: 2021,
		amenity: "Dallas, Texas",
		description: "Foreclosure property in Dallas, Texas. Auction scheduled for Dec 01, 2026.",
		auctionDate: "Dec 01, 2026",
		propertyType: "Foreclosure Sale"
	},
	{
		id: "dallas-9da0e21a1f",
		sourceUrl: "https://www.auction.com/details/9910-royal-ln-dallas-tx-2197605",
		lastCheckedAt: "2026-11-30",
		title: "9910 Royal Lane #503e, Dallas, TX 75231, Dallas County | Auction.com",
		location: "Dallas, Texas",
		prefecture: "Texas",
		regionSlug: "texas",
		prefectureSlug: "texas",
		categorySlug: "foreclosure-sale",
		priceUsd: 165320,
		addedDaysAgo: 16,
		images: ["https://adc-tenbox-prod.imgix.net/resi/propertyImages/1484842/5137840ord00870066_1.v1.jpeg?auto=compress%2Cformat&width=955"],
		tags: ["Foreclosure Sale", "Investment"],
		extraTags: 0,
		bedrooms: 2,
		floorArea: 1070,
		amenity: "Dallas, Texas",
		description: "Foreclosure property in Dallas, Texas. Auction scheduled for Dec 01, 2026.",
		auctionDate: "Dec 01, 2026",
		propertyType: "Foreclosure Sale"
	},
	{
		id: "dallas-385904979b",
		sourceUrl: "https://www.auction.com/details/14261-stallion-ridge-dr-dallas-tx-2200969",
		lastCheckedAt: "2026-11-30",
		title: "14261 Stallion Ridge Dr, Dallas, TX 75253, Dallas County | Auction.com",
		location: "Dallas, Texas",
		prefecture: "Texas",
		regionSlug: "texas",
		prefectureSlug: "texas",
		categorySlug: "foreclosure-sale",
		priceUsd: 265824,
		addedDaysAgo: 16,
		images: ["https://adc-tenbox-prod.imgix.net/resi/propertyImages/1482801/5122638ord00870026_1.v1.jpeg?auto=compress%2Cformat&width=955"],
		tags: ["Foreclosure Sale", "Investment"],
		extraTags: 0,
		bedrooms: 3,
		floorArea: 1591,
		amenity: "Dallas, Texas",
		description: "Foreclosure property in Dallas, Texas. Auction scheduled for Dec 01, 2026.",
		auctionDate: "Dec 01, 2026",
		propertyType: "Foreclosure Sale"
	},
	{
		id: "dallas-f1d8c547bb",
		sourceUrl: "https://www.auction.com/details/3026-warren-ave-dallas-tx-2202429",
		lastCheckedAt: "2026-11-30",
		title: "3026 Warren Ave, Dallas, TX 75215, Dallas County | Auction.com",
		location: "Dallas, Texas",
		prefecture: "Texas",
		regionSlug: "texas",
		prefectureSlug: "texas",
		categorySlug: "foreclosure-sale",
		priceUsd: 207278,
		addedDaysAgo: 16,
		images: ["https://adc-tenbox-prod.imgix.net/resi/propertyImages/1440095/5122662ord00870270_1.v1.jpeg?auto=compress%2Cformat&width=955"],
		tags: ["Foreclosure Sale", "Investment"],
		extraTags: 0,
		bedrooms: 3,
		floorArea: 1200,
		amenity: "Dallas, Texas",
		description: "Foreclosure property in Dallas, Texas. Auction scheduled for Dec 01, 2026.",
		auctionDate: "Dec 01, 2026",
		propertyType: "Foreclosure Sale"
	},
	{
		id: "atlanta-3bf9c2f21d",
		sourceUrl: "https://www.auction.com/details/1889-roble-dr-atlanta-ga-2178214",
		lastCheckedAt: "2026-11-30",
		title: "1889 Roble Dr, Atlanta, GA 30349, Clayton County | Auction.com",
		location: "Atlanta, Georgia",
		prefecture: "Georgia",
		regionSlug: "georgia",
		prefectureSlug: "georgia",
		categorySlug: "foreclosure-sale",
		priceUsd: 273291,
		addedDaysAgo: 1,
		images: ["https://adc-tenbox-prod.imgix.net/resi/propertyImages/1405803/4924352ord00845031_1-edited.v1.jpeg?auto=compress%2Cformat&width=955"],
		tags: ["Foreclosure Sale", "Investment"],
		extraTags: 0,
		bedrooms: 3,
		floorArea: 2084,
		amenity: "Atlanta, Georgia",
		description: "Foreclosure property in Atlanta, Georgia. Auction scheduled for Dec 01, 2026.",
		auctionDate: "Dec 01, 2026",
		propertyType: "Foreclosure Sale"
	},
	{
		id: "atlanta-72a3c16b89",
		sourceUrl: "https://www.auction.com/details/6675-mancha-st-atlanta-ga-2195380",
		lastCheckedAt: "2026-11-30",
		title: "6675 Mancha St, Atlanta, GA 30349, Fulton County | Auction.com",
		location: "Atlanta, Georgia",
		prefecture: "Georgia",
		regionSlug: "georgia",
		prefectureSlug: "georgia",
		categorySlug: "foreclosure-sale",
		priceUsd: 305801,
		addedDaysAgo: 15,
		images: ["https://adc-tenbox-prod.imgix.net/resi/propertyImages/1421825/5121473ord00867603_1.v1.jpeg?auto=compress%2Cformat&width=955"],
		tags: ["Foreclosure Sale", "Investment"],
		extraTags: 0,
		bedrooms: 5,
		floorArea: 2980,
		amenity: "Atlanta, Georgia",
		description: "Foreclosure property in Atlanta, Georgia. Auction scheduled for Dec 01, 2026.",
		auctionDate: "Dec 01, 2026",
		propertyType: "Foreclosure Sale"
	},
	{
		id: "atlanta-eded710ecf",
		sourceUrl: "https://www.auction.com/details/1459-jonesboro-rd-se-atlanta-ga-2202374",
		lastCheckedAt: "2026-11-30",
		title: "1459 Jonesboro Rd SE, Atlanta, GA 30315, Fulton County | Auction.com",
		location: "Atlanta, Georgia",
		prefecture: "Georgia",
		regionSlug: "georgia",
		prefectureSlug: "georgia",
		categorySlug: "foreclosure-sale",
		priceUsd: 341626,
		addedDaysAgo: 1,
		images: ["https://adc-tenbox-prod.imgix.net/resi/propertyImages/1485669/5121342ord00867745_1.v1.jpeg?auto=compress%2Cformat&width=955"],
		tags: ["Foreclosure Sale", "Investment"],
		extraTags: 0,
		bedrooms: 4,
		floorArea: 1927,
		amenity: "Atlanta, Georgia",
		description: "Foreclosure property in Atlanta, Georgia. Auction scheduled for Dec 01, 2026.",
		auctionDate: "Dec 01, 2026",
		propertyType: "Foreclosure Sale"
	},
	{
		id: "atlanta-02ae836fb7",
		sourceUrl: "https://www.auction.com/details/4835-elm-leaf-dr-sw-atlanta-ga-2202453",
		lastCheckedAt: "2026-11-30",
		title: "4835 Elm Leaf Dr SW, Atlanta, GA 30331, Fulton County | Auction.com",
		location: "Atlanta, Georgia",
		prefecture: "Georgia",
		regionSlug: "georgia",
		prefectureSlug: "georgia",
		categorySlug: "foreclosure-sale",
		priceUsd: 521565,
		addedDaysAgo: 15,
		images: ["https://adc-tenbox-prod.imgix.net/resi/propertyImages/1465321/4976760ord00853663_4.v1.jpeg?auto=compress%2Cformat&width=955"],
		tags: ["Foreclosure Sale", "Investment"],
		extraTags: 0,
		bedrooms: 5,
		floorArea: 3178,
		amenity: "Atlanta, Georgia",
		description: "Foreclosure property in Atlanta, Georgia. Auction scheduled for Dec 01, 2026.",
		auctionDate: "Dec 01, 2026",
		propertyType: "Foreclosure Sale"
	},
	{
		id: "atlanta-898cda7890",
		sourceUrl: "https://www.auction.com/details/3108-westchester-rdg-ne-atlanta-ga-2202516",
		lastCheckedAt: "2026-11-30",
		title: "3108 NE Westchester Rdg, Atlanta, GA 30329, Dekalb County | Auction.com",
		location: "Atlanta, Georgia",
		prefecture: "Georgia",
		regionSlug: "georgia",
		prefectureSlug: "georgia",
		categorySlug: "foreclosure-sale",
		priceUsd: 305125,
		addedDaysAgo: 3,
		images: ["https://adc-tenbox-prod.imgix.net/resi/propertyImages/1475953/5104741ord00867689_1.v1.jpeg?auto=compress%2Cformat&width=955"],
		tags: ["Foreclosure Sale", "Investment"],
		extraTags: 0,
		bedrooms: 2,
		floorArea: 1322,
		amenity: "Atlanta, Georgia",
		description: "Foreclosure property in Atlanta, Georgia. Auction scheduled for Dec 01, 2026.",
		auctionDate: "Dec 01, 2026",
		propertyType: "Foreclosure Sale"
	},
	{
		id: "atlanta-4d127e44d5",
		sourceUrl: "https://www.auction.com/details/3531-mount-gilead-rd-sw-atlanta-ga-2204254",
		lastCheckedAt: "2026-11-30",
		title: "3531 Mount Gilead Rd SW, Atlanta, GA 30331, Fulton County | Auction.com",
		location: "Atlanta, Georgia",
		prefecture: "Georgia",
		regionSlug: "georgia",
		prefectureSlug: "georgia",
		categorySlug: "foreclosure-sale",
		priceUsd: 230956,
		addedDaysAgo: 3,
		images: ["https://adc-tenbox-prod.imgix.net/resi/propertyImages/1477579/5057428ord00860756_1-edited.v1.jpeg?auto=compress%2Cformat&width=955"],
		tags: ["Foreclosure Sale", "Investment"],
		extraTags: 0,
		bedrooms: 6,
		floorArea: 1996,
		amenity: "Atlanta, Georgia",
		description: "Foreclosure property in Atlanta, Georgia. Auction scheduled for Dec 01, 2026.",
		auctionDate: "Dec 01, 2026",
		propertyType: "Foreclosure Sale"
	},
	{
		id: "atlanta-84f469f8fc",
		sourceUrl: "https://www.auction.com/details/1396-plaza-ave-sw-atlanta-ga-2205343",
		lastCheckedAt: "2026-11-30",
		title: "1396 Plaza Ave SW, Atlanta, GA 30310, Fulton County | Auction.com",
		location: "Atlanta, Georgia",
		prefecture: "Georgia",
		regionSlug: "georgia",
		prefectureSlug: "georgia",
		categorySlug: "foreclosure-sale",
		priceUsd: 252842,
		addedDaysAgo: 15,
		images: ["https://adc-tenbox-prod.imgix.net/resi/propertyImages/1477765/5106872ord00867692_1.v1.jpeg?auto=compress%2Cformat&width=955"],
		tags: ["Foreclosure Sale", "Investment"],
		extraTags: 0,
		bedrooms: 3,
		floorArea: 1300,
		amenity: "Atlanta, Georgia",
		description: "Foreclosure property in Atlanta, Georgia. Auction scheduled for Dec 01, 2026.",
		auctionDate: "Dec 01, 2026",
		propertyType: "Foreclosure Sale"
	},
	{
		id: "atlanta-df6c816c03",
		sourceUrl: "https://www.auction.com/details/4039-bayside-cir-atlanta-ga-2208511",
		lastCheckedAt: "2026-11-30",
		title: "4039 Bayside Cir, Atlanta, GA 30340, Dekalb County | Auction.com",
		location: "Atlanta, Georgia",
		prefecture: "Georgia",
		regionSlug: "georgia",
		prefectureSlug: "georgia",
		categorySlug: "foreclosure-sale",
		priceUsd: 180715,
		addedDaysAgo: 26,
		images: ["https://adc-tenbox-prod.imgix.net/resi/propertyImages/1474707/5132611ord00867685_1-edited.v1.jpeg?auto=compress%2Cformat&width=955"],
		tags: ["Foreclosure Sale", "Investment"],
		extraTags: 0,
		bedrooms: 2,
		floorArea: 848,
		amenity: "Atlanta, Georgia",
		description: "Foreclosure property in Atlanta, Georgia. Auction scheduled for Dec 01, 2026.",
		auctionDate: "Dec 01, 2026",
		propertyType: "Foreclosure Sale"
	},
	{
		id: "atlanta-c2f7280861",
		sourceUrl: "https://www.auction.com/details/3302-dogwood-dr-atlanta-ga-2212425",
		lastCheckedAt: "2026-11-30",
		title: "3302 Dogwood Dr, Unit 324, Atlanta, GA 30354, Fulton County | Auction.com",
		location: "Atlanta, Georgia",
		prefecture: "Georgia",
		regionSlug: "georgia",
		prefectureSlug: "georgia",
		categorySlug: "foreclosure-sale",
		priceUsd: 228286,
		addedDaysAgo: 4,
		images: ["https://adc-tenbox-prod.imgix.net/resi/propertyImages/1480892/5106605ord00867712_1.v1.jpeg?auto=compress%2Cformat&width=955"],
		tags: ["Foreclosure Sale", "Investment"],
		extraTags: 0,
		bedrooms: 2,
		floorArea: 1483,
		amenity: "Atlanta, Georgia",
		description: "Foreclosure property in Atlanta, Georgia. Auction scheduled for Dec 01, 2026.",
		auctionDate: "Dec 01, 2026",
		propertyType: "Foreclosure Sale"
	},
	{
		id: "atlanta-409efed502",
		sourceUrl: "https://www.auction.com/details/27305-plantation-dr-ne-atlanta-ga-2215260",
		lastCheckedAt: "2026-11-30",
		title: "27305 Plantation Dr NE, Atlanta, GA 30324, Fulton County | Auction.com",
		location: "Atlanta, Georgia",
		prefecture: "Georgia",
		regionSlug: "georgia",
		prefectureSlug: "georgia",
		categorySlug: "foreclosure-sale",
		priceUsd: 316833,
		addedDaysAgo: 12,
		images: ["https://adc-tenbox-prod.imgix.net/resi/propertyImages/1490371/5104828ord00867816_1.v1.jpeg?auto=compress%2Cformat&width=955"],
		tags: ["Foreclosure Sale", "Investment"],
		extraTags: 0,
		bedrooms: 3,
		floorArea: 1720,
		amenity: "Atlanta, Georgia",
		description: "Foreclosure property in Atlanta, Georgia. Auction scheduled for Dec 01, 2026.",
		auctionDate: "Dec 01, 2026",
		propertyType: "Foreclosure Sale"
	},
	{
		id: "charlotte-4ee85e8fa9",
		sourceUrl: "https://www.auction.com/details/6723-elm-forest-dr-charlotte-nc-2234336",
		lastCheckedAt: "2026-11-30",
		title: "6723 Elm Forest Drive, Charlotte, NC 28212, Mecklenburg County | Auction.com",
		location: "Charlotte, North Carolina",
		prefecture: "North Carolina",
		regionSlug: "north-carolina",
		prefectureSlug: "north-carolina",
		categorySlug: "foreclosure-sale",
		priceUsd: 300276,
		addedDaysAgo: 5,
		images: ["https://adc-tenbox-prod.imgix.net/resi/propertyImages/1464180/5148885ord00871313_1.v1.jpeg?auto=compress%2Cformat&width=955"],
		tags: ["Foreclosure Sale", "Investment"],
		extraTags: 0,
		bedrooms: 3,
		floorArea: 1653,
		amenity: "Charlotte, North Carolina",
		description: "Foreclosure property in Charlotte, North Carolina. Auction scheduled for Dec 03, 2026.",
		auctionDate: "Dec 03, 2026",
		propertyType: "Foreclosure Sale"
	},
	{
		id: "charlotte-0e89438281",
		sourceUrl: "https://www.auction.com/details/2334-hoey-church-rd-shelby-nc-2235757",
		lastCheckedAt: "2026-11-30",
		title: "2334 Hoey Church Road, Shelby, NC 28152, Cleveland County | Auction.com",
		location: "Charlotte, North Carolina",
		prefecture: "North Carolina",
		regionSlug: "north-carolina",
		prefectureSlug: "north-carolina",
		categorySlug: "foreclosure-sale",
		priceUsd: 0,
		addedDaysAgo: 11,
		images: ["https://adc-tenbox-prod.imgix.net/resi/propertyImages/no_image_available.v1.jpg?auto=compress%2Cformat&width=955"],
		tags: ["Foreclosure Sale", "Investment"],
		extraTags: 0,
		bedrooms: 0,
		floorArea: 1584,
		amenity: "Charlotte, North Carolina",
		description: "Foreclosure property in Charlotte, North Carolina. Auction scheduled for Nov 30, 2026.",
		auctionDate: "Nov 30, 2026",
		propertyType: "Foreclosure Sale"
	},
	{
		id: "charlotte-5d3ae96f9f",
		sourceUrl: "https://www.auction.com/details/214-franklin-ave-kannapolis-nc-2250183",
		lastCheckedAt: "2026-11-30",
		title: "214 Franlin Avenue, Kannapolis, NC 28081, Cabarrus County | Auction.com",
		location: "Charlotte, North Carolina",
		prefecture: "North Carolina",
		regionSlug: "north-carolina",
		prefectureSlug: "north-carolina",
		categorySlug: "foreclosure-sale",
		priceUsd: 0,
		addedDaysAgo: 12,
		images: ["https://adc-tenbox-prod.imgix.net/resi/propertyImages/723512/4960476ord00850872_1.v1.jpeg?auto=compress%2Cformat&width=955"],
		tags: ["Foreclosure Sale", "Investment"],
		extraTags: 0,
		bedrooms: 2,
		floorArea: 1208,
		amenity: "Charlotte, North Carolina",
		description: "Foreclosure property in Charlotte, North Carolina. Auction scheduled for Nov 30, 2026.",
		auctionDate: "Nov 30, 2026",
		propertyType: "Foreclosure Sale"
	},
	{
		id: "charlotte-c115df4c09",
		sourceUrl: "https://www.auction.com/details/308-s-mulberry-st-cherryville-nc-2196423",
		lastCheckedAt: "2026-11-30",
		title: "308 S Mulberry Street, Cherryville, NC 28021, Gaston County | Auction.com",
		location: "Charlotte, North Carolina",
		prefecture: "North Carolina",
		regionSlug: "north-carolina",
		prefectureSlug: "north-carolina",
		categorySlug: "foreclosure-sale",
		priceUsd: 217066,
		addedDaysAgo: 13,
		images: ["https://adc-tenbox-prod.imgix.net/resi/propertyImages/1299923/4740749ord00827534_1-edited.v1.jpeg?auto=compress%2Cformat&width=955"],
		tags: ["Foreclosure Sale", "Investment"],
		extraTags: 0,
		bedrooms: 3,
		floorArea: 1476,
		amenity: "Charlotte, North Carolina",
		description: "Foreclosure property in Charlotte, North Carolina. Auction scheduled for Dec 01, 2026.",
		auctionDate: "Dec 01, 2026",
		propertyType: "Foreclosure Sale"
	},
	{
		id: "charlotte-901970fbad",
		sourceUrl: "https://www.auction.com/details/3368-e-calvin-st-claremont-nc-2252268",
		lastCheckedAt: "2026-11-30",
		title: "3368 East Calvin Street, Claremont, NC 28610, Catawba County | Auction.com",
		location: "Charlotte, North Carolina",
		prefecture: "North Carolina",
		regionSlug: "north-carolina",
		prefectureSlug: "north-carolina",
		categorySlug: "foreclosure-sale",
		priceUsd: 302015,
		addedDaysAgo: 5,
		images: ["https://adc-tenbox-prod.imgix.net/resi/propertyImages/1017838/4265742ord00773310_1.v1.jpeg?auto=compress%2Cformat&width=955"],
		tags: ["Foreclosure Sale", "Investment"],
		extraTags: 0,
		bedrooms: 3,
		floorArea: 2016,
		amenity: "Charlotte, North Carolina",
		description: "Foreclosure property in Charlotte, North Carolina. Auction scheduled for Dec 01, 2026.",
		auctionDate: "Dec 01, 2026",
		propertyType: "Foreclosure Sale"
	},
	{
		id: "charlotte-34ef72d5df",
		sourceUrl: "https://www.auction.com/details/1107-fallston-rd-shelby-nc-2191280",
		lastCheckedAt: "2026-11-30",
		title: "1107 Fallston Rd, Shelby, NC 28150, Cleveland County | Auction.com",
		location: "Charlotte, North Carolina",
		prefecture: "North Carolina",
		regionSlug: "north-carolina",
		prefectureSlug: "north-carolina",
		categorySlug: "foreclosure-sale",
		priceUsd: 328017,
		addedDaysAgo: 4,
		images: ["https://adc-tenbox-prod.imgix.net/resi/propertyImages/1449957/5157280ord00870942_1.v1.jpeg?auto=compress%2Cformat&width=955"],
		tags: ["Foreclosure Sale", "Investment"],
		extraTags: 0,
		bedrooms: 3,
		floorArea: 2178,
		amenity: "Charlotte, North Carolina",
		description: "Foreclosure property in Charlotte, North Carolina. Auction scheduled for Dec 02, 2026.",
		auctionDate: "Dec 02, 2026",
		propertyType: "Foreclosure Sale"
	},
	{
		id: "charlotte-131b9c5608",
		sourceUrl: "https://www.auction.com/details/430-s-3rd-st-albemarle-nc-2209575",
		lastCheckedAt: "2026-11-30",
		title: "430 S 3rd St, Albemarle, NC 28001, Stanly County | Auction.com",
		location: "Charlotte, North Carolina",
		prefecture: "North Carolina",
		regionSlug: "north-carolina",
		prefectureSlug: "north-carolina",
		categorySlug: "foreclosure-sale",
		priceUsd: 297752,
		addedDaysAgo: 3,
		images: ["https://adc-tenbox-prod.imgix.net/resi/propertyImages/1140596/5153471ord00870863_1.v1.jpeg?auto=compress%2Cformat&width=955"],
		tags: ["Foreclosure Sale", "Investment"],
		extraTags: 0,
		bedrooms: 3,
		floorArea: 1913,
		amenity: "Charlotte, North Carolina",
		description: "Foreclosure property in Charlotte, North Carolina. Auction scheduled for Dec 02, 2026.",
		auctionDate: "Dec 02, 2026",
		propertyType: "Foreclosure Sale"
	},
	{
		id: "charlotte-f9456ef834",
		sourceUrl: "https://www.auction.com/details/434-rocky-river-rd-mooresville-nc-2206785",
		lastCheckedAt: "2026-11-30",
		title: "434 Rocky River Rd, Mooresville, NC 28115, Iredell County | Auction.com",
		location: "Charlotte, North Carolina",
		prefecture: "North Carolina",
		regionSlug: "north-carolina",
		prefectureSlug: "north-carolina",
		categorySlug: "foreclosure-sale",
		priceUsd: 401545,
		addedDaysAgo: 5,
		images: ["https://adc-tenbox-prod.imgix.net/resi/propertyImages/1495354/5136313ord00871368_1.v1.jpeg?auto=compress%2Cformat&width=955"],
		tags: ["Foreclosure Sale", "Investment"],
		extraTags: 0,
		bedrooms: 3,
		floorArea: 1713,
		amenity: "Charlotte, North Carolina",
		description: "Foreclosure property in Charlotte, North Carolina. Auction scheduled for Dec 03, 2026.",
		auctionDate: "Dec 03, 2026",
		propertyType: "Foreclosure Sale"
	},
	{
		id: "charlotte-e11829c081",
		sourceUrl: "https://www.auction.com/details/419-armfield-st-statesville-nc-2246692",
		lastCheckedAt: "2026-11-30",
		title: "419 Armfield Street, Statesville, NC 28677, Iredell County | Auction.com",
		location: "Charlotte, North Carolina",
		prefecture: "North Carolina",
		regionSlug: "north-carolina",
		prefectureSlug: "north-carolina",
		categorySlug: "foreclosure-sale",
		priceUsd: 205747,
		addedDaysAgo: 17,
		images: ["https://adc-tenbox-prod.imgix.net/resi/propertyImages/1259316/4354104ord00783658_1.v1.jpeg?auto=compress%2Cformat&width=955"],
		tags: ["Foreclosure Sale", "Investment"],
		extraTags: 0,
		bedrooms: 4,
		floorArea: 1856,
		amenity: "Charlotte, North Carolina",
		description: "Foreclosure property in Charlotte, North Carolina. Auction scheduled for Dec 03, 2026.",
		auctionDate: "Dec 03, 2026",
		propertyType: "Foreclosure Sale"
	},
	{
		id: "charlotte-9337caf3ff",
		sourceUrl: "https://www.auction.com/details/10806-traders-ct-davidson-nc-2195414",
		lastCheckedAt: "2026-11-30",
		title: "10806 Traders Ct, Davidson, NC 28036, Cabarrus County | Auction.com",
		location: "Charlotte, North Carolina",
		prefecture: "North Carolina",
		regionSlug: "north-carolina",
		prefectureSlug: "north-carolina",
		categorySlug: "foreclosure-sale",
		priceUsd: 365507,
		addedDaysAgo: 2,
		images: ["https://adc-tenbox-prod.imgix.net/resi/propertyImages/1416223/5170669ord00871274_1.v1.jpeg?auto=compress%2Cformat&width=955"],
		tags: ["Foreclosure Sale", "Investment"],
		extraTags: 0,
		bedrooms: 3,
		floorArea: 1320,
		amenity: "Charlotte, North Carolina",
		description: "Foreclosure property in Charlotte, North Carolina. Auction scheduled for Dec 03, 2026.",
		auctionDate: "Dec 03, 2026",
		propertyType: "Foreclosure Sale"
	},
	{
		id: "charlotte-283e745f2b",
		sourceUrl: "https://www.auction.com/details/1521-tuckers-glenn-dr-rock-hill-sc-2211211",
		lastCheckedAt: "2026-11-30",
		title: "1521 Tuckers Glenn Drive, Rock Hill, SC 29732, York County | Auction.com",
		location: "Charlotte, North Carolina",
		prefecture: "North Carolina",
		regionSlug: "north-carolina",
		prefectureSlug: "north-carolina",
		categorySlug: "foreclosure-sale",
		priceUsd: 252361,
		addedDaysAgo: 7,
		images: ["https://adc-tenbox-prod.imgix.net/resi/propertyImages/1096334/ORD00657504_13272657.v1.jpeg?auto=compress%2Cformat&width=955"],
		tags: ["Foreclosure Sale", "Investment"],
		extraTags: 0,
		bedrooms: 3,
		floorArea: 1232,
		amenity: "Charlotte, North Carolina",
		description: "Foreclosure property in Charlotte, North Carolina. Auction scheduled for Dec 07, 2026.",
		auctionDate: "Dec 07, 2026",
		propertyType: "Foreclosure Sale"
	}
];
//#endregion
//#region src/data/tranchi-properties.ts
var tranchiProperties = [
	{
		"id": "tranchi-784057",
		"sourcePropertyId": "784057",
		"title": "15017 Thames Ave",
		"address": "15017 Thames Ave",
		"city": "Cleveland",
		"state": "OH",
		"location": "Cleveland, OH",
		"prefecture": "OH",
		"regionSlug": "oh",
		"prefectureSlug": "oh",
		"categorySlug": "tax_lien",
		"priceUsd": 3177,
		"tags": ["Tax Lien"],
		"extraTags": 0,
		"bedrooms": 2,
		"bathrooms": 1,
		"floorArea": 0,
		"leadStatus": "new",
		"dealCategory": "Tax Lien",
		"estimatedAppraisedValue": 155e3,
		"estimatedMarketValue": 28400,
		"monthlyRentEstimate": 1750,
		"monthlyCashFlowEstimate": 2225,
		"isTranchi": true,
		"addedDaysAgo": 0,
		"tagsSource": "tranchi",
		"amenity": "Cleveland, OH",
		"description": "Property opportunity provided by Tranchi AI. Verify the listing, condition, price, and terms with the source before relying on these details.",
		"sourceDetails": {
			"dscrRatio": "17.88",
			"daysOnMarket": "0",
			"score": "0.00",
			"isActive": "1",
			"estimatedEquity": "28400.00",
			"propertiesOwned": "0",
			"viewedCount": "17549",
			"calculatedCount": "338",
			"sourceCreatedAt": "2026-06-09T22:11:29.000Z",
			"lastFreshnessCheck": "2026-10-13T00:04:51.000Z",
			"qcStatus": "full_access_only",
			"conditionStatus": "pass",
			"conditionCheckedAt": "2026-06-09T22:11:30.000Z",
			"addressValidated": "1",
			"photosValidated": "1",
			"cashFlowValidated": "0",
			"validatedAt": "2026-06-09T22:11:42.000Z",
			"tranchiTax": "652.56",
			"filingDate": "2026-05-30T12:00:00.000Z",
			"delinquentFlag": "0",
			"isHot": "0",
			"yearBuilt": "1916.0",
			"parcelNumber": "112-25-071",
			"absenteeOwner": "0",
			"geocodeLat": "41.5659830",
			"geocodeLng": "-81.5767793",
			"geocodeFormattedAddress": "15017 Thames Ave",
			"createdAt": "2026-06-09T22:11:29.000Z",
			"updatedAt": "2026-10-23T19:46:19.000Z"
		}
	},
	{
		"id": "tranchi-851805",
		"sourcePropertyId": "851805",
		"title": "11412 Ablewhite Ave, Cleveland, OH 44108",
		"address": "11412 Ablewhite Ave, Cleveland, OH 44108",
		"city": "Cleveland",
		"state": "OH",
		"zipCode": "44108",
		"location": "Cleveland, OH",
		"prefecture": "OH",
		"regionSlug": "oh",
		"prefectureSlug": "oh",
		"categorySlug": "motivated_seller",
		"priceUsd": 5921,
		"tags": ["Motivated Seller"],
		"extraTags": 0,
		"bedrooms": 3,
		"bathrooms": 1,
		"floorArea": 1080,
		"propertyType": "Single Family Residence",
		"leadStatus": "new",
		"dealCategory": "Motivated Seller",
		"estimatedAppraisedValue": 78100,
		"estimatedMarketValue": 34e3,
		"monthlyRentEstimate": 2e3,
		"monthlyCashFlowEstimate": 615,
		"isTranchi": true,
		"addedDaysAgo": 0,
		"tagsSource": "tranchi",
		"amenity": "Cleveland, OH",
		"description": "Property opportunity provided by Tranchi AI. Verify the listing, condition, price, and terms with the source before relying on these details.",
		"sourceDetails": {
			"daysOnMarket": "0",
			"score": "0.00",
			"isActive": "1",
			"estimatedEquity": "59272.00",
			"propertiesOwned": "0",
			"viewedCount": "5034",
			"calculatedCount": "29",
			"sourceCreatedAt": "2026-06-18T20:12:15.000Z",
			"lastFreshnessCheck": "2026-09-28T12:04:54.000Z",
			"qcStatus": "full_access_only",
			"conditionStatus": "pass",
			"conditionCheckedAt": "2026-06-18T20:14:27.000Z",
			"addressValidated": "1",
			"photosValidated": "1",
			"cashFlowValidated": "0",
			"validatedAt": "2026-06-18T20:29:19.000Z",
			"tranchiTax": "796.02",
			"tranchiAppraisedValue": "59272.00",
			"tranchiAvmConfidence": "83.0",
			"openingBid": "16667.00",
			"filingDate": "2026-05-30T12:00:00.000Z",
			"delinquentFlag": "0",
			"isHot": "0",
			"yearBuilt": "1918.0",
			"parcelNumber": "111-07-112",
			"absenteeOwner": "0",
			"geocodeLat": "41.5474763",
			"geocodeLng": "-81.6049779",
			"geocodeFormattedAddress": "11412 Ablewhite Ave, Cleveland, OH 44108",
			"createdAt": "2026-06-18T20:14:04.000Z",
			"updatedAt": "2026-10-23T19:41:30.000Z",
			"tranchiAvmDate": "2026-05-27"
		}
	},
	{
		"id": "tranchi-853140",
		"sourcePropertyId": "853140",
		"title": "12601 Edmonton Ave, Cleveland, OH 44108",
		"address": "12601 Edmonton Ave, Cleveland, OH 44108",
		"city": "Cleveland",
		"state": "OH",
		"zipCode": "44108",
		"location": "Cleveland, OH",
		"prefecture": "OH",
		"regionSlug": "oh",
		"prefectureSlug": "oh",
		"categorySlug": "motivated_seller",
		"priceUsd": 9174,
		"tags": ["Motivated Seller"],
		"extraTags": 0,
		"bedrooms": 3,
		"bathrooms": 2,
		"floorArea": 1240,
		"propertyType": "Single Family Residence",
		"leadStatus": "new",
		"dealCategory": "Motivated Seller",
		"estimatedAppraisedValue": 123e3,
		"monthlyRentEstimate": 1750,
		"monthlyCashFlowEstimate": 612,
		"isTranchi": true,
		"addedDaysAgo": 0,
		"tagsSource": "tranchi",
		"amenity": "Cleveland, OH",
		"description": "Property opportunity provided by Tranchi AI. Verify the listing, condition, price, and terms with the source before relying on these details.",
		"sourceDetails": {
			"daysOnMarket": "0",
			"score": "0.00",
			"isActive": "1",
			"propertiesOwned": "0",
			"viewedCount": "3090",
			"calculatedCount": "3",
			"sourceCreatedAt": "2026-06-18T20:12:41.000Z",
			"lastFreshnessCheck": "2026-09-28T12:04:54.000Z",
			"qcStatus": "full_access_only",
			"conditionStatus": "pass",
			"conditionCheckedAt": "2026-06-18T20:14:27.000Z",
			"addressValidated": "1",
			"photosValidated": "1",
			"cashFlowValidated": "0",
			"validatedAt": "2026-06-18T21:30:33.000Z",
			"delinquentFlag": "0",
			"isHot": "0",
			"absenteeOwner": "0",
			"geocodeLat": "41.5353116",
			"geocodeLng": "-81.5964742",
			"geocodeFormattedAddress": "12601 Edmonton Ave, Cleveland, OH 44108, USA",
			"createdAt": "2026-06-18T20:14:10.000Z",
			"updatedAt": "2026-10-23T19:40:39.000Z",
			"showcaseCashFlow": "612.0",
			"dealStructureOverride": "seller_finance"
		}
	},
	{
		"id": "tranchi-240178",
		"sourcePropertyId": "240178",
		"title": "830 SW 5TH ST, Homestead, FL 33030",
		"address": "830 SW 5TH ST, Homestead, FL 33030",
		"city": "Homestead",
		"state": "FL",
		"zipCode": "33030",
		"location": "Homestead, FL",
		"prefecture": "FL",
		"regionSlug": "fl",
		"prefectureSlug": "fl",
		"categorySlug": "foreclosure",
		"priceUsd": 75e3,
		"tags": ["Foreclosure"],
		"extraTags": 0,
		"bedrooms": 3,
		"bathrooms": 2,
		"floorArea": 1320,
		"propertyType": "Single Family",
		"leadStatus": "new",
		"dealCategory": "Foreclosure",
		"estimatedAppraisedValue": 215e3,
		"estimatedMarketValue": 126592,
		"monthlyRentEstimate": 2050,
		"monthlyCashFlowEstimate": 840,
		"isTranchi": true,
		"addedDaysAgo": 0,
		"tagsSource": "tranchi",
		"amenity": "Homestead, FL",
		"description": "Property opportunity provided by Tranchi AI. Verify the listing, condition, price, and terms with the source before relying on these details.",
		"sourceDetails": {
			"dscrRatio": "4.91",
			"daysOnMarket": "0",
			"score": "28.84",
			"isActive": "1",
			"estimatedEquity": "126592.00",
			"propertiesOwned": "0",
			"viewedCount": "4513",
			"calculatedCount": "91",
			"lastFreshnessCheck": "2026-10-13T00:04:51.000Z",
			"qcStatus": "pro_approved",
			"conditionStatus": "pass",
			"addressValidated": "1",
			"photosValidated": "1",
			"cashFlowValidated": "1",
			"validatedAt": "2026-05-02T15:30:40.000Z",
			"tranchiRent": "3083.00",
			"tranchiTax": "620.00",
			"tranchiInsurance": "1760.00",
			"tranchiCashFlow": "1838.22",
			"delinquentFlag": "0",
			"isHot": "0",
			"yearBuilt": "1948.0",
			"parcelNumber": "10-7813-028-0310",
			"absenteeOwner": "0",
			"geocodeLat": "25.4649445",
			"geocodeLng": "-80.4881102",
			"geocodeFormattedAddress": "830 SW 5th St, Homestead, FL 33030, USA",
			"createdAt": "2026-05-01T22:53:00.000Z",
			"updatedAt": "2026-10-23T19:39:17.000Z"
		}
	},
	{
		"id": "tranchi-780033",
		"sourcePropertyId": "780033",
		"title": "11801 Jesse Ave",
		"address": "11801 Jesse Ave",
		"city": "Cleveland",
		"state": "OH",
		"zipCode": "44105",
		"location": "Cleveland, OH",
		"prefecture": "OH",
		"regionSlug": "oh",
		"prefectureSlug": "oh",
		"categorySlug": "probate",
		"priceUsd": 8500,
		"tags": ["Probate"],
		"extraTags": 0,
		"bedrooms": 3,
		"bathrooms": 1,
		"floorArea": 1150,
		"leadStatus": "new",
		"dealCategory": "Probate",
		"estimatedAppraisedValue": 156e3,
		"estimatedMarketValue": 15820,
		"monthlyRentEstimate": 1750,
		"monthlyCashFlowEstimate": 725,
		"isTranchi": true,
		"addedDaysAgo": 0,
		"tagsSource": "tranchi",
		"amenity": "Cleveland, OH",
		"description": "Property opportunity provided by Tranchi AI. Verify the listing, condition, price, and terms with the source before relying on these details.",
		"sourceDetails": {
			"daysOnMarket": "0",
			"score": "95.00",
			"isActive": "1",
			"estimatedPayoff": "37914.00",
			"estimatedEquity": "60086.00",
			"propertiesOwned": "0",
			"viewedCount": "3383",
			"calculatedCount": "193",
			"sourceCreatedAt": "2026-06-09T20:37:42.000Z",
			"lastFreshnessCheck": "2026-10-13T00:04:51.000Z",
			"qcStatus": "full_access_only",
			"conditionStatus": "pass",
			"conditionCheckedAt": "2026-06-09T20:37:43.000Z",
			"addressValidated": "1",
			"photosValidated": "1",
			"cashFlowValidated": "0",
			"validatedAt": "2026-06-09T20:38:16.000Z",
			"tranchiRent": "1350.00",
			"tranchiTax": "1038.00",
			"tranchiAppraisedValue": "98000.00",
			"delinquentFlag": "0",
			"isHot": "0",
			"yearBuilt": "1917.0",
			"parcelNumber": "138-13-105",
			"absenteeOwner": "0",
			"geocodeLat": "41.4427029",
			"geocodeLng": "-81.6008573",
			"geocodeFormattedAddress": "11801 JESSE AVE, CLEVELAND, OH, 44105",
			"createdAt": "2026-06-09T20:37:42.000Z",
			"updatedAt": "2026-10-23T19:36:53.000Z",
			"showcaseCashFlow": "725.0"
		}
	},
	{
		"id": "tranchi-240006",
		"sourcePropertyId": "240006",
		"title": "3417 Gulfstream Pkwy, Cape Coral, FL 33993",
		"address": "3417 Gulfstream Pkwy, Cape Coral, FL 33993",
		"city": "Cape Coral",
		"state": "FL",
		"zipCode": "33993",
		"location": "Cape Coral, FL",
		"prefecture": "FL",
		"regionSlug": "fl",
		"prefectureSlug": "fl",
		"categorySlug": "gov_seized",
		"priceUsd": 45e3,
		"tags": ["Government Seized"],
		"extraTags": 0,
		"bedrooms": 4,
		"bathrooms": 3,
		"floorArea": 2400,
		"propertyType": "Single Family",
		"leadStatus": "new",
		"dealCategory": "Government Seized",
		"estimatedAppraisedValue": 245e3,
		"estimatedMarketValue": 428867,
		"monthlyRentEstimate": 2450,
		"monthlyCashFlowEstimate": 970,
		"isTranchi": true,
		"addedDaysAgo": 0,
		"tagsSource": "tranchi",
		"amenity": "Cape Coral, FL",
		"description": "Property opportunity provided by Tranchi AI. Verify the listing, condition, price, and terms with the source before relying on these details.",
		"sourceDetails": {
			"dscrRatio": "3.02",
			"daysOnMarket": "0",
			"score": "67.64",
			"isActive": "1",
			"estimatedPayoff": "702312.00",
			"propertiesOwned": "0",
			"viewedCount": "15753",
			"calculatedCount": "320",
			"sourceCreatedAt": "2026-05-01T15:31:29.000Z",
			"lastFreshnessCheck": "2026-10-13T00:04:51.000Z",
			"qcStatus": "full_access_only",
			"conditionStatus": "skip",
			"conditionCheckedAt": "2026-05-01T15:31:47.000Z",
			"addressValidated": "1",
			"photosValidated": "1",
			"cashFlowValidated": "0",
			"validatedAt": "2026-05-01T15:31:51.000Z",
			"tranchiTax": "1172.82",
			"delinquentFlag": "0",
			"isHot": "0",
			"yearBuilt": "2025.0",
			"parcelNumber": "31-43-23-C3-04279.0310",
			"absenteeOwner": "0",
			"geocodeLat": "26.6827270",
			"geocodeLng": "-82.0457410",
			"geocodeFormattedAddress": "3417 Gulfstream Pkwy, Cape Coral, FL 33993, USA",
			"createdAt": "2026-05-01T15:31:47.000Z",
			"updatedAt": "2026-10-23T19:42:47.000Z"
		}
	},
	{
		"id": "tranchi-152249",
		"sourcePropertyId": "152249",
		"title": "1948 Douglas Ave, Kansas City, KS 66101",
		"address": "1948 Douglas Ave, Kansas City, KS 66101",
		"city": "Kansas City",
		"state": "KS",
		"zipCode": "66101",
		"location": "Kansas City, KS",
		"prefecture": "KS",
		"regionSlug": "ks",
		"prefectureSlug": "ks",
		"categorySlug": "sheriff_sale",
		"priceUsd": 24513,
		"tags": ["Sheriff Sale"],
		"extraTags": 0,
		"bedrooms": 3,
		"bathrooms": 2,
		"floorArea": 1720,
		"propertyType": "Single Family",
		"leadStatus": "new",
		"dealCategory": "Sheriff Sale",
		"estimatedAppraisedValue": 118e3,
		"monthlyRentEstimate": 1450,
		"monthlyCashFlowEstimate": 820,
		"isTranchi": true,
		"addedDaysAgo": 0,
		"tagsSource": "tranchi",
		"amenity": "Kansas City, KS",
		"description": "Property opportunity provided by Tranchi AI. Verify the listing, condition, price, and terms with the source before relying on these details.",
		"sourceDetails": {
			"dscrRatio": "5.62",
			"daysOnMarket": "0",
			"score": "154.91",
			"isActive": "1",
			"propertiesOwned": "0",
			"viewedCount": "1878",
			"calculatedCount": "84",
			"sourceCreatedAt": "2026-04-10T23:31:57.000Z",
			"lastFreshnessCheck": "2026-10-09T12:05:12.000Z",
			"qcStatus": "pro_approved",
			"conditionStatus": "pending",
			"addressValidated": "0",
			"photosValidated": "1",
			"cashFlowValidated": "0",
			"delinquentFlag": "0",
			"isHot": "0",
			"absenteeOwner": "0",
			"geocodeLat": "39.0660372",
			"geocodeLng": "-94.6515295",
			"createdAt": "2026-04-10T23:37:38.000Z",
			"updatedAt": "2026-10-23T19:05:29.000Z",
			"dealStructureOverride": "none"
		}
	},
	{
		"id": "tranchi-270014",
		"sourcePropertyId": "270014",
		"title": "925 1St Avenue, , PA",
		"address": "925 1St Avenue, , PA",
		"location": "United States",
		"prefecture": "United States",
		"regionSlug": "us",
		"prefectureSlug": "us",
		"categorySlug": "gov_seized",
		"priceUsd": 14444,
		"tags": ["Government Seized"],
		"extraTags": 0,
		"bedrooms": 3,
		"bathrooms": 1,
		"floorArea": 1090,
		"propertyType": "Residential",
		"leadStatus": "new",
		"dealCategory": "Government Seized",
		"estimatedAppraisedValue": 276e3,
		"monthlyRentEstimate": 2300,
		"monthlyCashFlowEstimate": 930,
		"isTranchi": true,
		"addedDaysAgo": 0,
		"tagsSource": "tranchi",
		"amenity": "United States",
		"description": "Property opportunity provided by Tranchi AI. Verify the listing, condition, price, and terms with the source before relying on these details.",
		"sourceDetails": {
			"dscrRatio": "14.85",
			"daysOnMarket": "0",
			"score": "315.40",
			"isActive": "1",
			"propertiesOwned": "0",
			"viewedCount": "3084",
			"calculatedCount": "42",
			"sourceCreatedAt": "2026-05-06T21:05:26.000Z",
			"lastFreshnessCheck": "2026-10-09T12:05:12.000Z",
			"qcStatus": "rejected",
			"conditionStatus": "skip",
			"conditionCheckedAt": "2026-05-06T21:05:42.000Z",
			"addressValidated": "-1",
			"photosValidated": "1",
			"cashFlowValidated": "0",
			"validatedAt": "2026-05-06T21:05:42.000Z",
			"delinquentFlag": "0",
			"isHot": "0",
			"absenteeOwner": "0",
			"geocodeLat": "40.6031698",
			"geocodeLng": "-79.7388809",
			"createdAt": "2026-05-06T21:05:41.000Z",
			"updatedAt": "2026-10-23T19:45:26.000Z",
			"showcaseCashFlow": "930.0"
		}
	}
];
//#endregion
//#region src/data/place-coordinates.ts
/** Keys are `${normalizedCity}|${normalizedPrefecture}`. */
var PLACE_COORDINATES = {
	"aizuwakamatsu|fukushima": {
		latitude: 37.4948,
		longitude: 139.9298
	},
	"aki|kochi": {
		latitude: 33.5025,
		longitude: 133.9072
	},
	"akita|akita": {
		latitude: 39.72,
		longitude: 140.1026
	},
	"amakusa|kumamoto": {
		latitude: 32.4587,
		longitude: 130.1931
	},
	"anan|tokushima": {
		latitude: 33.9217,
		longitude: 134.6596
	},
	"aomori|aomori": {
		latitude: 40.8244,
		longitude: 140.74
	},
	"asahikawa|hokkaido": {
		latitude: 43.7706,
		longitude: 142.365
	},
	"aso|kumamoto": {
		latitude: 32.9512,
		longitude: 131.1213
	},
	"atami|shizuoka": {
		latitude: 35.096,
		longitude: 139.0716
	},
	"atlanta|georgia": {
		latitude: 33.749,
		longitude: -84.388
	},
	"ayabe|kyoto": {
		latitude: 35.2989,
		longitude: 135.2586
	},
	"beppu|oita": {
		latitude: 33.2846,
		longitude: 131.4908
	},
	"bungo-ono|oita": {
		latitude: 32.9781,
		longitude: 131.585
	},
	"charlotte|north carolina": {
		latitude: 35.2271,
		longitude: -80.8431
	},
	"chiba|chiba": {
		latitude: 35.6074,
		longitude: 140.1065
	},
	"chichibu|saitama": {
		latitude: 35.9917,
		longitude: 139.0856
	},
	"chizu|tottori": {
		latitude: 35.2651,
		longitude: 134.2266
	},
	"daisen|tottori": {
		latitude: 35.5108,
		longitude: 133.4961
	},
	"dallas|texas": {
		latitude: 32.7767,
		longitude: -96.797
	},
	"echizen|fukui": {
		latitude: 35.9034,
		longitude: 136.1689
	},
	"ena|gifu": {
		latitude: 35.4494,
		longitude: 137.4131
	},
	"fujikawaguchiko|yamanashi": {
		latitude: 35.4973,
		longitude: 138.7552
	},
	"fujinomiya|shizuoka": {
		latitude: 35.222,
		longitude: 138.6216
	},
	"fujiyoshida|yamanashi": {
		latitude: 35.4875,
		longitude: 138.8078
	},
	"fukui|fukui": {
		latitude: 36.0641,
		longitude: 136.2196
	},
	"fukuoka|fukuoka": {
		latitude: 33.5904,
		longitude: 130.4017
	},
	"fukushima|fukushima": {
		latitude: 37.7608,
		longitude: 140.4748
	},
	"furano|hokkaido": {
		latitude: 43.342,
		longitude: 142.3832
	},
	"gamagori|aichi": {
		latitude: 34.8264,
		longitude: 137.2196
	},
	"gifu|gifu": {
		latitude: 35.4233,
		longitude: 136.7606
	},
	"gojo|nara": {
		latitude: 34.3506,
		longitude: 135.6983
	},
	"hachioji|tokyo": {
		latitude: 35.6664,
		longitude: 139.316
	},
	"hadano|kanagawa": {
		latitude: 35.371,
		longitude: 139.2234
	},
	"hagi|yamaguchi": {
		latitude: 34.4081,
		longitude: 131.3991
	},
	"hakodate|hokkaido": {
		latitude: 41.7688,
		longitude: 140.729
	},
	"hamada|shimane": {
		latitude: 34.8992,
		longitude: 132.08
	},
	"hamamatsu|shizuoka": {
		latitude: 34.7108,
		longitude: 137.7261
	},
	"hanamaki|iwate": {
		latitude: 39.3886,
		longitude: 141.1169
	},
	"himeji|hyogo": {
		latitude: 34.8154,
		longitude: 134.6856
	},
	"himi|toyama": {
		latitude: 36.8553,
		longitude: 136.9736
	},
	"hirado|nagasaki": {
		latitude: 33.3681,
		longitude: 129.5536
	},
	"hirosaki|aomori": {
		latitude: 40.6031,
		longitude: 140.4642
	},
	"hiroshima|hiroshima": {
		latitude: 34.3853,
		longitude: 132.4553
	},
	"hitachi|ibaraki": {
		latitude: 36.5992,
		longitude: 140.6517
	},
	"hitachiota|ibaraki": {
		latitude: 36.5383,
		longitude: 140.5311
	},
	"hokuto|yamanashi": {
		latitude: 35.8086,
		longitude: 138.4236
	},
	"houston|texas": {
		latitude: 29.7604,
		longitude: -95.3698
	},
	"hyuga|miyazaki": {
		latitude: 32.4228,
		longitude: 131.6239
	},
	"ibusuki|kagoshima": {
		latitude: 31.2528,
		longitude: 130.6331
	},
	"ichinoseki|iwate": {
		latitude: 38.9347,
		longitude: 141.1267
	},
	"iga|mie": {
		latitude: 34.7686,
		longitude: 136.13
	},
	"iida|nagano": {
		latitude: 35.5147,
		longitude: 137.8219
	},
	"ise|mie": {
		latitude: 34.4875,
		longitude: 136.7092
	},
	"ishigaki|okinawa": {
		latitude: 24.34,
		longitude: 124.1556
	},
	"ishinomaki|miyagi": {
		latitude: 38.4345,
		longitude: 141.3029
	},
	"isumi|chiba": {
		latitude: 35.2539,
		longitude: 140.385
	},
	"ito|shizuoka": {
		latitude: 34.9658,
		longitude: 139.1019
	},
	"izumisano|osaka": {
		latitude: 34.4067,
		longitude: 135.3275
	},
	"izumo|shimane": {
		latitude: 35.3669,
		longitude: 132.7547
	},
	"joetsu|niigata": {
		latitude: 37.1479,
		longitude: 138.2361
	},
	"kagoshima|kagoshima": {
		latitude: 31.5602,
		longitude: 130.5581
	},
	"kakegawa|shizuoka": {
		latitude: 34.7686,
		longitude: 138.0156
	},
	"kakunodate|akita": {
		latitude: 39.5958,
		longitude: 140.5619
	},
	"kanazawa|ishikawa": {
		latitude: 36.5613,
		longitude: 136.6562
	},
	"karatsu|saga": {
		latitude: 33.45,
		longitude: 129.9683
	},
	"kasama|ibaraki": {
		latitude: 36.345,
		longitude: 140.3042
	},
	"kashiwazaki|niigata": {
		latitude: 37.3719,
		longitude: 138.559
	},
	"katsuura|chiba": {
		latitude: 35.1525,
		longitude: 140.3211
	},
	"kawachinagano|osaka": {
		latitude: 34.4581,
		longitude: 135.5642
	},
	"kawagoe|saitama": {
		latitude: 35.9251,
		longitude: 139.4858
	},
	"kirishima|kagoshima": {
		latitude: 31.7411,
		longitude: 130.7631
	},
	"kiryu|gunma": {
		latitude: 36.4053,
		longitude: 139.4997
	},
	"kitakata|fukushima": {
		latitude: 37.6511,
		longitude: 139.8747
	},
	"kitami|hokkaido": {
		latitude: 43.8031,
		longitude: 143.8947
	},
	"kobe|hyogo": {
		latitude: 34.6901,
		longitude: 135.1956
	},
	"kochi|kochi": {
		latitude: 33.5597,
		longitude: 133.5311
	},
	"kofu|yamanashi": {
		latitude: 35.6622,
		longitude: 138.5684
	},
	"komatsu|ishikawa": {
		latitude: 36.4083,
		longitude: 136.4456
	},
	"kumagaya|saitama": {
		latitude: 36.1472,
		longitude: 139.3886
	},
	"kumamoto|kumamoto": {
		latitude: 32.8031,
		longitude: 130.7079
	},
	"kurayoshi|tottori": {
		latitude: 35.43,
		longitude: 133.8256
	},
	"kurume|fukuoka": {
		latitude: 33.3192,
		longitude: 130.5083
	},
	"kushiro|hokkaido": {
		latitude: 42.9849,
		longitude: 144.3814
	},
	"kyoto|kyoto": {
		latitude: 35.0116,
		longitude: 135.7681
	},
	"maebashi|gunma": {
		latitude: 36.3895,
		longitude: 139.0634
	},
	"manazuru|kanagawa": {
		latitude: 35.1581,
		longitude: 139.1403
	},
	"maniwa|okayama": {
		latitude: 35.0753,
		longitude: 133.7528
	},
	"marugame|kagawa": {
		latitude: 34.2894,
		longitude: 133.7978
	},
	"matsue|shimane": {
		latitude: 35.4681,
		longitude: 133.0486
	},
	"matsumoto|nagano": {
		latitude: 36.238,
		longitude: 137.972
	},
	"matsuyama|ehime": {
		latitude: 33.8392,
		longitude: 132.7657
	},
	"miami|florida": {
		latitude: 25.7617,
		longitude: -80.1918
	},
	"minakami|gunma": {
		latitude: 36.6786,
		longitude: 138.9994
	},
	"minamiboso|chiba": {
		latitude: 35.0431,
		longitude: 139.84
	},
	"minamikyushu|kagoshima": {
		latitude: 31.3783,
		longitude: 130.4419
	},
	"misato|kumamoto": {
		latitude: 32.6153,
		longitude: 130.9114
	},
	"mito|ibaraki": {
		latitude: 36.3659,
		longitude: 140.4714
	},
	"miyako|fukuoka": {
		latitude: 33.6992,
		longitude: 130.9203
	},
	"miyako|iwate": {
		latitude: 39.6414,
		longitude: 141.9572
	},
	"miyakojima|okinawa": {
		latitude: 24.8056,
		longitude: 125.2811
	},
	"miyawaka|fukuoka": {
		latitude: 33.7236,
		longitude: 130.6667
	},
	"miyazaki|miyazaki": {
		latitude: 31.9077,
		longitude: 131.4202
	},
	"miyazu|kyoto": {
		latitude: 35.5356,
		longitude: 135.1956
	},
	"miyoshi|tokushima": {
		latitude: 34.0261,
		longitude: 133.8072
	},
	"mooka|tochigi": {
		latitude: 36.4403,
		longitude: 140.0133
	},
	"morioka|iwate": {
		latitude: 39.7036,
		longitude: 141.1527
	},
	"mutsu|aomori": {
		latitude: 41.2928,
		longitude: 141.1836
	},
	"myoko|niigata": {
		latitude: 37.0253,
		longitude: 138.2536
	},
	"nagahama|shiga": {
		latitude: 35.3775,
		longitude: 136.2753
	},
	"nagano|nagano": {
		latitude: 36.6486,
		longitude: 138.1948
	},
	"nagasaki|nagasaki": {
		latitude: 32.7503,
		longitude: 129.8779
	},
	"nagato|yamaguchi": {
		latitude: 34.3711,
		longitude: 131.1825
	},
	"nago|okinawa": {
		latitude: 26.5917,
		longitude: 127.9775
	},
	"nagoya|aichi": {
		latitude: 35.1815,
		longitude: 136.9066
	},
	"naha|okinawa": {
		latitude: 26.2124,
		longitude: 127.6792
	},
	"nakanojo|gunma": {
		latitude: 36.5897,
		longitude: 138.8411
	},
	"nanto|toyama": {
		latitude: 36.5878,
		longitude: 136.9194
	},
	"nara|nara": {
		latitude: 34.6851,
		longitude: 135.8048
	},
	"naruto|tokushima": {
		latitude: 34.1725,
		longitude: 134.6086
	},
	"nichinan|miyazaki": {
		latitude: 31.6019,
		longitude: 131.3786
	},
	"niigata|niigata": {
		latitude: 37.9161,
		longitude: 139.0364
	},
	"nikko|tochigi": {
		latitude: 36.7199,
		longitude: 139.6982
	},
	"obihiro|hokkaido": {
		latitude: 42.9236,
		longitude: 143.1967
	},
	"odawara|kanagawa": {
		latitude: 35.2647,
		longitude: 139.1522
	},
	"oita|oita": {
		latitude: 33.2382,
		longitude: 131.6126
	},
	"okayama|okayama": {
		latitude: 34.6551,
		longitude: 133.9195
	},
	"ome|tokyo": {
		latitude: 35.7881,
		longitude: 139.2758
	},
	"onomichi|hiroshima": {
		latitude: 34.409,
		longitude: 133.205
	},
	"orlando|florida": {
		latitude: 28.5383,
		longitude: -81.3792
	},
	"osaka|osaka": {
		latitude: 34.6937,
		longitude: 135.5023
	},
	"osaki|miyagi": {
		latitude: 38.5772,
		longitude: 140.9556
	},
	"otsu|shiga": {
		latitude: 35.0045,
		longitude: 135.8686
	},
	"sado|niigata": {
		latitude: 38.0183,
		longitude: 138.3683
	},
	"saga|saga": {
		latitude: 33.2635,
		longitude: 130.3009
	},
	"sakai|osaka": {
		latitude: 34.5733,
		longitude: 135.4831
	},
	"sakata|yamagata": {
		latitude: 38.9144,
		longitude: 139.8364
	},
	"sasayama|hyogo": {
		latitude: 35.0758,
		longitude: 135.2192
	},
	"sendai|miyagi": {
		latitude: 38.2682,
		longitude: 140.8694
	},
	"shimabara|nagasaki": {
		latitude: 32.7878,
		longitude: 130.3697
	},
	"shiojiri|nagano": {
		latitude: 36.115,
		longitude: 137.9533
	},
	"shiroishi|miyagi": {
		latitude: 38.0025,
		longitude: 140.6197
	},
	"shizuoka|shizuoka": {
		latitude: 34.9756,
		longitude: 138.3828
	},
	"shobara|hiroshima": {
		latitude: 34.8578,
		longitude: 133.0192
	},
	"shodoshima|kagawa": {
		latitude: 34.5136,
		longitude: 134.2903
	},
	"sukumo|kochi": {
		latitude: 32.9386,
		longitude: 132.7261
	},
	"suzu|ishikawa": {
		latitude: 37.4364,
		longitude: 137.2606
	},
	"takahashi|okayama": {
		latitude: 34.7911,
		longitude: 133.6164
	},
	"takamatsu|kagawa": {
		latitude: 34.3428,
		longitude: 134.0466
	},
	"takasaki|gunma": {
		latitude: 36.3228,
		longitude: 139.0033
	},
	"takayama|gifu": {
		latitude: 36.1461,
		longitude: 137.2522
	},
	"takeo|saga": {
		latitude: 33.1936,
		longitude: 130.0192
	},
	"tanabe|wakayama": {
		latitude: 33.7281,
		longitude: 135.3778
	},
	"tokamachi|niigata": {
		latitude: 37.1278,
		longitude: 138.7556
	},
	"tokushima|tokushima": {
		latitude: 34.0703,
		longitude: 134.5547
	},
	"tonami|toyama": {
		latitude: 36.6475,
		longitude: 136.9622
	},
	"tottori|tottori": {
		latitude: 35.5011,
		longitude: 134.2351
	},
	"towada|aomori": {
		latitude: 40.6128,
		longitude: 141.2058
	},
	"toyama|toyama": {
		latitude: 36.6953,
		longitude: 137.2113
	},
	"toyota|aichi": {
		latitude: 35.0824,
		longitude: 137.1561
	},
	"tsu|mie": {
		latitude: 34.7186,
		longitude: 136.5053
	},
	"tsuruoka|yamagata": {
		latitude: 38.7272,
		longitude: 139.8267
	},
	"tsuyama|okayama": {
		latitude: 35.0692,
		longitude: 134.0044
	},
	"uchiko|ehime": {
		latitude: 33.5331,
		longitude: 132.6581
	},
	"ukiha|fukuoka": {
		latitude: 33.3394,
		longitude: 130.755
	},
	"unzen|nagasaki": {
		latitude: 32.835,
		longitude: 130.1875
	},
	"uruma|okinawa": {
		latitude: 26.3792,
		longitude: 127.8575
	},
	"utsunomiya|tochigi": {
		latitude: 36.5551,
		longitude: 139.8828
	},
	"uwajima|ehime": {
		latitude: 33.2231,
		longitude: 132.5606
	},
	"wakayama|wakayama": {
		latitude: 34.2303,
		longitude: 135.1708
	},
	"yamagata|yamagata": {
		latitude: 38.2554,
		longitude: 140.3396
	},
	"yamaguchi|yamaguchi": {
		latitude: 34.1783,
		longitude: 131.4736
	},
	"yame|fukuoka": {
		latitude: 33.2114,
		longitude: 130.5578
	},
	"yokohama|kanagawa": {
		latitude: 35.4437,
		longitude: 139.638
	},
	"yokote|akita": {
		latitude: 39.3136,
		longitude: 140.5531
	},
	"yoshino|nara": {
		latitude: 34.3961,
		longitude: 135.8581
	},
	"yuzawa|akita": {
		latitude: 39.1644,
		longitude: 140.4958
	}
};
var PREFECTURE_COORDINATES = {
	hokkaido: {
		latitude: 43.0642,
		longitude: 141.3469
	},
	aomori: {
		latitude: 40.8244,
		longitude: 140.74
	},
	iwate: {
		latitude: 39.7036,
		longitude: 141.1527
	},
	miyagi: {
		latitude: 38.2682,
		longitude: 140.8694
	},
	akita: {
		latitude: 39.7186,
		longitude: 140.1024
	},
	yamagata: {
		latitude: 38.2554,
		longitude: 140.3396
	},
	fukushima: {
		latitude: 37.7503,
		longitude: 140.4676
	},
	ibaraki: {
		latitude: 36.3414,
		longitude: 140.4468
	},
	tochigi: {
		latitude: 36.5658,
		longitude: 139.8836
	},
	gunma: {
		latitude: 36.3911,
		longitude: 139.0608
	},
	saitama: {
		latitude: 35.8569,
		longitude: 139.6489
	},
	chiba: {
		latitude: 35.6074,
		longitude: 140.1065
	},
	tokyo: {
		latitude: 35.6762,
		longitude: 139.6503
	},
	kanagawa: {
		latitude: 35.4478,
		longitude: 139.6425
	},
	niigata: {
		latitude: 37.9161,
		longitude: 139.0364
	},
	toyama: {
		latitude: 36.6953,
		longitude: 137.2113
	},
	ishikawa: {
		latitude: 36.5947,
		longitude: 136.6256
	},
	fukui: {
		latitude: 36.0652,
		longitude: 136.2216
	},
	yamanashi: {
		latitude: 35.6642,
		longitude: 138.5684
	},
	nagano: {
		latitude: 36.6513,
		longitude: 138.181
	},
	gifu: {
		latitude: 35.3912,
		longitude: 136.7223
	},
	shizuoka: {
		latitude: 34.9756,
		longitude: 138.3828
	},
	aichi: {
		latitude: 35.1802,
		longitude: 136.9066
	},
	mie: {
		latitude: 34.7303,
		longitude: 136.5086
	},
	shiga: {
		latitude: 35.0045,
		longitude: 135.8686
	},
	kyoto: {
		latitude: 35.0116,
		longitude: 135.7681
	},
	osaka: {
		latitude: 34.6937,
		longitude: 135.5023
	},
	hyogo: {
		latitude: 34.6913,
		longitude: 135.183
	},
	nara: {
		latitude: 34.6851,
		longitude: 135.8329
	},
	wakayama: {
		latitude: 34.226,
		longitude: 135.1675
	},
	tottori: {
		latitude: 35.5011,
		longitude: 134.2351
	},
	shimane: {
		latitude: 35.4723,
		longitude: 133.0505
	},
	okayama: {
		latitude: 34.6618,
		longitude: 133.9344
	},
	hiroshima: {
		latitude: 34.3853,
		longitude: 132.4553
	},
	yamaguchi: {
		latitude: 34.1861,
		longitude: 131.4705
	},
	tokushima: {
		latitude: 34.0658,
		longitude: 134.5593
	},
	kagawa: {
		latitude: 34.3401,
		longitude: 134.0434
	},
	ehime: {
		latitude: 33.8416,
		longitude: 132.7657
	},
	kochi: {
		latitude: 33.5597,
		longitude: 133.5311
	},
	fukuoka: {
		latitude: 33.5904,
		longitude: 130.4017
	},
	saga: {
		latitude: 33.2494,
		longitude: 130.2988
	},
	nagasaki: {
		latitude: 32.7503,
		longitude: 129.8779
	},
	kumamoto: {
		latitude: 32.8031,
		longitude: 130.7079
	},
	oita: {
		latitude: 33.2382,
		longitude: 131.6126
	},
	miyazaki: {
		latitude: 31.9077,
		longitude: 131.4202
	},
	kagoshima: {
		latitude: 31.5602,
		longitude: 130.5581
	},
	okinawa: {
		latitude: 26.2124,
		longitude: 127.6792
	},
	florida: {
		latitude: 27.6648,
		longitude: -81.5158
	},
	texas: {
		latitude: 31.9686,
		longitude: -99.9018
	},
	georgia: {
		latitude: 32.1656,
		longitude: -82.9001
	},
	"north carolina": {
		latitude: 35.7596,
		longitude: -79.0193
	}
};
var JAPAN_CENTER = {
	latitude: 36.2048,
	longitude: 138.2529
};
//#endregion
//#region src/lib/property-coords.ts
var normalize = (value) => value.toLowerCase().replace(/\s+prefecture$/i, "").replace(/\s+town$/i, "").replace(/\s+/g, " ").trim();
function hashId$1(id) {
	let hash = 0;
	for (let i = 0; i < id.length; i += 1) hash = Math.imul(31, hash) + id.charCodeAt(i);
	return Math.abs(hash);
}
/** Small deterministic offset so listings in the same city do not stack. */
function offsetForId(id) {
	const hash = hashId$1(id);
	return {
		latitude: (hash % 1e3 / 1e3 - .5) * .012,
		longitude: ((hash >> 9) % 1e3 / 1e3 - .5) * .012
	};
}
function coordinatesForPlace(location, prefecture) {
	const city = normalize(location.split(",")[0] ?? location);
	const pref = normalize(prefecture);
	const exact = PLACE_COORDINATES[`${city}|${pref}`];
	if (exact) return exact;
	const prefectureFallback = PREFECTURE_COORDINATES[pref];
	if (prefectureFallback) return prefectureFallback;
	return JAPAN_CENTER;
}
function coordinatesForProperty(property) {
	if (typeof property.latitude === "number" && Number.isFinite(property.latitude) && typeof property.longitude === "number" && Number.isFinite(property.longitude)) return {
		latitude: property.latitude,
		longitude: property.longitude
	};
	const base = coordinatesForPlace(property.location, property.prefecture);
	const offset = offsetForId(property.id);
	return {
		latitude: Number((base.latitude + offset.latitude).toFixed(6)),
		longitude: Number((base.longitude + offset.longitude).toFixed(6))
	};
}
function withCoordinates(property) {
	const coords = coordinatesForProperty(property);
	return {
		...property,
		latitude: coords.latitude,
		longitude: coords.longitude
	};
}
//#endregion
//#region src/data/images.ts
var img$1 = (id, w = 1200) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${w}&q=70`;
var IMAGES$1 = {
	hero: img$1("photo-1528360983277-13d401cdc186", 1920),
	machiya: img$1("photo-1493976040374-85c8e12f0c0e"),
	village: img$1("photo-1478436127897-769e1b3f0f36"),
	kyoto: img$1("photo-1554797589-7241bb691973"),
	interiorShoji: img$1("photo-1503899036084-c55cdd92da26"),
	fusuma: img$1("photo-1580216643062-cf460548a66a"),
	farmhouse: img$1("photo-1570459027562-4a916cc6113f"),
	tokyo: img$1("photo-1540959733332-eab4deabeeaf"),
	fuji: img$1("photo-1522547902298-51566e4fb383"),
	hokkaido: img$1("photo-1548189482-6f43e8ca7c4a"),
	okinawa: img$1("photo-1533050487297-09b450131914"),
	mountains: img$1("photo-1517701550927-30cf4ba1dba5"),
	garden: img$1("photo-1524413840807-0c3cb6fa808d"),
	coast: img$1("photo-1519098901909-b1553a1190af"),
	temple: img$1("photo-1536098561742-ca998e48cbcc"),
	roof: img$1("photo-1545569341-9eb8b30979d9"),
	interior: img$1("photo-1502672260266-1c1ef2d93688"),
	street: img$1("photo-1480796927426-f609979314bd")
};
//#endregion
//#region src/data/bulk-listings.ts
/** Auto-generated mock inventory for local demo. Do not edit by hand — re-run scripts/generate-bulk-listings.mjs */
var bulkListings = [
	{
		id: "miyako-house-001",
		title: "Detached house with parking",
		location: "Miyako, Iwate Prefecture",
		prefecture: "Iwate",
		regionSlug: "tohoku",
		prefectureSlug: "iwate",
		categorySlug: "house",
		priceUsd: 5333,
		priceJpy: 8e5,
		sourceName: "AtHome",
		sourceUrl: "https://www.athome.co.jp/listing/miyako-house-001",
		lastCheckedAt: "2026-10-05",
		addedDaysAgo: 1,
		images: [
			IMAGES$1.roof,
			IMAGES$1.fusuma,
			IMAGES$1.mountains,
			IMAGES$1.hokkaido
		],
		tags: [
			"House",
			"1K",
			"Renovation Project"
		],
		extraTags: 0,
		bedrooms: 1,
		floorArea: 55,
		landArea: 80,
		yearBuilt: 1920,
		amenity: "Convenience store — 5 min walk",
		description: "Two-storey wooden house with a practical layout and room to renovate. Utilities are connected and the plot sits on a quiet residential street."
	},
	{
		id: "akita-house-002",
		title: "Family home on a quiet lane",
		location: "Akita, Akita Prefecture",
		prefecture: "Akita",
		regionSlug: "tohoku",
		prefectureSlug: "akita",
		categorySlug: "house",
		priceUsd: 47733,
		priceJpy: 716e4,
		sourceName: "SUUMO",
		sourceUrl: "https://suumo.jp/listing/akita-house-002",
		lastCheckedAt: "2026-10-04",
		addedDaysAgo: 2,
		images: [
			IMAGES$1.garden,
			IMAGES$1.interior,
			IMAGES$1.coast,
			IMAGES$1.okinawa
		],
		tags: [
			"House",
			"1LDK",
			"Freehold"
		],
		extraTags: 0,
		bedrooms: 1,
		floorArea: 56,
		landArea: 81,
		yearBuilt: 1921,
		amenity: "Station — 10 min walk",
		description: "Solid family home with a south-facing garden. Needs cosmetic work inside but the structure and roof are sound."
	},
	{
		id: "tsuruoka-house-003",
		title: "Two-storey wooden house",
		location: "Tsuruoka, Yamagata Prefecture",
		prefecture: "Yamagata",
		regionSlug: "tohoku",
		prefectureSlug: "yamagata",
		categorySlug: "house",
		priceUsd: 90200,
		priceJpy: 1353e4,
		sourceName: "Akiya Bank registry",
		sourceUrl: "https://www.akiya-machiya.com/listing/tsuruoka-house-003",
		lastCheckedAt: "2026-10-03",
		addedDaysAgo: 3,
		images: [
			IMAGES$1.interiorShoji,
			IMAGES$1.village,
			IMAGES$1.machiya,
			IMAGES$1.kyoto
		],
		tags: [
			"House",
			"4DK",
			"Renovation Project"
		],
		extraTags: 0,
		bedrooms: 4,
		floorArea: 57,
		landArea: 82,
		yearBuilt: 1922,
		amenity: "Supermarket — 6 min drive",
		description: "Detached house with parking and storage. Close to daily shops; a straightforward move-in or light renovation project."
	},
	{
		id: "mito-house-004",
		title: "Renovation-ready house",
		location: "Mito, Ibaraki Prefecture",
		prefecture: "Ibaraki",
		regionSlug: "kanto",
		prefectureSlug: "ibaraki",
		categorySlug: "house",
		priceUsd: 17933,
		priceJpy: 269e4,
		sourceName: "Yahoo! Real Estate",
		sourceUrl: "https://realestate.yahoo.co.jp/listing/mito-house-004",
		lastCheckedAt: "2026-10-02",
		addedDaysAgo: 4,
		images: [
			IMAGES$1.fusuma,
			IMAGES$1.farmhouse,
			IMAGES$1.street,
			IMAGES$1.roof
		],
		tags: [
			"House",
			"1DK",
			"Freehold"
		],
		extraTags: 0,
		bedrooms: 1,
		floorArea: 58,
		landArea: 83,
		yearBuilt: 1923,
		amenity: "Parking for 2 cars",
		description: "Two-storey wooden house with a practical layout and room to renovate. Utilities are connected and the plot sits on a quiet residential street."
	},
	{
		id: "nikko-house-005",
		title: "Sunny house with garden",
		location: "Nikko, Tochigi Prefecture",
		prefecture: "Tochigi",
		regionSlug: "kanto",
		prefectureSlug: "tochigi",
		categorySlug: "house",
		priceUsd: 60400,
		priceJpy: 906e4,
		sourceName: "AtHome",
		sourceUrl: "https://www.athome.co.jp/listing/nikko-house-005",
		lastCheckedAt: "2026-10-01",
		addedDaysAgo: 5,
		images: [
			IMAGES$1.interior,
			IMAGES$1.mountains,
			IMAGES$1.hokkaido,
			IMAGES$1.garden
		],
		tags: [
			"House",
			"3K",
			"Renovation Project"
		],
		extraTags: 0,
		bedrooms: 3,
		floorArea: 59,
		landArea: 84,
		yearBuilt: 1924,
		amenity: "Elementary school nearby",
		description: "Solid family home with a south-facing garden. Needs cosmetic work inside but the structure and roof are sound."
	},
	{
		id: "kawagoe-house-006",
		title: "Corner-lot family home",
		location: "Kawagoe, Saitama Prefecture",
		prefecture: "Saitama",
		regionSlug: "kanto",
		prefectureSlug: "saitama",
		categorySlug: "house",
		priceUsd: 102800,
		priceJpy: 1542e4,
		sourceName: "SUUMO",
		sourceUrl: "https://suumo.jp/listing/kawagoe-house-006",
		lastCheckedAt: "2026-09-30",
		addedDaysAgo: 6,
		images: [
			IMAGES$1.village,
			IMAGES$1.coast,
			IMAGES$1.okinawa,
			IMAGES$1.interiorShoji
		],
		tags: [
			"House",
			"5DK",
			"Freehold"
		],
		extraTags: 0,
		bedrooms: 5,
		floorArea: 60,
		landArea: 85,
		yearBuilt: 1925,
		amenity: "Hospital — 10 min drive",
		description: "Detached house with parking and storage. Close to daily shops; a straightforward move-in or light renovation project."
	},
	{
		id: "katsuura-house-007",
		title: "Detached house with parking",
		location: "Katsuura, Chiba Prefecture",
		prefecture: "Chiba",
		regionSlug: "kanto",
		prefectureSlug: "chiba",
		categorySlug: "house",
		priceUsd: 30533,
		priceJpy: 458e4,
		sourceName: "Akiya Bank registry",
		sourceUrl: "https://www.akiya-machiya.com/listing/katsuura-house-007",
		lastCheckedAt: "2026-09-29",
		addedDaysAgo: 7,
		images: [
			IMAGES$1.farmhouse,
			IMAGES$1.machiya,
			IMAGES$1.kyoto,
			IMAGES$1.fusuma
		],
		tags: [
			"House",
			"1LDK",
			"Renovation Project"
		],
		extraTags: 0,
		bedrooms: 1,
		floorArea: 61,
		landArea: 86,
		yearBuilt: 1926,
		amenity: "Mountain outlook",
		description: "Two-storey wooden house with a practical layout and room to renovate. Utilities are connected and the plot sits on a quiet residential street."
	},
	{
		id: "yokohama-house-008",
		title: "Family home on a quiet lane",
		location: "Yokohama, Kanagawa Prefecture",
		prefecture: "Kanagawa",
		regionSlug: "kanto",
		prefectureSlug: "kanagawa",
		categorySlug: "house",
		priceUsd: 73e3,
		priceJpy: 1095e4,
		sourceName: "Yahoo! Real Estate",
		sourceUrl: "https://realestate.yahoo.co.jp/listing/yokohama-house-008",
		lastCheckedAt: "2026-09-28",
		addedDaysAgo: 8,
		images: [
			IMAGES$1.mountains,
			IMAGES$1.street,
			IMAGES$1.roof,
			IMAGES$1.interior
		],
		tags: [
			"House",
			"3DK",
			"Freehold"
		],
		extraTags: 0,
		bedrooms: 3,
		floorArea: 62,
		landArea: 87,
		yearBuilt: 1927,
		amenity: "Neighborhood association required",
		description: "Solid family home with a south-facing garden. Needs cosmetic work inside but the structure and roof are sound."
	},
	{
		id: "niigata-house-009",
		title: "Two-storey wooden house",
		location: "Niigata, Niigata Prefecture",
		prefecture: "Niigata",
		regionSlug: "hokuriku",
		prefectureSlug: "niigata",
		categorySlug: "house",
		priceUsd: 115400,
		priceJpy: 1731e4,
		sourceName: "AtHome",
		sourceUrl: "https://www.athome.co.jp/listing/niigata-house-009",
		lastCheckedAt: "2026-09-27",
		addedDaysAgo: 9,
		images: [
			IMAGES$1.coast,
			IMAGES$1.hokkaido,
			IMAGES$1.garden,
			IMAGES$1.village
		],
		tags: [
			"House",
			"5DK",
			"Renovation Project"
		],
		extraTags: 0,
		bedrooms: 5,
		floorArea: 63,
		landArea: 88,
		yearBuilt: 1928,
		amenity: "Convenience store — 8 min drive",
		description: "Detached house with parking and storage. Close to daily shops; a straightforward move-in or light renovation project."
	},
	{
		id: "toyama-house-010",
		title: "Renovation-ready house",
		location: "Toyama, Toyama Prefecture",
		prefecture: "Toyama",
		regionSlug: "hokuriku",
		prefectureSlug: "toyama",
		categorySlug: "house",
		priceUsd: 43200,
		priceJpy: 648e4,
		sourceName: "SUUMO",
		sourceUrl: "https://suumo.jp/listing/toyama-house-010",
		lastCheckedAt: "2026-09-26",
		addedDaysAgo: 10,
		images: [
			IMAGES$1.machiya,
			IMAGES$1.okinawa,
			IMAGES$1.interiorShoji,
			IMAGES$1.farmhouse
		],
		tags: [
			"House",
			"2K",
			"Freehold"
		],
		extraTags: 0,
		bedrooms: 2,
		floorArea: 64,
		landArea: 89,
		yearBuilt: 1929,
		amenity: "Station — 15 min walk",
		description: "Two-storey wooden house with a practical layout and room to renovate. Utilities are connected and the plot sits on a quiet residential street."
	},
	{
		id: "kofu-house-011",
		title: "Sunny house with garden",
		location: "Kofu, Yamanashi Prefecture",
		prefecture: "Yamanashi",
		regionSlug: "chubu",
		prefectureSlug: "yamanashi",
		categorySlug: "house",
		priceUsd: 85600,
		priceJpy: 1284e4,
		sourceName: "Akiya Bank registry",
		sourceUrl: "https://www.akiya-machiya.com/listing/kofu-house-011",
		lastCheckedAt: "2026-09-25",
		addedDaysAgo: 11,
		images: [
			IMAGES$1.street,
			IMAGES$1.kyoto,
			IMAGES$1.fusuma,
			IMAGES$1.mountains
		],
		tags: [
			"House",
			"2LDK",
			"Renovation Project"
		],
		extraTags: 0,
		bedrooms: 2,
		floorArea: 65,
		landArea: 90,
		yearBuilt: 1930,
		amenity: "Quiet residential street",
		description: "Solid family home with a south-facing garden. Needs cosmetic work inside but the structure and roof are sound."
	},
	{
		id: "matsumoto-house-012",
		title: "Corner-lot family home",
		location: "Matsumoto, Nagano Prefecture",
		prefecture: "Nagano",
		regionSlug: "chubu",
		prefectureSlug: "nagano",
		categorySlug: "house",
		priceUsd: 13333,
		priceJpy: 2e6,
		sourceName: "Yahoo! Real Estate",
		sourceUrl: "https://realestate.yahoo.co.jp/listing/matsumoto-house-012",
		lastCheckedAt: "2026-09-24",
		addedDaysAgo: 12,
		images: [
			IMAGES$1.hokkaido,
			IMAGES$1.roof,
			IMAGES$1.interior,
			IMAGES$1.coast
		],
		tags: [
			"House",
			"5DK",
			"Freehold"
		],
		extraTags: 0,
		bedrooms: 5,
		floorArea: 66,
		landArea: 91,
		yearBuilt: 1931,
		amenity: "Parking for 3 cars",
		description: "Detached house with parking and storage. Close to daily shops; a straightforward move-in or light renovation project."
	},
	{
		id: "takayama-house-013",
		title: "Detached house with parking",
		location: "Takayama, Gifu Prefecture",
		prefecture: "Gifu",
		regionSlug: "chubu",
		prefectureSlug: "gifu",
		categorySlug: "house",
		priceUsd: 55800,
		priceJpy: 837e4,
		sourceName: "AtHome",
		sourceUrl: "https://www.athome.co.jp/listing/takayama-house-013",
		lastCheckedAt: "2026-09-23",
		addedDaysAgo: 13,
		images: [
			IMAGES$1.okinawa,
			IMAGES$1.garden,
			IMAGES$1.village,
			IMAGES$1.machiya
		],
		tags: [
			"House",
			"2DK",
			"Renovation Project"
		],
		extraTags: 0,
		bedrooms: 2,
		floorArea: 67,
		landArea: 92,
		yearBuilt: 1932,
		amenity: "Bus stop — 4 min walk",
		description: "Two-storey wooden house with a practical layout and room to renovate. Utilities are connected and the plot sits on a quiet residential street."
	},
	{
		id: "hamamatsu-house-014",
		title: "Family home on a quiet lane",
		location: "Hamamatsu, Shizuoka Prefecture",
		prefecture: "Shizuoka",
		regionSlug: "chubu",
		prefectureSlug: "shizuoka",
		categorySlug: "house",
		priceUsd: 98200,
		priceJpy: 1473e4,
		sourceName: "SUUMO",
		sourceUrl: "https://suumo.jp/listing/hamamatsu-house-014",
		lastCheckedAt: "2026-09-22",
		addedDaysAgo: 14,
		images: [
			IMAGES$1.kyoto,
			IMAGES$1.interiorShoji,
			IMAGES$1.farmhouse,
			IMAGES$1.street
		],
		tags: [
			"House",
			"4K",
			"Freehold"
		],
		extraTags: 0,
		bedrooms: 4,
		floorArea: 68,
		landArea: 93,
		yearBuilt: 1933,
		amenity: "Sea view nearby",
		description: "Solid family home with a south-facing garden. Needs cosmetic work inside but the structure and roof are sound."
	},
	{
		id: "tsu-house-015",
		title: "Two-storey wooden house",
		location: "Tsu, Mie Prefecture",
		prefecture: "Mie",
		regionSlug: "kansai",
		prefectureSlug: "mie",
		categorySlug: "house",
		priceUsd: 26e3,
		priceJpy: 39e5,
		sourceName: "Akiya Bank registry",
		sourceUrl: "https://www.akiya-machiya.com/listing/tsu-house-015",
		lastCheckedAt: "2026-10-05",
		addedDaysAgo: 1,
		images: [
			IMAGES$1.roof,
			IMAGES$1.fusuma,
			IMAGES$1.mountains,
			IMAGES$1.hokkaido
		],
		tags: [
			"House",
			"1K",
			"Renovation Project"
		],
		extraTags: 0,
		bedrooms: 1,
		floorArea: 69,
		landArea: 94,
		yearBuilt: 1934,
		amenity: "Garden and storage shed",
		description: "Detached house with parking and storage. Close to daily shops; a straightforward move-in or light renovation project."
	},
	{
		id: "kyoto-house-016",
		title: "Renovation-ready house",
		location: "Kyoto, Kyoto Prefecture",
		prefecture: "Kyoto",
		regionSlug: "kansai",
		prefectureSlug: "kyoto",
		categorySlug: "house",
		priceUsd: 68400,
		priceJpy: 1026e4,
		sourceName: "Yahoo! Real Estate",
		sourceUrl: "https://realestate.yahoo.co.jp/listing/kyoto-house-016",
		lastCheckedAt: "2026-10-04",
		addedDaysAgo: 2,
		images: [
			IMAGES$1.garden,
			IMAGES$1.interior,
			IMAGES$1.coast,
			IMAGES$1.okinawa
		],
		tags: [
			"House",
			"1LDK",
			"Freehold"
		],
		extraTags: 0,
		bedrooms: 1,
		floorArea: 70,
		landArea: 95,
		yearBuilt: 1935,
		amenity: "Convenience store — 5 min walk",
		description: "Two-storey wooden house with a practical layout and room to renovate. Utilities are connected and the plot sits on a quiet residential street."
	},
	{
		id: "izumisano-house-017",
		title: "Sunny house with garden",
		location: "Izumisano, Osaka Prefecture",
		prefecture: "Osaka",
		regionSlug: "kansai",
		prefectureSlug: "osaka",
		categorySlug: "house",
		priceUsd: 110800,
		priceJpy: 1662e4,
		sourceName: "AtHome",
		sourceUrl: "https://www.athome.co.jp/listing/izumisano-house-017",
		lastCheckedAt: "2026-10-03",
		addedDaysAgo: 3,
		images: [
			IMAGES$1.interiorShoji,
			IMAGES$1.village,
			IMAGES$1.machiya,
			IMAGES$1.kyoto
		],
		tags: [
			"House",
			"4DK",
			"Renovation Project"
		],
		extraTags: 0,
		bedrooms: 4,
		floorArea: 71,
		landArea: 96,
		yearBuilt: 1936,
		amenity: "Station — 10 min walk",
		description: "Solid family home with a south-facing garden. Needs cosmetic work inside but the structure and roof are sound."
	},
	{
		id: "nara-house-018",
		title: "Corner-lot family home",
		location: "Nara, Nara Prefecture",
		prefecture: "Nara",
		regionSlug: "kansai",
		prefectureSlug: "nara",
		categorySlug: "house",
		priceUsd: 38600,
		priceJpy: 579e4,
		sourceName: "SUUMO",
		sourceUrl: "https://suumo.jp/listing/nara-house-018",
		lastCheckedAt: "2026-10-02",
		addedDaysAgo: 4,
		images: [
			IMAGES$1.fusuma,
			IMAGES$1.farmhouse,
			IMAGES$1.street,
			IMAGES$1.roof
		],
		tags: [
			"House",
			"1DK",
			"Freehold"
		],
		extraTags: 0,
		bedrooms: 1,
		floorArea: 72,
		landArea: 97,
		yearBuilt: 1937,
		amenity: "Supermarket — 6 min drive",
		description: "Detached house with parking and storage. Close to daily shops; a straightforward move-in or light renovation project."
	},
	{
		id: "matsue-house-019",
		title: "Detached house with parking",
		location: "Matsue, Shimane Prefecture",
		prefecture: "Shimane",
		regionSlug: "chugoku",
		prefectureSlug: "shimane",
		categorySlug: "house",
		priceUsd: 81e3,
		priceJpy: 1215e4,
		sourceName: "Akiya Bank registry",
		sourceUrl: "https://www.akiya-machiya.com/listing/matsue-house-019",
		lastCheckedAt: "2026-10-01",
		addedDaysAgo: 5,
		images: [
			IMAGES$1.interior,
			IMAGES$1.mountains,
			IMAGES$1.hokkaido,
			IMAGES$1.garden
		],
		tags: [
			"House",
			"3K",
			"Renovation Project"
		],
		extraTags: 0,
		bedrooms: 3,
		floorArea: 73,
		landArea: 98,
		yearBuilt: 1938,
		amenity: "Parking for 2 cars",
		description: "Two-storey wooden house with a practical layout and room to renovate. Utilities are connected and the plot sits on a quiet residential street."
	},
	{
		id: "hiroshima-house-020",
		title: "Family home on a quiet lane",
		location: "Hiroshima, Hiroshima Prefecture",
		prefecture: "Hiroshima",
		regionSlug: "chugoku",
		prefectureSlug: "hiroshima",
		categorySlug: "house",
		priceUsd: 8800,
		priceJpy: 132e4,
		sourceName: "Yahoo! Real Estate",
		sourceUrl: "https://realestate.yahoo.co.jp/listing/hiroshima-house-020",
		lastCheckedAt: "2026-09-30",
		addedDaysAgo: 6,
		images: [
			IMAGES$1.village,
			IMAGES$1.coast,
			IMAGES$1.okinawa,
			IMAGES$1.interiorShoji
		],
		tags: [
			"House",
			"5DK",
			"Freehold"
		],
		extraTags: 0,
		bedrooms: 5,
		floorArea: 74,
		landArea: 99,
		yearBuilt: 1939,
		amenity: "Elementary school nearby",
		description: "Solid family home with a south-facing garden. Needs cosmetic work inside but the structure and roof are sound."
	},
	{
		id: "tokushima-house-021",
		title: "Two-storey wooden house",
		location: "Tokushima, Tokushima Prefecture",
		prefecture: "Tokushima",
		regionSlug: "shikoku",
		prefectureSlug: "tokushima",
		categorySlug: "house",
		priceUsd: 51200,
		priceJpy: 768e4,
		sourceName: "AtHome",
		sourceUrl: "https://www.athome.co.jp/listing/tokushima-house-021",
		lastCheckedAt: "2026-09-29",
		addedDaysAgo: 7,
		images: [
			IMAGES$1.farmhouse,
			IMAGES$1.machiya,
			IMAGES$1.kyoto,
			IMAGES$1.fusuma
		],
		tags: [
			"House",
			"1LDK",
			"Renovation Project"
		],
		extraTags: 0,
		bedrooms: 1,
		floorArea: 75,
		landArea: 100,
		yearBuilt: 1940,
		amenity: "Hospital — 10 min drive",
		description: "Detached house with parking and storage. Close to daily shops; a straightforward move-in or light renovation project."
	},
	{
		id: "matsuyama-house-022",
		title: "Renovation-ready house",
		location: "Matsuyama, Ehime Prefecture",
		prefecture: "Ehime",
		regionSlug: "shikoku",
		prefectureSlug: "ehime",
		categorySlug: "house",
		priceUsd: 93600,
		priceJpy: 1404e4,
		sourceName: "SUUMO",
		sourceUrl: "https://suumo.jp/listing/matsuyama-house-022",
		lastCheckedAt: "2026-09-28",
		addedDaysAgo: 8,
		images: [
			IMAGES$1.mountains,
			IMAGES$1.street,
			IMAGES$1.roof,
			IMAGES$1.interior
		],
		tags: [
			"House",
			"3DK",
			"Freehold"
		],
		extraTags: 0,
		bedrooms: 3,
		floorArea: 76,
		landArea: 101,
		yearBuilt: 1941,
		amenity: "Mountain outlook",
		description: "Two-storey wooden house with a practical layout and room to renovate. Utilities are connected and the plot sits on a quiet residential street."
	},
	{
		id: "miyawaka-house-023",
		title: "Sunny house with garden",
		location: "Miyawaka, Fukuoka Prefecture",
		prefecture: "Fukuoka",
		regionSlug: "kyushu",
		prefectureSlug: "fukuoka",
		categorySlug: "house",
		priceUsd: 21400,
		priceJpy: 321e4,
		sourceName: "Akiya Bank registry",
		sourceUrl: "https://www.akiya-machiya.com/listing/miyawaka-house-023",
		lastCheckedAt: "2026-09-27",
		addedDaysAgo: 9,
		images: [
			IMAGES$1.coast,
			IMAGES$1.hokkaido,
			IMAGES$1.garden,
			IMAGES$1.village
		],
		tags: [
			"House",
			"5DK",
			"Renovation Project"
		],
		extraTags: 0,
		bedrooms: 5,
		floorArea: 77,
		landArea: 102,
		yearBuilt: 1942,
		amenity: "Neighborhood association required",
		description: "Solid family home with a south-facing garden. Needs cosmetic work inside but the structure and roof are sound."
	},
	{
		id: "nagasaki-house-024",
		title: "Corner-lot family home",
		location: "Nagasaki, Nagasaki Prefecture",
		prefecture: "Nagasaki",
		regionSlug: "kyushu",
		prefectureSlug: "nagasaki",
		categorySlug: "house",
		priceUsd: 63800,
		priceJpy: 957e4,
		sourceName: "Yahoo! Real Estate",
		sourceUrl: "https://realestate.yahoo.co.jp/listing/nagasaki-house-024",
		lastCheckedAt: "2026-09-26",
		addedDaysAgo: 10,
		images: [
			IMAGES$1.machiya,
			IMAGES$1.okinawa,
			IMAGES$1.interiorShoji,
			IMAGES$1.farmhouse
		],
		tags: [
			"House",
			"2K",
			"Freehold"
		],
		extraTags: 0,
		bedrooms: 2,
		floorArea: 78,
		landArea: 103,
		yearBuilt: 1943,
		amenity: "Convenience store — 8 min drive",
		description: "Detached house with parking and storage. Close to daily shops; a straightforward move-in or light renovation project."
	},
	{
		id: "kumamoto-house-025",
		title: "Detached house with parking",
		location: "Kumamoto, Kumamoto Prefecture",
		prefecture: "Kumamoto",
		regionSlug: "kyushu",
		prefectureSlug: "kumamoto",
		categorySlug: "house",
		priceUsd: 106267,
		priceJpy: 1594e4,
		sourceName: "AtHome",
		sourceUrl: "https://www.athome.co.jp/listing/kumamoto-house-025",
		lastCheckedAt: "2026-09-25",
		addedDaysAgo: 11,
		images: [
			IMAGES$1.street,
			IMAGES$1.kyoto,
			IMAGES$1.fusuma,
			IMAGES$1.mountains
		],
		tags: [
			"House",
			"2LDK",
			"Renovation Project"
		],
		extraTags: 0,
		bedrooms: 2,
		floorArea: 79,
		landArea: 104,
		yearBuilt: 1944,
		amenity: "Station — 15 min walk",
		description: "Two-storey wooden house with a practical layout and room to renovate. Utilities are connected and the plot sits on a quiet residential street."
	},
	{
		id: "beppu-house-026",
		title: "Family home on a quiet lane",
		location: "Beppu, Oita Prefecture",
		prefecture: "Oita",
		regionSlug: "kyushu",
		prefectureSlug: "oita",
		categorySlug: "house",
		priceUsd: 34e3,
		priceJpy: 51e5,
		sourceName: "SUUMO",
		sourceUrl: "https://suumo.jp/listing/beppu-house-026",
		lastCheckedAt: "2026-09-24",
		addedDaysAgo: 12,
		images: [
			IMAGES$1.hokkaido,
			IMAGES$1.roof,
			IMAGES$1.interior,
			IMAGES$1.coast
		],
		tags: [
			"House",
			"5DK",
			"Freehold"
		],
		extraTags: 0,
		bedrooms: 5,
		floorArea: 80,
		landArea: 105,
		yearBuilt: 1945,
		amenity: "Quiet residential street",
		description: "Solid family home with a south-facing garden. Needs cosmetic work inside but the structure and roof are sound."
	},
	{
		id: "minamikyushu-house-027",
		title: "Two-storey wooden house",
		location: "Minamikyushu, Kagoshima Prefecture",
		prefecture: "Kagoshima",
		regionSlug: "kyushu",
		prefectureSlug: "kagoshima",
		categorySlug: "house",
		priceUsd: 76400,
		priceJpy: 1146e4,
		sourceName: "Akiya Bank registry",
		sourceUrl: "https://www.akiya-machiya.com/listing/minamikyushu-house-027",
		lastCheckedAt: "2026-09-23",
		addedDaysAgo: 13,
		images: [
			IMAGES$1.okinawa,
			IMAGES$1.garden,
			IMAGES$1.village,
			IMAGES$1.machiya
		],
		tags: [
			"House",
			"2DK",
			"Renovation Project"
		],
		extraTags: 0,
		bedrooms: 2,
		floorArea: 81,
		landArea: 106,
		yearBuilt: 1946,
		amenity: "Parking for 3 cars",
		description: "Detached house with parking and storage. Close to daily shops; a straightforward move-in or light renovation project."
	},
	{
		id: "nago-house-028",
		title: "Renovation-ready house",
		location: "Nago, Okinawa",
		prefecture: "Okinawa",
		regionSlug: "okinawa",
		prefectureSlug: "okinawa",
		categorySlug: "house",
		priceUsd: 118867,
		priceJpy: 1783e4,
		sourceName: "Yahoo! Real Estate",
		sourceUrl: "https://realestate.yahoo.co.jp/listing/nago-house-028",
		lastCheckedAt: "2026-09-22",
		addedDaysAgo: 14,
		images: [
			IMAGES$1.kyoto,
			IMAGES$1.interiorShoji,
			IMAGES$1.farmhouse,
			IMAGES$1.street
		],
		tags: [
			"House",
			"4K",
			"Freehold"
		],
		extraTags: 0,
		bedrooms: 4,
		floorArea: 82,
		landArea: 107,
		yearBuilt: 1947,
		amenity: "Bus stop — 4 min walk",
		description: "Two-storey wooden house with a practical layout and room to renovate. Utilities are connected and the plot sits on a quiet residential street."
	},
	{
		id: "obihiro-house-029",
		title: "Sunny house with garden",
		location: "Obihiro, Hokkaido",
		prefecture: "Hokkaido",
		regionSlug: "hokkaido",
		prefectureSlug: "hokkaido",
		categorySlug: "house",
		priceUsd: 46600,
		priceJpy: 699e4,
		sourceName: "AtHome",
		sourceUrl: "https://www.athome.co.jp/listing/obihiro-house-029",
		lastCheckedAt: "2026-10-05",
		addedDaysAgo: 1,
		images: [
			IMAGES$1.roof,
			IMAGES$1.fusuma,
			IMAGES$1.mountains,
			IMAGES$1.hokkaido
		],
		tags: [
			"House",
			"1K",
			"Renovation Project"
		],
		extraTags: 0,
		bedrooms: 1,
		floorArea: 83,
		landArea: 108,
		yearBuilt: 1948,
		amenity: "Sea view nearby",
		description: "Solid family home with a south-facing garden. Needs cosmetic work inside but the structure and roof are sound."
	},
	{
		id: "hirosaki-house-030",
		title: "Corner-lot family home",
		location: "Hirosaki, Aomori Prefecture",
		prefecture: "Aomori",
		regionSlug: "tohoku",
		prefectureSlug: "aomori",
		categorySlug: "house",
		priceUsd: 89067,
		priceJpy: 1336e4,
		sourceName: "SUUMO",
		sourceUrl: "https://suumo.jp/listing/hirosaki-house-030",
		lastCheckedAt: "2026-10-04",
		addedDaysAgo: 2,
		images: [
			IMAGES$1.garden,
			IMAGES$1.interior,
			IMAGES$1.coast,
			IMAGES$1.okinawa
		],
		tags: [
			"House",
			"1LDK",
			"Freehold"
		],
		extraTags: 0,
		bedrooms: 1,
		floorArea: 84,
		landArea: 109,
		yearBuilt: 1949,
		amenity: "Garden and storage shed",
		description: "Detached house with parking and storage. Close to daily shops; a straightforward move-in or light renovation project."
	},
	{
		id: "sendai-house-031",
		title: "Detached house with parking",
		location: "Sendai, Miyagi Prefecture",
		prefecture: "Miyagi",
		regionSlug: "tohoku",
		prefectureSlug: "miyagi",
		categorySlug: "house",
		priceUsd: 16800,
		priceJpy: 252e4,
		sourceName: "Akiya Bank registry",
		sourceUrl: "https://www.akiya-machiya.com/listing/sendai-house-031",
		lastCheckedAt: "2026-10-03",
		addedDaysAgo: 3,
		images: [
			IMAGES$1.interiorShoji,
			IMAGES$1.village,
			IMAGES$1.machiya,
			IMAGES$1.kyoto
		],
		tags: [
			"House",
			"4DK",
			"Renovation Project"
		],
		extraTags: 0,
		bedrooms: 4,
		floorArea: 85,
		landArea: 110,
		yearBuilt: 1950,
		amenity: "Convenience store — 5 min walk",
		description: "Two-storey wooden house with a practical layout and room to renovate. Utilities are connected and the plot sits on a quiet residential street."
	},
	{
		id: "yokote-house-032",
		title: "Family home on a quiet lane",
		location: "Yokote, Akita Prefecture",
		prefecture: "Akita",
		regionSlug: "tohoku",
		prefectureSlug: "akita",
		categorySlug: "house",
		priceUsd: 59200,
		priceJpy: 888e4,
		sourceName: "Yahoo! Real Estate",
		sourceUrl: "https://realestate.yahoo.co.jp/listing/yokote-house-032",
		lastCheckedAt: "2026-10-02",
		addedDaysAgo: 4,
		images: [
			IMAGES$1.fusuma,
			IMAGES$1.farmhouse,
			IMAGES$1.street,
			IMAGES$1.roof
		],
		tags: [
			"House",
			"1DK",
			"Freehold"
		],
		extraTags: 0,
		bedrooms: 1,
		floorArea: 86,
		landArea: 111,
		yearBuilt: 1951,
		amenity: "Station — 10 min walk",
		description: "Solid family home with a south-facing garden. Needs cosmetic work inside but the structure and roof are sound."
	},
	{
		id: "fukushima-house-033",
		title: "Two-storey wooden house",
		location: "Fukushima, Fukushima Prefecture",
		prefecture: "Fukushima",
		regionSlug: "tohoku",
		prefectureSlug: "fukushima",
		categorySlug: "house",
		priceUsd: 101667,
		priceJpy: 1525e4,
		sourceName: "AtHome",
		sourceUrl: "https://www.athome.co.jp/listing/fukushima-house-033",
		lastCheckedAt: "2026-10-01",
		addedDaysAgo: 5,
		images: [
			IMAGES$1.interior,
			IMAGES$1.mountains,
			IMAGES$1.hokkaido,
			IMAGES$1.garden
		],
		tags: [
			"House",
			"3K",
			"Renovation Project"
		],
		extraTags: 0,
		bedrooms: 3,
		floorArea: 87,
		landArea: 112,
		yearBuilt: 1952,
		amenity: "Supermarket — 6 min drive",
		description: "Detached house with parking and storage. Close to daily shops; a straightforward move-in or light renovation project."
	},
	{
		id: "hitachi-house-034",
		title: "Renovation-ready house",
		location: "Hitachi, Ibaraki Prefecture",
		prefecture: "Ibaraki",
		regionSlug: "kanto",
		prefectureSlug: "ibaraki",
		categorySlug: "house",
		priceUsd: 29400,
		priceJpy: 441e4,
		sourceName: "SUUMO",
		sourceUrl: "https://suumo.jp/listing/hitachi-house-034",
		lastCheckedAt: "2026-09-30",
		addedDaysAgo: 6,
		images: [
			IMAGES$1.village,
			IMAGES$1.coast,
			IMAGES$1.okinawa,
			IMAGES$1.interiorShoji
		],
		tags: [
			"House",
			"5DK",
			"Freehold"
		],
		extraTags: 0,
		bedrooms: 5,
		floorArea: 88,
		landArea: 113,
		yearBuilt: 1953,
		amenity: "Parking for 2 cars",
		description: "Two-storey wooden house with a practical layout and room to renovate. Utilities are connected and the plot sits on a quiet residential street."
	},
	{
		id: "maebashi-house-035",
		title: "Sunny house with garden",
		location: "Maebashi, Gunma Prefecture",
		prefecture: "Gunma",
		regionSlug: "kanto",
		prefectureSlug: "gunma",
		categorySlug: "house",
		priceUsd: 71867,
		priceJpy: 1078e4,
		sourceName: "Akiya Bank registry",
		sourceUrl: "https://www.akiya-machiya.com/listing/maebashi-house-035",
		lastCheckedAt: "2026-09-29",
		addedDaysAgo: 7,
		images: [
			IMAGES$1.farmhouse,
			IMAGES$1.machiya,
			IMAGES$1.kyoto,
			IMAGES$1.fusuma
		],
		tags: [
			"House",
			"1LDK",
			"Renovation Project"
		],
		extraTags: 0,
		bedrooms: 1,
		floorArea: 89,
		landArea: 114,
		yearBuilt: 1954,
		amenity: "Elementary school nearby",
		description: "Solid family home with a south-facing garden. Needs cosmetic work inside but the structure and roof are sound."
	},
	{
		id: "kumagaya-house-036",
		title: "Corner-lot family home",
		location: "Kumagaya, Saitama Prefecture",
		prefecture: "Saitama",
		regionSlug: "kanto",
		prefectureSlug: "saitama",
		categorySlug: "house",
		priceUsd: 114267,
		priceJpy: 1714e4,
		sourceName: "Yahoo! Real Estate",
		sourceUrl: "https://realestate.yahoo.co.jp/listing/kumagaya-house-036",
		lastCheckedAt: "2026-09-28",
		addedDaysAgo: 8,
		images: [
			IMAGES$1.mountains,
			IMAGES$1.street,
			IMAGES$1.roof,
			IMAGES$1.interior
		],
		tags: [
			"House",
			"3DK",
			"Freehold"
		],
		extraTags: 0,
		bedrooms: 3,
		floorArea: 90,
		landArea: 115,
		yearBuilt: 1955,
		amenity: "Hospital — 10 min drive",
		description: "Detached house with parking and storage. Close to daily shops; a straightforward move-in or light renovation project."
	},
	{
		id: "hachioji-house-037",
		title: "Detached house with parking",
		location: "Hachioji, Tokyo Prefecture",
		prefecture: "Tokyo",
		regionSlug: "kanto",
		prefectureSlug: "tokyo",
		categorySlug: "house",
		priceUsd: 42e3,
		priceJpy: 63e5,
		sourceName: "AtHome",
		sourceUrl: "https://www.athome.co.jp/listing/hachioji-house-037",
		lastCheckedAt: "2026-09-27",
		addedDaysAgo: 9,
		images: [
			IMAGES$1.coast,
			IMAGES$1.hokkaido,
			IMAGES$1.garden,
			IMAGES$1.village
		],
		tags: [
			"House",
			"5DK",
			"Renovation Project"
		],
		extraTags: 0,
		bedrooms: 5,
		floorArea: 91,
		landArea: 116,
		yearBuilt: 1956,
		amenity: "Mountain outlook",
		description: "Two-storey wooden house with a practical layout and room to renovate. Utilities are connected and the plot sits on a quiet residential street."
	},
	{
		id: "odawara-house-038",
		title: "Family home on a quiet lane",
		location: "Odawara, Kanagawa Prefecture",
		prefecture: "Kanagawa",
		regionSlug: "kanto",
		prefectureSlug: "kanagawa",
		categorySlug: "house",
		priceUsd: 84467,
		priceJpy: 1267e4,
		sourceName: "SUUMO",
		sourceUrl: "https://suumo.jp/listing/odawara-house-038",
		lastCheckedAt: "2026-09-26",
		addedDaysAgo: 10,
		images: [
			IMAGES$1.machiya,
			IMAGES$1.okinawa,
			IMAGES$1.interiorShoji,
			IMAGES$1.farmhouse
		],
		tags: [
			"House",
			"2K",
			"Freehold"
		],
		extraTags: 0,
		bedrooms: 2,
		floorArea: 92,
		landArea: 117,
		yearBuilt: 1957,
		amenity: "Neighborhood association required",
		description: "Solid family home with a south-facing garden. Needs cosmetic work inside but the structure and roof are sound."
	},
	{
		id: "joetsu-house-039",
		title: "Two-storey wooden house",
		location: "Joetsu, Niigata Prefecture",
		prefecture: "Niigata",
		regionSlug: "hokuriku",
		prefectureSlug: "niigata",
		categorySlug: "house",
		priceUsd: 12200,
		priceJpy: 183e4,
		sourceName: "Akiya Bank registry",
		sourceUrl: "https://www.akiya-machiya.com/listing/joetsu-house-039",
		lastCheckedAt: "2026-09-25",
		addedDaysAgo: 11,
		images: [
			IMAGES$1.street,
			IMAGES$1.kyoto,
			IMAGES$1.fusuma,
			IMAGES$1.mountains
		],
		tags: [
			"House",
			"2LDK",
			"Renovation Project"
		],
		extraTags: 0,
		bedrooms: 2,
		floorArea: 93,
		landArea: 118,
		yearBuilt: 1958,
		amenity: "Convenience store — 8 min drive",
		description: "Detached house with parking and storage. Close to daily shops; a straightforward move-in or light renovation project."
	},
	{
		id: "kanazawa-house-040",
		title: "Renovation-ready house",
		location: "Kanazawa, Ishikawa Prefecture",
		prefecture: "Ishikawa",
		regionSlug: "hokuriku",
		prefectureSlug: "ishikawa",
		categorySlug: "house",
		priceUsd: 54667,
		priceJpy: 82e5,
		sourceName: "Yahoo! Real Estate",
		sourceUrl: "https://realestate.yahoo.co.jp/listing/kanazawa-house-040",
		lastCheckedAt: "2026-09-24",
		addedDaysAgo: 12,
		images: [
			IMAGES$1.hokkaido,
			IMAGES$1.roof,
			IMAGES$1.interior,
			IMAGES$1.coast
		],
		tags: [
			"House",
			"5DK",
			"Freehold"
		],
		extraTags: 0,
		bedrooms: 5,
		floorArea: 94,
		landArea: 119,
		yearBuilt: 1959,
		amenity: "Station — 15 min walk",
		description: "Two-storey wooden house with a practical layout and room to renovate. Utilities are connected and the plot sits on a quiet residential street."
	},
	{
		id: "fujiyoshida-house-041",
		title: "Sunny house with garden",
		location: "Fujiyoshida, Yamanashi Prefecture",
		prefecture: "Yamanashi",
		regionSlug: "chubu",
		prefectureSlug: "yamanashi",
		categorySlug: "house",
		priceUsd: 97067,
		priceJpy: 1456e4,
		sourceName: "AtHome",
		sourceUrl: "https://www.athome.co.jp/listing/fujiyoshida-house-041",
		lastCheckedAt: "2026-09-23",
		addedDaysAgo: 13,
		images: [
			IMAGES$1.okinawa,
			IMAGES$1.garden,
			IMAGES$1.village,
			IMAGES$1.machiya
		],
		tags: [
			"House",
			"2DK",
			"Renovation Project"
		],
		extraTags: 0,
		bedrooms: 2,
		floorArea: 95,
		landArea: 120,
		yearBuilt: 1960,
		amenity: "Quiet residential street",
		description: "Solid family home with a south-facing garden. Needs cosmetic work inside but the structure and roof are sound."
	},
	{
		id: "shiojiri-house-042",
		title: "Corner-lot family home",
		location: "Shiojiri, Nagano Prefecture",
		prefecture: "Nagano",
		regionSlug: "chubu",
		prefectureSlug: "nagano",
		categorySlug: "house",
		priceUsd: 24800,
		priceJpy: 372e4,
		sourceName: "SUUMO",
		sourceUrl: "https://suumo.jp/listing/shiojiri-house-042",
		lastCheckedAt: "2026-09-22",
		addedDaysAgo: 14,
		images: [
			IMAGES$1.kyoto,
			IMAGES$1.interiorShoji,
			IMAGES$1.farmhouse,
			IMAGES$1.street
		],
		tags: [
			"House",
			"4K",
			"Freehold"
		],
		extraTags: 0,
		bedrooms: 4,
		floorArea: 96,
		landArea: 121,
		yearBuilt: 1961,
		amenity: "Parking for 3 cars",
		description: "Detached house with parking and storage. Close to daily shops; a straightforward move-in or light renovation project."
	},
	{
		id: "shizuoka-house-043",
		title: "Detached house with parking",
		location: "Shizuoka, Shizuoka Prefecture",
		prefecture: "Shizuoka",
		regionSlug: "chubu",
		prefectureSlug: "shizuoka",
		categorySlug: "house",
		priceUsd: 67267,
		priceJpy: 1009e4,
		sourceName: "Akiya Bank registry",
		sourceUrl: "https://www.akiya-machiya.com/listing/shizuoka-house-043",
		lastCheckedAt: "2026-10-05",
		addedDaysAgo: 1,
		images: [
			IMAGES$1.roof,
			IMAGES$1.fusuma,
			IMAGES$1.mountains,
			IMAGES$1.hokkaido
		],
		tags: [
			"House",
			"1K",
			"Renovation Project"
		],
		extraTags: 0,
		bedrooms: 1,
		floorArea: 97,
		landArea: 122,
		yearBuilt: 1962,
		amenity: "Bus stop — 4 min walk",
		description: "Two-storey wooden house with a practical layout and room to renovate. Utilities are connected and the plot sits on a quiet residential street."
	},
	{
		id: "toyota-house-044",
		title: "Family home on a quiet lane",
		location: "Toyota, Aichi Prefecture",
		prefecture: "Aichi",
		regionSlug: "chubu",
		prefectureSlug: "aichi",
		categorySlug: "house",
		priceUsd: 109667,
		priceJpy: 1645e4,
		sourceName: "Yahoo! Real Estate",
		sourceUrl: "https://realestate.yahoo.co.jp/listing/toyota-house-044",
		lastCheckedAt: "2026-10-04",
		addedDaysAgo: 2,
		images: [
			IMAGES$1.garden,
			IMAGES$1.interior,
			IMAGES$1.coast,
			IMAGES$1.okinawa
		],
		tags: [
			"House",
			"1LDK",
			"Freehold"
		],
		extraTags: 0,
		bedrooms: 1,
		floorArea: 98,
		landArea: 123,
		yearBuilt: 1963,
		amenity: "Sea view nearby",
		description: "Solid family home with a south-facing garden. Needs cosmetic work inside but the structure and roof are sound."
	},
	{
		id: "ise-house-045",
		title: "Two-storey wooden house",
		location: "Ise, Mie Prefecture",
		prefecture: "Mie",
		regionSlug: "kansai",
		prefectureSlug: "mie",
		categorySlug: "house",
		priceUsd: 37467,
		priceJpy: 562e4,
		sourceName: "AtHome",
		sourceUrl: "https://www.athome.co.jp/listing/ise-house-045",
		lastCheckedAt: "2026-10-03",
		addedDaysAgo: 3,
		images: [
			IMAGES$1.interiorShoji,
			IMAGES$1.village,
			IMAGES$1.machiya,
			IMAGES$1.kyoto
		],
		tags: [
			"House",
			"4DK",
			"Renovation Project"
		],
		extraTags: 0,
		bedrooms: 4,
		floorArea: 99,
		landArea: 124,
		yearBuilt: 1964,
		amenity: "Garden and storage shed",
		description: "Detached house with parking and storage. Close to daily shops; a straightforward move-in or light renovation project."
	},
	{
		id: "ayabe-house-046",
		title: "Renovation-ready house",
		location: "Ayabe, Kyoto Prefecture",
		prefecture: "Kyoto",
		regionSlug: "kansai",
		prefectureSlug: "kyoto",
		categorySlug: "house",
		priceUsd: 79867,
		priceJpy: 1198e4,
		sourceName: "SUUMO",
		sourceUrl: "https://suumo.jp/listing/ayabe-house-046",
		lastCheckedAt: "2026-10-02",
		addedDaysAgo: 4,
		images: [
			IMAGES$1.fusuma,
			IMAGES$1.farmhouse,
			IMAGES$1.street,
			IMAGES$1.roof
		],
		tags: [
			"House",
			"1DK",
			"Freehold"
		],
		extraTags: 0,
		bedrooms: 1,
		floorArea: 100,
		landArea: 125,
		yearBuilt: 1965,
		amenity: "Convenience store — 5 min walk",
		description: "Two-storey wooden house with a practical layout and room to renovate. Utilities are connected and the plot sits on a quiet residential street."
	},
	{
		id: "kobe-house-047",
		title: "Sunny house with garden",
		location: "Kobe, Hyogo Prefecture",
		prefecture: "Hyogo",
		regionSlug: "kansai",
		prefectureSlug: "hyogo",
		categorySlug: "house",
		priceUsd: 7600,
		priceJpy: 114e4,
		sourceName: "Akiya Bank registry",
		sourceUrl: "https://www.akiya-machiya.com/listing/kobe-house-047",
		lastCheckedAt: "2026-10-01",
		addedDaysAgo: 5,
		images: [
			IMAGES$1.interior,
			IMAGES$1.mountains,
			IMAGES$1.hokkaido,
			IMAGES$1.garden
		],
		tags: [
			"House",
			"3K",
			"Renovation Project"
		],
		extraTags: 0,
		bedrooms: 3,
		floorArea: 101,
		landArea: 126,
		yearBuilt: 1966,
		amenity: "Station — 10 min walk",
		description: "Solid family home with a south-facing garden. Needs cosmetic work inside but the structure and roof are sound."
	},
	{
		id: "wakayama-house-048",
		title: "Corner-lot family home",
		location: "Wakayama, Wakayama Prefecture",
		prefecture: "Wakayama",
		regionSlug: "kansai",
		prefectureSlug: "wakayama",
		categorySlug: "house",
		priceUsd: 50067,
		priceJpy: 751e4,
		sourceName: "Yahoo! Real Estate",
		sourceUrl: "https://realestate.yahoo.co.jp/listing/wakayama-house-048",
		lastCheckedAt: "2026-09-30",
		addedDaysAgo: 6,
		images: [
			IMAGES$1.village,
			IMAGES$1.coast,
			IMAGES$1.okinawa,
			IMAGES$1.interiorShoji
		],
		tags: [
			"House",
			"5DK",
			"Freehold"
		],
		extraTags: 0,
		bedrooms: 5,
		floorArea: 102,
		landArea: 127,
		yearBuilt: 1967,
		amenity: "Supermarket — 6 min drive",
		description: "Detached house with parking and storage. Close to daily shops; a straightforward move-in or light renovation project."
	},
	{
		id: "okayama-house-049",
		title: "Detached house with parking",
		location: "Okayama, Okayama Prefecture",
		prefecture: "Okayama",
		regionSlug: "chugoku",
		prefectureSlug: "okayama",
		categorySlug: "house",
		priceUsd: 92467,
		priceJpy: 1387e4,
		sourceName: "AtHome",
		sourceUrl: "https://www.athome.co.jp/listing/okayama-house-049",
		lastCheckedAt: "2026-09-29",
		addedDaysAgo: 7,
		images: [
			IMAGES$1.farmhouse,
			IMAGES$1.machiya,
			IMAGES$1.kyoto,
			IMAGES$1.fusuma
		],
		tags: [
			"House",
			"1LDK",
			"Renovation Project"
		],
		extraTags: 0,
		bedrooms: 1,
		floorArea: 103,
		landArea: 128,
		yearBuilt: 1968,
		amenity: "Parking for 2 cars",
		description: "Two-storey wooden house with a practical layout and room to renovate. Utilities are connected and the plot sits on a quiet residential street."
	},
	{
		id: "onomichi-house-050",
		title: "Family home on a quiet lane",
		location: "Onomichi, Hiroshima Prefecture",
		prefecture: "Hiroshima",
		regionSlug: "chugoku",
		prefectureSlug: "hiroshima",
		categorySlug: "house",
		priceUsd: 20267,
		priceJpy: 304e4,
		sourceName: "SUUMO",
		sourceUrl: "https://suumo.jp/listing/onomichi-house-050",
		lastCheckedAt: "2026-09-28",
		addedDaysAgo: 8,
		images: [
			IMAGES$1.mountains,
			IMAGES$1.street,
			IMAGES$1.roof,
			IMAGES$1.interior
		],
		tags: [
			"House",
			"3DK",
			"Freehold"
		],
		extraTags: 0,
		bedrooms: 3,
		floorArea: 104,
		landArea: 129,
		yearBuilt: 1969,
		amenity: "Elementary school nearby",
		description: "Solid family home with a south-facing garden. Needs cosmetic work inside but the structure and roof are sound."
	},
	{
		id: "miyoshi-house-051",
		title: "Two-storey wooden house",
		location: "Miyoshi, Tokushima Prefecture",
		prefecture: "Tokushima",
		regionSlug: "shikoku",
		prefectureSlug: "tokushima",
		categorySlug: "house",
		priceUsd: 62667,
		priceJpy: 94e5,
		sourceName: "Akiya Bank registry",
		sourceUrl: "https://www.akiya-machiya.com/listing/miyoshi-house-051",
		lastCheckedAt: "2026-09-27",
		addedDaysAgo: 9,
		images: [
			IMAGES$1.coast,
			IMAGES$1.hokkaido,
			IMAGES$1.garden,
			IMAGES$1.village
		],
		tags: [
			"House",
			"5DK",
			"Renovation Project"
		],
		extraTags: 0,
		bedrooms: 5,
		floorArea: 105,
		landArea: 130,
		yearBuilt: 1970,
		amenity: "Hospital — 10 min drive",
		description: "Detached house with parking and storage. Close to daily shops; a straightforward move-in or light renovation project."
	},
	{
		id: "kochi-house-052",
		title: "Renovation-ready house",
		location: "Kochi, Kochi Prefecture",
		prefecture: "Kochi",
		regionSlug: "shikoku",
		prefectureSlug: "kochi",
		categorySlug: "house",
		priceUsd: 105067,
		priceJpy: 1576e4,
		sourceName: "Yahoo! Real Estate",
		sourceUrl: "https://realestate.yahoo.co.jp/listing/kochi-house-052",
		lastCheckedAt: "2026-09-26",
		addedDaysAgo: 10,
		images: [
			IMAGES$1.machiya,
			IMAGES$1.okinawa,
			IMAGES$1.interiorShoji,
			IMAGES$1.farmhouse
		],
		tags: [
			"House",
			"2K",
			"Freehold"
		],
		extraTags: 0,
		bedrooms: 2,
		floorArea: 106,
		landArea: 131,
		yearBuilt: 1971,
		amenity: "Mountain outlook",
		description: "Two-storey wooden house with a practical layout and room to renovate. Utilities are connected and the plot sits on a quiet residential street."
	},
	{
		id: "kurume-house-053",
		title: "Sunny house with garden",
		location: "Kurume, Fukuoka Prefecture",
		prefecture: "Fukuoka",
		regionSlug: "kyushu",
		prefectureSlug: "fukuoka",
		categorySlug: "house",
		priceUsd: 32867,
		priceJpy: 493e4,
		sourceName: "AtHome",
		sourceUrl: "https://www.athome.co.jp/listing/kurume-house-053",
		lastCheckedAt: "2026-09-25",
		addedDaysAgo: 11,
		images: [
			IMAGES$1.street,
			IMAGES$1.kyoto,
			IMAGES$1.fusuma,
			IMAGES$1.mountains
		],
		tags: [
			"House",
			"2LDK",
			"Renovation Project"
		],
		extraTags: 0,
		bedrooms: 2,
		floorArea: 107,
		landArea: 132,
		yearBuilt: 1972,
		amenity: "Neighborhood association required",
		description: "Solid family home with a south-facing garden. Needs cosmetic work inside but the structure and roof are sound."
	},
	{
		id: "shimabara-house-054",
		title: "Corner-lot family home",
		location: "Shimabara, Nagasaki Prefecture",
		prefecture: "Nagasaki",
		regionSlug: "kyushu",
		prefectureSlug: "nagasaki",
		categorySlug: "house",
		priceUsd: 75267,
		priceJpy: 1129e4,
		sourceName: "SUUMO",
		sourceUrl: "https://suumo.jp/listing/shimabara-house-054",
		lastCheckedAt: "2026-09-24",
		addedDaysAgo: 12,
		images: [
			IMAGES$1.hokkaido,
			IMAGES$1.roof,
			IMAGES$1.interior,
			IMAGES$1.coast
		],
		tags: [
			"House",
			"5DK",
			"Freehold"
		],
		extraTags: 0,
		bedrooms: 5,
		floorArea: 108,
		landArea: 133,
		yearBuilt: 1973,
		amenity: "Convenience store — 8 min drive",
		description: "Detached house with parking and storage. Close to daily shops; a straightforward move-in or light renovation project."
	},
	{
		id: "misato-house-055",
		title: "Detached house with parking",
		location: "Misato, Kumamoto Prefecture",
		prefecture: "Kumamoto",
		regionSlug: "kyushu",
		prefectureSlug: "kumamoto",
		categorySlug: "house",
		priceUsd: 117733,
		priceJpy: 1766e4,
		sourceName: "Akiya Bank registry",
		sourceUrl: "https://www.akiya-machiya.com/listing/misato-house-055",
		lastCheckedAt: "2026-09-23",
		addedDaysAgo: 13,
		images: [
			IMAGES$1.okinawa,
			IMAGES$1.garden,
			IMAGES$1.village,
			IMAGES$1.machiya
		],
		tags: [
			"House",
			"2DK",
			"Renovation Project"
		],
		extraTags: 0,
		bedrooms: 2,
		floorArea: 109,
		landArea: 134,
		yearBuilt: 1974,
		amenity: "Station — 15 min walk",
		description: "Two-storey wooden house with a practical layout and room to renovate. Utilities are connected and the plot sits on a quiet residential street."
	},
	{
		id: "miyazaki-house-056",
		title: "Family home on a quiet lane",
		location: "Miyazaki, Miyazaki Prefecture",
		prefecture: "Miyazaki",
		regionSlug: "kyushu",
		prefectureSlug: "miyazaki",
		categorySlug: "house",
		priceUsd: 45467,
		priceJpy: 682e4,
		sourceName: "Yahoo! Real Estate",
		sourceUrl: "https://realestate.yahoo.co.jp/listing/miyazaki-house-056",
		lastCheckedAt: "2026-09-22",
		addedDaysAgo: 14,
		images: [
			IMAGES$1.kyoto,
			IMAGES$1.interiorShoji,
			IMAGES$1.farmhouse,
			IMAGES$1.street
		],
		tags: [
			"House",
			"4K",
			"Freehold"
		],
		extraTags: 0,
		bedrooms: 4,
		floorArea: 110,
		landArea: 135,
		yearBuilt: 1975,
		amenity: "Quiet residential street",
		description: "Solid family home with a south-facing garden. Needs cosmetic work inside but the structure and roof are sound."
	},
	{
		id: "naha-house-057",
		title: "Two-storey wooden house",
		location: "Naha, Okinawa",
		prefecture: "Okinawa",
		regionSlug: "okinawa",
		prefectureSlug: "okinawa",
		categorySlug: "house",
		priceUsd: 87867,
		priceJpy: 1318e4,
		sourceName: "AtHome",
		sourceUrl: "https://www.athome.co.jp/listing/naha-house-057",
		lastCheckedAt: "2026-10-05",
		addedDaysAgo: 1,
		images: [
			IMAGES$1.roof,
			IMAGES$1.fusuma,
			IMAGES$1.mountains,
			IMAGES$1.hokkaido
		],
		tags: [
			"House",
			"1K",
			"Renovation Project"
		],
		extraTags: 0,
		bedrooms: 1,
		floorArea: 111,
		landArea: 136,
		yearBuilt: 1976,
		amenity: "Parking for 3 cars",
		description: "Detached house with parking and storage. Close to daily shops; a straightforward move-in or light renovation project."
	},
	{
		id: "asahikawa-house-058",
		title: "Renovation-ready house",
		location: "Asahikawa, Hokkaido",
		prefecture: "Hokkaido",
		regionSlug: "hokkaido",
		prefectureSlug: "hokkaido",
		categorySlug: "house",
		priceUsd: 15667,
		priceJpy: 235e4,
		sourceName: "SUUMO",
		sourceUrl: "https://suumo.jp/listing/asahikawa-house-058",
		lastCheckedAt: "2026-10-04",
		addedDaysAgo: 2,
		images: [
			IMAGES$1.garden,
			IMAGES$1.interior,
			IMAGES$1.coast,
			IMAGES$1.okinawa
		],
		tags: [
			"House",
			"1LDK",
			"Freehold"
		],
		extraTags: 0,
		bedrooms: 1,
		floorArea: 112,
		landArea: 137,
		yearBuilt: 1977,
		amenity: "Bus stop — 4 min walk",
		description: "Two-storey wooden house with a practical layout and room to renovate. Utilities are connected and the plot sits on a quiet residential street."
	},
	{
		id: "kushiro-house-059",
		title: "Sunny house with garden",
		location: "Kushiro, Hokkaido",
		prefecture: "Hokkaido",
		regionSlug: "hokkaido",
		prefectureSlug: "hokkaido",
		categorySlug: "house",
		priceUsd: 58067,
		priceJpy: 871e4,
		sourceName: "Akiya Bank registry",
		sourceUrl: "https://www.akiya-machiya.com/listing/kushiro-house-059",
		lastCheckedAt: "2026-10-03",
		addedDaysAgo: 3,
		images: [
			IMAGES$1.interiorShoji,
			IMAGES$1.village,
			IMAGES$1.machiya,
			IMAGES$1.kyoto
		],
		tags: [
			"House",
			"4DK",
			"Renovation Project"
		],
		extraTags: 0,
		bedrooms: 4,
		floorArea: 113,
		landArea: 138,
		yearBuilt: 1978,
		amenity: "Sea view nearby",
		description: "Solid family home with a south-facing garden. Needs cosmetic work inside but the structure and roof are sound."
	},
	{
		id: "morioka-house-060",
		title: "Corner-lot family home",
		location: "Morioka, Iwate Prefecture",
		prefecture: "Iwate",
		regionSlug: "tohoku",
		prefectureSlug: "iwate",
		categorySlug: "house",
		priceUsd: 100533,
		priceJpy: 1508e4,
		sourceName: "Yahoo! Real Estate",
		sourceUrl: "https://realestate.yahoo.co.jp/listing/morioka-house-060",
		lastCheckedAt: "2026-10-02",
		addedDaysAgo: 4,
		images: [
			IMAGES$1.fusuma,
			IMAGES$1.farmhouse,
			IMAGES$1.street,
			IMAGES$1.roof
		],
		tags: [
			"House",
			"1DK",
			"Freehold"
		],
		extraTags: 0,
		bedrooms: 1,
		floorArea: 114,
		landArea: 139,
		yearBuilt: 1979,
		amenity: "Garden and storage shed",
		description: "Detached house with parking and storage. Close to daily shops; a straightforward move-in or light renovation project."
	},
	{
		id: "ishinomaki-house-061",
		title: "Detached house with parking",
		location: "Ishinomaki, Miyagi Prefecture",
		prefecture: "Miyagi",
		regionSlug: "tohoku",
		prefectureSlug: "miyagi",
		categorySlug: "house",
		priceUsd: 28267,
		priceJpy: 424e4,
		sourceName: "AtHome",
		sourceUrl: "https://www.athome.co.jp/listing/ishinomaki-house-061",
		lastCheckedAt: "2026-10-01",
		addedDaysAgo: 5,
		images: [
			IMAGES$1.interior,
			IMAGES$1.mountains,
			IMAGES$1.hokkaido,
			IMAGES$1.garden
		],
		tags: [
			"House",
			"3K",
			"Renovation Project"
		],
		extraTags: 0,
		bedrooms: 3,
		floorArea: 115,
		landArea: 140,
		yearBuilt: 1980,
		amenity: "Convenience store — 5 min walk",
		description: "Two-storey wooden house with a practical layout and room to renovate. Utilities are connected and the plot sits on a quiet residential street."
	},
	{
		id: "yamagata-house-062",
		title: "Family home on a quiet lane",
		location: "Yamagata, Yamagata Prefecture",
		prefecture: "Yamagata",
		regionSlug: "tohoku",
		prefectureSlug: "yamagata",
		categorySlug: "house",
		priceUsd: 70667,
		priceJpy: 106e5,
		sourceName: "SUUMO",
		sourceUrl: "https://suumo.jp/listing/yamagata-house-062",
		lastCheckedAt: "2026-09-30",
		addedDaysAgo: 6,
		images: [
			IMAGES$1.village,
			IMAGES$1.coast,
			IMAGES$1.okinawa,
			IMAGES$1.interiorShoji
		],
		tags: [
			"House",
			"5DK",
			"Freehold"
		],
		extraTags: 0,
		bedrooms: 5,
		floorArea: 116,
		landArea: 141,
		yearBuilt: 1981,
		amenity: "Station — 10 min walk",
		description: "Solid family home with a south-facing garden. Needs cosmetic work inside but the structure and roof are sound."
	},
	{
		id: "aizuwakamatsu-house-063",
		title: "Two-storey wooden house",
		location: "Aizuwakamatsu, Fukushima Prefecture",
		prefecture: "Fukushima",
		regionSlug: "tohoku",
		prefectureSlug: "fukushima",
		categorySlug: "house",
		priceUsd: 113133,
		priceJpy: 1697e4,
		sourceName: "Akiya Bank registry",
		sourceUrl: "https://www.akiya-machiya.com/listing/aizuwakamatsu-house-063",
		lastCheckedAt: "2026-09-29",
		addedDaysAgo: 7,
		images: [
			IMAGES$1.farmhouse,
			IMAGES$1.machiya,
			IMAGES$1.kyoto,
			IMAGES$1.fusuma
		],
		tags: [
			"House",
			"1LDK",
			"Renovation Project"
		],
		extraTags: 0,
		bedrooms: 1,
		floorArea: 117,
		landArea: 142,
		yearBuilt: 1982,
		amenity: "Supermarket — 6 min drive",
		description: "Detached house with parking and storage. Close to daily shops; a straightforward move-in or light renovation project."
	},
	{
		id: "utsunomiya-house-064",
		title: "Renovation-ready house",
		location: "Utsunomiya, Tochigi Prefecture",
		prefecture: "Tochigi",
		regionSlug: "kanto",
		prefectureSlug: "tochigi",
		categorySlug: "house",
		priceUsd: 40867,
		priceJpy: 613e4,
		sourceName: "Yahoo! Real Estate",
		sourceUrl: "https://realestate.yahoo.co.jp/listing/utsunomiya-house-064",
		lastCheckedAt: "2026-09-28",
		addedDaysAgo: 8,
		images: [
			IMAGES$1.mountains,
			IMAGES$1.street,
			IMAGES$1.roof,
			IMAGES$1.interior
		],
		tags: [
			"House",
			"3DK",
			"Freehold"
		],
		extraTags: 0,
		bedrooms: 3,
		floorArea: 118,
		landArea: 143,
		yearBuilt: 1983,
		amenity: "Parking for 2 cars",
		description: "Two-storey wooden house with a practical layout and room to renovate. Utilities are connected and the plot sits on a quiet residential street."
	},
	{
		id: "takasaki-house-065",
		title: "Sunny house with garden",
		location: "Takasaki, Gunma Prefecture",
		prefecture: "Gunma",
		regionSlug: "kanto",
		prefectureSlug: "gunma",
		categorySlug: "house",
		priceUsd: 83333,
		priceJpy: 125e5,
		sourceName: "AtHome",
		sourceUrl: "https://www.athome.co.jp/listing/takasaki-house-065",
		lastCheckedAt: "2026-09-27",
		addedDaysAgo: 9,
		images: [
			IMAGES$1.coast,
			IMAGES$1.hokkaido,
			IMAGES$1.garden,
			IMAGES$1.village
		],
		tags: [
			"House",
			"5DK",
			"Renovation Project"
		],
		extraTags: 0,
		bedrooms: 5,
		floorArea: 119,
		landArea: 144,
		yearBuilt: 1984,
		amenity: "Elementary school nearby",
		description: "Solid family home with a south-facing garden. Needs cosmetic work inside but the structure and roof are sound."
	},
	{
		id: "chiba-house-066",
		title: "Corner-lot family home",
		location: "Chiba, Chiba Prefecture",
		prefecture: "Chiba",
		regionSlug: "kanto",
		prefectureSlug: "chiba",
		categorySlug: "house",
		priceUsd: 11067,
		priceJpy: 166e4,
		sourceName: "SUUMO",
		sourceUrl: "https://suumo.jp/listing/chiba-house-066",
		lastCheckedAt: "2026-09-26",
		addedDaysAgo: 10,
		images: [
			IMAGES$1.machiya,
			IMAGES$1.okinawa,
			IMAGES$1.interiorShoji,
			IMAGES$1.farmhouse
		],
		tags: [
			"House",
			"2K",
			"Freehold"
		],
		extraTags: 0,
		bedrooms: 2,
		floorArea: 120,
		landArea: 145,
		yearBuilt: 1985,
		amenity: "Hospital — 10 min drive",
		description: "Detached house with parking and storage. Close to daily shops; a straightforward move-in or light renovation project."
	},
	{
		id: "ome-house-067",
		title: "Detached house with parking",
		location: "Ome, Tokyo Prefecture",
		prefecture: "Tokyo",
		regionSlug: "kanto",
		prefectureSlug: "tokyo",
		categorySlug: "house",
		priceUsd: 53467,
		priceJpy: 802e4,
		sourceName: "Akiya Bank registry",
		sourceUrl: "https://www.akiya-machiya.com/listing/ome-house-067",
		lastCheckedAt: "2026-09-25",
		addedDaysAgo: 11,
		images: [
			IMAGES$1.street,
			IMAGES$1.kyoto,
			IMAGES$1.fusuma,
			IMAGES$1.mountains
		],
		tags: [
			"House",
			"2LDK",
			"Renovation Project"
		],
		extraTags: 0,
		bedrooms: 2,
		floorArea: 121,
		landArea: 146,
		yearBuilt: 1986,
		amenity: "Mountain outlook",
		description: "Two-storey wooden house with a practical layout and room to renovate. Utilities are connected and the plot sits on a quiet residential street."
	},
	{
		id: "hadano-house-068",
		title: "Family home on a quiet lane",
		location: "Hadano, Kanagawa Prefecture",
		prefecture: "Kanagawa",
		regionSlug: "kanto",
		prefectureSlug: "kanagawa",
		categorySlug: "house",
		priceUsd: 95933,
		priceJpy: 1439e4,
		sourceName: "Yahoo! Real Estate",
		sourceUrl: "https://realestate.yahoo.co.jp/listing/hadano-house-068",
		lastCheckedAt: "2026-09-24",
		addedDaysAgo: 12,
		images: [
			IMAGES$1.hokkaido,
			IMAGES$1.roof,
			IMAGES$1.interior,
			IMAGES$1.coast
		],
		tags: [
			"House",
			"5DK",
			"Freehold"
		],
		extraTags: 0,
		bedrooms: 5,
		floorArea: 122,
		landArea: 147,
		yearBuilt: 1987,
		amenity: "Neighborhood association required",
		description: "Solid family home with a south-facing garden. Needs cosmetic work inside but the structure and roof are sound."
	},
	{
		id: "kashiwazaki-house-069",
		title: "Two-storey wooden house",
		location: "Kashiwazaki, Niigata Prefecture",
		prefecture: "Niigata",
		regionSlug: "hokuriku",
		prefectureSlug: "niigata",
		categorySlug: "house",
		priceUsd: 23667,
		priceJpy: 355e4,
		sourceName: "AtHome",
		sourceUrl: "https://www.athome.co.jp/listing/kashiwazaki-house-069",
		lastCheckedAt: "2026-09-23",
		addedDaysAgo: 13,
		images: [
			IMAGES$1.okinawa,
			IMAGES$1.garden,
			IMAGES$1.village,
			IMAGES$1.machiya
		],
		tags: [
			"House",
			"2DK",
			"Renovation Project"
		],
		extraTags: 0,
		bedrooms: 2,
		floorArea: 123,
		landArea: 148,
		yearBuilt: 1988,
		amenity: "Convenience store — 8 min drive",
		description: "Detached house with parking and storage. Close to daily shops; a straightforward move-in or light renovation project."
	},
	{
		id: "fukui-house-070",
		title: "Renovation-ready house",
		location: "Fukui, Fukui Prefecture",
		prefecture: "Fukui",
		regionSlug: "hokuriku",
		prefectureSlug: "fukui",
		categorySlug: "house",
		priceUsd: 66133,
		priceJpy: 992e4,
		sourceName: "SUUMO",
		sourceUrl: "https://suumo.jp/listing/fukui-house-070",
		lastCheckedAt: "2026-09-22",
		addedDaysAgo: 14,
		images: [
			IMAGES$1.kyoto,
			IMAGES$1.interiorShoji,
			IMAGES$1.farmhouse,
			IMAGES$1.street
		],
		tags: [
			"House",
			"4K",
			"Freehold"
		],
		extraTags: 0,
		bedrooms: 4,
		floorArea: 124,
		landArea: 149,
		yearBuilt: 1989,
		amenity: "Station — 15 min walk",
		description: "Two-storey wooden house with a practical layout and room to renovate. Utilities are connected and the plot sits on a quiet residential street."
	},
	{
		id: "nagano-house-071",
		title: "Sunny house with garden",
		location: "Nagano, Nagano Prefecture",
		prefecture: "Nagano",
		regionSlug: "chubu",
		prefectureSlug: "nagano",
		categorySlug: "house",
		priceUsd: 108533,
		priceJpy: 1628e4,
		sourceName: "Akiya Bank registry",
		sourceUrl: "https://www.akiya-machiya.com/listing/nagano-house-071",
		lastCheckedAt: "2026-10-05",
		addedDaysAgo: 1,
		images: [
			IMAGES$1.roof,
			IMAGES$1.fusuma,
			IMAGES$1.mountains,
			IMAGES$1.hokkaido
		],
		tags: [
			"House",
			"1K",
			"Renovation Project"
		],
		extraTags: 0,
		bedrooms: 1,
		floorArea: 125,
		landArea: 150,
		yearBuilt: 1990,
		amenity: "Quiet residential street",
		description: "Solid family home with a south-facing garden. Needs cosmetic work inside but the structure and roof are sound."
	},
	{
		id: "gifu-house-072",
		title: "Corner-lot family home",
		location: "Gifu, Gifu Prefecture",
		prefecture: "Gifu",
		regionSlug: "chubu",
		prefectureSlug: "gifu",
		categorySlug: "house",
		priceUsd: 36267,
		priceJpy: 544e4,
		sourceName: "Yahoo! Real Estate",
		sourceUrl: "https://realestate.yahoo.co.jp/listing/gifu-house-072",
		lastCheckedAt: "2026-10-04",
		addedDaysAgo: 2,
		images: [
			IMAGES$1.garden,
			IMAGES$1.interior,
			IMAGES$1.coast,
			IMAGES$1.okinawa
		],
		tags: [
			"House",
			"1LDK",
			"Freehold"
		],
		extraTags: 0,
		bedrooms: 1,
		floorArea: 126,
		landArea: 151,
		yearBuilt: 1991,
		amenity: "Parking for 3 cars",
		description: "Detached house with parking and storage. Close to daily shops; a straightforward move-in or light renovation project."
	},
	{
		id: "atami-house-073",
		title: "Detached house with parking",
		location: "Atami, Shizuoka Prefecture",
		prefecture: "Shizuoka",
		regionSlug: "chubu",
		prefectureSlug: "shizuoka",
		categorySlug: "house",
		priceUsd: 78733,
		priceJpy: 1181e4,
		sourceName: "AtHome",
		sourceUrl: "https://www.athome.co.jp/listing/atami-house-073",
		lastCheckedAt: "2026-10-03",
		addedDaysAgo: 3,
		images: [
			IMAGES$1.interiorShoji,
			IMAGES$1.village,
			IMAGES$1.machiya,
			IMAGES$1.kyoto
		],
		tags: [
			"House",
			"4DK",
			"Renovation Project"
		],
		extraTags: 0,
		bedrooms: 4,
		floorArea: 127,
		landArea: 152,
		yearBuilt: 1992,
		amenity: "Bus stop — 4 min walk",
		description: "Two-storey wooden house with a practical layout and room to renovate. Utilities are connected and the plot sits on a quiet residential street."
	},
	{
		id: "nagoya-house-074",
		title: "Family home on a quiet lane",
		location: "Nagoya, Aichi Prefecture",
		prefecture: "Aichi",
		regionSlug: "chubu",
		prefectureSlug: "aichi",
		categorySlug: "house",
		priceUsd: 6467,
		priceJpy: 97e4,
		sourceName: "SUUMO",
		sourceUrl: "https://suumo.jp/listing/nagoya-house-074",
		lastCheckedAt: "2026-10-02",
		addedDaysAgo: 4,
		images: [
			IMAGES$1.fusuma,
			IMAGES$1.farmhouse,
			IMAGES$1.street,
			IMAGES$1.roof
		],
		tags: [
			"House",
			"1DK",
			"Freehold"
		],
		extraTags: 0,
		bedrooms: 1,
		floorArea: 128,
		landArea: 153,
		yearBuilt: 1993,
		amenity: "Sea view nearby",
		description: "Solid family home with a south-facing garden. Needs cosmetic work inside but the structure and roof are sound."
	},
	{
		id: "otsu-house-075",
		title: "Two-storey wooden house",
		location: "Otsu, Shiga Prefecture",
		prefecture: "Shiga",
		regionSlug: "kansai",
		prefectureSlug: "shiga",
		categorySlug: "house",
		priceUsd: 48933,
		priceJpy: 734e4,
		sourceName: "Akiya Bank registry",
		sourceUrl: "https://www.akiya-machiya.com/listing/otsu-house-075",
		lastCheckedAt: "2026-10-01",
		addedDaysAgo: 5,
		images: [
			IMAGES$1.interior,
			IMAGES$1.mountains,
			IMAGES$1.hokkaido,
			IMAGES$1.garden
		],
		tags: [
			"House",
			"3K",
			"Renovation Project"
		],
		extraTags: 0,
		bedrooms: 3,
		floorArea: 129,
		landArea: 154,
		yearBuilt: 1994,
		amenity: "Garden and storage shed",
		description: "Detached house with parking and storage. Close to daily shops; a straightforward move-in or light renovation project."
	},
	{
		id: "osaka-house-076",
		title: "Renovation-ready house",
		location: "Osaka, Osaka Prefecture",
		prefecture: "Osaka",
		regionSlug: "kansai",
		prefectureSlug: "osaka",
		categorySlug: "house",
		priceUsd: 91333,
		priceJpy: 137e5,
		sourceName: "Yahoo! Real Estate",
		sourceUrl: "https://realestate.yahoo.co.jp/listing/osaka-house-076",
		lastCheckedAt: "2026-09-30",
		addedDaysAgo: 6,
		images: [
			IMAGES$1.village,
			IMAGES$1.coast,
			IMAGES$1.okinawa,
			IMAGES$1.interiorShoji
		],
		tags: [
			"House",
			"5DK",
			"Freehold"
		],
		extraTags: 0,
		bedrooms: 5,
		floorArea: 130,
		landArea: 155,
		yearBuilt: 1995,
		amenity: "Convenience store — 5 min walk",
		description: "Two-storey wooden house with a practical layout and room to renovate. Utilities are connected and the plot sits on a quiet residential street."
	},
	{
		id: "himeji-house-077",
		title: "Sunny house with garden",
		location: "Himeji, Hyogo Prefecture",
		prefecture: "Hyogo",
		regionSlug: "kansai",
		prefectureSlug: "hyogo",
		categorySlug: "house",
		priceUsd: 19067,
		priceJpy: 286e4,
		sourceName: "AtHome",
		sourceUrl: "https://www.athome.co.jp/listing/himeji-house-077",
		lastCheckedAt: "2026-09-29",
		addedDaysAgo: 7,
		images: [
			IMAGES$1.farmhouse,
			IMAGES$1.machiya,
			IMAGES$1.kyoto,
			IMAGES$1.fusuma
		],
		tags: [
			"House",
			"1LDK",
			"Renovation Project"
		],
		extraTags: 0,
		bedrooms: 1,
		floorArea: 131,
		landArea: 156,
		yearBuilt: 1996,
		amenity: "Station — 10 min walk",
		description: "Solid family home with a south-facing garden. Needs cosmetic work inside but the structure and roof are sound."
	},
	{
		id: "tottori-house-078",
		title: "Corner-lot family home",
		location: "Tottori, Tottori Prefecture",
		prefecture: "Tottori",
		regionSlug: "chugoku",
		prefectureSlug: "tottori",
		categorySlug: "house",
		priceUsd: 61533,
		priceJpy: 923e4,
		sourceName: "SUUMO",
		sourceUrl: "https://suumo.jp/listing/tottori-house-078",
		lastCheckedAt: "2026-09-28",
		addedDaysAgo: 8,
		images: [
			IMAGES$1.mountains,
			IMAGES$1.street,
			IMAGES$1.roof,
			IMAGES$1.interior
		],
		tags: [
			"House",
			"3DK",
			"Freehold"
		],
		extraTags: 0,
		bedrooms: 3,
		floorArea: 132,
		landArea: 157,
		yearBuilt: 1997,
		amenity: "Supermarket — 6 min drive",
		description: "Detached house with parking and storage. Close to daily shops; a straightforward move-in or light renovation project."
	},
	{
		id: "maniwa-house-079",
		title: "Detached house with parking",
		location: "Maniwa, Okayama Prefecture",
		prefecture: "Okayama",
		regionSlug: "chugoku",
		prefectureSlug: "okayama",
		categorySlug: "house",
		priceUsd: 103933,
		priceJpy: 1559e4,
		sourceName: "Akiya Bank registry",
		sourceUrl: "https://www.akiya-machiya.com/listing/maniwa-house-079",
		lastCheckedAt: "2026-09-27",
		addedDaysAgo: 9,
		images: [
			IMAGES$1.coast,
			IMAGES$1.hokkaido,
			IMAGES$1.garden,
			IMAGES$1.village
		],
		tags: [
			"House",
			"5DK",
			"Renovation Project"
		],
		extraTags: 0,
		bedrooms: 5,
		floorArea: 133,
		landArea: 158,
		yearBuilt: 1998,
		amenity: "Parking for 2 cars",
		description: "Two-storey wooden house with a practical layout and room to renovate. Utilities are connected and the plot sits on a quiet residential street."
	},
	{
		id: "yamaguchi-house-080",
		title: "Family home on a quiet lane",
		location: "Yamaguchi, Yamaguchi Prefecture",
		prefecture: "Yamaguchi",
		regionSlug: "chugoku",
		prefectureSlug: "yamaguchi",
		categorySlug: "house",
		priceUsd: 31733,
		priceJpy: 476e4,
		sourceName: "Yahoo! Real Estate",
		sourceUrl: "https://realestate.yahoo.co.jp/listing/yamaguchi-house-080",
		lastCheckedAt: "2026-09-26",
		addedDaysAgo: 10,
		images: [
			IMAGES$1.machiya,
			IMAGES$1.okinawa,
			IMAGES$1.interiorShoji,
			IMAGES$1.farmhouse
		],
		tags: [
			"House",
			"2K",
			"Freehold"
		],
		extraTags: 0,
		bedrooms: 2,
		floorArea: 134,
		landArea: 159,
		yearBuilt: 1999,
		amenity: "Elementary school nearby",
		description: "Solid family home with a south-facing garden. Needs cosmetic work inside but the structure and roof are sound."
	},
	{
		id: "takamatsu-house-081",
		title: "Two-storey wooden house",
		location: "Takamatsu, Kagawa Prefecture",
		prefecture: "Kagawa",
		regionSlug: "shikoku",
		prefectureSlug: "kagawa",
		categorySlug: "house",
		priceUsd: 74133,
		priceJpy: 1112e4,
		sourceName: "AtHome",
		sourceUrl: "https://www.athome.co.jp/listing/takamatsu-house-081",
		lastCheckedAt: "2026-09-25",
		addedDaysAgo: 11,
		images: [
			IMAGES$1.street,
			IMAGES$1.kyoto,
			IMAGES$1.fusuma,
			IMAGES$1.mountains
		],
		tags: [
			"House",
			"2LDK",
			"Renovation Project"
		],
		extraTags: 0,
		bedrooms: 2,
		floorArea: 135,
		landArea: 160,
		yearBuilt: 2e3,
		amenity: "Hospital — 10 min drive",
		description: "Detached house with parking and storage. Close to daily shops; a straightforward move-in or light renovation project."
	},
	{
		id: "fukuoka-house-082",
		title: "Renovation-ready house",
		location: "Fukuoka, Fukuoka Prefecture",
		prefecture: "Fukuoka",
		regionSlug: "kyushu",
		prefectureSlug: "fukuoka",
		categorySlug: "house",
		priceUsd: 116533,
		priceJpy: 1748e4,
		sourceName: "SUUMO",
		sourceUrl: "https://suumo.jp/listing/fukuoka-house-082",
		lastCheckedAt: "2026-09-24",
		addedDaysAgo: 12,
		images: [
			IMAGES$1.hokkaido,
			IMAGES$1.roof,
			IMAGES$1.interior,
			IMAGES$1.coast
		],
		tags: [
			"House",
			"5DK",
			"Freehold"
		],
		extraTags: 0,
		bedrooms: 5,
		floorArea: 136,
		landArea: 161,
		yearBuilt: 2001,
		amenity: "Mountain outlook",
		description: "Two-storey wooden house with a practical layout and room to renovate. Utilities are connected and the plot sits on a quiet residential street."
	},
	{
		id: "saga-house-083",
		title: "Sunny house with garden",
		location: "Saga, Saga Prefecture",
		prefecture: "Saga",
		regionSlug: "kyushu",
		prefectureSlug: "saga",
		categorySlug: "house",
		priceUsd: 44333,
		priceJpy: 665e4,
		sourceName: "Akiya Bank registry",
		sourceUrl: "https://www.akiya-machiya.com/listing/saga-house-083",
		lastCheckedAt: "2026-09-23",
		addedDaysAgo: 13,
		images: [
			IMAGES$1.okinawa,
			IMAGES$1.garden,
			IMAGES$1.village,
			IMAGES$1.machiya
		],
		tags: [
			"House",
			"2DK",
			"Renovation Project"
		],
		extraTags: 0,
		bedrooms: 2,
		floorArea: 137,
		landArea: 162,
		yearBuilt: 2002,
		amenity: "Neighborhood association required",
		description: "Solid family home with a south-facing garden. Needs cosmetic work inside but the structure and roof are sound."
	},
	{
		id: "hirado-house-084",
		title: "Corner-lot family home",
		location: "Hirado, Nagasaki Prefecture",
		prefecture: "Nagasaki",
		regionSlug: "kyushu",
		prefectureSlug: "nagasaki",
		categorySlug: "house",
		priceUsd: 86733,
		priceJpy: 1301e4,
		sourceName: "Yahoo! Real Estate",
		sourceUrl: "https://realestate.yahoo.co.jp/listing/hirado-house-084",
		lastCheckedAt: "2026-09-22",
		addedDaysAgo: 14,
		images: [
			IMAGES$1.kyoto,
			IMAGES$1.interiorShoji,
			IMAGES$1.farmhouse,
			IMAGES$1.street
		],
		tags: [
			"House",
			"4K",
			"Freehold"
		],
		extraTags: 0,
		bedrooms: 4,
		floorArea: 138,
		landArea: 163,
		yearBuilt: 2003,
		amenity: "Convenience store — 8 min drive",
		description: "Detached house with parking and storage. Close to daily shops; a straightforward move-in or light renovation project."
	},
	{
		id: "oita-house-085",
		title: "Detached house with parking",
		location: "Oita, Oita Prefecture",
		prefecture: "Oita",
		regionSlug: "kyushu",
		prefectureSlug: "oita",
		categorySlug: "house",
		priceUsd: 14533,
		priceJpy: 218e4,
		sourceName: "AtHome",
		sourceUrl: "https://www.athome.co.jp/listing/oita-house-085",
		lastCheckedAt: "2026-10-05",
		addedDaysAgo: 1,
		images: [
			IMAGES$1.roof,
			IMAGES$1.fusuma,
			IMAGES$1.mountains,
			IMAGES$1.hokkaido
		],
		tags: [
			"House",
			"1K",
			"Renovation Project"
		],
		extraTags: 0,
		bedrooms: 1,
		floorArea: 139,
		landArea: 164,
		yearBuilt: 2004,
		amenity: "Station — 15 min walk",
		description: "Two-storey wooden house with a practical layout and room to renovate. Utilities are connected and the plot sits on a quiet residential street."
	},
	{
		id: "kagoshima-house-086",
		title: "Family home on a quiet lane",
		location: "Kagoshima, Kagoshima Prefecture",
		prefecture: "Kagoshima",
		regionSlug: "kyushu",
		prefectureSlug: "kagoshima",
		categorySlug: "house",
		priceUsd: 56933,
		priceJpy: 854e4,
		sourceName: "SUUMO",
		sourceUrl: "https://suumo.jp/listing/kagoshima-house-086",
		lastCheckedAt: "2026-10-04",
		addedDaysAgo: 2,
		images: [
			IMAGES$1.garden,
			IMAGES$1.interior,
			IMAGES$1.coast,
			IMAGES$1.okinawa
		],
		tags: [
			"House",
			"1LDK",
			"Freehold"
		],
		extraTags: 0,
		bedrooms: 1,
		floorArea: 140,
		landArea: 165,
		yearBuilt: 2005,
		amenity: "Quiet residential street",
		description: "Solid family home with a south-facing garden. Needs cosmetic work inside but the structure and roof are sound."
	},
	{
		id: "ishigaki-house-087",
		title: "Two-storey wooden house",
		location: "Ishigaki, Okinawa",
		prefecture: "Okinawa",
		regionSlug: "okinawa",
		prefectureSlug: "okinawa",
		categorySlug: "house",
		priceUsd: 99333,
		priceJpy: 149e5,
		sourceName: "Akiya Bank registry",
		sourceUrl: "https://www.akiya-machiya.com/listing/ishigaki-house-087",
		lastCheckedAt: "2026-10-03",
		addedDaysAgo: 3,
		images: [
			IMAGES$1.interiorShoji,
			IMAGES$1.village,
			IMAGES$1.machiya,
			IMAGES$1.kyoto
		],
		tags: [
			"House",
			"4DK",
			"Renovation Project"
		],
		extraTags: 0,
		bedrooms: 4,
		floorArea: 141,
		landArea: 166,
		yearBuilt: 2006,
		amenity: "Parking for 3 cars",
		description: "Detached house with parking and storage. Close to daily shops; a straightforward move-in or light renovation project."
	},
	{
		id: "hakodate-house-088",
		title: "Renovation-ready house",
		location: "Hakodate, Hokkaido",
		prefecture: "Hokkaido",
		regionSlug: "hokkaido",
		prefectureSlug: "hokkaido",
		categorySlug: "house",
		priceUsd: 27133,
		priceJpy: 407e4,
		sourceName: "Yahoo! Real Estate",
		sourceUrl: "https://realestate.yahoo.co.jp/listing/hakodate-house-088",
		lastCheckedAt: "2026-10-02",
		addedDaysAgo: 4,
		images: [
			IMAGES$1.fusuma,
			IMAGES$1.farmhouse,
			IMAGES$1.street,
			IMAGES$1.roof
		],
		tags: [
			"House",
			"1DK",
			"Freehold"
		],
		extraTags: 0,
		bedrooms: 1,
		floorArea: 142,
		landArea: 167,
		yearBuilt: 2007,
		amenity: "Bus stop — 4 min walk",
		description: "Two-storey wooden house with a practical layout and room to renovate. Utilities are connected and the plot sits on a quiet residential street."
	},
	{
		id: "aomori-house-089",
		title: "Sunny house with garden",
		location: "Aomori, Aomori Prefecture",
		prefecture: "Aomori",
		regionSlug: "tohoku",
		prefectureSlug: "aomori",
		categorySlug: "house",
		priceUsd: 69533,
		priceJpy: 1043e4,
		sourceName: "AtHome",
		sourceUrl: "https://www.athome.co.jp/listing/aomori-house-089",
		lastCheckedAt: "2026-10-01",
		addedDaysAgo: 5,
		images: [
			IMAGES$1.interior,
			IMAGES$1.mountains,
			IMAGES$1.hokkaido,
			IMAGES$1.garden
		],
		tags: [
			"House",
			"3K",
			"Renovation Project"
		],
		extraTags: 0,
		bedrooms: 3,
		floorArea: 143,
		landArea: 168,
		yearBuilt: 2008,
		amenity: "Sea view nearby",
		description: "Solid family home with a south-facing garden. Needs cosmetic work inside but the structure and roof are sound."
	},
	{
		id: "miyako-house-090",
		title: "Corner-lot family home",
		location: "Miyako, Iwate Prefecture",
		prefecture: "Iwate",
		regionSlug: "tohoku",
		prefectureSlug: "iwate",
		categorySlug: "house",
		priceUsd: 112e3,
		priceJpy: 168e5,
		sourceName: "SUUMO",
		sourceUrl: "https://suumo.jp/listing/miyako-house-090",
		lastCheckedAt: "2026-09-30",
		addedDaysAgo: 6,
		images: [
			IMAGES$1.village,
			IMAGES$1.coast,
			IMAGES$1.okinawa,
			IMAGES$1.interiorShoji
		],
		tags: [
			"House",
			"5DK",
			"Freehold"
		],
		extraTags: 0,
		bedrooms: 5,
		floorArea: 144,
		landArea: 169,
		yearBuilt: 2009,
		amenity: "Garden and storage shed",
		description: "Detached house with parking and storage. Close to daily shops; a straightforward move-in or light renovation project."
	},
	{
		id: "akita-farmhouse-091",
		title: "Countryside farmhouse",
		location: "Akita, Akita Prefecture",
		prefecture: "Akita",
		regionSlug: "tohoku",
		prefectureSlug: "akita",
		categorySlug: "farmhouse",
		priceUsd: 18333,
		priceJpy: 275e4,
		sourceName: "Akiya Bank registry",
		sourceUrl: "https://www.akiya-machiya.com/listing/akita-farmhouse-091",
		lastCheckedAt: "2026-09-29",
		addedDaysAgo: 7,
		images: [
			IMAGES$1.farmhouse,
			IMAGES$1.machiya,
			IMAGES$1.kyoto,
			IMAGES$1.fusuma
		],
		tags: [
			"Farmhouse",
			"1LDK",
			"Rural"
		],
		extraTags: 0,
		bedrooms: 1,
		floorArea: 145,
		landArea: 290,
		yearBuilt: 1920,
		amenity: "Convenience store — 5 min walk",
		description: "Rural farmhouse with outdoor space for gardening. Includes a shed; farmland parcels may need separate approval."
	},
	{
		id: "tsuruoka-farmhouse-092",
		title: "Farmhouse overlooking rice fields",
		location: "Tsuruoka, Yamagata Prefecture",
		prefecture: "Yamagata",
		regionSlug: "tohoku",
		prefectureSlug: "yamagata",
		categorySlug: "farmhouse",
		priceUsd: 36867,
		priceJpy: 553e4,
		sourceName: "Yahoo! Real Estate",
		sourceUrl: "https://realestate.yahoo.co.jp/listing/tsuruoka-farmhouse-092",
		lastCheckedAt: "2026-09-28",
		addedDaysAgo: 8,
		images: [
			IMAGES$1.mountains,
			IMAGES$1.street,
			IMAGES$1.roof,
			IMAGES$1.interior
		],
		tags: [
			"Farmhouse",
			"3DK",
			"Farmland"
		],
		extraTags: 0,
		bedrooms: 3,
		floorArea: 146,
		landArea: 291,
		yearBuilt: 1921,
		amenity: "Station — 10 min walk",
		description: "Countryside home with views over fields. Quiet setting with room for vehicles and outdoor work."
	},
	{
		id: "mito-farmhouse-093",
		title: "Farmhouse with attached land",
		location: "Mito, Ibaraki Prefecture",
		prefecture: "Ibaraki",
		regionSlug: "kanto",
		prefectureSlug: "ibaraki",
		categorySlug: "farmhouse",
		priceUsd: 5333,
		priceJpy: 8e5,
		sourceName: "AtHome",
		sourceUrl: "https://www.athome.co.jp/listing/mito-farmhouse-093",
		lastCheckedAt: "2026-09-27",
		addedDaysAgo: 9,
		images: [
			IMAGES$1.coast,
			IMAGES$1.hokkaido,
			IMAGES$1.garden,
			IMAGES$1.village
		],
		tags: [
			"Farmhouse",
			"5DK",
			"Rural"
		],
		extraTags: 0,
		bedrooms: 5,
		floorArea: 147,
		landArea: 292,
		yearBuilt: 1922,
		amenity: "Supermarket — 6 min drive",
		description: "Farmhouse plot with barn and vegetable beds. Ideal for buyers seeking space and a slower pace."
	},
	{
		id: "nikko-farmhouse-094",
		title: "Rural farmhouse and barn",
		location: "Nikko, Tochigi Prefecture",
		prefecture: "Tochigi",
		regionSlug: "kanto",
		prefectureSlug: "tochigi",
		categorySlug: "farmhouse",
		priceUsd: 23867,
		priceJpy: 358e4,
		sourceName: "SUUMO",
		sourceUrl: "https://suumo.jp/listing/nikko-farmhouse-094",
		lastCheckedAt: "2026-09-26",
		addedDaysAgo: 10,
		images: [
			IMAGES$1.machiya,
			IMAGES$1.okinawa,
			IMAGES$1.interiorShoji,
			IMAGES$1.farmhouse
		],
		tags: [
			"Farmhouse",
			"2K",
			"Farmland"
		],
		extraTags: 0,
		bedrooms: 2,
		floorArea: 148,
		landArea: 293,
		yearBuilt: 1923,
		amenity: "Parking for 2 cars",
		description: "Rural farmhouse with outdoor space for gardening. Includes a shed; farmland parcels may need separate approval."
	},
	{
		id: "kawagoe-farmhouse-095",
		title: "Countryside farmhouse",
		location: "Kawagoe, Saitama Prefecture",
		prefecture: "Saitama",
		regionSlug: "kanto",
		prefectureSlug: "saitama",
		categorySlug: "farmhouse",
		priceUsd: 42333,
		priceJpy: 635e4,
		sourceName: "Akiya Bank registry",
		sourceUrl: "https://www.akiya-machiya.com/listing/kawagoe-farmhouse-095",
		lastCheckedAt: "2026-09-25",
		addedDaysAgo: 11,
		images: [
			IMAGES$1.street,
			IMAGES$1.kyoto,
			IMAGES$1.fusuma,
			IMAGES$1.mountains
		],
		tags: [
			"Farmhouse",
			"2LDK",
			"Rural"
		],
		extraTags: 0,
		bedrooms: 2,
		floorArea: 149,
		landArea: 294,
		yearBuilt: 1924,
		amenity: "Elementary school nearby",
		description: "Countryside home with views over fields. Quiet setting with room for vehicles and outdoor work."
	},
	{
		id: "katsuura-farmhouse-096",
		title: "Farmhouse overlooking rice fields",
		location: "Katsuura, Chiba Prefecture",
		prefecture: "Chiba",
		regionSlug: "kanto",
		prefectureSlug: "chiba",
		categorySlug: "farmhouse",
		priceUsd: 10867,
		priceJpy: 163e4,
		sourceName: "Yahoo! Real Estate",
		sourceUrl: "https://realestate.yahoo.co.jp/listing/katsuura-farmhouse-096",
		lastCheckedAt: "2026-09-24",
		addedDaysAgo: 12,
		images: [
			IMAGES$1.hokkaido,
			IMAGES$1.roof,
			IMAGES$1.interior,
			IMAGES$1.coast
		],
		tags: [
			"Farmhouse",
			"5DK",
			"Farmland"
		],
		extraTags: 0,
		bedrooms: 5,
		floorArea: 150,
		landArea: 295,
		yearBuilt: 1925,
		amenity: "Hospital — 10 min drive",
		description: "Farmhouse plot with barn and vegetable beds. Ideal for buyers seeking space and a slower pace."
	},
	{
		id: "yokohama-farmhouse-097",
		title: "Farmhouse with attached land",
		location: "Yokohama, Kanagawa Prefecture",
		prefecture: "Kanagawa",
		regionSlug: "kanto",
		prefectureSlug: "kanagawa",
		categorySlug: "farmhouse",
		priceUsd: 29333,
		priceJpy: 44e5,
		sourceName: "AtHome",
		sourceUrl: "https://www.athome.co.jp/listing/yokohama-farmhouse-097",
		lastCheckedAt: "2026-09-23",
		addedDaysAgo: 13,
		images: [
			IMAGES$1.okinawa,
			IMAGES$1.garden,
			IMAGES$1.village,
			IMAGES$1.machiya
		],
		tags: [
			"Farmhouse",
			"2DK",
			"Rural"
		],
		extraTags: 0,
		bedrooms: 2,
		floorArea: 151,
		landArea: 296,
		yearBuilt: 1926,
		amenity: "Mountain outlook",
		description: "Rural farmhouse with outdoor space for gardening. Includes a shed; farmland parcels may need separate approval."
	},
	{
		id: "niigata-farmhouse-098",
		title: "Rural farmhouse and barn",
		location: "Niigata, Niigata Prefecture",
		prefecture: "Niigata",
		regionSlug: "hokuriku",
		prefectureSlug: "niigata",
		categorySlug: "farmhouse",
		priceUsd: 47867,
		priceJpy: 718e4,
		sourceName: "SUUMO",
		sourceUrl: "https://suumo.jp/listing/niigata-farmhouse-098",
		lastCheckedAt: "2026-09-22",
		addedDaysAgo: 14,
		images: [
			IMAGES$1.kyoto,
			IMAGES$1.interiorShoji,
			IMAGES$1.farmhouse,
			IMAGES$1.street
		],
		tags: [
			"Farmhouse",
			"4K",
			"Farmland"
		],
		extraTags: 0,
		bedrooms: 4,
		floorArea: 152,
		landArea: 297,
		yearBuilt: 1927,
		amenity: "Neighborhood association required",
		description: "Countryside home with views over fields. Quiet setting with room for vehicles and outdoor work."
	},
	{
		id: "toyama-farmhouse-099",
		title: "Countryside farmhouse",
		location: "Toyama, Toyama Prefecture",
		prefecture: "Toyama",
		regionSlug: "hokuriku",
		prefectureSlug: "toyama",
		categorySlug: "farmhouse",
		priceUsd: 16333,
		priceJpy: 245e4,
		sourceName: "Akiya Bank registry",
		sourceUrl: "https://www.akiya-machiya.com/listing/toyama-farmhouse-099",
		lastCheckedAt: "2026-10-05",
		addedDaysAgo: 1,
		images: [
			IMAGES$1.roof,
			IMAGES$1.fusuma,
			IMAGES$1.mountains,
			IMAGES$1.hokkaido
		],
		tags: [
			"Farmhouse",
			"1K",
			"Rural"
		],
		extraTags: 0,
		bedrooms: 1,
		floorArea: 153,
		landArea: 298,
		yearBuilt: 1928,
		amenity: "Convenience store — 8 min drive",
		description: "Farmhouse plot with barn and vegetable beds. Ideal for buyers seeking space and a slower pace."
	},
	{
		id: "kofu-farmhouse-100",
		title: "Farmhouse overlooking rice fields",
		location: "Kofu, Yamanashi Prefecture",
		prefecture: "Yamanashi",
		regionSlug: "chubu",
		prefectureSlug: "yamanashi",
		categorySlug: "farmhouse",
		priceUsd: 34867,
		priceJpy: 523e4,
		sourceName: "Yahoo! Real Estate",
		sourceUrl: "https://realestate.yahoo.co.jp/listing/kofu-farmhouse-100",
		lastCheckedAt: "2026-10-04",
		addedDaysAgo: 2,
		images: [
			IMAGES$1.garden,
			IMAGES$1.interior,
			IMAGES$1.coast,
			IMAGES$1.okinawa
		],
		tags: [
			"Farmhouse",
			"1LDK",
			"Farmland"
		],
		extraTags: 0,
		bedrooms: 1,
		floorArea: 154,
		landArea: 299,
		yearBuilt: 1929,
		amenity: "Station — 15 min walk",
		description: "Rural farmhouse with outdoor space for gardening. Includes a shed; farmland parcels may need separate approval."
	},
	{
		id: "matsumoto-farmhouse-101",
		title: "Farmhouse with attached land",
		location: "Matsumoto, Nagano Prefecture",
		prefecture: "Nagano",
		regionSlug: "chubu",
		prefectureSlug: "nagano",
		categorySlug: "farmhouse",
		priceUsd: 3333,
		priceJpy: 5e5,
		sourceName: "AtHome",
		sourceUrl: "https://www.athome.co.jp/listing/matsumoto-farmhouse-101",
		lastCheckedAt: "2026-10-03",
		addedDaysAgo: 3,
		images: [
			IMAGES$1.interiorShoji,
			IMAGES$1.village,
			IMAGES$1.machiya,
			IMAGES$1.kyoto
		],
		tags: [
			"Farmhouse",
			"4DK",
			"Rural"
		],
		extraTags: 0,
		bedrooms: 4,
		floorArea: 155,
		landArea: 300,
		yearBuilt: 1930,
		amenity: "Quiet residential street",
		description: "Countryside home with views over fields. Quiet setting with room for vehicles and outdoor work."
	},
	{
		id: "takayama-farmhouse-102",
		title: "Rural farmhouse and barn",
		location: "Takayama, Gifu Prefecture",
		prefecture: "Gifu",
		regionSlug: "chubu",
		prefectureSlug: "gifu",
		categorySlug: "farmhouse",
		priceUsd: 21867,
		priceJpy: 328e4,
		sourceName: "SUUMO",
		sourceUrl: "https://suumo.jp/listing/takayama-farmhouse-102",
		lastCheckedAt: "2026-10-02",
		addedDaysAgo: 4,
		images: [
			IMAGES$1.fusuma,
			IMAGES$1.farmhouse,
			IMAGES$1.street,
			IMAGES$1.roof
		],
		tags: [
			"Farmhouse",
			"1DK",
			"Farmland"
		],
		extraTags: 0,
		bedrooms: 1,
		floorArea: 156,
		landArea: 301,
		yearBuilt: 1931,
		amenity: "Parking for 3 cars",
		description: "Farmhouse plot with barn and vegetable beds. Ideal for buyers seeking space and a slower pace."
	},
	{
		id: "hamamatsu-farmhouse-103",
		title: "Countryside farmhouse",
		location: "Hamamatsu, Shizuoka Prefecture",
		prefecture: "Shizuoka",
		regionSlug: "chubu",
		prefectureSlug: "shizuoka",
		categorySlug: "farmhouse",
		priceUsd: 40333,
		priceJpy: 605e4,
		sourceName: "Akiya Bank registry",
		sourceUrl: "https://www.akiya-machiya.com/listing/hamamatsu-farmhouse-103",
		lastCheckedAt: "2026-10-01",
		addedDaysAgo: 5,
		images: [
			IMAGES$1.interior,
			IMAGES$1.mountains,
			IMAGES$1.hokkaido,
			IMAGES$1.garden
		],
		tags: [
			"Farmhouse",
			"3K",
			"Rural"
		],
		extraTags: 0,
		bedrooms: 3,
		floorArea: 157,
		landArea: 302,
		yearBuilt: 1932,
		amenity: "Bus stop — 4 min walk",
		description: "Rural farmhouse with outdoor space for gardening. Includes a shed; farmland parcels may need separate approval."
	},
	{
		id: "tsu-farmhouse-104",
		title: "Farmhouse overlooking rice fields",
		location: "Tsu, Mie Prefecture",
		prefecture: "Mie",
		regionSlug: "kansai",
		prefectureSlug: "mie",
		categorySlug: "farmhouse",
		priceUsd: 8867,
		priceJpy: 133e4,
		sourceName: "Yahoo! Real Estate",
		sourceUrl: "https://realestate.yahoo.co.jp/listing/tsu-farmhouse-104",
		lastCheckedAt: "2026-09-30",
		addedDaysAgo: 6,
		images: [
			IMAGES$1.village,
			IMAGES$1.coast,
			IMAGES$1.okinawa,
			IMAGES$1.interiorShoji
		],
		tags: [
			"Farmhouse",
			"5DK",
			"Farmland"
		],
		extraTags: 0,
		bedrooms: 5,
		floorArea: 158,
		landArea: 303,
		yearBuilt: 1933,
		amenity: "Sea view nearby",
		description: "Countryside home with views over fields. Quiet setting with room for vehicles and outdoor work."
	},
	{
		id: "kyoto-farmhouse-105",
		title: "Farmhouse with attached land",
		location: "Kyoto, Kyoto Prefecture",
		prefecture: "Kyoto",
		regionSlug: "kansai",
		prefectureSlug: "kyoto",
		categorySlug: "farmhouse",
		priceUsd: 27333,
		priceJpy: 41e5,
		sourceName: "AtHome",
		sourceUrl: "https://www.athome.co.jp/listing/kyoto-farmhouse-105",
		lastCheckedAt: "2026-09-29",
		addedDaysAgo: 7,
		images: [
			IMAGES$1.farmhouse,
			IMAGES$1.machiya,
			IMAGES$1.kyoto,
			IMAGES$1.fusuma
		],
		tags: [
			"Farmhouse",
			"1LDK",
			"Rural"
		],
		extraTags: 0,
		bedrooms: 1,
		floorArea: 159,
		landArea: 304,
		yearBuilt: 1934,
		amenity: "Garden and storage shed",
		description: "Farmhouse plot with barn and vegetable beds. Ideal for buyers seeking space and a slower pace."
	},
	{
		id: "izumisano-farmhouse-106",
		title: "Rural farmhouse and barn",
		location: "Izumisano, Osaka Prefecture",
		prefecture: "Osaka",
		regionSlug: "kansai",
		prefectureSlug: "osaka",
		categorySlug: "farmhouse",
		priceUsd: 45867,
		priceJpy: 688e4,
		sourceName: "SUUMO",
		sourceUrl: "https://suumo.jp/listing/izumisano-farmhouse-106",
		lastCheckedAt: "2026-09-28",
		addedDaysAgo: 8,
		images: [
			IMAGES$1.mountains,
			IMAGES$1.street,
			IMAGES$1.roof,
			IMAGES$1.interior
		],
		tags: [
			"Farmhouse",
			"3DK",
			"Farmland"
		],
		extraTags: 0,
		bedrooms: 3,
		floorArea: 160,
		landArea: 305,
		yearBuilt: 1935,
		amenity: "Convenience store — 5 min walk",
		description: "Rural farmhouse with outdoor space for gardening. Includes a shed; farmland parcels may need separate approval."
	},
	{
		id: "nara-farmhouse-107",
		title: "Countryside farmhouse",
		location: "Nara, Nara Prefecture",
		prefecture: "Nara",
		regionSlug: "kansai",
		prefectureSlug: "nara",
		categorySlug: "farmhouse",
		priceUsd: 14333,
		priceJpy: 215e4,
		sourceName: "Akiya Bank registry",
		sourceUrl: "https://www.akiya-machiya.com/listing/nara-farmhouse-107",
		lastCheckedAt: "2026-09-27",
		addedDaysAgo: 9,
		images: [
			IMAGES$1.coast,
			IMAGES$1.hokkaido,
			IMAGES$1.garden,
			IMAGES$1.village
		],
		tags: [
			"Farmhouse",
			"5DK",
			"Rural"
		],
		extraTags: 0,
		bedrooms: 5,
		floorArea: 161,
		landArea: 306,
		yearBuilt: 1936,
		amenity: "Station — 10 min walk",
		description: "Countryside home with views over fields. Quiet setting with room for vehicles and outdoor work."
	},
	{
		id: "matsue-farmhouse-108",
		title: "Farmhouse overlooking rice fields",
		location: "Matsue, Shimane Prefecture",
		prefecture: "Shimane",
		regionSlug: "chugoku",
		prefectureSlug: "shimane",
		categorySlug: "farmhouse",
		priceUsd: 32867,
		priceJpy: 493e4,
		sourceName: "Yahoo! Real Estate",
		sourceUrl: "https://realestate.yahoo.co.jp/listing/matsue-farmhouse-108",
		lastCheckedAt: "2026-09-26",
		addedDaysAgo: 10,
		images: [
			IMAGES$1.machiya,
			IMAGES$1.okinawa,
			IMAGES$1.interiorShoji,
			IMAGES$1.farmhouse
		],
		tags: [
			"Farmhouse",
			"2K",
			"Farmland"
		],
		extraTags: 0,
		bedrooms: 2,
		floorArea: 162,
		landArea: 307,
		yearBuilt: 1937,
		amenity: "Supermarket — 6 min drive",
		description: "Farmhouse plot with barn and vegetable beds. Ideal for buyers seeking space and a slower pace."
	},
	{
		id: "hiroshima-farmhouse-109",
		title: "Farmhouse with attached land",
		location: "Hiroshima, Hiroshima Prefecture",
		prefecture: "Hiroshima",
		regionSlug: "chugoku",
		prefectureSlug: "hiroshima",
		categorySlug: "farmhouse",
		priceUsd: 51333,
		priceJpy: 77e5,
		sourceName: "AtHome",
		sourceUrl: "https://www.athome.co.jp/listing/hiroshima-farmhouse-109",
		lastCheckedAt: "2026-09-25",
		addedDaysAgo: 11,
		images: [
			IMAGES$1.street,
			IMAGES$1.kyoto,
			IMAGES$1.fusuma,
			IMAGES$1.mountains
		],
		tags: [
			"Farmhouse",
			"2LDK",
			"Rural"
		],
		extraTags: 0,
		bedrooms: 2,
		floorArea: 163,
		landArea: 308,
		yearBuilt: 1938,
		amenity: "Parking for 2 cars",
		description: "Rural farmhouse with outdoor space for gardening. Includes a shed; farmland parcels may need separate approval."
	},
	{
		id: "tokushima-farmhouse-110",
		title: "Rural farmhouse and barn",
		location: "Tokushima, Tokushima Prefecture",
		prefecture: "Tokushima",
		regionSlug: "shikoku",
		prefectureSlug: "tokushima",
		categorySlug: "farmhouse",
		priceUsd: 19867,
		priceJpy: 298e4,
		sourceName: "SUUMO",
		sourceUrl: "https://suumo.jp/listing/tokushima-farmhouse-110",
		lastCheckedAt: "2026-09-24",
		addedDaysAgo: 12,
		images: [
			IMAGES$1.hokkaido,
			IMAGES$1.roof,
			IMAGES$1.interior,
			IMAGES$1.coast
		],
		tags: [
			"Farmhouse",
			"5DK",
			"Farmland"
		],
		extraTags: 0,
		bedrooms: 5,
		floorArea: 164,
		landArea: 309,
		yearBuilt: 1939,
		amenity: "Elementary school nearby",
		description: "Countryside home with views over fields. Quiet setting with room for vehicles and outdoor work."
	},
	{
		id: "matsuyama-farmhouse-111",
		title: "Countryside farmhouse",
		location: "Matsuyama, Ehime Prefecture",
		prefecture: "Ehime",
		regionSlug: "shikoku",
		prefectureSlug: "ehime",
		categorySlug: "farmhouse",
		priceUsd: 38333,
		priceJpy: 575e4,
		sourceName: "Akiya Bank registry",
		sourceUrl: "https://www.akiya-machiya.com/listing/matsuyama-farmhouse-111",
		lastCheckedAt: "2026-09-23",
		addedDaysAgo: 13,
		images: [
			IMAGES$1.okinawa,
			IMAGES$1.garden,
			IMAGES$1.village,
			IMAGES$1.machiya
		],
		tags: [
			"Farmhouse",
			"2DK",
			"Rural"
		],
		extraTags: 0,
		bedrooms: 2,
		floorArea: 165,
		landArea: 310,
		yearBuilt: 1940,
		amenity: "Hospital — 10 min drive",
		description: "Farmhouse plot with barn and vegetable beds. Ideal for buyers seeking space and a slower pace."
	},
	{
		id: "miyawaka-farmhouse-112",
		title: "Farmhouse overlooking rice fields",
		location: "Miyawaka, Fukuoka Prefecture",
		prefecture: "Fukuoka",
		regionSlug: "kyushu",
		prefectureSlug: "fukuoka",
		categorySlug: "farmhouse",
		priceUsd: 6867,
		priceJpy: 103e4,
		sourceName: "Yahoo! Real Estate",
		sourceUrl: "https://realestate.yahoo.co.jp/listing/miyawaka-farmhouse-112",
		lastCheckedAt: "2026-09-22",
		addedDaysAgo: 14,
		images: [
			IMAGES$1.kyoto,
			IMAGES$1.interiorShoji,
			IMAGES$1.farmhouse,
			IMAGES$1.street
		],
		tags: [
			"Farmhouse",
			"4K",
			"Farmland"
		],
		extraTags: 0,
		bedrooms: 4,
		floorArea: 166,
		landArea: 311,
		yearBuilt: 1941,
		amenity: "Mountain outlook",
		description: "Rural farmhouse with outdoor space for gardening. Includes a shed; farmland parcels may need separate approval."
	},
	{
		id: "nagasaki-farmhouse-113",
		title: "Farmhouse with attached land",
		location: "Nagasaki, Nagasaki Prefecture",
		prefecture: "Nagasaki",
		regionSlug: "kyushu",
		prefectureSlug: "nagasaki",
		categorySlug: "farmhouse",
		priceUsd: 25333,
		priceJpy: 38e5,
		sourceName: "AtHome",
		sourceUrl: "https://www.athome.co.jp/listing/nagasaki-farmhouse-113",
		lastCheckedAt: "2026-10-05",
		addedDaysAgo: 1,
		images: [
			IMAGES$1.roof,
			IMAGES$1.fusuma,
			IMAGES$1.mountains,
			IMAGES$1.hokkaido
		],
		tags: [
			"Farmhouse",
			"1K",
			"Rural"
		],
		extraTags: 0,
		bedrooms: 1,
		floorArea: 167,
		landArea: 312,
		yearBuilt: 1942,
		amenity: "Neighborhood association required",
		description: "Countryside home with views over fields. Quiet setting with room for vehicles and outdoor work."
	},
	{
		id: "kumamoto-farmhouse-114",
		title: "Rural farmhouse and barn",
		location: "Kumamoto, Kumamoto Prefecture",
		prefecture: "Kumamoto",
		regionSlug: "kyushu",
		prefectureSlug: "kumamoto",
		categorySlug: "farmhouse",
		priceUsd: 43867,
		priceJpy: 658e4,
		sourceName: "SUUMO",
		sourceUrl: "https://suumo.jp/listing/kumamoto-farmhouse-114",
		lastCheckedAt: "2026-10-04",
		addedDaysAgo: 2,
		images: [
			IMAGES$1.garden,
			IMAGES$1.interior,
			IMAGES$1.coast,
			IMAGES$1.okinawa
		],
		tags: [
			"Farmhouse",
			"1LDK",
			"Farmland"
		],
		extraTags: 0,
		bedrooms: 1,
		floorArea: 168,
		landArea: 313,
		yearBuilt: 1943,
		amenity: "Convenience store — 8 min drive",
		description: "Farmhouse plot with barn and vegetable beds. Ideal for buyers seeking space and a slower pace."
	},
	{
		id: "beppu-farmhouse-115",
		title: "Countryside farmhouse",
		location: "Beppu, Oita Prefecture",
		prefecture: "Oita",
		regionSlug: "kyushu",
		prefectureSlug: "oita",
		categorySlug: "farmhouse",
		priceUsd: 12333,
		priceJpy: 185e4,
		sourceName: "Akiya Bank registry",
		sourceUrl: "https://www.akiya-machiya.com/listing/beppu-farmhouse-115",
		lastCheckedAt: "2026-10-03",
		addedDaysAgo: 3,
		images: [
			IMAGES$1.interiorShoji,
			IMAGES$1.village,
			IMAGES$1.machiya,
			IMAGES$1.kyoto
		],
		tags: [
			"Farmhouse",
			"4DK",
			"Rural"
		],
		extraTags: 0,
		bedrooms: 4,
		floorArea: 169,
		landArea: 314,
		yearBuilt: 1944,
		amenity: "Station — 15 min walk",
		description: "Rural farmhouse with outdoor space for gardening. Includes a shed; farmland parcels may need separate approval."
	},
	{
		id: "minamikyushu-farmhouse-116",
		title: "Farmhouse overlooking rice fields",
		location: "Minamikyushu, Kagoshima Prefecture",
		prefecture: "Kagoshima",
		regionSlug: "kyushu",
		prefectureSlug: "kagoshima",
		categorySlug: "farmhouse",
		priceUsd: 30867,
		priceJpy: 463e4,
		sourceName: "Yahoo! Real Estate",
		sourceUrl: "https://realestate.yahoo.co.jp/listing/minamikyushu-farmhouse-116",
		lastCheckedAt: "2026-10-02",
		addedDaysAgo: 4,
		images: [
			IMAGES$1.fusuma,
			IMAGES$1.farmhouse,
			IMAGES$1.street,
			IMAGES$1.roof
		],
		tags: [
			"Farmhouse",
			"1DK",
			"Farmland"
		],
		extraTags: 0,
		bedrooms: 1,
		floorArea: 170,
		landArea: 315,
		yearBuilt: 1945,
		amenity: "Quiet residential street",
		description: "Countryside home with views over fields. Quiet setting with room for vehicles and outdoor work."
	},
	{
		id: "nago-farmhouse-117",
		title: "Farmhouse with attached land",
		location: "Nago, Okinawa",
		prefecture: "Okinawa",
		regionSlug: "okinawa",
		prefectureSlug: "okinawa",
		categorySlug: "farmhouse",
		priceUsd: 49333,
		priceJpy: 74e5,
		sourceName: "AtHome",
		sourceUrl: "https://www.athome.co.jp/listing/nago-farmhouse-117",
		lastCheckedAt: "2026-10-01",
		addedDaysAgo: 5,
		images: [
			IMAGES$1.interior,
			IMAGES$1.mountains,
			IMAGES$1.hokkaido,
			IMAGES$1.garden
		],
		tags: [
			"Farmhouse",
			"3K",
			"Rural"
		],
		extraTags: 0,
		bedrooms: 3,
		floorArea: 171,
		landArea: 316,
		yearBuilt: 1946,
		amenity: "Parking for 3 cars",
		description: "Farmhouse plot with barn and vegetable beds. Ideal for buyers seeking space and a slower pace."
	},
	{
		id: "obihiro-farmhouse-118",
		title: "Rural farmhouse and barn",
		location: "Obihiro, Hokkaido",
		prefecture: "Hokkaido",
		regionSlug: "hokkaido",
		prefectureSlug: "hokkaido",
		categorySlug: "farmhouse",
		priceUsd: 17867,
		priceJpy: 268e4,
		sourceName: "SUUMO",
		sourceUrl: "https://suumo.jp/listing/obihiro-farmhouse-118",
		lastCheckedAt: "2026-09-30",
		addedDaysAgo: 6,
		images: [
			IMAGES$1.village,
			IMAGES$1.coast,
			IMAGES$1.okinawa,
			IMAGES$1.interiorShoji
		],
		tags: [
			"Farmhouse",
			"5DK",
			"Farmland"
		],
		extraTags: 0,
		bedrooms: 5,
		floorArea: 172,
		landArea: 317,
		yearBuilt: 1947,
		amenity: "Bus stop — 4 min walk",
		description: "Rural farmhouse with outdoor space for gardening. Includes a shed; farmland parcels may need separate approval."
	},
	{
		id: "hirosaki-akiya-bank-119",
		title: "Vacant house programme property",
		location: "Hirosaki, Aomori Prefecture",
		prefecture: "Aomori",
		regionSlug: "tohoku",
		prefectureSlug: "aomori",
		categorySlug: "house",
		priceUsd: 17800,
		priceJpy: 267e4,
		sourceName: "Akiya Bank registry",
		sourceUrl: "https://www.akiya-machiya.com/listing/hirosaki-akiya-bank-119",
		lastCheckedAt: "2026-09-29",
		addedDaysAgo: 7,
		images: [
			IMAGES$1.farmhouse,
			IMAGES$1.machiya,
			IMAGES$1.kyoto,
			IMAGES$1.fusuma
		],
		tags: [
			"Akiya Bank",
			"1LDK",
			"Needs Renovation"
		],
		extraTags: 0,
		bedrooms: 1,
		floorArea: 173,
		landArea: 318,
		yearBuilt: 1948,
		amenity: "Sea view nearby",
		description: "Affordable akiya-bank home needing renovation. Confirm transfer rules and any local grant programmes."
	},
	{
		id: "sendai-akiya-bank-120",
		title: "Local government akiya listing",
		location: "Sendai, Miyagi Prefecture",
		prefecture: "Miyagi",
		regionSlug: "tohoku",
		prefectureSlug: "miyagi",
		categorySlug: "house",
		priceUsd: 1467,
		priceJpy: 22e4,
		sourceName: "Yahoo! Real Estate",
		sourceUrl: "https://realestate.yahoo.co.jp/listing/sendai-akiya-bank-120",
		lastCheckedAt: "2026-09-28",
		addedDaysAgo: 8,
		images: [
			IMAGES$1.mountains,
			IMAGES$1.street,
			IMAGES$1.roof,
			IMAGES$1.interior
		],
		tags: [
			"Akiya Bank",
			"3DK",
			"Needs Renovation"
		],
		extraTags: 0,
		bedrooms: 3,
		floorArea: 174,
		landArea: 319,
		yearBuilt: 1949,
		amenity: "Garden and storage shed",
		description: "Vacant wooden house via the city akiya bank. Bring a contractor for a structural check before offering."
	},
	{
		id: "yokote-akiya-bank-121",
		title: "Municipal vacant-house listing",
		location: "Yokote, Akita Prefecture",
		prefecture: "Akita",
		regionSlug: "tohoku",
		prefectureSlug: "akita",
		categorySlug: "house",
		priceUsd: 11067,
		priceJpy: 166e4,
		sourceName: "AtHome",
		sourceUrl: "https://www.athome.co.jp/listing/yokote-akiya-bank-121",
		lastCheckedAt: "2026-09-27",
		addedDaysAgo: 9,
		images: [
			IMAGES$1.coast,
			IMAGES$1.hokkaido,
			IMAGES$1.garden,
			IMAGES$1.village
		],
		tags: [
			"Akiya Bank",
			"5DK",
			"Needs Renovation"
		],
		extraTags: 0,
		bedrooms: 5,
		floorArea: 175,
		landArea: 320,
		yearBuilt: 1950,
		amenity: "Convenience store — 5 min walk",
		description: "Listed through the municipal vacant-house programme. Expect registration steps and possible residency conditions."
	},
	{
		id: "fukushima-akiya-bank-122",
		title: "Akiya bank wooden home",
		location: "Fukushima, Fukushima Prefecture",
		prefecture: "Fukushima",
		regionSlug: "tohoku",
		prefectureSlug: "fukushima",
		categorySlug: "house",
		priceUsd: 20667,
		priceJpy: 31e5,
		sourceName: "SUUMO",
		sourceUrl: "https://suumo.jp/listing/fukushima-akiya-bank-122",
		lastCheckedAt: "2026-09-26",
		addedDaysAgo: 10,
		images: [
			IMAGES$1.machiya,
			IMAGES$1.okinawa,
			IMAGES$1.interiorShoji,
			IMAGES$1.farmhouse
		],
		tags: [
			"Akiya Bank",
			"2K",
			"Needs Renovation"
		],
		extraTags: 0,
		bedrooms: 2,
		floorArea: 176,
		landArea: 321,
		yearBuilt: 1951,
		amenity: "Station — 10 min walk",
		description: "Affordable akiya-bank home needing renovation. Confirm transfer rules and any local grant programmes."
	},
	{
		id: "hitachi-akiya-bank-123",
		title: "Vacant house programme property",
		location: "Hitachi, Ibaraki Prefecture",
		prefecture: "Ibaraki",
		regionSlug: "kanto",
		prefectureSlug: "ibaraki",
		categorySlug: "house",
		priceUsd: 4333,
		priceJpy: 65e4,
		sourceName: "Akiya Bank registry",
		sourceUrl: "https://www.akiya-machiya.com/listing/hitachi-akiya-bank-123",
		lastCheckedAt: "2026-09-25",
		addedDaysAgo: 11,
		images: [
			IMAGES$1.street,
			IMAGES$1.kyoto,
			IMAGES$1.fusuma,
			IMAGES$1.mountains
		],
		tags: [
			"Akiya Bank",
			"2LDK",
			"Needs Renovation"
		],
		extraTags: 0,
		bedrooms: 2,
		floorArea: 177,
		landArea: 322,
		yearBuilt: 1952,
		amenity: "Supermarket — 6 min drive",
		description: "Vacant wooden house via the city akiya bank. Bring a contractor for a structural check before offering."
	},
	{
		id: "maebashi-akiya-bank-124",
		title: "Local government akiya listing",
		location: "Maebashi, Gunma Prefecture",
		prefecture: "Gunma",
		regionSlug: "kanto",
		prefectureSlug: "gunma",
		categorySlug: "house",
		priceUsd: 13933,
		priceJpy: 209e4,
		sourceName: "Yahoo! Real Estate",
		sourceUrl: "https://realestate.yahoo.co.jp/listing/maebashi-akiya-bank-124",
		lastCheckedAt: "2026-09-24",
		addedDaysAgo: 12,
		images: [
			IMAGES$1.hokkaido,
			IMAGES$1.roof,
			IMAGES$1.interior,
			IMAGES$1.coast
		],
		tags: [
			"Akiya Bank",
			"5DK",
			"Needs Renovation"
		],
		extraTags: 0,
		bedrooms: 5,
		floorArea: 178,
		landArea: 323,
		yearBuilt: 1953,
		amenity: "Parking for 2 cars",
		description: "Listed through the municipal vacant-house programme. Expect registration steps and possible residency conditions."
	},
	{
		id: "kumagaya-akiya-bank-125",
		title: "Municipal vacant-house listing",
		location: "Kumagaya, Saitama Prefecture",
		prefecture: "Saitama",
		regionSlug: "kanto",
		prefectureSlug: "saitama",
		categorySlug: "house",
		priceUsd: 23533,
		priceJpy: 353e4,
		sourceName: "AtHome",
		sourceUrl: "https://www.athome.co.jp/listing/kumagaya-akiya-bank-125",
		lastCheckedAt: "2026-09-23",
		addedDaysAgo: 13,
		images: [
			IMAGES$1.okinawa,
			IMAGES$1.garden,
			IMAGES$1.village,
			IMAGES$1.machiya
		],
		tags: [
			"Akiya Bank",
			"2DK",
			"Needs Renovation"
		],
		extraTags: 0,
		bedrooms: 2,
		floorArea: 179,
		landArea: 324,
		yearBuilt: 1954,
		amenity: "Elementary school nearby",
		description: "Affordable akiya-bank home needing renovation. Confirm transfer rules and any local grant programmes."
	},
	{
		id: "hachioji-akiya-bank-126",
		title: "Akiya bank wooden home",
		location: "Hachioji, Tokyo Prefecture",
		prefecture: "Tokyo",
		regionSlug: "kanto",
		prefectureSlug: "tokyo",
		categorySlug: "house",
		priceUsd: 7200,
		priceJpy: 108e4,
		sourceName: "SUUMO",
		sourceUrl: "https://suumo.jp/listing/hachioji-akiya-bank-126",
		lastCheckedAt: "2026-09-22",
		addedDaysAgo: 14,
		images: [
			IMAGES$1.kyoto,
			IMAGES$1.interiorShoji,
			IMAGES$1.farmhouse,
			IMAGES$1.street
		],
		tags: [
			"Akiya Bank",
			"4K",
			"Needs Renovation"
		],
		extraTags: 0,
		bedrooms: 4,
		floorArea: 180,
		landArea: 325,
		yearBuilt: 1955,
		amenity: "Hospital — 10 min drive",
		description: "Vacant wooden house via the city akiya bank. Bring a contractor for a structural check before offering."
	},
	{
		id: "odawara-akiya-bank-127",
		title: "Vacant house programme property",
		location: "Odawara, Kanagawa Prefecture",
		prefecture: "Kanagawa",
		regionSlug: "kanto",
		prefectureSlug: "kanagawa",
		categorySlug: "house",
		priceUsd: 16800,
		priceJpy: 252e4,
		sourceName: "Akiya Bank registry",
		sourceUrl: "https://www.akiya-machiya.com/listing/odawara-akiya-bank-127",
		lastCheckedAt: "2026-10-05",
		addedDaysAgo: 1,
		images: [
			IMAGES$1.roof,
			IMAGES$1.fusuma,
			IMAGES$1.mountains,
			IMAGES$1.hokkaido
		],
		tags: [
			"Akiya Bank",
			"1K",
			"Needs Renovation"
		],
		extraTags: 0,
		bedrooms: 1,
		floorArea: 181,
		landArea: 326,
		yearBuilt: 1956,
		amenity: "Mountain outlook",
		description: "Listed through the municipal vacant-house programme. Expect registration steps and possible residency conditions."
	},
	{
		id: "joetsu-akiya-bank-128",
		title: "Local government akiya listing",
		location: "Joetsu, Niigata Prefecture",
		prefecture: "Niigata",
		regionSlug: "hokuriku",
		prefectureSlug: "niigata",
		categorySlug: "house",
		priceUsd: 26400,
		priceJpy: 396e4,
		sourceName: "Yahoo! Real Estate",
		sourceUrl: "https://realestate.yahoo.co.jp/listing/joetsu-akiya-bank-128",
		lastCheckedAt: "2026-10-04",
		addedDaysAgo: 2,
		images: [
			IMAGES$1.garden,
			IMAGES$1.interior,
			IMAGES$1.coast,
			IMAGES$1.okinawa
		],
		tags: [
			"Akiya Bank",
			"1LDK",
			"Needs Renovation"
		],
		extraTags: 0,
		bedrooms: 1,
		floorArea: 182,
		landArea: 327,
		yearBuilt: 1957,
		amenity: "Neighborhood association required",
		description: "Affordable akiya-bank home needing renovation. Confirm transfer rules and any local grant programmes."
	},
	{
		id: "kanazawa-akiya-bank-129",
		title: "Municipal vacant-house listing",
		location: "Kanazawa, Ishikawa Prefecture",
		prefecture: "Ishikawa",
		regionSlug: "hokuriku",
		prefectureSlug: "ishikawa",
		categorySlug: "house",
		priceUsd: 1e4,
		priceJpy: 15e5,
		sourceName: "AtHome",
		sourceUrl: "https://www.athome.co.jp/listing/kanazawa-akiya-bank-129",
		lastCheckedAt: "2026-10-03",
		addedDaysAgo: 3,
		images: [
			IMAGES$1.interiorShoji,
			IMAGES$1.village,
			IMAGES$1.machiya,
			IMAGES$1.kyoto
		],
		tags: [
			"Akiya Bank",
			"4DK",
			"Needs Renovation"
		],
		extraTags: 0,
		bedrooms: 4,
		floorArea: 183,
		landArea: 328,
		yearBuilt: 1958,
		amenity: "Convenience store — 8 min drive",
		description: "Vacant wooden house via the city akiya bank. Bring a contractor for a structural check before offering."
	},
	{
		id: "fujiyoshida-akiya-bank-130",
		title: "Akiya bank wooden home",
		location: "Fujiyoshida, Yamanashi Prefecture",
		prefecture: "Yamanashi",
		regionSlug: "chubu",
		prefectureSlug: "yamanashi",
		categorySlug: "house",
		priceUsd: 19667,
		priceJpy: 295e4,
		sourceName: "SUUMO",
		sourceUrl: "https://suumo.jp/listing/fujiyoshida-akiya-bank-130",
		lastCheckedAt: "2026-10-02",
		addedDaysAgo: 4,
		images: [
			IMAGES$1.fusuma,
			IMAGES$1.farmhouse,
			IMAGES$1.street,
			IMAGES$1.roof
		],
		tags: [
			"Akiya Bank",
			"1DK",
			"Needs Renovation"
		],
		extraTags: 0,
		bedrooms: 1,
		floorArea: 184,
		landArea: 329,
		yearBuilt: 1959,
		amenity: "Station — 15 min walk",
		description: "Listed through the municipal vacant-house programme. Expect registration steps and possible residency conditions."
	},
	{
		id: "shiojiri-akiya-bank-131",
		title: "Vacant house programme property",
		location: "Shiojiri, Nagano Prefecture",
		prefecture: "Nagano",
		regionSlug: "chubu",
		prefectureSlug: "nagano",
		categorySlug: "house",
		priceUsd: 3267,
		priceJpy: 49e4,
		sourceName: "Akiya Bank registry",
		sourceUrl: "https://www.akiya-machiya.com/listing/shiojiri-akiya-bank-131",
		lastCheckedAt: "2026-10-01",
		addedDaysAgo: 5,
		images: [
			IMAGES$1.interior,
			IMAGES$1.mountains,
			IMAGES$1.hokkaido,
			IMAGES$1.garden
		],
		tags: [
			"Akiya Bank",
			"3K",
			"Needs Renovation"
		],
		extraTags: 0,
		bedrooms: 3,
		floorArea: 185,
		landArea: 330,
		yearBuilt: 1960,
		amenity: "Quiet residential street",
		description: "Affordable akiya-bank home needing renovation. Confirm transfer rules and any local grant programmes."
	},
	{
		id: "shizuoka-akiya-bank-132",
		title: "Local government akiya listing",
		location: "Shizuoka, Shizuoka Prefecture",
		prefecture: "Shizuoka",
		regionSlug: "chubu",
		prefectureSlug: "shizuoka",
		categorySlug: "house",
		priceUsd: 12867,
		priceJpy: 193e4,
		sourceName: "Yahoo! Real Estate",
		sourceUrl: "https://realestate.yahoo.co.jp/listing/shizuoka-akiya-bank-132",
		lastCheckedAt: "2026-09-30",
		addedDaysAgo: 6,
		images: [
			IMAGES$1.village,
			IMAGES$1.coast,
			IMAGES$1.okinawa,
			IMAGES$1.interiorShoji
		],
		tags: [
			"Akiya Bank",
			"5DK",
			"Needs Renovation"
		],
		extraTags: 0,
		bedrooms: 5,
		floorArea: 186,
		landArea: 331,
		yearBuilt: 1961,
		amenity: "Parking for 3 cars",
		description: "Vacant wooden house via the city akiya bank. Bring a contractor for a structural check before offering."
	},
	{
		id: "toyota-akiya-bank-133",
		title: "Municipal vacant-house listing",
		location: "Toyota, Aichi Prefecture",
		prefecture: "Aichi",
		regionSlug: "chubu",
		prefectureSlug: "aichi",
		categorySlug: "house",
		priceUsd: 22533,
		priceJpy: 338e4,
		sourceName: "AtHome",
		sourceUrl: "https://www.athome.co.jp/listing/toyota-akiya-bank-133",
		lastCheckedAt: "2026-09-29",
		addedDaysAgo: 7,
		images: [
			IMAGES$1.farmhouse,
			IMAGES$1.machiya,
			IMAGES$1.kyoto,
			IMAGES$1.fusuma
		],
		tags: [
			"Akiya Bank",
			"1LDK",
			"Needs Renovation"
		],
		extraTags: 0,
		bedrooms: 1,
		floorArea: 187,
		landArea: 332,
		yearBuilt: 1962,
		amenity: "Bus stop — 4 min walk",
		description: "Listed through the municipal vacant-house programme. Expect registration steps and possible residency conditions."
	},
	{
		id: "ise-akiya-bank-134",
		title: "Akiya bank wooden home",
		location: "Ise, Mie Prefecture",
		prefecture: "Mie",
		regionSlug: "kansai",
		prefectureSlug: "mie",
		categorySlug: "house",
		priceUsd: 6133,
		priceJpy: 92e4,
		sourceName: "SUUMO",
		sourceUrl: "https://suumo.jp/listing/ise-akiya-bank-134",
		lastCheckedAt: "2026-09-28",
		addedDaysAgo: 8,
		images: [
			IMAGES$1.mountains,
			IMAGES$1.street,
			IMAGES$1.roof,
			IMAGES$1.interior
		],
		tags: [
			"Akiya Bank",
			"3DK",
			"Needs Renovation"
		],
		extraTags: 0,
		bedrooms: 3,
		floorArea: 188,
		landArea: 333,
		yearBuilt: 1963,
		amenity: "Sea view nearby",
		description: "Affordable akiya-bank home needing renovation. Confirm transfer rules and any local grant programmes."
	},
	{
		id: "ayabe-akiya-bank-135",
		title: "Vacant house programme property",
		location: "Ayabe, Kyoto Prefecture",
		prefecture: "Kyoto",
		regionSlug: "kansai",
		prefectureSlug: "kyoto",
		categorySlug: "house",
		priceUsd: 15733,
		priceJpy: 236e4,
		sourceName: "Akiya Bank registry",
		sourceUrl: "https://www.akiya-machiya.com/listing/ayabe-akiya-bank-135",
		lastCheckedAt: "2026-09-27",
		addedDaysAgo: 9,
		images: [
			IMAGES$1.coast,
			IMAGES$1.hokkaido,
			IMAGES$1.garden,
			IMAGES$1.village
		],
		tags: [
			"Akiya Bank",
			"5DK",
			"Needs Renovation"
		],
		extraTags: 0,
		bedrooms: 5,
		floorArea: 189,
		landArea: 334,
		yearBuilt: 1964,
		amenity: "Garden and storage shed",
		description: "Vacant wooden house via the city akiya bank. Bring a contractor for a structural check before offering."
	},
	{
		id: "kobe-akiya-bank-136",
		title: "Local government akiya listing",
		location: "Kobe, Hyogo Prefecture",
		prefecture: "Hyogo",
		regionSlug: "kansai",
		prefectureSlug: "hyogo",
		categorySlug: "house",
		priceUsd: 25400,
		priceJpy: 381e4,
		sourceName: "Yahoo! Real Estate",
		sourceUrl: "https://realestate.yahoo.co.jp/listing/kobe-akiya-bank-136",
		lastCheckedAt: "2026-09-26",
		addedDaysAgo: 10,
		images: [
			IMAGES$1.machiya,
			IMAGES$1.okinawa,
			IMAGES$1.interiorShoji,
			IMAGES$1.farmhouse
		],
		tags: [
			"Akiya Bank",
			"2K",
			"Needs Renovation"
		],
		extraTags: 0,
		bedrooms: 2,
		floorArea: 190,
		landArea: 335,
		yearBuilt: 1965,
		amenity: "Convenience store — 5 min walk",
		description: "Listed through the municipal vacant-house programme. Expect registration steps and possible residency conditions."
	},
	{
		id: "wakayama-akiya-bank-137",
		title: "Municipal vacant-house listing",
		location: "Wakayama, Wakayama Prefecture",
		prefecture: "Wakayama",
		regionSlug: "kansai",
		prefectureSlug: "wakayama",
		categorySlug: "house",
		priceUsd: 9e3,
		priceJpy: 135e4,
		sourceName: "AtHome",
		sourceUrl: "https://www.athome.co.jp/listing/wakayama-akiya-bank-137",
		lastCheckedAt: "2026-09-25",
		addedDaysAgo: 11,
		images: [
			IMAGES$1.street,
			IMAGES$1.kyoto,
			IMAGES$1.fusuma,
			IMAGES$1.mountains
		],
		tags: [
			"Akiya Bank",
			"2LDK",
			"Needs Renovation"
		],
		extraTags: 0,
		bedrooms: 2,
		floorArea: 191,
		landArea: 336,
		yearBuilt: 1966,
		amenity: "Station — 10 min walk",
		description: "Affordable akiya-bank home needing renovation. Confirm transfer rules and any local grant programmes."
	},
	{
		id: "okayama-akiya-bank-138",
		title: "Akiya bank wooden home",
		location: "Okayama, Okayama Prefecture",
		prefecture: "Okayama",
		regionSlug: "chugoku",
		prefectureSlug: "okayama",
		categorySlug: "house",
		priceUsd: 18600,
		priceJpy: 279e4,
		sourceName: "SUUMO",
		sourceUrl: "https://suumo.jp/listing/okayama-akiya-bank-138",
		lastCheckedAt: "2026-09-24",
		addedDaysAgo: 12,
		images: [
			IMAGES$1.hokkaido,
			IMAGES$1.roof,
			IMAGES$1.interior,
			IMAGES$1.coast
		],
		tags: [
			"Akiya Bank",
			"5DK",
			"Needs Renovation"
		],
		extraTags: 0,
		bedrooms: 5,
		floorArea: 192,
		landArea: 337,
		yearBuilt: 1967,
		amenity: "Supermarket — 6 min drive",
		description: "Vacant wooden house via the city akiya bank. Bring a contractor for a structural check before offering."
	},
	{
		id: "onomichi-akiya-bank-139",
		title: "Vacant house programme property",
		location: "Onomichi, Hiroshima Prefecture",
		prefecture: "Hiroshima",
		regionSlug: "chugoku",
		prefectureSlug: "hiroshima",
		categorySlug: "house",
		priceUsd: 2200,
		priceJpy: 33e4,
		sourceName: "Akiya Bank registry",
		sourceUrl: "https://www.akiya-machiya.com/listing/onomichi-akiya-bank-139",
		lastCheckedAt: "2026-09-23",
		addedDaysAgo: 13,
		images: [
			IMAGES$1.okinawa,
			IMAGES$1.garden,
			IMAGES$1.village,
			IMAGES$1.machiya
		],
		tags: [
			"Akiya Bank",
			"2DK",
			"Needs Renovation"
		],
		extraTags: 0,
		bedrooms: 2,
		floorArea: 193,
		landArea: 338,
		yearBuilt: 1968,
		amenity: "Parking for 2 cars",
		description: "Listed through the municipal vacant-house programme. Expect registration steps and possible residency conditions."
	},
	{
		id: "miyoshi-akiya-bank-140",
		title: "Local government akiya listing",
		location: "Miyoshi, Tokushima Prefecture",
		prefecture: "Tokushima",
		regionSlug: "shikoku",
		prefectureSlug: "tokushima",
		categorySlug: "house",
		priceUsd: 11867,
		priceJpy: 178e4,
		sourceName: "Yahoo! Real Estate",
		sourceUrl: "https://realestate.yahoo.co.jp/listing/miyoshi-akiya-bank-140",
		lastCheckedAt: "2026-09-22",
		addedDaysAgo: 14,
		images: [
			IMAGES$1.kyoto,
			IMAGES$1.interiorShoji,
			IMAGES$1.farmhouse,
			IMAGES$1.street
		],
		tags: [
			"Akiya Bank",
			"4K",
			"Needs Renovation"
		],
		extraTags: 0,
		bedrooms: 4,
		floorArea: 194,
		landArea: 339,
		yearBuilt: 1969,
		amenity: "Elementary school nearby",
		description: "Affordable akiya-bank home needing renovation. Confirm transfer rules and any local grant programmes."
	},
	{
		id: "kochi-akiya-bank-141",
		title: "Municipal vacant-house listing",
		location: "Kochi, Kochi Prefecture",
		prefecture: "Kochi",
		regionSlug: "shikoku",
		prefectureSlug: "kochi",
		categorySlug: "house",
		priceUsd: 21467,
		priceJpy: 322e4,
		sourceName: "AtHome",
		sourceUrl: "https://www.athome.co.jp/listing/kochi-akiya-bank-141",
		lastCheckedAt: "2026-10-05",
		addedDaysAgo: 1,
		images: [
			IMAGES$1.roof,
			IMAGES$1.fusuma,
			IMAGES$1.mountains,
			IMAGES$1.hokkaido
		],
		tags: [
			"Akiya Bank",
			"1K",
			"Needs Renovation"
		],
		extraTags: 0,
		bedrooms: 1,
		floorArea: 55,
		landArea: 340,
		yearBuilt: 1970,
		amenity: "Hospital — 10 min drive",
		description: "Vacant wooden house via the city akiya bank. Bring a contractor for a structural check before offering."
	},
	{
		id: "kurume-akiya-bank-142",
		title: "Akiya bank wooden home",
		location: "Kurume, Fukuoka Prefecture",
		prefecture: "Fukuoka",
		regionSlug: "kyushu",
		prefectureSlug: "fukuoka",
		categorySlug: "house",
		priceUsd: 5067,
		priceJpy: 76e4,
		sourceName: "SUUMO",
		sourceUrl: "https://suumo.jp/listing/kurume-akiya-bank-142",
		lastCheckedAt: "2026-10-04",
		addedDaysAgo: 2,
		images: [
			IMAGES$1.garden,
			IMAGES$1.interior,
			IMAGES$1.coast,
			IMAGES$1.okinawa
		],
		tags: [
			"Akiya Bank",
			"1LDK",
			"Needs Renovation"
		],
		extraTags: 0,
		bedrooms: 1,
		floorArea: 56,
		landArea: 341,
		yearBuilt: 1971,
		amenity: "Mountain outlook",
		description: "Listed through the municipal vacant-house programme. Expect registration steps and possible residency conditions."
	},
	{
		id: "shimabara-akiya-bank-143",
		title: "Vacant house programme property",
		location: "Shimabara, Nagasaki Prefecture",
		prefecture: "Nagasaki",
		regionSlug: "kyushu",
		prefectureSlug: "nagasaki",
		categorySlug: "house",
		priceUsd: 14733,
		priceJpy: 221e4,
		sourceName: "Akiya Bank registry",
		sourceUrl: "https://www.akiya-machiya.com/listing/shimabara-akiya-bank-143",
		lastCheckedAt: "2026-10-03",
		addedDaysAgo: 3,
		images: [
			IMAGES$1.interiorShoji,
			IMAGES$1.village,
			IMAGES$1.machiya,
			IMAGES$1.kyoto
		],
		tags: [
			"Akiya Bank",
			"4DK",
			"Needs Renovation"
		],
		extraTags: 0,
		bedrooms: 4,
		floorArea: 57,
		landArea: 342,
		yearBuilt: 1972,
		amenity: "Neighborhood association required",
		description: "Affordable akiya-bank home needing renovation. Confirm transfer rules and any local grant programmes."
	},
	{
		id: "misato-akiya-bank-144",
		title: "Local government akiya listing",
		location: "Misato, Kumamoto Prefecture",
		prefecture: "Kumamoto",
		regionSlug: "kyushu",
		prefectureSlug: "kumamoto",
		categorySlug: "house",
		priceUsd: 24333,
		priceJpy: 365e4,
		sourceName: "Yahoo! Real Estate",
		sourceUrl: "https://realestate.yahoo.co.jp/listing/misato-akiya-bank-144",
		lastCheckedAt: "2026-10-02",
		addedDaysAgo: 4,
		images: [
			IMAGES$1.fusuma,
			IMAGES$1.farmhouse,
			IMAGES$1.street,
			IMAGES$1.roof
		],
		tags: [
			"Akiya Bank",
			"1DK",
			"Needs Renovation"
		],
		extraTags: 0,
		bedrooms: 1,
		floorArea: 58,
		landArea: 343,
		yearBuilt: 1973,
		amenity: "Convenience store — 8 min drive",
		description: "Vacant wooden house via the city akiya bank. Bring a contractor for a structural check before offering."
	},
	{
		id: "miyazaki-akiya-bank-145",
		title: "Municipal vacant-house listing",
		location: "Miyazaki, Miyazaki Prefecture",
		prefecture: "Miyazaki",
		regionSlug: "kyushu",
		prefectureSlug: "miyazaki",
		categorySlug: "house",
		priceUsd: 7933,
		priceJpy: 119e4,
		sourceName: "AtHome",
		sourceUrl: "https://www.athome.co.jp/listing/miyazaki-akiya-bank-145",
		lastCheckedAt: "2026-10-01",
		addedDaysAgo: 5,
		images: [
			IMAGES$1.interior,
			IMAGES$1.mountains,
			IMAGES$1.hokkaido,
			IMAGES$1.garden
		],
		tags: [
			"Akiya Bank",
			"3K",
			"Needs Renovation"
		],
		extraTags: 0,
		bedrooms: 3,
		floorArea: 59,
		landArea: 344,
		yearBuilt: 1974,
		amenity: "Station — 15 min walk",
		description: "Listed through the municipal vacant-house programme. Expect registration steps and possible residency conditions."
	},
	{
		id: "naha-akiya-bank-146",
		title: "Akiya bank wooden home",
		location: "Naha, Okinawa",
		prefecture: "Okinawa",
		regionSlug: "okinawa",
		prefectureSlug: "okinawa",
		categorySlug: "house",
		priceUsd: 17600,
		priceJpy: 264e4,
		sourceName: "SUUMO",
		sourceUrl: "https://suumo.jp/listing/naha-akiya-bank-146",
		lastCheckedAt: "2026-09-30",
		addedDaysAgo: 6,
		images: [
			IMAGES$1.village,
			IMAGES$1.coast,
			IMAGES$1.okinawa,
			IMAGES$1.interiorShoji
		],
		tags: [
			"Akiya Bank",
			"5DK",
			"Needs Renovation"
		],
		extraTags: 0,
		bedrooms: 5,
		floorArea: 60,
		landArea: 345,
		yearBuilt: 1975,
		amenity: "Quiet residential street",
		description: "Affordable akiya-bank home needing renovation. Confirm transfer rules and any local grant programmes."
	},
	{
		id: "asahikawa-traditional-house-147",
		title: "Old wooden townhouse",
		location: "Asahikawa, Hokkaido",
		prefecture: "Hokkaido",
		regionSlug: "hokkaido",
		prefectureSlug: "hokkaido",
		categorySlug: "traditional-house",
		priceUsd: 8533,
		priceJpy: 128e4,
		sourceName: "Akiya Bank registry",
		sourceUrl: "https://www.akiya-machiya.com/listing/asahikawa-traditional-house-147",
		lastCheckedAt: "2026-09-29",
		addedDaysAgo: 7,
		images: [
			IMAGES$1.farmhouse,
			IMAGES$1.machiya,
			IMAGES$1.kyoto,
			IMAGES$1.fusuma
		],
		tags: [
			"Traditional House",
			"1LDK",
			"Kominka"
		],
		extraTags: 0,
		bedrooms: 1,
		floorArea: 61,
		landArea: 226,
		yearBuilt: 1976,
		amenity: "Parking for 3 cars",
		description: "Kominka-style home with connected rooms. Needs updates to kitchen and bath while keeping the timber frame."
	},
	{
		id: "kushiro-traditional-house-148",
		title: "Lattice-front traditional house",
		location: "Kushiro, Hokkaido",
		prefecture: "Hokkaido",
		regionSlug: "hokkaido",
		prefectureSlug: "hokkaido",
		categorySlug: "traditional-house",
		priceUsd: 43067,
		priceJpy: 646e4,
		sourceName: "Yahoo! Real Estate",
		sourceUrl: "https://realestate.yahoo.co.jp/listing/kushiro-traditional-house-148",
		lastCheckedAt: "2026-09-28",
		addedDaysAgo: 8,
		images: [
			IMAGES$1.mountains,
			IMAGES$1.street,
			IMAGES$1.roof,
			IMAGES$1.interior
		],
		tags: [
			"Traditional House",
			"3DK",
			"Machiya"
		],
		extraTags: 0,
		bedrooms: 3,
		floorArea: 62,
		landArea: 227,
		yearBuilt: 1977,
		amenity: "Bus stop — 4 min walk",
		description: "Traditional wooden house with tatami rooms and an engawa. Character throughout; plan a careful renovation."
	},
	{
		id: "morioka-traditional-house-149",
		title: "Traditional machiya townhouse",
		location: "Morioka, Iwate Prefecture",
		prefecture: "Iwate",
		regionSlug: "tohoku",
		prefectureSlug: "iwate",
		categorySlug: "traditional-house",
		priceUsd: 77600,
		priceJpy: 1164e4,
		sourceName: "AtHome",
		sourceUrl: "https://www.athome.co.jp/listing/morioka-traditional-house-149",
		lastCheckedAt: "2026-09-27",
		addedDaysAgo: 9,
		images: [
			IMAGES$1.coast,
			IMAGES$1.hokkaido,
			IMAGES$1.garden,
			IMAGES$1.village
		],
		tags: [
			"Traditional House",
			"5DK",
			"Kominka"
		],
		extraTags: 0,
		bedrooms: 5,
		floorArea: 63,
		landArea: 228,
		yearBuilt: 1978,
		amenity: "Sea view nearby",
		description: "Older townhouse with original beams and lattice details. Best suited to buyers who value craft over turnkey finish."
	},
	{
		id: "ishinomaki-traditional-house-150",
		title: "Kominka with tatami rooms",
		location: "Ishinomaki, Miyagi Prefecture",
		prefecture: "Miyagi",
		regionSlug: "tohoku",
		prefectureSlug: "miyagi",
		categorySlug: "traditional-house",
		priceUsd: 18800,
		priceJpy: 282e4,
		sourceName: "SUUMO",
		sourceUrl: "https://suumo.jp/listing/ishinomaki-traditional-house-150",
		lastCheckedAt: "2026-09-26",
		addedDaysAgo: 10,
		images: [
			IMAGES$1.machiya,
			IMAGES$1.okinawa,
			IMAGES$1.interiorShoji,
			IMAGES$1.farmhouse
		],
		tags: [
			"Traditional House",
			"2K",
			"Machiya"
		],
		extraTags: 0,
		bedrooms: 2,
		floorArea: 64,
		landArea: 229,
		yearBuilt: 1979,
		amenity: "Garden and storage shed",
		description: "Kominka-style home with connected rooms. Needs updates to kitchen and bath while keeping the timber frame."
	},
	{
		id: "yamagata-traditional-house-151",
		title: "Old wooden townhouse",
		location: "Yamagata, Yamagata Prefecture",
		prefecture: "Yamagata",
		regionSlug: "tohoku",
		prefectureSlug: "yamagata",
		categorySlug: "traditional-house",
		priceUsd: 53333,
		priceJpy: 8e6,
		sourceName: "Akiya Bank registry",
		sourceUrl: "https://www.akiya-machiya.com/listing/yamagata-traditional-house-151",
		lastCheckedAt: "2026-09-25",
		addedDaysAgo: 11,
		images: [
			IMAGES$1.street,
			IMAGES$1.kyoto,
			IMAGES$1.fusuma,
			IMAGES$1.mountains
		],
		tags: [
			"Traditional House",
			"2LDK",
			"Kominka"
		],
		extraTags: 0,
		bedrooms: 2,
		floorArea: 65,
		landArea: 230,
		yearBuilt: 1980,
		amenity: "Convenience store — 5 min walk",
		description: "Traditional wooden house with tatami rooms and an engawa. Character throughout; plan a careful renovation."
	},
	{
		id: "aizuwakamatsu-traditional-house-152",
		title: "Lattice-front traditional house",
		location: "Aizuwakamatsu, Fukushima Prefecture",
		prefecture: "Fukushima",
		regionSlug: "tohoku",
		prefectureSlug: "fukushima",
		categorySlug: "traditional-house",
		priceUsd: 87867,
		priceJpy: 1318e4,
		sourceName: "Yahoo! Real Estate",
		sourceUrl: "https://realestate.yahoo.co.jp/listing/aizuwakamatsu-traditional-house-152",
		lastCheckedAt: "2026-09-24",
		addedDaysAgo: 12,
		images: [
			IMAGES$1.hokkaido,
			IMAGES$1.roof,
			IMAGES$1.interior,
			IMAGES$1.coast
		],
		tags: [
			"Traditional House",
			"5DK",
			"Machiya"
		],
		extraTags: 0,
		bedrooms: 5,
		floorArea: 66,
		landArea: 231,
		yearBuilt: 1981,
		amenity: "Station — 10 min walk",
		description: "Older townhouse with original beams and lattice details. Best suited to buyers who value craft over turnkey finish."
	},
	{
		id: "utsunomiya-traditional-house-153",
		title: "Traditional machiya townhouse",
		location: "Utsunomiya, Tochigi Prefecture",
		prefecture: "Tochigi",
		regionSlug: "kanto",
		prefectureSlug: "tochigi",
		categorySlug: "traditional-house",
		priceUsd: 29067,
		priceJpy: 436e4,
		sourceName: "AtHome",
		sourceUrl: "https://www.athome.co.jp/listing/utsunomiya-traditional-house-153",
		lastCheckedAt: "2026-09-23",
		addedDaysAgo: 13,
		images: [
			IMAGES$1.okinawa,
			IMAGES$1.garden,
			IMAGES$1.village,
			IMAGES$1.machiya
		],
		tags: [
			"Traditional House",
			"2DK",
			"Kominka"
		],
		extraTags: 0,
		bedrooms: 2,
		floorArea: 67,
		landArea: 232,
		yearBuilt: 1982,
		amenity: "Supermarket — 6 min drive",
		description: "Kominka-style home with connected rooms. Needs updates to kitchen and bath while keeping the timber frame."
	},
	{
		id: "takasaki-traditional-house-154",
		title: "Kominka with tatami rooms",
		location: "Takasaki, Gunma Prefecture",
		prefecture: "Gunma",
		regionSlug: "kanto",
		prefectureSlug: "gunma",
		categorySlug: "traditional-house",
		priceUsd: 63600,
		priceJpy: 954e4,
		sourceName: "SUUMO",
		sourceUrl: "https://suumo.jp/listing/takasaki-traditional-house-154",
		lastCheckedAt: "2026-09-22",
		addedDaysAgo: 14,
		images: [
			IMAGES$1.kyoto,
			IMAGES$1.interiorShoji,
			IMAGES$1.farmhouse,
			IMAGES$1.street
		],
		tags: [
			"Traditional House",
			"4K",
			"Machiya"
		],
		extraTags: 0,
		bedrooms: 4,
		floorArea: 68,
		landArea: 233,
		yearBuilt: 1983,
		amenity: "Parking for 2 cars",
		description: "Traditional wooden house with tatami rooms and an engawa. Character throughout; plan a careful renovation."
	},
	{
		id: "chiba-traditional-house-155",
		title: "Old wooden townhouse",
		location: "Chiba, Chiba Prefecture",
		prefecture: "Chiba",
		regionSlug: "kanto",
		prefectureSlug: "chiba",
		categorySlug: "traditional-house",
		priceUsd: 98133,
		priceJpy: 1472e4,
		sourceName: "Akiya Bank registry",
		sourceUrl: "https://www.akiya-machiya.com/listing/chiba-traditional-house-155",
		lastCheckedAt: "2026-10-05",
		addedDaysAgo: 1,
		images: [
			IMAGES$1.roof,
			IMAGES$1.fusuma,
			IMAGES$1.mountains,
			IMAGES$1.hokkaido
		],
		tags: [
			"Traditional House",
			"1K",
			"Kominka"
		],
		extraTags: 0,
		bedrooms: 1,
		floorArea: 69,
		landArea: 234,
		yearBuilt: 1984,
		amenity: "Elementary school nearby",
		description: "Older townhouse with original beams and lattice details. Best suited to buyers who value craft over turnkey finish."
	},
	{
		id: "ome-traditional-house-156",
		title: "Lattice-front traditional house",
		location: "Ome, Tokyo Prefecture",
		prefecture: "Tokyo",
		regionSlug: "kanto",
		prefectureSlug: "tokyo",
		categorySlug: "traditional-house",
		priceUsd: 39333,
		priceJpy: 59e5,
		sourceName: "Yahoo! Real Estate",
		sourceUrl: "https://realestate.yahoo.co.jp/listing/ome-traditional-house-156",
		lastCheckedAt: "2026-10-04",
		addedDaysAgo: 2,
		images: [
			IMAGES$1.garden,
			IMAGES$1.interior,
			IMAGES$1.coast,
			IMAGES$1.okinawa
		],
		tags: [
			"Traditional House",
			"1LDK",
			"Machiya"
		],
		extraTags: 0,
		bedrooms: 1,
		floorArea: 70,
		landArea: 235,
		yearBuilt: 1985,
		amenity: "Hospital — 10 min drive",
		description: "Kominka-style home with connected rooms. Needs updates to kitchen and bath while keeping the timber frame."
	},
	{
		id: "hadano-traditional-house-157",
		title: "Traditional machiya townhouse",
		location: "Hadano, Kanagawa Prefecture",
		prefecture: "Kanagawa",
		regionSlug: "kanto",
		prefectureSlug: "kanagawa",
		categorySlug: "traditional-house",
		priceUsd: 73867,
		priceJpy: 1108e4,
		sourceName: "AtHome",
		sourceUrl: "https://www.athome.co.jp/listing/hadano-traditional-house-157",
		lastCheckedAt: "2026-10-03",
		addedDaysAgo: 3,
		images: [
			IMAGES$1.interiorShoji,
			IMAGES$1.village,
			IMAGES$1.machiya,
			IMAGES$1.kyoto
		],
		tags: [
			"Traditional House",
			"4DK",
			"Kominka"
		],
		extraTags: 0,
		bedrooms: 4,
		floorArea: 71,
		landArea: 236,
		yearBuilt: 1986,
		amenity: "Mountain outlook",
		description: "Traditional wooden house with tatami rooms and an engawa. Character throughout; plan a careful renovation."
	},
	{
		id: "kashiwazaki-traditional-house-158",
		title: "Kominka with tatami rooms",
		location: "Kashiwazaki, Niigata Prefecture",
		prefecture: "Niigata",
		regionSlug: "hokuriku",
		prefectureSlug: "niigata",
		categorySlug: "traditional-house",
		priceUsd: 15067,
		priceJpy: 226e4,
		sourceName: "SUUMO",
		sourceUrl: "https://suumo.jp/listing/kashiwazaki-traditional-house-158",
		lastCheckedAt: "2026-10-02",
		addedDaysAgo: 4,
		images: [
			IMAGES$1.fusuma,
			IMAGES$1.farmhouse,
			IMAGES$1.street,
			IMAGES$1.roof
		],
		tags: [
			"Traditional House",
			"1DK",
			"Machiya"
		],
		extraTags: 0,
		bedrooms: 1,
		floorArea: 72,
		landArea: 237,
		yearBuilt: 1987,
		amenity: "Neighborhood association required",
		description: "Older townhouse with original beams and lattice details. Best suited to buyers who value craft over turnkey finish."
	},
	{
		id: "fukui-traditional-house-159",
		title: "Old wooden townhouse",
		location: "Fukui, Fukui Prefecture",
		prefecture: "Fukui",
		regionSlug: "hokuriku",
		prefectureSlug: "fukui",
		categorySlug: "traditional-house",
		priceUsd: 49600,
		priceJpy: 744e4,
		sourceName: "Akiya Bank registry",
		sourceUrl: "https://www.akiya-machiya.com/listing/fukui-traditional-house-159",
		lastCheckedAt: "2026-10-01",
		addedDaysAgo: 5,
		images: [
			IMAGES$1.interior,
			IMAGES$1.mountains,
			IMAGES$1.hokkaido,
			IMAGES$1.garden
		],
		tags: [
			"Traditional House",
			"3K",
			"Kominka"
		],
		extraTags: 0,
		bedrooms: 3,
		floorArea: 73,
		landArea: 238,
		yearBuilt: 1988,
		amenity: "Convenience store — 8 min drive",
		description: "Kominka-style home with connected rooms. Needs updates to kitchen and bath while keeping the timber frame."
	},
	{
		id: "nagano-traditional-house-160",
		title: "Lattice-front traditional house",
		location: "Nagano, Nagano Prefecture",
		prefecture: "Nagano",
		regionSlug: "chubu",
		prefectureSlug: "nagano",
		categorySlug: "traditional-house",
		priceUsd: 84133,
		priceJpy: 1262e4,
		sourceName: "Yahoo! Real Estate",
		sourceUrl: "https://realestate.yahoo.co.jp/listing/nagano-traditional-house-160",
		lastCheckedAt: "2026-09-30",
		addedDaysAgo: 6,
		images: [
			IMAGES$1.village,
			IMAGES$1.coast,
			IMAGES$1.okinawa,
			IMAGES$1.interiorShoji
		],
		tags: [
			"Traditional House",
			"5DK",
			"Machiya"
		],
		extraTags: 0,
		bedrooms: 5,
		floorArea: 74,
		landArea: 239,
		yearBuilt: 1989,
		amenity: "Station — 15 min walk",
		description: "Traditional wooden house with tatami rooms and an engawa. Character throughout; plan a careful renovation."
	},
	{
		id: "gifu-traditional-house-161",
		title: "Traditional machiya townhouse",
		location: "Gifu, Gifu Prefecture",
		prefecture: "Gifu",
		regionSlug: "chubu",
		prefectureSlug: "gifu",
		categorySlug: "traditional-house",
		priceUsd: 25333,
		priceJpy: 38e5,
		sourceName: "AtHome",
		sourceUrl: "https://www.athome.co.jp/listing/gifu-traditional-house-161",
		lastCheckedAt: "2026-09-29",
		addedDaysAgo: 7,
		images: [
			IMAGES$1.farmhouse,
			IMAGES$1.machiya,
			IMAGES$1.kyoto,
			IMAGES$1.fusuma
		],
		tags: [
			"Traditional House",
			"1LDK",
			"Kominka"
		],
		extraTags: 0,
		bedrooms: 1,
		floorArea: 75,
		landArea: 240,
		yearBuilt: 1990,
		amenity: "Quiet residential street",
		description: "Older townhouse with original beams and lattice details. Best suited to buyers who value craft over turnkey finish."
	},
	{
		id: "atami-traditional-house-162",
		title: "Kominka with tatami rooms",
		location: "Atami, Shizuoka Prefecture",
		prefecture: "Shizuoka",
		regionSlug: "chubu",
		prefectureSlug: "shizuoka",
		categorySlug: "traditional-house",
		priceUsd: 59867,
		priceJpy: 898e4,
		sourceName: "SUUMO",
		sourceUrl: "https://suumo.jp/listing/atami-traditional-house-162",
		lastCheckedAt: "2026-09-28",
		addedDaysAgo: 8,
		images: [
			IMAGES$1.mountains,
			IMAGES$1.street,
			IMAGES$1.roof,
			IMAGES$1.interior
		],
		tags: [
			"Traditional House",
			"3DK",
			"Machiya"
		],
		extraTags: 0,
		bedrooms: 3,
		floorArea: 76,
		landArea: 241,
		yearBuilt: 1991,
		amenity: "Parking for 3 cars",
		description: "Kominka-style home with connected rooms. Needs updates to kitchen and bath while keeping the timber frame."
	},
	{
		id: "nagoya-traditional-house-163",
		title: "Old wooden townhouse",
		location: "Nagoya, Aichi Prefecture",
		prefecture: "Aichi",
		regionSlug: "chubu",
		prefectureSlug: "aichi",
		categorySlug: "traditional-house",
		priceUsd: 94400,
		priceJpy: 1416e4,
		sourceName: "Akiya Bank registry",
		sourceUrl: "https://www.akiya-machiya.com/listing/nagoya-traditional-house-163",
		lastCheckedAt: "2026-09-27",
		addedDaysAgo: 9,
		images: [
			IMAGES$1.coast,
			IMAGES$1.hokkaido,
			IMAGES$1.garden,
			IMAGES$1.village
		],
		tags: [
			"Traditional House",
			"5DK",
			"Kominka"
		],
		extraTags: 0,
		bedrooms: 5,
		floorArea: 77,
		landArea: 242,
		yearBuilt: 1992,
		amenity: "Bus stop — 4 min walk",
		description: "Traditional wooden house with tatami rooms and an engawa. Character throughout; plan a careful renovation."
	},
	{
		id: "otsu-traditional-house-164",
		title: "Lattice-front traditional house",
		location: "Otsu, Shiga Prefecture",
		prefecture: "Shiga",
		regionSlug: "kansai",
		prefectureSlug: "shiga",
		categorySlug: "traditional-house",
		priceUsd: 35600,
		priceJpy: 534e4,
		sourceName: "Yahoo! Real Estate",
		sourceUrl: "https://realestate.yahoo.co.jp/listing/otsu-traditional-house-164",
		lastCheckedAt: "2026-09-26",
		addedDaysAgo: 10,
		images: [
			IMAGES$1.machiya,
			IMAGES$1.okinawa,
			IMAGES$1.interiorShoji,
			IMAGES$1.farmhouse
		],
		tags: [
			"Traditional House",
			"2K",
			"Machiya"
		],
		extraTags: 0,
		bedrooms: 2,
		floorArea: 78,
		landArea: 243,
		yearBuilt: 1993,
		amenity: "Sea view nearby",
		description: "Older townhouse with original beams and lattice details. Best suited to buyers who value craft over turnkey finish."
	},
	{
		id: "osaka-traditional-house-165",
		title: "Traditional machiya townhouse",
		location: "Osaka, Osaka Prefecture",
		prefecture: "Osaka",
		regionSlug: "kansai",
		prefectureSlug: "osaka",
		categorySlug: "traditional-house",
		priceUsd: 70133,
		priceJpy: 1052e4,
		sourceName: "AtHome",
		sourceUrl: "https://www.athome.co.jp/listing/osaka-traditional-house-165",
		lastCheckedAt: "2026-09-25",
		addedDaysAgo: 11,
		images: [
			IMAGES$1.street,
			IMAGES$1.kyoto,
			IMAGES$1.fusuma,
			IMAGES$1.mountains
		],
		tags: [
			"Traditional House",
			"2LDK",
			"Kominka"
		],
		extraTags: 0,
		bedrooms: 2,
		floorArea: 79,
		landArea: 244,
		yearBuilt: 1994,
		amenity: "Garden and storage shed",
		description: "Kominka-style home with connected rooms. Needs updates to kitchen and bath while keeping the timber frame."
	},
	{
		id: "himeji-traditional-house-166",
		title: "Kominka with tatami rooms",
		location: "Himeji, Hyogo Prefecture",
		prefecture: "Hyogo",
		regionSlug: "kansai",
		prefectureSlug: "hyogo",
		categorySlug: "traditional-house",
		priceUsd: 11333,
		priceJpy: 17e5,
		sourceName: "SUUMO",
		sourceUrl: "https://suumo.jp/listing/himeji-traditional-house-166",
		lastCheckedAt: "2026-09-24",
		addedDaysAgo: 12,
		images: [
			IMAGES$1.hokkaido,
			IMAGES$1.roof,
			IMAGES$1.interior,
			IMAGES$1.coast
		],
		tags: [
			"Traditional House",
			"5DK",
			"Machiya"
		],
		extraTags: 0,
		bedrooms: 5,
		floorArea: 80,
		landArea: 245,
		yearBuilt: 1995,
		amenity: "Convenience store — 5 min walk",
		description: "Traditional wooden house with tatami rooms and an engawa. Character throughout; plan a careful renovation."
	},
	{
		id: "tottori-apartment-167",
		title: "Corner unit with city views",
		location: "Tottori, Tottori Prefecture",
		prefecture: "Tottori",
		regionSlug: "chugoku",
		prefectureSlug: "tottori",
		categorySlug: "apartment",
		priceUsd: 85467,
		priceJpy: 1282e4,
		sourceName: "Akiya Bank registry",
		sourceUrl: "https://www.akiya-machiya.com/listing/tottori-apartment-167",
		lastCheckedAt: "2026-09-23",
		addedDaysAgo: 13,
		images: [
			IMAGES$1.okinawa,
			IMAGES$1.garden,
			IMAGES$1.village,
			IMAGES$1.machiya
		],
		tags: [
			"Apartment",
			"2LDK",
			"Near Station"
		],
		extraTags: 0,
		bedrooms: 2,
		floorArea: 66,
		yearBuilt: 2011,
		amenity: "Station — 10 min walk",
		description: "Bright corner apartment with a compact kitchen and balcony. Ideal as a pied-à-terre or first purchase."
	},
	{
		id: "maniwa-apartment-168",
		title: "Compact mansion apartment",
		location: "Maniwa, Okayama Prefecture",
		prefecture: "Okayama",
		regionSlug: "chugoku",
		prefectureSlug: "okayama",
		categorySlug: "apartment",
		priceUsd: 137267,
		priceJpy: 2059e4,
		sourceName: "Yahoo! Real Estate",
		sourceUrl: "https://realestate.yahoo.co.jp/listing/maniwa-apartment-168",
		lastCheckedAt: "2026-09-22",
		addedDaysAgo: 14,
		images: [
			IMAGES$1.kyoto,
			IMAGES$1.interiorShoji,
			IMAGES$1.farmhouse,
			IMAGES$1.street
		],
		tags: [
			"Apartment",
			"3LDK",
			"Renovated"
		],
		extraTags: 0,
		bedrooms: 3,
		floorArea: 67,
		yearBuilt: 2012,
		amenity: "Supermarket — 6 min drive",
		description: "Renovated unit with new flooring and fixtures. Convenient for commuting and everyday errands."
	},
	{
		id: "yamaguchi-apartment-169",
		title: "Bright 2LDK apartment",
		location: "Yamaguchi, Yamaguchi Prefecture",
		prefecture: "Yamaguchi",
		regionSlug: "chugoku",
		prefectureSlug: "yamaguchi",
		categorySlug: "apartment",
		priceUsd: 49067,
		priceJpy: 736e4,
		sourceName: "AtHome",
		sourceUrl: "https://www.athome.co.jp/listing/yamaguchi-apartment-169",
		lastCheckedAt: "2026-10-05",
		addedDaysAgo: 1,
		images: [
			IMAGES$1.roof,
			IMAGES$1.fusuma,
			IMAGES$1.mountains,
			IMAGES$1.hokkaido
		],
		tags: [
			"Apartment",
			"1LDK",
			"Near Station"
		],
		extraTags: 0,
		bedrooms: 1,
		floorArea: 68,
		yearBuilt: 2013,
		amenity: "Parking for 2 cars",
		description: "Well-kept apartment unit with elevator access. Management fees are current and the building is regularly maintained."
	},
	{
		id: "takamatsu-apartment-170",
		title: "Upper-floor apartment",
		location: "Takamatsu, Kagawa Prefecture",
		prefecture: "Kagawa",
		regionSlug: "shikoku",
		prefectureSlug: "kagawa",
		categorySlug: "apartment",
		priceUsd: 100867,
		priceJpy: 1513e4,
		sourceName: "SUUMO",
		sourceUrl: "https://suumo.jp/listing/takamatsu-apartment-170",
		lastCheckedAt: "2026-10-04",
		addedDaysAgo: 2,
		images: [
			IMAGES$1.garden,
			IMAGES$1.interior,
			IMAGES$1.coast,
			IMAGES$1.okinawa
		],
		tags: [
			"Apartment",
			"1LDK",
			"Renovated"
		],
		extraTags: 0,
		bedrooms: 1,
		floorArea: 69,
		yearBuilt: 2014,
		amenity: "Elementary school nearby",
		description: "Bright corner apartment with a compact kitchen and balcony. Ideal as a pied-à-terre or first purchase."
	},
	{
		id: "fukuoka-apartment-171",
		title: "Renovated apartment near transit",
		location: "Fukuoka, Fukuoka Prefecture",
		prefecture: "Fukuoka",
		regionSlug: "kyushu",
		prefectureSlug: "fukuoka",
		categorySlug: "apartment",
		priceUsd: 152667,
		priceJpy: 229e5,
		sourceName: "Akiya Bank registry",
		sourceUrl: "https://www.akiya-machiya.com/listing/fukuoka-apartment-171",
		lastCheckedAt: "2026-10-03",
		addedDaysAgo: 3,
		images: [
			IMAGES$1.interiorShoji,
			IMAGES$1.village,
			IMAGES$1.machiya,
			IMAGES$1.kyoto
		],
		tags: [
			"Apartment",
			"3LDK",
			"Near Station"
		],
		extraTags: 0,
		bedrooms: 3,
		floorArea: 70,
		yearBuilt: 2015,
		amenity: "Hospital — 10 min drive",
		description: "Renovated unit with new flooring and fixtures. Convenient for commuting and everyday errands."
	},
	{
		id: "saga-apartment-172",
		title: "Corner unit with city views",
		location: "Saga, Saga Prefecture",
		prefecture: "Saga",
		regionSlug: "kyushu",
		prefectureSlug: "saga",
		categorySlug: "apartment",
		priceUsd: 64467,
		priceJpy: 967e4,
		sourceName: "Yahoo! Real Estate",
		sourceUrl: "https://realestate.yahoo.co.jp/listing/saga-apartment-172",
		lastCheckedAt: "2026-10-02",
		addedDaysAgo: 4,
		images: [
			IMAGES$1.fusuma,
			IMAGES$1.farmhouse,
			IMAGES$1.street,
			IMAGES$1.roof
		],
		tags: [
			"Apartment",
			"1LDK",
			"Renovated"
		],
		extraTags: 0,
		bedrooms: 1,
		floorArea: 71,
		yearBuilt: 2016,
		amenity: "Mountain outlook",
		description: "Well-kept apartment unit with elevator access. Management fees are current and the building is regularly maintained."
	},
	{
		id: "hirado-apartment-173",
		title: "Compact mansion apartment",
		location: "Hirado, Nagasaki Prefecture",
		prefecture: "Nagasaki",
		regionSlug: "kyushu",
		prefectureSlug: "nagasaki",
		categorySlug: "apartment",
		priceUsd: 116267,
		priceJpy: 1744e4,
		sourceName: "AtHome",
		sourceUrl: "https://www.athome.co.jp/listing/hirado-apartment-173",
		lastCheckedAt: "2026-10-01",
		addedDaysAgo: 5,
		images: [
			IMAGES$1.interior,
			IMAGES$1.mountains,
			IMAGES$1.hokkaido,
			IMAGES$1.garden
		],
		tags: [
			"Apartment",
			"2LDK",
			"Near Station"
		],
		extraTags: 0,
		bedrooms: 2,
		floorArea: 72,
		yearBuilt: 2017,
		amenity: "Neighborhood association required",
		description: "Bright corner apartment with a compact kitchen and balcony. Ideal as a pied-à-terre or first purchase."
	},
	{
		id: "oita-apartment-174",
		title: "Bright 2LDK apartment",
		location: "Oita, Oita Prefecture",
		prefecture: "Oita",
		regionSlug: "kyushu",
		prefectureSlug: "oita",
		categorySlug: "apartment",
		priceUsd: 28067,
		priceJpy: 421e4,
		sourceName: "SUUMO",
		sourceUrl: "https://suumo.jp/listing/oita-apartment-174",
		lastCheckedAt: "2026-09-30",
		addedDaysAgo: 6,
		images: [
			IMAGES$1.village,
			IMAGES$1.coast,
			IMAGES$1.okinawa,
			IMAGES$1.interiorShoji
		],
		tags: [
			"Apartment",
			"3LDK",
			"Renovated"
		],
		extraTags: 0,
		bedrooms: 3,
		floorArea: 73,
		yearBuilt: 2018,
		amenity: "Convenience store — 8 min drive",
		description: "Renovated unit with new flooring and fixtures. Convenient for commuting and everyday errands."
	},
	{
		id: "kagoshima-apartment-175",
		title: "Upper-floor apartment",
		location: "Kagoshima, Kagoshima Prefecture",
		prefecture: "Kagoshima",
		regionSlug: "kyushu",
		prefectureSlug: "kagoshima",
		categorySlug: "apartment",
		priceUsd: 79867,
		priceJpy: 1198e4,
		sourceName: "Akiya Bank registry",
		sourceUrl: "https://www.akiya-machiya.com/listing/kagoshima-apartment-175",
		lastCheckedAt: "2026-09-29",
		addedDaysAgo: 7,
		images: [
			IMAGES$1.farmhouse,
			IMAGES$1.machiya,
			IMAGES$1.kyoto,
			IMAGES$1.fusuma
		],
		tags: [
			"Apartment",
			"1LDK",
			"Near Station"
		],
		extraTags: 0,
		bedrooms: 1,
		floorArea: 74,
		yearBuilt: 2019,
		amenity: "Station — 15 min walk",
		description: "Well-kept apartment unit with elevator access. Management fees are current and the building is regularly maintained."
	},
	{
		id: "ishigaki-apartment-176",
		title: "Renovated apartment near transit",
		location: "Ishigaki, Okinawa",
		prefecture: "Okinawa",
		regionSlug: "okinawa",
		prefectureSlug: "okinawa",
		categorySlug: "apartment",
		priceUsd: 131667,
		priceJpy: 1975e4,
		sourceName: "Yahoo! Real Estate",
		sourceUrl: "https://realestate.yahoo.co.jp/listing/ishigaki-apartment-176",
		lastCheckedAt: "2026-09-28",
		addedDaysAgo: 8,
		images: [
			IMAGES$1.mountains,
			IMAGES$1.street,
			IMAGES$1.roof,
			IMAGES$1.interior
		],
		tags: [
			"Apartment",
			"2LDK",
			"Renovated"
		],
		extraTags: 0,
		bedrooms: 2,
		floorArea: 75,
		yearBuilt: 1985,
		amenity: "Quiet residential street",
		description: "Bright corner apartment with a compact kitchen and balcony. Ideal as a pied-à-terre or first purchase."
	},
	{
		id: "hakodate-apartment-177",
		title: "Corner unit with city views",
		location: "Hakodate, Hokkaido",
		prefecture: "Hokkaido",
		regionSlug: "hokkaido",
		prefectureSlug: "hokkaido",
		categorySlug: "apartment",
		priceUsd: 43467,
		priceJpy: 652e4,
		sourceName: "AtHome",
		sourceUrl: "https://www.athome.co.jp/listing/hakodate-apartment-177",
		lastCheckedAt: "2026-09-27",
		addedDaysAgo: 9,
		images: [
			IMAGES$1.coast,
			IMAGES$1.hokkaido,
			IMAGES$1.garden,
			IMAGES$1.village
		],
		tags: [
			"Apartment",
			"3LDK",
			"Near Station"
		],
		extraTags: 0,
		bedrooms: 3,
		floorArea: 76,
		yearBuilt: 1986,
		amenity: "Parking for 3 cars",
		description: "Renovated unit with new flooring and fixtures. Convenient for commuting and everyday errands."
	},
	{
		id: "aomori-apartment-178",
		title: "Compact mansion apartment",
		location: "Aomori, Aomori Prefecture",
		prefecture: "Aomori",
		regionSlug: "tohoku",
		prefectureSlug: "aomori",
		categorySlug: "apartment",
		priceUsd: 95267,
		priceJpy: 1429e4,
		sourceName: "SUUMO",
		sourceUrl: "https://suumo.jp/listing/aomori-apartment-178",
		lastCheckedAt: "2026-09-26",
		addedDaysAgo: 10,
		images: [
			IMAGES$1.machiya,
			IMAGES$1.okinawa,
			IMAGES$1.interiorShoji,
			IMAGES$1.farmhouse
		],
		tags: [
			"Apartment",
			"1LDK",
			"Renovated"
		],
		extraTags: 0,
		bedrooms: 1,
		floorArea: 77,
		yearBuilt: 1987,
		amenity: "Bus stop — 4 min walk",
		description: "Well-kept apartment unit with elevator access. Management fees are current and the building is regularly maintained."
	},
	{
		id: "miyako-apartment-179",
		title: "Bright 2LDK apartment",
		location: "Miyako, Iwate Prefecture",
		prefecture: "Iwate",
		regionSlug: "tohoku",
		prefectureSlug: "iwate",
		categorySlug: "apartment",
		priceUsd: 147067,
		priceJpy: 2206e4,
		sourceName: "Akiya Bank registry",
		sourceUrl: "https://www.akiya-machiya.com/listing/miyako-apartment-179",
		lastCheckedAt: "2026-09-25",
		addedDaysAgo: 11,
		images: [
			IMAGES$1.street,
			IMAGES$1.kyoto,
			IMAGES$1.fusuma,
			IMAGES$1.mountains
		],
		tags: [
			"Apartment",
			"2LDK",
			"Near Station"
		],
		extraTags: 0,
		bedrooms: 2,
		floorArea: 78,
		yearBuilt: 1988,
		amenity: "Sea view nearby",
		description: "Bright corner apartment with a compact kitchen and balcony. Ideal as a pied-à-terre or first purchase."
	},
	{
		id: "akita-apartment-180",
		title: "Upper-floor apartment",
		location: "Akita, Akita Prefecture",
		prefecture: "Akita",
		regionSlug: "tohoku",
		prefectureSlug: "akita",
		categorySlug: "apartment",
		priceUsd: 58867,
		priceJpy: 883e4,
		sourceName: "Yahoo! Real Estate",
		sourceUrl: "https://realestate.yahoo.co.jp/listing/akita-apartment-180",
		lastCheckedAt: "2026-09-24",
		addedDaysAgo: 12,
		images: [
			IMAGES$1.hokkaido,
			IMAGES$1.roof,
			IMAGES$1.interior,
			IMAGES$1.coast
		],
		tags: [
			"Apartment",
			"3LDK",
			"Renovated"
		],
		extraTags: 0,
		bedrooms: 3,
		floorArea: 79,
		yearBuilt: 1989,
		amenity: "Garden and storage shed",
		description: "Renovated unit with new flooring and fixtures. Convenient for commuting and everyday errands."
	},
	{
		id: "tsuruoka-apartment-181",
		title: "Renovated apartment near transit",
		location: "Tsuruoka, Yamagata Prefecture",
		prefecture: "Yamagata",
		regionSlug: "tohoku",
		prefectureSlug: "yamagata",
		categorySlug: "apartment",
		priceUsd: 110667,
		priceJpy: 166e5,
		sourceName: "AtHome",
		sourceUrl: "https://www.athome.co.jp/listing/tsuruoka-apartment-181",
		lastCheckedAt: "2026-09-23",
		addedDaysAgo: 13,
		images: [
			IMAGES$1.okinawa,
			IMAGES$1.garden,
			IMAGES$1.village,
			IMAGES$1.machiya
		],
		tags: [
			"Apartment",
			"1LDK",
			"Near Station"
		],
		extraTags: 0,
		bedrooms: 1,
		floorArea: 35,
		yearBuilt: 1990,
		amenity: "Convenience store — 5 min walk",
		description: "Well-kept apartment unit with elevator access. Management fees are current and the building is regularly maintained."
	},
	{
		id: "mito-apartment-182",
		title: "Corner unit with city views",
		location: "Mito, Ibaraki Prefecture",
		prefecture: "Ibaraki",
		regionSlug: "kanto",
		prefectureSlug: "ibaraki",
		categorySlug: "apartment",
		priceUsd: 162467,
		priceJpy: 2437e4,
		sourceName: "SUUMO",
		sourceUrl: "https://suumo.jp/listing/mito-apartment-182",
		lastCheckedAt: "2026-09-22",
		addedDaysAgo: 14,
		images: [
			IMAGES$1.kyoto,
			IMAGES$1.interiorShoji,
			IMAGES$1.farmhouse,
			IMAGES$1.street
		],
		tags: [
			"Apartment",
			"2LDK",
			"Renovated"
		],
		extraTags: 0,
		bedrooms: 2,
		floorArea: 36,
		yearBuilt: 1991,
		amenity: "Station — 10 min walk",
		description: "Bright corner apartment with a compact kitchen and balcony. Ideal as a pied-à-terre or first purchase."
	},
	{
		id: "nikko-apartment-183",
		title: "Compact mansion apartment",
		location: "Nikko, Tochigi Prefecture",
		prefecture: "Tochigi",
		regionSlug: "kanto",
		prefectureSlug: "tochigi",
		categorySlug: "apartment",
		priceUsd: 74267,
		priceJpy: 1114e4,
		sourceName: "Akiya Bank registry",
		sourceUrl: "https://www.akiya-machiya.com/listing/nikko-apartment-183",
		lastCheckedAt: "2026-10-05",
		addedDaysAgo: 1,
		images: [
			IMAGES$1.roof,
			IMAGES$1.fusuma,
			IMAGES$1.mountains,
			IMAGES$1.hokkaido
		],
		tags: [
			"Apartment",
			"1LDK",
			"Near Station"
		],
		extraTags: 0,
		bedrooms: 1,
		floorArea: 37,
		yearBuilt: 1992,
		amenity: "Supermarket — 6 min drive",
		description: "Renovated unit with new flooring and fixtures. Convenient for commuting and everyday errands."
	},
	{
		id: "kawagoe-apartment-184",
		title: "Bright 2LDK apartment",
		location: "Kawagoe, Saitama Prefecture",
		prefecture: "Saitama",
		regionSlug: "kanto",
		prefectureSlug: "saitama",
		categorySlug: "apartment",
		priceUsd: 126067,
		priceJpy: 1891e4,
		sourceName: "Yahoo! Real Estate",
		sourceUrl: "https://realestate.yahoo.co.jp/listing/kawagoe-apartment-184",
		lastCheckedAt: "2026-10-04",
		addedDaysAgo: 2,
		images: [
			IMAGES$1.garden,
			IMAGES$1.interior,
			IMAGES$1.coast,
			IMAGES$1.okinawa
		],
		tags: [
			"Apartment",
			"1LDK",
			"Renovated"
		],
		extraTags: 0,
		bedrooms: 1,
		floorArea: 38,
		yearBuilt: 1993,
		amenity: "Parking for 2 cars",
		description: "Well-kept apartment unit with elevator access. Management fees are current and the building is regularly maintained."
	},
	{
		id: "katsuura-apartment-185",
		title: "Upper-floor apartment",
		location: "Katsuura, Chiba Prefecture",
		prefecture: "Chiba",
		regionSlug: "kanto",
		prefectureSlug: "chiba",
		categorySlug: "apartment",
		priceUsd: 37867,
		priceJpy: 568e4,
		sourceName: "AtHome",
		sourceUrl: "https://www.athome.co.jp/listing/katsuura-apartment-185",
		lastCheckedAt: "2026-10-03",
		addedDaysAgo: 3,
		images: [
			IMAGES$1.interiorShoji,
			IMAGES$1.village,
			IMAGES$1.machiya,
			IMAGES$1.kyoto
		],
		tags: [
			"Apartment",
			"2LDK",
			"Near Station"
		],
		extraTags: 0,
		bedrooms: 2,
		floorArea: 39,
		yearBuilt: 1994,
		amenity: "Elementary school nearby",
		description: "Bright corner apartment with a compact kitchen and balcony. Ideal as a pied-à-terre or first purchase."
	},
	{
		id: "yokohama-apartment-186",
		title: "Renovated apartment near transit",
		location: "Yokohama, Kanagawa Prefecture",
		prefecture: "Kanagawa",
		regionSlug: "kanto",
		prefectureSlug: "kanagawa",
		categorySlug: "apartment",
		priceUsd: 89667,
		priceJpy: 1345e4,
		sourceName: "SUUMO",
		sourceUrl: "https://suumo.jp/listing/yokohama-apartment-186",
		lastCheckedAt: "2026-10-02",
		addedDaysAgo: 4,
		images: [
			IMAGES$1.fusuma,
			IMAGES$1.farmhouse,
			IMAGES$1.street,
			IMAGES$1.roof
		],
		tags: [
			"Apartment",
			"1LDK",
			"Renovated"
		],
		extraTags: 0,
		bedrooms: 1,
		floorArea: 40,
		yearBuilt: 1995,
		amenity: "Hospital — 10 min drive",
		description: "Renovated unit with new flooring and fixtures. Convenient for commuting and everyday errands."
	},
	{
		id: "niigata-land-187",
		title: "Sunny residential land",
		location: "Niigata, Niigata Prefecture",
		prefecture: "Niigata",
		regionSlug: "hokuriku",
		prefectureSlug: "niigata",
		categorySlug: "land",
		priceUsd: 67400,
		priceJpy: 1011e4,
		sourceName: "Akiya Bank registry",
		sourceUrl: "https://www.akiya-machiya.com/listing/niigata-land-187",
		lastCheckedAt: "2026-10-01",
		addedDaysAgo: 5,
		images: [
			IMAGES$1.interior,
			IMAGES$1.mountains,
			IMAGES$1.hokkaido,
			IMAGES$1.garden
		],
		tags: [
			"Land",
			"Residential Zone",
			"Buildable"
		],
		extraTags: 0,
		amenity: "Mountain outlook",
		description: "Cleared residential plot with road access and utilities at the boundary. Check local building coverage before design."
	},
	{
		id: "toyama-land-188",
		title: "Flat plot ready to build",
		location: "Toyama, Toyama Prefecture",
		prefecture: "Toyama",
		regionSlug: "hokuriku",
		prefectureSlug: "toyama",
		categorySlug: "land",
		priceUsd: 23333,
		priceJpy: 35e5,
		sourceName: "Yahoo! Real Estate",
		sourceUrl: "https://realestate.yahoo.co.jp/listing/toyama-land-188",
		lastCheckedAt: "2026-09-30",
		addedDaysAgo: 6,
		images: [
			IMAGES$1.village,
			IMAGES$1.coast,
			IMAGES$1.okinawa,
			IMAGES$1.interiorShoji
		],
		tags: [
			"Land",
			"Residential Zone",
			"Utilities Ready"
		],
		extraTags: 0,
		amenity: "Neighborhood association required",
		description: "Flat lot suitable for a compact house. No major slope work required; confirm setbacks with the municipality."
	},
	{
		id: "kofu-land-189",
		title: "Residential building plot",
		location: "Kofu, Yamanashi Prefecture",
		prefecture: "Yamanashi",
		regionSlug: "chubu",
		prefectureSlug: "yamanashi",
		categorySlug: "land",
		priceUsd: 49200,
		priceJpy: 738e4,
		sourceName: "AtHome",
		sourceUrl: "https://www.athome.co.jp/listing/kofu-land-189",
		lastCheckedAt: "2026-09-29",
		addedDaysAgo: 7,
		images: [
			IMAGES$1.farmhouse,
			IMAGES$1.machiya,
			IMAGES$1.kyoto,
			IMAGES$1.fusuma
		],
		tags: [
			"Land",
			"Residential Zone",
			"Buildable"
		],
		extraTags: 0,
		amenity: "Convenience store — 8 min drive",
		description: "Quiet residential land with good sun exposure. Suitable for a small home or workshop build."
	},
	{
		id: "matsumoto-land-190",
		title: "Cleared lot with road frontage",
		location: "Matsumoto, Nagano Prefecture",
		prefecture: "Nagano",
		regionSlug: "chubu",
		prefectureSlug: "nagano",
		categorySlug: "land",
		priceUsd: 75133,
		priceJpy: 1127e4,
		sourceName: "SUUMO",
		sourceUrl: "https://suumo.jp/listing/matsumoto-land-190",
		lastCheckedAt: "2026-09-28",
		addedDaysAgo: 8,
		images: [
			IMAGES$1.mountains,
			IMAGES$1.street,
			IMAGES$1.roof,
			IMAGES$1.interior
		],
		tags: [
			"Land",
			"Residential Zone",
			"Utilities Ready"
		],
		extraTags: 0,
		amenity: "Station — 15 min walk",
		description: "Cleared residential plot with road access and utilities at the boundary. Check local building coverage before design."
	},
	{
		id: "takayama-land-191",
		title: "Sunny residential land",
		location: "Takayama, Gifu Prefecture",
		prefecture: "Gifu",
		regionSlug: "chubu",
		prefectureSlug: "gifu",
		categorySlug: "land",
		priceUsd: 31e3,
		priceJpy: 465e4,
		sourceName: "Akiya Bank registry",
		sourceUrl: "https://www.akiya-machiya.com/listing/takayama-land-191",
		lastCheckedAt: "2026-09-27",
		addedDaysAgo: 9,
		images: [
			IMAGES$1.coast,
			IMAGES$1.hokkaido,
			IMAGES$1.garden,
			IMAGES$1.village
		],
		tags: [
			"Land",
			"Residential Zone",
			"Buildable"
		],
		extraTags: 0,
		amenity: "Quiet residential street",
		description: "Flat lot suitable for a compact house. No major slope work required; confirm setbacks with the municipality."
	},
	{
		id: "hamamatsu-land-192",
		title: "Flat plot ready to build",
		location: "Hamamatsu, Shizuoka Prefecture",
		prefecture: "Shizuoka",
		regionSlug: "chubu",
		prefectureSlug: "shizuoka",
		categorySlug: "land",
		priceUsd: 56933,
		priceJpy: 854e4,
		sourceName: "Yahoo! Real Estate",
		sourceUrl: "https://realestate.yahoo.co.jp/listing/hamamatsu-land-192",
		lastCheckedAt: "2026-09-26",
		addedDaysAgo: 10,
		images: [
			IMAGES$1.machiya,
			IMAGES$1.okinawa,
			IMAGES$1.interiorShoji,
			IMAGES$1.farmhouse
		],
		tags: [
			"Land",
			"Residential Zone",
			"Utilities Ready"
		],
		extraTags: 0,
		amenity: "Parking for 3 cars",
		description: "Quiet residential land with good sun exposure. Suitable for a small home or workshop build."
	},
	{
		id: "tsu-land-193",
		title: "Residential building plot",
		location: "Tsu, Mie Prefecture",
		prefecture: "Mie",
		regionSlug: "kansai",
		prefectureSlug: "mie",
		categorySlug: "land",
		priceUsd: 12800,
		priceJpy: 192e4,
		sourceName: "AtHome",
		sourceUrl: "https://www.athome.co.jp/listing/tsu-land-193",
		lastCheckedAt: "2026-09-25",
		addedDaysAgo: 11,
		images: [
			IMAGES$1.street,
			IMAGES$1.kyoto,
			IMAGES$1.fusuma,
			IMAGES$1.mountains
		],
		tags: [
			"Land",
			"Residential Zone",
			"Buildable"
		],
		extraTags: 0,
		amenity: "Bus stop — 4 min walk",
		description: "Cleared residential plot with road access and utilities at the boundary. Check local building coverage before design."
	},
	{
		id: "kyoto-land-194",
		title: "Cleared lot with road frontage",
		location: "Kyoto, Kyoto Prefecture",
		prefecture: "Kyoto",
		regionSlug: "kansai",
		prefectureSlug: "kyoto",
		categorySlug: "land",
		priceUsd: 38733,
		priceJpy: 581e4,
		sourceName: "SUUMO",
		sourceUrl: "https://suumo.jp/listing/kyoto-land-194",
		lastCheckedAt: "2026-09-24",
		addedDaysAgo: 12,
		images: [
			IMAGES$1.hokkaido,
			IMAGES$1.roof,
			IMAGES$1.interior,
			IMAGES$1.coast
		],
		tags: [
			"Land",
			"Residential Zone",
			"Utilities Ready"
		],
		extraTags: 0,
		amenity: "Sea view nearby",
		description: "Flat lot suitable for a compact house. No major slope work required; confirm setbacks with the municipality."
	},
	{
		id: "izumisano-land-195",
		title: "Sunny residential land",
		location: "Izumisano, Osaka Prefecture",
		prefecture: "Osaka",
		regionSlug: "kansai",
		prefectureSlug: "osaka",
		categorySlug: "land",
		priceUsd: 64600,
		priceJpy: 969e4,
		sourceName: "Akiya Bank registry",
		sourceUrl: "https://www.akiya-machiya.com/listing/izumisano-land-195",
		lastCheckedAt: "2026-09-23",
		addedDaysAgo: 13,
		images: [
			IMAGES$1.okinawa,
			IMAGES$1.garden,
			IMAGES$1.village,
			IMAGES$1.machiya
		],
		tags: [
			"Land",
			"Residential Zone",
			"Buildable"
		],
		extraTags: 0,
		amenity: "Garden and storage shed",
		description: "Quiet residential land with good sun exposure. Suitable for a small home or workshop build."
	},
	{
		id: "nara-land-196",
		title: "Flat plot ready to build",
		location: "Nara, Nara Prefecture",
		prefecture: "Nara",
		regionSlug: "kansai",
		prefectureSlug: "nara",
		categorySlug: "land",
		priceUsd: 20533,
		priceJpy: 308e4,
		sourceName: "Yahoo! Real Estate",
		sourceUrl: "https://realestate.yahoo.co.jp/listing/nara-land-196",
		lastCheckedAt: "2026-09-22",
		addedDaysAgo: 14,
		images: [
			IMAGES$1.kyoto,
			IMAGES$1.interiorShoji,
			IMAGES$1.farmhouse,
			IMAGES$1.street
		],
		tags: [
			"Land",
			"Residential Zone",
			"Utilities Ready"
		],
		extraTags: 0,
		amenity: "Convenience store — 5 min walk",
		description: "Cleared residential plot with road access and utilities at the boundary. Check local building coverage before design."
	},
	{
		id: "matsue-land-197",
		title: "Residential building plot",
		location: "Matsue, Shimane Prefecture",
		prefecture: "Shimane",
		regionSlug: "chugoku",
		prefectureSlug: "shimane",
		categorySlug: "land",
		priceUsd: 46400,
		priceJpy: 696e4,
		sourceName: "AtHome",
		sourceUrl: "https://www.athome.co.jp/listing/matsue-land-197",
		lastCheckedAt: "2026-10-05",
		addedDaysAgo: 1,
		images: [
			IMAGES$1.roof,
			IMAGES$1.fusuma,
			IMAGES$1.mountains,
			IMAGES$1.hokkaido
		],
		tags: [
			"Land",
			"Residential Zone",
			"Buildable"
		],
		extraTags: 0,
		amenity: "Station — 10 min walk",
		description: "Flat lot suitable for a compact house. No major slope work required; confirm setbacks with the municipality."
	},
	{
		id: "hiroshima-land-198",
		title: "Cleared lot with road frontage",
		location: "Hiroshima, Hiroshima Prefecture",
		prefecture: "Hiroshima",
		regionSlug: "chugoku",
		prefectureSlug: "hiroshima",
		categorySlug: "land",
		priceUsd: 72333,
		priceJpy: 1085e4,
		sourceName: "SUUMO",
		sourceUrl: "https://suumo.jp/listing/hiroshima-land-198",
		lastCheckedAt: "2026-10-04",
		addedDaysAgo: 2,
		images: [
			IMAGES$1.garden,
			IMAGES$1.interior,
			IMAGES$1.coast,
			IMAGES$1.okinawa
		],
		tags: [
			"Land",
			"Residential Zone",
			"Utilities Ready"
		],
		extraTags: 0,
		amenity: "Supermarket — 6 min drive",
		description: "Quiet residential land with good sun exposure. Suitable for a small home or workshop build."
	},
	{
		id: "tokushima-land-199",
		title: "Sunny residential land",
		location: "Tokushima, Tokushima Prefecture",
		prefecture: "Tokushima",
		regionSlug: "shikoku",
		prefectureSlug: "tokushima",
		categorySlug: "land",
		priceUsd: 28200,
		priceJpy: 423e4,
		sourceName: "Akiya Bank registry",
		sourceUrl: "https://www.akiya-machiya.com/listing/tokushima-land-199",
		lastCheckedAt: "2026-10-03",
		addedDaysAgo: 3,
		images: [
			IMAGES$1.interiorShoji,
			IMAGES$1.village,
			IMAGES$1.machiya,
			IMAGES$1.kyoto
		],
		tags: [
			"Land",
			"Residential Zone",
			"Buildable"
		],
		extraTags: 0,
		amenity: "Parking for 2 cars",
		description: "Cleared residential plot with road access and utilities at the boundary. Check local building coverage before design."
	},
	{
		id: "matsuyama-land-200",
		title: "Flat plot ready to build",
		location: "Matsuyama, Ehime Prefecture",
		prefecture: "Ehime",
		regionSlug: "shikoku",
		prefectureSlug: "ehime",
		categorySlug: "land",
		priceUsd: 54133,
		priceJpy: 812e4,
		sourceName: "Yahoo! Real Estate",
		sourceUrl: "https://realestate.yahoo.co.jp/listing/matsuyama-land-200",
		lastCheckedAt: "2026-10-02",
		addedDaysAgo: 4,
		images: [
			IMAGES$1.fusuma,
			IMAGES$1.farmhouse,
			IMAGES$1.street,
			IMAGES$1.roof
		],
		tags: [
			"Land",
			"Residential Zone",
			"Utilities Ready"
		],
		extraTags: 0,
		amenity: "Elementary school nearby",
		description: "Flat lot suitable for a compact house. No major slope work required; confirm setbacks with the municipality."
	}
];
//#endregion
//#region src/data/listing-photos.ts
var unsplash = (id, w = 1200) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${w}&q=70`;
var akiya = (file) => `https://akiyajapan.sgp1.cdn.digitaloceanspaces.com/storage/property/${file}`;
/** Public listing photos from Akiya Japan (referenced, not rehosted). */
var AKIYA_PHOTOS = {
	hadanoExterior: akiya("hm/hm_b8eb8254-7f5a-11f1-a659-a6ae20f6eefe_c591839511fc1.jpg"),
	hadanoKitchen: akiya("hm/hm_b8eb8254-7f5a-11f1-a659-a6ae20f6eefe_dee7c58dfff53.jpg"),
	hadanoFloorplan: akiya("hm/hm_b8eb8254-7f5a-11f1-a659-a6ae20f6eefe_ea195114edcbf.jpg"),
	newHouseWhite: akiya("sp/sp_f8ec5029-75be-11f1-a659-a6ae20f6eefe_5e55ec424aa2a.jpg"),
	newHouseSle: akiya("sp/sp_167fe476-75ad-11f1-a659-a6ae20f6eefe_5a2be96d15109.jpg"),
	newHousesCorner: akiya("sp/sp_0f9e6784-759b-11f1-a659-a6ae20f6eefe_e81efc40f9bee.jpg"),
	landPlot: akiya("sp/sp_9c96b709-759f-11f1-a659-a6ae20f6eefe_1a9a06af90456.jpg"),
	kashiwazakiAthome: "https://www.athome.co.jp/image_files/path/RQ2hTydzBm-RMxQ5Y6irJA==.jpeg"
};
var HOUSE_EXTERIORS = [
	AKIYA_PHOTOS.hadanoExterior,
	AKIYA_PHOTOS.newHouseWhite,
	AKIYA_PHOTOS.newHouseSle,
	AKIYA_PHOTOS.newHousesCorner,
	unsplash("photo-1570459027562-4a916cc6113f"),
	unsplash("photo-1493976040374-85c8e12f0c0e"),
	unsplash("photo-1478436127897-769e1b3f0f36"),
	unsplash("photo-1568605114967-8130f3a36994"),
	unsplash("photo-1570129477492-45c003edd2be"),
	unsplash("photo-1600585154340-be6161a56a0c"),
	unsplash("photo-1605276374104-dee2a0ed3cd6"),
	unsplash("photo-1583608205776-bfd35f0d9f83"),
	unsplash("photo-1613490493576-7fde63acd811"),
	unsplash("photo-1600210492486-724fe5c67fb0"),
	unsplash("photo-1605146769289-440113cc3d00"),
	unsplash("photo-1564013799919-ab600027ffc6"),
	unsplash("photo-1512917774080-9991f1c4c750"),
	unsplash("photo-1582268611958-ebfd161ef9cf"),
	unsplash("photo-1600585154526-990dced4db0d")
];
var INTERIORS = [
	AKIYA_PHOTOS.hadanoKitchen,
	unsplash("photo-1503899036084-c55cdd92da26"),
	unsplash("photo-1580216643062-cf460548a66a"),
	unsplash("photo-1502672260266-1c1ef2d93688"),
	unsplash("photo-1484154218962-a197022b5858"),
	unsplash("photo-1600566753190-17f0baa2a6c3"),
	unsplash("photo-1600210492493-0946911123ea"),
	unsplash("photo-1600607687939-ce8a6c25118c"),
	unsplash("photo-1522708323590-d24dbb6b0267"),
	unsplash("photo-1493809842364-78817add7ffb")
];
var LAND = [
	AKIYA_PHOTOS.landPlot,
	unsplash("photo-1524413840807-0c3cb6fa808d"),
	unsplash("photo-1478436127897-769e1b3f0f36"),
	unsplash("photo-1500382017468-9049fed747ef")
];
var APARTMENTS = [
	unsplash("photo-1502672260266-1c1ef2d93688"),
	unsplash("photo-1522708323590-d24dbb6b0267"),
	unsplash("photo-1493809842364-78817add7ffb"),
	unsplash("photo-1560448204-e02f11c3d0e2"),
	unsplash("photo-1600566753086-00f18fb6b3ea"),
	unsplash("photo-1600607687644-c7171b42498f")
];
var FEATURED_GALLERIES = {
	"hadano-kanagawa-4ldk": [
		AKIYA_PHOTOS.hadanoExterior,
		AKIYA_PHOTOS.hadanoKitchen,
		AKIYA_PHOTOS.newHouseWhite,
		AKIYA_PHOTOS.hadanoFloorplan
	],
	"kashiwazaki-niigata-5k": [
		AKIYA_PHOTOS.kashiwazakiAthome,
		AKIYA_PHOTOS.hadanoKitchen,
		unsplash("photo-1503899036084-c55cdd92da26"),
		unsplash("photo-1502672260266-1c1ef2d93688")
	],
	"shimabara-nagasaki-6dk": [
		AKIYA_PHOTOS.newHouseSle,
		AKIYA_PHOTOS.hadanoKitchen,
		unsplash("photo-1570129477492-45c003edd2be"),
		unsplash("photo-1503899036084-c55cdd92da26")
	],
	"miyoshi-tokushima-kominka": [
		AKIYA_PHOTOS.newHousesCorner,
		unsplash("photo-1570459027562-4a916cc6113f"),
		unsplash("photo-1503899036084-c55cdd92da26"),
		unsplash("photo-1524413840807-0c3cb6fa808d")
	],
	"miyako-fukuoka-7ldk": [
		unsplash("photo-1570459027562-4a916cc6113f"),
		unsplash("photo-1524413840807-0c3cb6fa808d"),
		unsplash("photo-1503899036084-c55cdd92da26"),
		AKIYA_PHOTOS.hadanoKitchen
	],
	"ayabe-kyoto-kominka": [
		unsplash("photo-1493976040374-85c8e12f0c0e"),
		unsplash("photo-1570459027562-4a916cc6113f"),
		unsplash("photo-1503899036084-c55cdd92da26"),
		unsplash("photo-1524413840807-0c3cb6fa808d")
	],
	"togakushi-nagano-4k": [
		unsplash("photo-1478436127897-769e1b3f0f36"),
		unsplash("photo-1570459027562-4a916cc6113f"),
		unsplash("photo-1503899036084-c55cdd92da26"),
		AKIYA_PHOTOS.hadanoKitchen
	]
};
function hashId(id) {
	let hash = 0;
	for (let i = 0; i < id.length; i += 1) hash = Math.imul(31, hash) + id.charCodeAt(i);
	return Math.abs(hash);
}
function pick(pool, start, count) {
	const unique = [];
	for (let i = 0; unique.length < count && i < pool.length * 2; i += 1) {
		const src = pool[(start + i) % pool.length];
		if (!unique.includes(src)) unique.push(src);
	}
	return unique;
}
function listingGalleryFor(property) {
	const pinned = FEATURED_GALLERIES[property.id];
	if (pinned) return pinned;
	const seed = hashId(property.id);
	if (property.categorySlug === "land") return pick(LAND, seed, 3);
	if (property.categorySlug === "apartment") return pick(APARTMENTS, seed, 4);
	const exteriors = ["farmhouse", "traditional-house"].includes(property.categorySlug) || property.tags.some((tag) => tag.toLowerCase() === "akiya bank") ? [
		unsplash("photo-1570459027562-4a916cc6113f"),
		unsplash("photo-1478436127897-769e1b3f0f36"),
		unsplash("photo-1493976040374-85c8e12f0c0e"),
		AKIYA_PHOTOS.newHousesCorner,
		...HOUSE_EXTERIORS
	] : HOUSE_EXTERIORS;
	const cover = exteriors[seed % exteriors.length];
	return [cover, ...pick([...INTERIORS, ...exteriors.filter((src) => src !== cover)], seed, 3)];
}
var REAL_HOSTS = ["akiyajapan.sgp1.cdn.digitaloceanspaces.com", "athome.co.jp"];
function withListingPhotos(property) {
	const pinned = FEATURED_GALLERIES[property.id];
	if (pinned) return {
		...property,
		images: pinned
	};
	const hasUnsplash = property.images.some((src) => src.includes("unsplash.com"));
	const realPhotos = property.images.filter((src) => REAL_HOSTS.some((host) => src.includes(host)));
	if (!hasUnsplash && realPhotos.length > 0) return property;
	return {
		...property,
		images: listingGalleryFor(property)
	};
}
//#endregion
//#region src/data/more-properties.ts
var img = (id, w = 1200) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${w}&q=70`;
var IMAGES = {
	hero: img("photo-1528360983277-13d401cdc186", 1920),
	machiya: img("photo-1493976040374-85c8e12f0c0e"),
	village: img("photo-1478436127897-769e1b3f0f36"),
	kyoto: img("photo-1554797589-7241bb691973"),
	interiorShoji: img("photo-1503899036084-c55cdd92da26"),
	fusuma: img("photo-1580216643062-cf460548a66a"),
	farmhouse: img("photo-1570459027562-4a916cc6113f"),
	tokyo: img("photo-1540959733332-eab4deabeeaf"),
	fuji: img("photo-1522547902298-51566e4fb383"),
	hokkaido: img("photo-1548189482-6f43e8ca7c4a"),
	okinawa: img("photo-1533050487297-09b450131914"),
	mountains: img("photo-1517701550927-30cf4ba1dba5"),
	garden: img("photo-1524413840807-0c3cb6fa808d"),
	coast: img("photo-1519098901909-b1553a1190af"),
	temple: img("photo-1536098561742-ca998e48cbcc"),
	roof: img("photo-1545569341-9eb8b30979d9"),
	interior: img("photo-1502672260266-1c1ef2d93688"),
	street: img("photo-1480796927426-f609979314bd")
};
/** Additional listings sourced in the style of nationwide akiya/agency aggregators. */
var moreProperties = [
	{
		id: "hokkaido-apartment-1",
		title: "Renovated apartment near the shopping street",
		location: "Furano, Hokkaido",
		prefecture: "Hokkaido",
		regionSlug: "hokkaido",
		prefectureSlug: "hokkaido",
		categorySlug: "apartment",
		priceUsd: 37300,
		priceJpy: 56e5,
		addedDaysAgo: 2,
		images: [
			IMAGES.machiya,
			IMAGES.village,
			IMAGES.kyoto,
			IMAGES.fusuma
		],
		tags: [
			"Apartment",
			"3LDK",
			"Renovation Project"
		],
		extraTags: 0,
		bedrooms: 3,
		floorArea: 152,
		yearBuilt: 1943,
		amenity: "Supermarket — 4 min drive",
		description: "Managed apartment building with elevator and resident association. Utilities and fittings in working order."
	},
	{
		id: "aomori-akiya-bank-2",
		title: "Vacant house registered with the akiya bank",
		location: "Towada, Aomori Prefecture",
		prefecture: "Aomori",
		regionSlug: "tohoku",
		prefectureSlug: "aomori",
		categorySlug: "house",
		priceUsd: 3200,
		priceJpy: 48e4,
		addedDaysAgo: 8,
		images: [
			IMAGES.kyoto,
			IMAGES.tokyo,
			IMAGES.machiya,
			IMAGES.hokkaido
		],
		tags: [
			"Akiya Bank",
			"5K",
			"Move-in Ready"
		],
		extraTags: 0,
		bedrooms: 5,
		floorArea: 79,
		yearBuilt: 1972,
		landArea: 1916,
		amenity: "Supermarket — 5 min drive",
		description: "Registered through the municipal vacant-house programme; relocation grants may be available to new residents."
	},
	{
		id: "iwate-land-3",
		title: "Residential building plot",
		location: "Hanamaki, Iwate Prefecture",
		prefecture: "Iwate",
		regionSlug: "tohoku",
		prefectureSlug: "iwate",
		categorySlug: "land",
		priceUsd: 9e4,
		priceJpy: 135e5,
		addedDaysAgo: 19,
		images: [
			IMAGES.fusuma,
			IMAGES.kyoto,
			IMAGES.farmhouse,
			IMAGES.street
		],
		tags: ["Land", "Sea View"],
		extraTags: 0,
		landArea: 1043,
		amenity: "Bus stop — 15 min walk",
		description: "Level plot with road access and utilities available at the boundary. No unusual building restrictions."
	},
	{
		id: "miyagi-akiya-bank-4",
		title: "Vacant house registered with the akiya bank",
		location: "Shiroishi, Miyagi Prefecture",
		prefecture: "Miyagi",
		regionSlug: "tohoku",
		prefectureSlug: "miyagi",
		categorySlug: "house",
		priceUsd: 52e3,
		priceJpy: 78e5,
		addedDaysAgo: 19,
		images: [
			IMAGES.hokkaido,
			IMAGES.tokyo,
			IMAGES.fusuma
		],
		tags: [
			"Akiya Bank",
			"5K",
			"Near Station"
		],
		extraTags: 0,
		bedrooms: 5,
		floorArea: 171,
		yearBuilt: 1978,
		landArea: 2038,
		amenity: "Station — 4 min walk",
		description: "Registered through the municipal vacant-house programme; relocation grants may be available to new residents."
	},
	{
		id: "akita-traditional-house-5",
		title: "Traditional townhouse with courtyard",
		location: "Yokote, Akita Prefecture",
		prefecture: "Akita",
		regionSlug: "tohoku",
		prefectureSlug: "akita",
		categorySlug: "traditional-house",
		priceUsd: 43300,
		priceJpy: 65e5,
		addedDaysAgo: 22,
		images: [IMAGES.okinawa, IMAGES.interiorShoji],
		tags: [
			"Traditional House",
			"Kominka",
			"Move-in Ready"
		],
		extraTags: 0,
		bedrooms: 5,
		floorArea: 191,
		yearBuilt: 1975,
		amenity: "Station — 13 min walk",
		description: "Traditional timber construction with tatami rooms, shoji screens and deep eaves. Renovation would suit a long-term owner."
	},
	{
		id: "yamagata-akiya-bank-6",
		title: "Vacant house registered with the akiya bank",
		location: "Sakata, Yamagata Prefecture",
		prefecture: "Yamagata",
		regionSlug: "tohoku",
		prefectureSlug: "yamagata",
		categorySlug: "house",
		priceUsd: 52e3,
		priceJpy: 78e5,
		addedDaysAgo: 24,
		images: [IMAGES.village, IMAGES.fuji],
		tags: [
			"Akiya Bank",
			"3DK",
			"Sea View"
		],
		extraTags: 0,
		bedrooms: 3,
		floorArea: 210,
		yearBuilt: 2008,
		landArea: 2025,
		amenity: "Station — 14 min walk",
		description: "Registered through the municipal vacant-house programme; relocation grants may be available to new residents."
	},
	{
		id: "fukushima-land-7",
		title: "Residential building plot",
		location: "Kitakata, Fukushima Prefecture",
		prefecture: "Fukushima",
		regionSlug: "tohoku",
		prefectureSlug: "fukushima",
		categorySlug: "land",
		priceUsd: 2e3,
		priceJpy: 3e5,
		addedDaysAgo: 7,
		images: [
			IMAGES.mountains,
			IMAGES.fusuma,
			IMAGES.kyoto
		],
		tags: ["Land", "Akiya Bank"],
		extraTags: 0,
		landArea: 729,
		amenity: "Supermarket — 14 min drive",
		description: "Level plot with road access and utilities available at the boundary. No unusual building restrictions."
	},
	{
		id: "ibaraki-akiya-bank-8",
		title: "Village akiya with outbuildings",
		location: "Kasama, Ibaraki Prefecture",
		prefecture: "Ibaraki",
		regionSlug: "kanto",
		prefectureSlug: "ibaraki",
		categorySlug: "house",
		priceUsd: 5e3,
		priceJpy: 75e4,
		addedDaysAgo: 27,
		images: [IMAGES.temple, IMAGES.garden],
		tags: [
			"Akiya Bank",
			"5K",
			"Large Garden"
		],
		extraTags: 0,
		bedrooms: 5,
		floorArea: 116,
		yearBuilt: 1988,
		landArea: 1669,
		amenity: "Bus stop — 9 min walk",
		description: "Registered through the municipal vacant-house programme; relocation grants may be available to new residents."
	},
	{
		id: "tochigi-house-9",
		title: "Hillside house with valley views",
		location: "Nikko, Tochigi Prefecture",
		prefecture: "Tochigi",
		regionSlug: "kanto",
		prefectureSlug: "tochigi",
		categorySlug: "house",
		priceUsd: 1e4,
		priceJpy: 15e5,
		addedDaysAgo: 6,
		images: [IMAGES.tokyo, IMAGES.street],
		tags: [
			"House",
			"3LDK",
			"Akiya Bank"
		],
		extraTags: 0,
		bedrooms: 3,
		floorArea: 46,
		yearBuilt: 1953,
		amenity: "Bus stop — 13 min walk",
		description: "Practical family layout across two floors, with parking on site and a small garden. Sound structure with cosmetic work needed in places."
	},
	{
		id: "gunma-traditional-house-10",
		title: "Timber-framed house with tatami rooms",
		location: "Nakanojo, Gunma Prefecture",
		prefecture: "Gunma",
		regionSlug: "kanto",
		prefectureSlug: "gunma",
		categorySlug: "traditional-house",
		priceUsd: 28e3,
		priceJpy: 42e5,
		addedDaysAgo: 13,
		images: [IMAGES.interior, IMAGES.machiya],
		tags: [
			"Traditional House",
			"Kominka",
			"Move-in Ready"
		],
		extraTags: 0,
		bedrooms: 1,
		floorArea: 168,
		yearBuilt: 1986,
		amenity: "Convenience store — 8 min drive",
		description: "Traditional timber construction with tatami rooms, shoji screens and deep eaves. Renovation would suit a long-term owner."
	},
	{
		id: "saitama-apartment-11",
		title: "Mansion unit with balcony",
		location: "Chichibu, Saitama Prefecture",
		prefecture: "Saitama",
		regionSlug: "kanto",
		prefectureSlug: "saitama",
		categorySlug: "apartment",
		priceUsd: 52e3,
		priceJpy: 78e5,
		addedDaysAgo: 1,
		images: [IMAGES.kyoto, IMAGES.okinawa],
		tags: [
			"Apartment",
			"2LDK",
			"Renovation Project"
		],
		extraTags: 0,
		bedrooms: 2,
		floorArea: 182,
		yearBuilt: 1947,
		amenity: "Station — 2 min walk",
		description: "Managed apartment building with elevator and resident association. Utilities and fittings in working order."
	},
	{
		id: "chiba-apartment-12",
		title: "Compact city apartment",
		location: "Katsuura, Chiba Prefecture",
		prefecture: "Chiba",
		regionSlug: "kanto",
		prefectureSlug: "chiba",
		categorySlug: "apartment",
		priceUsd: 37300,
		priceJpy: 56e5,
		addedDaysAgo: 4,
		images: [IMAGES.fuji, IMAGES.mountains],
		tags: [
			"Apartment",
			"3LDK",
			"Snow Country"
		],
		extraTags: 0,
		bedrooms: 3,
		floorArea: 164,
		yearBuilt: 1996,
		amenity: "Bus stop — 11 min walk",
		description: "Managed apartment building with elevator and resident association. Utilities and fittings in working order."
	},
	{
		id: "tokyo-apartment-13",
		title: "Mansion unit with balcony",
		location: "Ome, Tokyo",
		prefecture: "Tokyo",
		regionSlug: "kanto",
		prefectureSlug: "tokyo",
		categorySlug: "apartment",
		priceUsd: 6500,
		priceJpy: 98e4,
		addedDaysAgo: 7,
		images: [
			IMAGES.okinawa,
			IMAGES.fuji,
			IMAGES.roof,
			IMAGES.coast
		],
		tags: [
			"Apartment",
			"3LDK",
			"Mountain View"
		],
		extraTags: 0,
		bedrooms: 3,
		floorArea: 82,
		yearBuilt: 2004,
		amenity: "Convenience store — 18 min drive",
		description: "Managed apartment building with elevator and resident association. Utilities and fittings in working order."
	},
	{
		id: "kanagawa-farmhouse-14",
		title: "Farmhouse with barn and fields",
		location: "Manazuru, Kanagawa Prefecture",
		prefecture: "Kanagawa",
		regionSlug: "kanto",
		prefectureSlug: "kanagawa",
		categorySlug: "farmhouse",
		priceUsd: 5e3,
		priceJpy: 75e4,
		addedDaysAgo: 18,
		images: [
			IMAGES.fuji,
			IMAGES.interior,
			IMAGES.mountains,
			IMAGES.temple
		],
		tags: [
			"Farmhouse",
			"Kominka",
			"Snow Country"
		],
		extraTags: 0,
		bedrooms: 5,
		floorArea: 129,
		yearBuilt: 1963,
		landArea: 999,
		amenity: "Supermarket — 14 min drive",
		description: "Rural property with attached outbuildings and workable land, set among fields and forest."
	},
	{
		id: "niigata-apartment-15",
		title: "Corner unit with mountain views",
		location: "Myoko, Niigata Prefecture",
		prefecture: "Niigata",
		regionSlug: "hokuriku",
		prefectureSlug: "niigata",
		categorySlug: "apartment",
		priceUsd: 13200,
		priceJpy: 198e4,
		addedDaysAgo: 7,
		images: [
			IMAGES.roof,
			IMAGES.mountains,
			IMAGES.hero,
			IMAGES.street
		],
		tags: [
			"Apartment",
			"3LDK",
			"Akiya Bank"
		],
		extraTags: 0,
		bedrooms: 3,
		floorArea: 133,
		yearBuilt: 1992,
		amenity: "Station — 13 min walk",
		description: "Managed apartment building with elevator and resident association. Utilities and fittings in working order."
	},
	{
		id: "toyama-apartment-16",
		title: "Compact city apartment",
		location: "Himi, Toyama Prefecture",
		prefecture: "Toyama",
		regionSlug: "hokuriku",
		prefectureSlug: "toyama",
		categorySlug: "apartment",
		priceUsd: 6500,
		priceJpy: 98e4,
		addedDaysAgo: 20,
		images: [IMAGES.roof, IMAGES.farmhouse],
		tags: [
			"Apartment",
			"1LDK",
			"Near Station"
		],
		extraTags: 0,
		bedrooms: 1,
		floorArea: 167,
		yearBuilt: 1979,
		amenity: "Convenience store — 5 min drive",
		description: "Managed apartment building with elevator and resident association. Utilities and fittings in working order."
	},
	{
		id: "ishikawa-farmhouse-17",
		title: "Rural kominka with rice paddies",
		location: "Suzu, Ishikawa Prefecture",
		prefecture: "Ishikawa",
		regionSlug: "hokuriku",
		prefectureSlug: "ishikawa",
		categorySlug: "farmhouse",
		priceUsd: 13200,
		priceJpy: 198e4,
		addedDaysAgo: 13,
		images: [
			IMAGES.fusuma,
			IMAGES.coast,
			IMAGES.okinawa
		],
		tags: [
			"Farmhouse",
			"Kominka",
			"Move-in Ready"
		],
		extraTags: 0,
		bedrooms: 1,
		floorArea: 85,
		yearBuilt: 1956,
		landArea: 720,
		amenity: "Convenience store — 6 min drive",
		description: "Rural property with attached outbuildings and workable land, set among fields and forest."
	},
	{
		id: "fukui-akiya-bank-18",
		title: "Vacant house registered with the akiya bank",
		location: "Echizen, Fukui Prefecture",
		prefecture: "Fukui",
		regionSlug: "hokuriku",
		prefectureSlug: "fukui",
		categorySlug: "house",
		priceUsd: 8e3,
		priceJpy: 12e5,
		addedDaysAgo: 1,
		images: [
			IMAGES.roof,
			IMAGES.mountains,
			IMAGES.interiorShoji,
			IMAGES.fuji
		],
		tags: [
			"Akiya Bank",
			"6K",
			"Mountain View"
		],
		extraTags: 0,
		bedrooms: 6,
		floorArea: 71,
		yearBuilt: 2002,
		landArea: 770,
		amenity: "Bus stop — 8 min walk",
		description: "Registered through the municipal vacant-house programme; relocation grants may be available to new residents."
	},
	{
		id: "yamanashi-house-19",
		title: "Detached house with south-facing garden",
		location: "Hokuto, Yamanashi Prefecture",
		prefecture: "Yamanashi",
		regionSlug: "chubu",
		prefectureSlug: "yamanashi",
		categorySlug: "house",
		priceUsd: 19900,
		priceJpy: 298e4,
		addedDaysAgo: 18,
		images: [IMAGES.hokkaido, IMAGES.interior],
		tags: [
			"House",
			"2LDK",
			"Snow Country"
		],
		extraTags: 0,
		bedrooms: 2,
		floorArea: 60,
		yearBuilt: 1980,
		amenity: "Bus stop — 18 min walk",
		description: "Practical family layout across two floors, with parking on site and a small garden. Sound structure with cosmetic work needed in places."
	},
	{
		id: "nagano-traditional-house-20",
		title: "Historic house with lattice frontage",
		location: "Iida, Nagano Prefecture",
		prefecture: "Nagano",
		regionSlug: "chubu",
		prefectureSlug: "nagano",
		categorySlug: "traditional-house",
		priceUsd: 8e3,
		priceJpy: 12e5,
		addedDaysAgo: 1,
		images: [
			IMAGES.interiorShoji,
			IMAGES.interior,
			IMAGES.hero,
			IMAGES.coast
		],
		tags: [
			"Traditional House",
			"Kominka",
			"Mountain View"
		],
		extraTags: 0,
		bedrooms: 2,
		floorArea: 81,
		yearBuilt: 1995,
		amenity: "Station — 5 min drive",
		description: "Traditional timber construction with tatami rooms, shoji screens and deep eaves. Renovation would suit a long-term owner."
	},
	{
		id: "gifu-house-21",
		title: "Two-storey house with garage",
		location: "Ena, Gifu Prefecture",
		prefecture: "Gifu",
		regionSlug: "chubu",
		prefectureSlug: "gifu",
		categorySlug: "house",
		priceUsd: 28e3,
		priceJpy: 42e5,
		addedDaysAgo: 7,
		images: [
			IMAGES.interior,
			IMAGES.street,
			IMAGES.roof,
			IMAGES.garden
		],
		tags: [
			"House",
			"1LDK",
			"Renovation Project"
		],
		extraTags: 0,
		bedrooms: 1,
		floorArea: 70,
		yearBuilt: 1999,
		amenity: "Bus stop — 2 min walk",
		description: "Practical family layout across two floors, with parking on site and a small garden. Sound structure with cosmetic work needed in places."
	},
	{
		id: "shizuoka-akiya-bank-22",
		title: "Empty house awaiting renovation",
		location: "Ito, Shizuoka Prefecture",
		prefecture: "Shizuoka",
		regionSlug: "chubu",
		prefectureSlug: "shizuoka",
		categorySlug: "house",
		priceUsd: 28e3,
		priceJpy: 42e5,
		addedDaysAgo: 17,
		images: [
			IMAGES.interior,
			IMAGES.street,
			IMAGES.farmhouse,
			IMAGES.mountains
		],
		tags: ["Akiya Bank", "6DK"],
		extraTags: 0,
		bedrooms: 6,
		floorArea: 178,
		yearBuilt: 1968,
		landArea: 1029,
		amenity: "Bus stop — 6 min walk",
		description: "Registered through the municipal vacant-house programme; relocation grants may be available to new residents."
	},
	{
		id: "aichi-house-23",
		title: "Two-storey house with garage",
		location: "Toyota, Aichi Prefecture",
		prefecture: "Aichi",
		regionSlug: "chubu",
		prefectureSlug: "aichi",
		categorySlug: "house",
		priceUsd: 37300,
		priceJpy: 56e5,
		addedDaysAgo: 22,
		images: [
			IMAGES.okinawa,
			IMAGES.village,
			IMAGES.tokyo
		],
		tags: [
			"House",
			"1DK",
			"Sea View"
		],
		extraTags: 0,
		bedrooms: 1,
		floorArea: 84,
		yearBuilt: 1981,
		amenity: "Supermarket — 10 min drive",
		description: "Practical family layout across two floors, with parking on site and a small garden. Sound structure with cosmetic work needed in places."
	},
	{
		id: "mie-akiya-bank-24",
		title: "Village akiya with outbuildings",
		location: "Iga, Mie Prefecture",
		prefecture: "Mie",
		regionSlug: "kansai",
		prefectureSlug: "mie",
		categorySlug: "house",
		priceUsd: 16e3,
		priceJpy: 24e5,
		addedDaysAgo: 23,
		images: [
			IMAGES.kyoto,
			IMAGES.garden,
			IMAGES.roof,
			IMAGES.village
		],
		tags: [
			"Akiya Bank",
			"5K",
			"Near Station"
		],
		extraTags: 0,
		bedrooms: 5,
		floorArea: 148,
		yearBuilt: 1978,
		landArea: 1925,
		amenity: "Supermarket — 13 min drive",
		description: "Registered through the municipal vacant-house programme; relocation grants may be available to new residents."
	},
	{
		id: "shiga-house-25",
		title: "Renovated home near the station",
		location: "Nagahama, Shiga Prefecture",
		prefecture: "Shiga",
		regionSlug: "kansai",
		prefectureSlug: "shiga",
		categorySlug: "house",
		priceUsd: 32e3,
		priceJpy: 48e5,
		addedDaysAgo: 11,
		images: [IMAGES.okinawa, IMAGES.temple],
		tags: [
			"House",
			"5DK",
			"Renovation Project"
		],
		extraTags: 0,
		bedrooms: 5,
		floorArea: 120,
		yearBuilt: 2e3,
		amenity: "Convenience store — 5 min drive",
		description: "Practical family layout across two floors, with parking on site and a small garden. Sound structure with cosmetic work needed in places."
	},
	{
		id: "kyoto-house-26",
		title: "Renovated home near the station",
		location: "Ayabe, Kyoto",
		prefecture: "Kyoto",
		regionSlug: "kansai",
		prefectureSlug: "kyoto",
		categorySlug: "house",
		priceUsd: 5e3,
		priceJpy: 75e4,
		addedDaysAgo: 28,
		images: [
			IMAGES.fuji,
			IMAGES.machiya,
			IMAGES.fusuma
		],
		tags: [
			"House",
			"3LDK",
			"Mountain View"
		],
		extraTags: 0,
		bedrooms: 3,
		floorArea: 148,
		yearBuilt: 1954,
		amenity: "Station — 18 min drive",
		description: "Practical family layout across two floors, with parking on site and a small garden. Sound structure with cosmetic work needed in places."
	},
	{
		id: "osaka-akiya-bank-27",
		title: "Empty house awaiting renovation",
		location: "Sakai, Osaka",
		prefecture: "Osaka",
		regionSlug: "kansai",
		prefectureSlug: "osaka",
		categorySlug: "house",
		priceUsd: 28e3,
		priceJpy: 42e5,
		addedDaysAgo: 29,
		images: [IMAGES.fuji, IMAGES.machiya],
		tags: [
			"Akiya Bank",
			"3K",
			"Mountain View"
		],
		extraTags: 0,
		bedrooms: 3,
		floorArea: 49,
		yearBuilt: 1946,
		landArea: 1267,
		amenity: "Convenience store — 9 min drive",
		description: "Registered through the municipal vacant-house programme; relocation grants may be available to new residents."
	},
	{
		id: "hyogo-land-28",
		title: "Cleared plot with road frontage",
		location: "Sasayama, Hyogo Prefecture",
		prefecture: "Hyogo",
		regionSlug: "kansai",
		prefectureSlug: "hyogo",
		categorySlug: "land",
		priceUsd: 6500,
		priceJpy: 98e4,
		addedDaysAgo: 2,
		images: [
			IMAGES.hero,
			IMAGES.okinawa,
			IMAGES.coast
		],
		tags: ["Land", "Large Garden"],
		extraTags: 0,
		landArea: 1176,
		amenity: "Convenience store — 7 min drive",
		description: "Level plot with road access and utilities available at the boundary. No unusual building restrictions."
	},
	{
		id: "nara-house-29",
		title: "Renovated home near the station",
		location: "Gojo, Nara Prefecture",
		prefecture: "Nara",
		regionSlug: "kansai",
		prefectureSlug: "nara",
		categorySlug: "house",
		priceUsd: 1e4,
		priceJpy: 15e5,
		addedDaysAgo: 17,
		images: [IMAGES.hokkaido, IMAGES.street],
		tags: [
			"House",
			"2LDK",
			"Large Garden"
		],
		extraTags: 0,
		bedrooms: 2,
		floorArea: 114,
		yearBuilt: 1979,
		amenity: "Convenience store — 10 min drive",
		description: "Practical family layout across two floors, with parking on site and a small garden. Sound structure with cosmetic work needed in places."
	},
	{
		id: "wakayama-house-30",
		title: "Renovated home near the station",
		location: "Tanabe, Wakayama Prefecture",
		prefecture: "Wakayama",
		regionSlug: "kansai",
		prefectureSlug: "wakayama",
		categorySlug: "house",
		priceUsd: 2e3,
		priceJpy: 3e5,
		addedDaysAgo: 22,
		images: [
			IMAGES.interior,
			IMAGES.farmhouse,
			IMAGES.roof,
			IMAGES.kyoto
		],
		tags: [
			"House",
			"5DK",
			"Sea View"
		],
		extraTags: 0,
		bedrooms: 5,
		floorArea: 145,
		yearBuilt: 1999,
		amenity: "Station — 8 min walk",
		description: "Practical family layout across two floors, with parking on site and a small garden. Sound structure with cosmetic work needed in places."
	},
	{
		id: "tottori-land-31",
		title: "Residential building plot",
		location: "Kurayoshi, Tottori Prefecture",
		prefecture: "Tottori",
		regionSlug: "chugoku",
		prefectureSlug: "tottori",
		categorySlug: "land",
		priceUsd: 13200,
		priceJpy: 198e4,
		addedDaysAgo: 3,
		images: [
			IMAGES.interiorShoji,
			IMAGES.garden,
			IMAGES.mountains,
			IMAGES.hero
		],
		tags: ["Land", "Mountain View"],
		extraTags: 0,
		landArea: 1246,
		amenity: "Bus stop — 7 min walk",
		description: "Level plot with road access and utilities available at the boundary. No unusual building restrictions."
	},
	{
		id: "shimane-house-32",
		title: "Two-storey house with garage",
		location: "Izumo, Shimane Prefecture",
		prefecture: "Shimane",
		regionSlug: "chugoku",
		prefectureSlug: "shimane",
		categorySlug: "house",
		priceUsd: 37300,
		priceJpy: 56e5,
		addedDaysAgo: 9,
		images: [
			IMAGES.hokkaido,
			IMAGES.tokyo,
			IMAGES.street,
			IMAGES.hero
		],
		tags: [
			"House",
			"1DK",
			"Mountain View"
		],
		extraTags: 0,
		bedrooms: 1,
		floorArea: 112,
		yearBuilt: 1981,
		amenity: "Station — 12 min walk",
		description: "Practical family layout across two floors, with parking on site and a small garden. Sound structure with cosmetic work needed in places."
	},
	{
		id: "okayama-house-33",
		title: "Renovated home near the station",
		location: "Takahashi, Okayama Prefecture",
		prefecture: "Okayama",
		regionSlug: "chugoku",
		prefectureSlug: "okayama",
		categorySlug: "house",
		priceUsd: 23300,
		priceJpy: 35e5,
		addedDaysAgo: 3,
		images: [IMAGES.mountains, IMAGES.fusuma],
		tags: [
			"House",
			"3LDK",
			"Snow Country"
		],
		extraTags: 0,
		bedrooms: 3,
		floorArea: 173,
		yearBuilt: 1960,
		amenity: "Supermarket — 18 min drive",
		description: "Practical family layout across two floors, with parking on site and a small garden. Sound structure with cosmetic work needed in places."
	},
	{
		id: "hiroshima-house-34",
		title: "Family home on a quiet residential street",
		location: "Onomichi, Hiroshima Prefecture",
		prefecture: "Hiroshima",
		regionSlug: "chugoku",
		prefectureSlug: "hiroshima",
		categorySlug: "house",
		priceUsd: 19900,
		priceJpy: 298e4,
		addedDaysAgo: 10,
		images: [IMAGES.interiorShoji, IMAGES.garden],
		tags: [
			"House",
			"6LDK",
			"Move-in Ready"
		],
		extraTags: 0,
		bedrooms: 6,
		floorArea: 104,
		yearBuilt: 1945,
		amenity: "Station — 18 min drive",
		description: "Practical family layout across two floors, with parking on site and a small garden. Sound structure with cosmetic work needed in places."
	},
	{
		id: "yamaguchi-farmhouse-35",
		title: "Countryside farmhouse with storehouse",
		location: "Hagi, Yamaguchi Prefecture",
		prefecture: "Yamaguchi",
		regionSlug: "chugoku",
		prefectureSlug: "yamaguchi",
		categorySlug: "farmhouse",
		priceUsd: 37300,
		priceJpy: 56e5,
		addedDaysAgo: 29,
		images: [
			IMAGES.roof,
			IMAGES.interiorShoji,
			IMAGES.hokkaido
		],
		tags: [
			"Farmhouse",
			"Kominka",
			"Renovation Project"
		],
		extraTags: 0,
		bedrooms: 6,
		floorArea: 154,
		yearBuilt: 1999,
		landArea: 770,
		amenity: "Station — 18 min drive",
		description: "Rural property with attached outbuildings and workable land, set among fields and forest."
	},
	{
		id: "tokushima-house-36",
		title: "Family home on a quiet residential street",
		location: "Anan, Tokushima Prefecture",
		prefecture: "Tokushima",
		regionSlug: "shikoku",
		prefectureSlug: "tokushima",
		categorySlug: "house",
		priceUsd: 16e3,
		priceJpy: 24e5,
		addedDaysAgo: 13,
		images: [IMAGES.hero, IMAGES.machiya],
		tags: [
			"House",
			"5LDK",
			"Snow Country"
		],
		extraTags: 0,
		bedrooms: 5,
		floorArea: 57,
		yearBuilt: 2015,
		amenity: "Convenience store — 9 min drive",
		description: "Practical family layout across two floors, with parking on site and a small garden. Sound structure with cosmetic work needed in places."
	},
	{
		id: "kagawa-land-37",
		title: "Corner plot in a quiet subdivision",
		location: "Marugame, Kagawa Prefecture",
		prefecture: "Kagawa",
		regionSlug: "shikoku",
		prefectureSlug: "kagawa",
		categorySlug: "land",
		priceUsd: 2e3,
		priceJpy: 3e5,
		addedDaysAgo: 9,
		images: [
			IMAGES.village,
			IMAGES.interior,
			IMAGES.street
		],
		tags: ["Land", "Sea View"],
		extraTags: 0,
		landArea: 1287,
		amenity: "Supermarket — 8 min drive",
		description: "Level plot with road access and utilities available at the boundary. No unusual building restrictions."
	},
	{
		id: "ehime-farmhouse-38",
		title: "Countryside farmhouse with storehouse",
		location: "Uchiko, Ehime Prefecture",
		prefecture: "Ehime",
		regionSlug: "shikoku",
		prefectureSlug: "ehime",
		categorySlug: "farmhouse",
		priceUsd: 52e3,
		priceJpy: 78e5,
		addedDaysAgo: 21,
		images: [
			IMAGES.garden,
			IMAGES.village,
			IMAGES.roof
		],
		tags: [
			"Farmhouse",
			"Farmland",
			"Renovation Project"
		],
		extraTags: 0,
		bedrooms: 2,
		floorArea: 64,
		yearBuilt: 2011,
		landArea: 803,
		amenity: "Station — 10 min walk",
		description: "Rural property with attached outbuildings and workable land, set among fields and forest."
	},
	{
		id: "kochi-farmhouse-39",
		title: "Countryside farmhouse with storehouse",
		location: "Sukumo, Kochi Prefecture",
		prefecture: "Kochi",
		regionSlug: "shikoku",
		prefectureSlug: "kochi",
		categorySlug: "farmhouse",
		priceUsd: 23300,
		priceJpy: 35e5,
		addedDaysAgo: 4,
		images: [
			IMAGES.interiorShoji,
			IMAGES.hero,
			IMAGES.roof,
			IMAGES.interior
		],
		tags: [
			"Farmhouse",
			"Farmland",
			"Large Garden"
		],
		extraTags: 0,
		bedrooms: 2,
		floorArea: 170,
		yearBuilt: 1972,
		landArea: 2315,
		amenity: "Station — 16 min walk",
		description: "Rural property with attached outbuildings and workable land, set among fields and forest."
	},
	{
		id: "fukuoka-akiya-bank-40",
		title: "Akiya-bank home with garden plot",
		location: "Ukiha, Fukuoka Prefecture",
		prefecture: "Fukuoka",
		regionSlug: "kyushu",
		prefectureSlug: "fukuoka",
		categorySlug: "house",
		priceUsd: 6500,
		priceJpy: 98e4,
		addedDaysAgo: 15,
		images: [
			IMAGES.farmhouse,
			IMAGES.hokkaido,
			IMAGES.village,
			IMAGES.temple
		],
		tags: [
			"Akiya Bank",
			"5DK",
			"Renovation Project"
		],
		extraTags: 0,
		bedrooms: 5,
		floorArea: 160,
		yearBuilt: 1969,
		landArea: 1784,
		amenity: "Supermarket — 8 min drive",
		description: "Registered through the municipal vacant-house programme; relocation grants may be available to new residents."
	},
	{
		id: "saga-traditional-house-41",
		title: "Historic house with lattice frontage",
		location: "Karatsu, Saga Prefecture",
		prefecture: "Saga",
		regionSlug: "kyushu",
		prefectureSlug: "saga",
		categorySlug: "traditional-house",
		priceUsd: 5e3,
		priceJpy: 75e4,
		addedDaysAgo: 27,
		images: [IMAGES.interior, IMAGES.fuji],
		tags: [
			"Traditional House",
			"Kominka",
			"Mountain View"
		],
		extraTags: 0,
		bedrooms: 5,
		floorArea: 116,
		yearBuilt: 1949,
		amenity: "Station — 9 min walk",
		description: "Traditional timber construction with tatami rooms, shoji screens and deep eaves. Renovation would suit a long-term owner."
	},
	{
		id: "nagasaki-akiya-bank-42",
		title: "Empty house awaiting renovation",
		location: "Unzen, Nagasaki Prefecture",
		prefecture: "Nagasaki",
		regionSlug: "kyushu",
		prefectureSlug: "nagasaki",
		categorySlug: "house",
		priceUsd: 37300,
		priceJpy: 56e5,
		addedDaysAgo: 10,
		images: [IMAGES.fusuma, IMAGES.hero],
		tags: ["Akiya Bank", "2DK"],
		extraTags: 0,
		bedrooms: 2,
		floorArea: 151,
		yearBuilt: 1979,
		landArea: 1740,
		amenity: "Station — 5 min walk",
		description: "Registered through the municipal vacant-house programme; relocation grants may be available to new residents."
	},
	{
		id: "kumamoto-house-43",
		title: "Detached house with south-facing garden",
		location: "Amakusa, Kumamoto Prefecture",
		prefecture: "Kumamoto",
		regionSlug: "kyushu",
		prefectureSlug: "kumamoto",
		categorySlug: "house",
		priceUsd: 28e3,
		priceJpy: 42e5,
		addedDaysAgo: 12,
		images: [
			IMAGES.garden,
			IMAGES.kyoto,
			IMAGES.farmhouse
		],
		tags: [
			"House",
			"4LDK",
			"Large Garden"
		],
		extraTags: 0,
		bedrooms: 4,
		floorArea: 144,
		yearBuilt: 2010,
		amenity: "Convenience store — 13 min drive",
		description: "Practical family layout across two floors, with parking on site and a small garden. Sound structure with cosmetic work needed in places."
	},
	{
		id: "oita-land-44",
		title: "Cleared plot with road frontage",
		location: "Bungo-Ono, Oita Prefecture",
		prefecture: "Oita",
		regionSlug: "kyushu",
		prefectureSlug: "oita",
		categorySlug: "land",
		priceUsd: 3200,
		priceJpy: 48e4,
		addedDaysAgo: 9,
		images: [
			IMAGES.kyoto,
			IMAGES.machiya,
			IMAGES.hokkaido
		],
		tags: ["Land", "Mountain View"],
		extraTags: 0,
		landArea: 2292,
		amenity: "Station — 8 min walk",
		description: "Level plot with road access and utilities available at the boundary. No unusual building restrictions."
	},
	{
		id: "miyazaki-akiya-bank-45",
		title: "Empty house awaiting renovation",
		location: "Hyuga, Miyazaki Prefecture",
		prefecture: "Miyazaki",
		regionSlug: "kyushu",
		prefectureSlug: "miyazaki",
		categorySlug: "house",
		priceUsd: 2e3,
		priceJpy: 3e5,
		addedDaysAgo: 20,
		images: [
			IMAGES.garden,
			IMAGES.farmhouse,
			IMAGES.village,
			IMAGES.hero
		],
		tags: [
			"Akiya Bank",
			"6K",
			"Move-in Ready"
		],
		extraTags: 0,
		bedrooms: 6,
		floorArea: 118,
		yearBuilt: 1997,
		landArea: 400,
		amenity: "Station — 6 min drive",
		description: "Registered through the municipal vacant-house programme; relocation grants may be available to new residents."
	},
	{
		id: "kagoshima-akiya-bank-46",
		title: "Empty house awaiting renovation",
		location: "Ibusuki, Kagoshima Prefecture",
		prefecture: "Kagoshima",
		regionSlug: "kyushu",
		prefectureSlug: "kagoshima",
		categorySlug: "house",
		priceUsd: 43300,
		priceJpy: 65e5,
		addedDaysAgo: 21,
		images: [
			IMAGES.hokkaido,
			IMAGES.street,
			IMAGES.fuji
		],
		tags: [
			"Akiya Bank",
			"3K",
			"Large Garden"
		],
		extraTags: 0,
		bedrooms: 3,
		floorArea: 168,
		yearBuilt: 2006,
		landArea: 1815,
		amenity: "Convenience store — 7 min drive",
		description: "Registered through the municipal vacant-house programme; relocation grants may be available to new residents."
	},
	{
		id: "okinawa-apartment-47",
		title: "Compact city apartment",
		location: "Uruma, Okinawa",
		prefecture: "Okinawa",
		regionSlug: "okinawa",
		prefectureSlug: "okinawa",
		categorySlug: "apartment",
		priceUsd: 5e3,
		priceJpy: 75e4,
		addedDaysAgo: 11,
		images: [IMAGES.interior, IMAGES.roof],
		tags: [
			"Apartment",
			"3LDK",
			"Near Station"
		],
		extraTags: 0,
		bedrooms: 3,
		floorArea: 80,
		yearBuilt: 2005,
		amenity: "Supermarket — 9 min drive",
		description: "Managed apartment building with elevator and resident association. Utilities and fittings in working order."
	},
	{
		id: "hokkaido-apartment-48",
		title: "Mansion unit with balcony",
		location: "Kitami, Hokkaido",
		prefecture: "Hokkaido",
		regionSlug: "hokkaido",
		prefectureSlug: "hokkaido",
		categorySlug: "apartment",
		priceUsd: 28e3,
		priceJpy: 42e5,
		addedDaysAgo: 24,
		images: [
			IMAGES.village,
			IMAGES.okinawa,
			IMAGES.tokyo,
			IMAGES.fusuma
		],
		tags: [
			"Apartment",
			"3LDK",
			"Near Station"
		],
		extraTags: 0,
		bedrooms: 3,
		floorArea: 150,
		yearBuilt: 2002,
		amenity: "Supermarket — 14 min drive",
		description: "Managed apartment building with elevator and resident association. Utilities and fittings in working order."
	},
	{
		id: "aomori-land-49",
		title: "Residential building plot",
		location: "Mutsu, Aomori Prefecture",
		prefecture: "Aomori",
		regionSlug: "tohoku",
		prefectureSlug: "aomori",
		categorySlug: "land",
		priceUsd: 3200,
		priceJpy: 48e4,
		addedDaysAgo: 9,
		images: [
			IMAGES.fuji,
			IMAGES.mountains,
			IMAGES.interiorShoji
		],
		tags: ["Land", "Near Station"],
		extraTags: 0,
		landArea: 1775,
		amenity: "Bus stop — 16 min walk",
		description: "Level plot with road access and utilities available at the boundary. No unusual building restrictions."
	},
	{
		id: "iwate-land-50",
		title: "Corner plot in a quiet subdivision",
		location: "Ichinoseki, Iwate Prefecture",
		prefecture: "Iwate",
		regionSlug: "tohoku",
		prefectureSlug: "iwate",
		categorySlug: "land",
		priceUsd: 2e3,
		priceJpy: 3e5,
		addedDaysAgo: 1,
		images: [IMAGES.machiya, IMAGES.coast],
		tags: ["Land", "Akiya Bank"],
		extraTags: 0,
		landArea: 1803,
		amenity: "Station — 16 min drive",
		description: "Level plot with road access and utilities available at the boundary. No unusual building restrictions."
	},
	{
		id: "miyagi-apartment-51",
		title: "Compact city apartment",
		location: "Shiroishi, Miyagi Prefecture",
		prefecture: "Miyagi",
		regionSlug: "tohoku",
		prefectureSlug: "miyagi",
		categorySlug: "apartment",
		priceUsd: 6500,
		priceJpy: 98e4,
		addedDaysAgo: 3,
		images: [IMAGES.interiorShoji, IMAGES.street],
		tags: [
			"Apartment",
			"1LDK",
			"Sea View"
		],
		extraTags: 0,
		bedrooms: 1,
		floorArea: 45,
		yearBuilt: 1951,
		amenity: "Supermarket — 3 min drive",
		description: "Managed apartment building with elevator and resident association. Utilities and fittings in working order."
	},
	{
		id: "akita-farmhouse-52",
		title: "Farmhouse with barn and fields",
		location: "Yuzawa, Akita Prefecture",
		prefecture: "Akita",
		regionSlug: "tohoku",
		prefectureSlug: "akita",
		categorySlug: "farmhouse",
		priceUsd: 23300,
		priceJpy: 35e5,
		addedDaysAgo: 3,
		images: [IMAGES.fuji, IMAGES.interior],
		tags: [
			"Farmhouse",
			"Farmland",
			"Sea View"
		],
		extraTags: 0,
		bedrooms: 5,
		floorArea: 194,
		yearBuilt: 1959,
		landArea: 1789,
		amenity: "Station — 9 min walk",
		description: "Rural property with attached outbuildings and workable land, set among fields and forest."
	},
	{
		id: "yamagata-house-53",
		title: "Hillside house with valley views",
		location: "Sakata, Yamagata Prefecture",
		prefecture: "Yamagata",
		regionSlug: "tohoku",
		prefectureSlug: "yamagata",
		categorySlug: "house",
		priceUsd: 2e3,
		priceJpy: 3e5,
		addedDaysAgo: 8,
		images: [
			IMAGES.hokkaido,
			IMAGES.temple,
			IMAGES.fuji,
			IMAGES.fusuma
		],
		tags: [
			"House",
			"2LDK",
			"Akiya Bank"
		],
		extraTags: 0,
		bedrooms: 2,
		floorArea: 52,
		yearBuilt: 1987,
		amenity: "Station — 3 min walk",
		description: "Practical family layout across two floors, with parking on site and a small garden. Sound structure with cosmetic work needed in places."
	},
	{
		id: "fukushima-apartment-54",
		title: "Corner unit with mountain views",
		location: "Aizuwakamatsu, Fukushima Prefecture",
		prefecture: "Fukushima",
		regionSlug: "tohoku",
		prefectureSlug: "fukushima",
		categorySlug: "apartment",
		priceUsd: 59300,
		priceJpy: 89e5,
		addedDaysAgo: 8,
		images: [
			IMAGES.coast,
			IMAGES.village,
			IMAGES.fuji,
			IMAGES.kyoto
		],
		tags: [
			"Apartment",
			"1LDK",
			"Move-in Ready"
		],
		extraTags: 0,
		bedrooms: 1,
		floorArea: 131,
		yearBuilt: 1988,
		amenity: "Station — 14 min walk",
		description: "Managed apartment building with elevator and resident association. Utilities and fittings in working order."
	},
	{
		id: "ibaraki-house-55",
		title: "Two-storey house with garage",
		location: "Hitachiota, Ibaraki Prefecture",
		prefecture: "Ibaraki",
		regionSlug: "kanto",
		prefectureSlug: "ibaraki",
		categorySlug: "house",
		priceUsd: 23300,
		priceJpy: 35e5,
		addedDaysAgo: 8,
		images: [
			IMAGES.interior,
			IMAGES.village,
			IMAGES.farmhouse,
			IMAGES.tokyo
		],
		tags: [
			"House",
			"2LDK",
			"Large Garden"
		],
		extraTags: 0,
		bedrooms: 2,
		floorArea: 112,
		yearBuilt: 1972,
		amenity: "Convenience store — 17 min drive",
		description: "Practical family layout across two floors, with parking on site and a small garden. Sound structure with cosmetic work needed in places."
	},
	{
		id: "tochigi-apartment-56",
		title: "Renovated apartment near the shopping street",
		location: "Mooka, Tochigi Prefecture",
		prefecture: "Tochigi",
		regionSlug: "kanto",
		prefectureSlug: "tochigi",
		categorySlug: "apartment",
		priceUsd: 16e3,
		priceJpy: 24e5,
		addedDaysAgo: 1,
		images: [
			IMAGES.coast,
			IMAGES.machiya,
			IMAGES.interiorShoji
		],
		tags: [
			"Apartment",
			"2LDK",
			"Renovation Project"
		],
		extraTags: 0,
		bedrooms: 2,
		floorArea: 151,
		yearBuilt: 1941,
		amenity: "Convenience store — 7 min drive",
		description: "Managed apartment building with elevator and resident association. Utilities and fittings in working order."
	},
	{
		id: "gunma-akiya-bank-57",
		title: "Empty house awaiting renovation",
		location: "Kiryu, Gunma Prefecture",
		prefecture: "Gunma",
		regionSlug: "kanto",
		prefectureSlug: "gunma",
		categorySlug: "house",
		priceUsd: 28e3,
		priceJpy: 42e5,
		addedDaysAgo: 2,
		images: [
			IMAGES.kyoto,
			IMAGES.village,
			IMAGES.fusuma,
			IMAGES.roof
		],
		tags: [
			"Akiya Bank",
			"6DK",
			"Mountain View"
		],
		extraTags: 0,
		bedrooms: 6,
		floorArea: 141,
		yearBuilt: 1982,
		landArea: 1558,
		amenity: "Bus stop — 7 min walk",
		description: "Registered through the municipal vacant-house programme; relocation grants may be available to new residents."
	},
	{
		id: "saitama-house-58",
		title: "Renovated home near the station",
		location: "Chichibu, Saitama Prefecture",
		prefecture: "Saitama",
		regionSlug: "kanto",
		prefectureSlug: "saitama",
		categorySlug: "house",
		priceUsd: 5e3,
		priceJpy: 75e4,
		addedDaysAgo: 12,
		images: [
			IMAGES.village,
			IMAGES.mountains,
			IMAGES.coast
		],
		tags: [
			"House",
			"4LDK",
			"Near Station"
		],
		extraTags: 0,
		bedrooms: 4,
		floorArea: 67,
		yearBuilt: 1941,
		amenity: "Bus stop — 8 min walk",
		description: "Practical family layout across two floors, with parking on site and a small garden. Sound structure with cosmetic work needed in places."
	},
	{
		id: "chiba-traditional-house-59",
		title: "Historic house with lattice frontage",
		location: "Isumi, Chiba Prefecture",
		prefecture: "Chiba",
		regionSlug: "kanto",
		prefectureSlug: "chiba",
		categorySlug: "traditional-house",
		priceUsd: 52e3,
		priceJpy: 78e5,
		addedDaysAgo: 14,
		images: [IMAGES.okinawa, IMAGES.mountains],
		tags: [
			"Traditional House",
			"Kominka",
			"Renovation Project"
		],
		extraTags: 0,
		bedrooms: 6,
		floorArea: 148,
		yearBuilt: 1940,
		amenity: "Bus stop — 3 min walk",
		description: "Traditional timber construction with tatami rooms, shoji screens and deep eaves. Renovation would suit a long-term owner."
	},
	{
		id: "tokyo-house-60",
		title: "Detached house with south-facing garden",
		location: "Hachioji, Tokyo",
		prefecture: "Tokyo",
		regionSlug: "kanto",
		prefectureSlug: "tokyo",
		categorySlug: "house",
		priceUsd: 3200,
		priceJpy: 48e4,
		addedDaysAgo: 20,
		images: [
			IMAGES.farmhouse,
			IMAGES.village,
			IMAGES.okinawa
		],
		tags: [
			"House",
			"3LDK",
			"Large Garden"
		],
		extraTags: 0,
		bedrooms: 3,
		floorArea: 126,
		yearBuilt: 1970,
		amenity: "Station — 2 min walk",
		description: "Practical family layout across two floors, with parking on site and a small garden. Sound structure with cosmetic work needed in places."
	},
	{
		id: "kanagawa-traditional-house-61",
		title: "Timber-framed house with tatami rooms",
		location: "Hadano, Kanagawa Prefecture",
		prefecture: "Kanagawa",
		regionSlug: "kanto",
		prefectureSlug: "kanagawa",
		categorySlug: "traditional-house",
		priceUsd: 5e3,
		priceJpy: 75e4,
		addedDaysAgo: 26,
		images: [IMAGES.tokyo, IMAGES.kyoto],
		tags: [
			"Traditional House",
			"Kominka",
			"Akiya Bank"
		],
		extraTags: 0,
		bedrooms: 4,
		floorArea: 171,
		yearBuilt: 1951,
		amenity: "Bus stop — 7 min walk",
		description: "Traditional timber construction with tatami rooms, shoji screens and deep eaves. Renovation would suit a long-term owner."
	},
	{
		id: "niigata-farmhouse-62",
		title: "Rural kominka with rice paddies",
		location: "Tokamachi, Niigata Prefecture",
		prefecture: "Niigata",
		regionSlug: "hokuriku",
		prefectureSlug: "niigata",
		categorySlug: "farmhouse",
		priceUsd: 23300,
		priceJpy: 35e5,
		addedDaysAgo: 26,
		images: [
			IMAGES.interiorShoji,
			IMAGES.tokyo,
			IMAGES.okinawa,
			IMAGES.coast
		],
		tags: [
			"Farmhouse",
			"Farmland",
			"Akiya Bank"
		],
		extraTags: 0,
		bedrooms: 1,
		floorArea: 176,
		yearBuilt: 1960,
		landArea: 1804,
		amenity: "Supermarket — 9 min drive",
		description: "Rural property with attached outbuildings and workable land, set among fields and forest."
	},
	{
		id: "toyama-house-63",
		title: "Family home on a quiet residential street",
		location: "Tonami, Toyama Prefecture",
		prefecture: "Toyama",
		regionSlug: "hokuriku",
		prefectureSlug: "toyama",
		categorySlug: "house",
		priceUsd: 3200,
		priceJpy: 48e4,
		addedDaysAgo: 9,
		images: [
			IMAGES.street,
			IMAGES.okinawa,
			IMAGES.fusuma
		],
		tags: [
			"House",
			"1DK",
			"Sea View"
		],
		extraTags: 0,
		bedrooms: 1,
		floorArea: 98,
		yearBuilt: 1947,
		amenity: "Bus stop — 17 min walk",
		description: "Practical family layout across two floors, with parking on site and a small garden. Sound structure with cosmetic work needed in places."
	},
	{
		id: "ishikawa-akiya-bank-64",
		title: "Vacant house registered with the akiya bank",
		location: "Komatsu, Ishikawa Prefecture",
		prefecture: "Ishikawa",
		regionSlug: "hokuriku",
		prefectureSlug: "ishikawa",
		categorySlug: "house",
		priceUsd: 1e4,
		priceJpy: 15e5,
		addedDaysAgo: 25,
		images: [IMAGES.interiorShoji, IMAGES.coast],
		tags: [
			"Akiya Bank",
			"3DK",
			"Near Station"
		],
		extraTags: 0,
		bedrooms: 3,
		floorArea: 116,
		yearBuilt: 2007,
		landArea: 1296,
		amenity: "Station — 10 min walk",
		description: "Registered through the municipal vacant-house programme; relocation grants may be available to new residents."
	},
	{
		id: "fukui-land-65",
		title: "Cleared plot with road frontage",
		location: "Echizen, Fukui Prefecture",
		prefecture: "Fukui",
		regionSlug: "hokuriku",
		prefectureSlug: "fukui",
		categorySlug: "land",
		priceUsd: 13200,
		priceJpy: 198e4,
		addedDaysAgo: 10,
		images: [
			IMAGES.tokyo,
			IMAGES.fusuma,
			IMAGES.street
		],
		tags: ["Land", "Near Station"],
		extraTags: 0,
		landArea: 971,
		amenity: "Station — 4 min walk",
		description: "Level plot with road access and utilities available at the boundary. No unusual building restrictions."
	},
	{
		id: "yamanashi-land-66",
		title: "Residential building plot",
		location: "Fujikawaguchiko, Yamanashi Prefecture",
		prefecture: "Yamanashi",
		regionSlug: "chubu",
		prefectureSlug: "yamanashi",
		categorySlug: "land",
		priceUsd: 16e3,
		priceJpy: 24e5,
		addedDaysAgo: 4,
		images: [
			IMAGES.interior,
			IMAGES.tokyo,
			IMAGES.kyoto,
			IMAGES.okinawa
		],
		tags: ["Land", "Akiya Bank"],
		extraTags: 0,
		landArea: 2144,
		amenity: "Supermarket — 16 min drive",
		description: "Level plot with road access and utilities available at the boundary. No unusual building restrictions."
	},
	{
		id: "nagano-house-67",
		title: "Family home on a quiet residential street",
		location: "Iida, Nagano Prefecture",
		prefecture: "Nagano",
		regionSlug: "chubu",
		prefectureSlug: "nagano",
		categorySlug: "house",
		priceUsd: 23300,
		priceJpy: 35e5,
		addedDaysAgo: 12,
		images: [IMAGES.kyoto, IMAGES.machiya],
		tags: [
			"House",
			"2LDK",
			"Near Station"
		],
		extraTags: 0,
		bedrooms: 2,
		floorArea: 159,
		yearBuilt: 2012,
		amenity: "Station — 2 min walk",
		description: "Practical family layout across two floors, with parking on site and a small garden. Sound structure with cosmetic work needed in places."
	},
	{
		id: "gifu-farmhouse-68",
		title: "Farmhouse with barn and fields",
		location: "Takayama, Gifu Prefecture",
		prefecture: "Gifu",
		regionSlug: "chubu",
		prefectureSlug: "gifu",
		categorySlug: "farmhouse",
		priceUsd: 32e3,
		priceJpy: 48e5,
		addedDaysAgo: 7,
		images: [IMAGES.machiya, IMAGES.mountains],
		tags: [
			"Farmhouse",
			"Farmland",
			"Mountain View"
		],
		extraTags: 0,
		bedrooms: 1,
		floorArea: 198,
		yearBuilt: 1961,
		landArea: 246,
		amenity: "Station — 15 min walk",
		description: "Rural property with attached outbuildings and workable land, set among fields and forest."
	},
	{
		id: "shizuoka-land-69",
		title: "Corner plot in a quiet subdivision",
		location: "Kakegawa, Shizuoka Prefecture",
		prefecture: "Shizuoka",
		regionSlug: "chubu",
		prefectureSlug: "shizuoka",
		categorySlug: "land",
		priceUsd: 1e4,
		priceJpy: 15e5,
		addedDaysAgo: 3,
		images: [
			IMAGES.hokkaido,
			IMAGES.village,
			IMAGES.farmhouse,
			IMAGES.hero
		],
		tags: ["Land", "Akiya Bank"],
		extraTags: 0,
		landArea: 615,
		amenity: "Bus stop — 6 min walk",
		description: "Level plot with road access and utilities available at the boundary. No unusual building restrictions."
	},
	{
		id: "aichi-traditional-house-70",
		title: "Timber-framed house with tatami rooms",
		location: "Gamagori, Aichi Prefecture",
		prefecture: "Aichi",
		regionSlug: "chubu",
		prefectureSlug: "aichi",
		categorySlug: "traditional-house",
		priceUsd: 5e3,
		priceJpy: 75e4,
		addedDaysAgo: 2,
		images: [
			IMAGES.fusuma,
			IMAGES.garden,
			IMAGES.fuji,
			IMAGES.farmhouse
		],
		tags: [
			"Traditional House",
			"Kominka",
			"Large Garden"
		],
		extraTags: 0,
		bedrooms: 6,
		floorArea: 190,
		yearBuilt: 1980,
		amenity: "Bus stop — 15 min walk",
		description: "Traditional timber construction with tatami rooms, shoji screens and deep eaves. Renovation would suit a long-term owner."
	},
	{
		id: "mie-land-71",
		title: "Cleared plot with road frontage",
		location: "Iga, Mie Prefecture",
		prefecture: "Mie",
		regionSlug: "kansai",
		prefectureSlug: "mie",
		categorySlug: "land",
		priceUsd: 13200,
		priceJpy: 198e4,
		addedDaysAgo: 14,
		images: [
			IMAGES.garden,
			IMAGES.farmhouse,
			IMAGES.hero
		],
		tags: ["Land", "Buildable"],
		extraTags: 0,
		landArea: 570,
		amenity: "Bus stop — 13 min walk",
		description: "Level plot with road access and utilities available at the boundary. No unusual building restrictions."
	},
	{
		id: "shiga-apartment-72",
		title: "Mansion unit with balcony",
		location: "Nagahama, Shiga Prefecture",
		prefecture: "Shiga",
		regionSlug: "kansai",
		prefectureSlug: "shiga",
		categorySlug: "apartment",
		priceUsd: 8e3,
		priceJpy: 12e5,
		addedDaysAgo: 19,
		images: [IMAGES.machiya, IMAGES.interiorShoji],
		tags: [
			"Apartment",
			"3LDK",
			"Move-in Ready"
		],
		extraTags: 0,
		bedrooms: 3,
		floorArea: 174,
		yearBuilt: 1956,
		amenity: "Supermarket — 13 min drive",
		description: "Managed apartment building with elevator and resident association. Utilities and fittings in working order."
	},
	{
		id: "kyoto-apartment-73",
		title: "Renovated apartment near the shopping street",
		location: "Miyazu, Kyoto",
		prefecture: "Kyoto",
		regionSlug: "kansai",
		prefectureSlug: "kyoto",
		categorySlug: "apartment",
		priceUsd: 73300,
		priceJpy: 11e6,
		addedDaysAgo: 10,
		images: [IMAGES.village, IMAGES.kyoto],
		tags: [
			"Apartment",
			"1LDK",
			"Akiya Bank"
		],
		extraTags: 0,
		bedrooms: 1,
		floorArea: 168,
		yearBuilt: 1975,
		amenity: "Convenience store — 14 min drive",
		description: "Managed apartment building with elevator and resident association. Utilities and fittings in working order."
	},
	{
		id: "osaka-farmhouse-74",
		title: "Countryside farmhouse with storehouse",
		location: "Kawachinagano, Osaka",
		prefecture: "Osaka",
		regionSlug: "kansai",
		prefectureSlug: "osaka",
		categorySlug: "farmhouse",
		priceUsd: 1e4,
		priceJpy: 15e5,
		addedDaysAgo: 7,
		images: [
			IMAGES.tokyo,
			IMAGES.garden,
			IMAGES.farmhouse,
			IMAGES.coast
		],
		tags: [
			"Farmhouse",
			"Farmland",
			"Mountain View"
		],
		extraTags: 0,
		bedrooms: 4,
		floorArea: 177,
		yearBuilt: 1955,
		landArea: 1771,
		amenity: "Station — 5 min walk",
		description: "Rural property with attached outbuildings and workable land, set among fields and forest."
	},
	{
		id: "hyogo-apartment-75",
		title: "Mansion unit with balcony",
		location: "Sasayama, Hyogo Prefecture",
		prefecture: "Hyogo",
		regionSlug: "kansai",
		prefectureSlug: "hyogo",
		categorySlug: "apartment",
		priceUsd: 13200,
		priceJpy: 198e4,
		addedDaysAgo: 13,
		images: [IMAGES.street, IMAGES.machiya],
		tags: [
			"Apartment",
			"3LDK",
			"Snow Country"
		],
		extraTags: 0,
		bedrooms: 3,
		floorArea: 185,
		yearBuilt: 2015,
		amenity: "Station — 15 min walk",
		description: "Managed apartment building with elevator and resident association. Utilities and fittings in working order."
	},
	{
		id: "nara-traditional-house-76",
		title: "Traditional townhouse with courtyard",
		location: "Gojo, Nara Prefecture",
		prefecture: "Nara",
		regionSlug: "kansai",
		prefectureSlug: "nara",
		categorySlug: "traditional-house",
		priceUsd: 16e3,
		priceJpy: 24e5,
		addedDaysAgo: 1,
		images: [
			IMAGES.garden,
			IMAGES.mountains,
			IMAGES.temple
		],
		tags: [
			"Traditional House",
			"Kominka",
			"Mountain View"
		],
		extraTags: 0,
		bedrooms: 4,
		floorArea: 164,
		yearBuilt: 1965,
		amenity: "Bus stop — 16 min walk",
		description: "Traditional timber construction with tatami rooms, shoji screens and deep eaves. Renovation would suit a long-term owner."
	},
	{
		id: "wakayama-akiya-bank-77",
		title: "Akiya-bank home with garden plot",
		location: "Tanabe, Wakayama Prefecture",
		prefecture: "Wakayama",
		regionSlug: "kansai",
		prefectureSlug: "wakayama",
		categorySlug: "house",
		priceUsd: 37300,
		priceJpy: 56e5,
		addedDaysAgo: 3,
		images: [IMAGES.village, IMAGES.interiorShoji],
		tags: [
			"Akiya Bank",
			"5DK",
			"Move-in Ready"
		],
		extraTags: 0,
		bedrooms: 5,
		floorArea: 175,
		yearBuilt: 1940,
		landArea: 366,
		amenity: "Supermarket — 4 min drive",
		description: "Registered through the municipal vacant-house programme; relocation grants may be available to new residents."
	},
	{
		id: "tottori-land-78",
		title: "Cleared plot with road frontage",
		location: "Daisen, Tottori Prefecture",
		prefecture: "Tottori",
		regionSlug: "chugoku",
		prefectureSlug: "tottori",
		categorySlug: "land",
		priceUsd: 73300,
		priceJpy: 11e6,
		addedDaysAgo: 1,
		images: [IMAGES.machiya, IMAGES.interior],
		tags: ["Land", "Buildable"],
		extraTags: 0,
		landArea: 648,
		amenity: "Supermarket — 6 min drive",
		description: "Level plot with road access and utilities available at the boundary. No unusual building restrictions."
	},
	{
		id: "shimane-land-79",
		title: "Cleared plot with road frontage",
		location: "Hamada, Shimane Prefecture",
		prefecture: "Shimane",
		regionSlug: "chugoku",
		prefectureSlug: "shimane",
		categorySlug: "land",
		priceUsd: 1e4,
		priceJpy: 15e5,
		addedDaysAgo: 11,
		images: [
			IMAGES.tokyo,
			IMAGES.village,
			IMAGES.mountains,
			IMAGES.hokkaido
		],
		tags: ["Land", "Large Garden"],
		extraTags: 0,
		landArea: 1326,
		amenity: "Bus stop — 6 min walk",
		description: "Level plot with road access and utilities available at the boundary. No unusual building restrictions."
	},
	{
		id: "okayama-traditional-house-80",
		title: "Timber-framed house with tatami rooms",
		location: "Tsuyama, Okayama Prefecture",
		prefecture: "Okayama",
		regionSlug: "chugoku",
		prefectureSlug: "okayama",
		categorySlug: "traditional-house",
		priceUsd: 59300,
		priceJpy: 89e5,
		addedDaysAgo: 2,
		images: [IMAGES.fuji, IMAGES.interior],
		tags: [
			"Traditional House",
			"Machiya",
			"Snow Country"
		],
		extraTags: 0,
		bedrooms: 2,
		floorArea: 148,
		yearBuilt: 1955,
		amenity: "Station — 12 min walk",
		description: "Traditional timber construction with tatami rooms, shoji screens and deep eaves. Renovation would suit a long-term owner."
	},
	{
		id: "hiroshima-apartment-81",
		title: "Compact city apartment",
		location: "Shobara, Hiroshima Prefecture",
		prefecture: "Hiroshima",
		regionSlug: "chugoku",
		prefectureSlug: "hiroshima",
		categorySlug: "apartment",
		priceUsd: 19900,
		priceJpy: 298e4,
		addedDaysAgo: 18,
		images: [IMAGES.interior, IMAGES.machiya],
		tags: [
			"Apartment",
			"3LDK",
			"Snow Country"
		],
		extraTags: 0,
		bedrooms: 3,
		floorArea: 71,
		yearBuilt: 1967,
		amenity: "Station — 14 min drive",
		description: "Managed apartment building with elevator and resident association. Utilities and fittings in working order."
	},
	{
		id: "yamaguchi-land-82",
		title: "Residential building plot",
		location: "Nagato, Yamaguchi Prefecture",
		prefecture: "Yamaguchi",
		regionSlug: "chugoku",
		prefectureSlug: "yamaguchi",
		categorySlug: "land",
		priceUsd: 19900,
		priceJpy: 298e4,
		addedDaysAgo: 15,
		images: [
			IMAGES.mountains,
			IMAGES.interiorShoji,
			IMAGES.street
		],
		tags: ["Land", "Snow Country"],
		extraTags: 0,
		landArea: 923,
		amenity: "Station — 3 min drive",
		description: "Level plot with road access and utilities available at the boundary. No unusual building restrictions."
	},
	{
		id: "tokushima-traditional-house-83",
		title: "Timber-framed house with tatami rooms",
		location: "Naruto, Tokushima Prefecture",
		prefecture: "Tokushima",
		regionSlug: "shikoku",
		prefectureSlug: "tokushima",
		categorySlug: "traditional-house",
		priceUsd: 19900,
		priceJpy: 298e4,
		addedDaysAgo: 20,
		images: [
			IMAGES.okinawa,
			IMAGES.hero,
			IMAGES.machiya
		],
		tags: [
			"Traditional House",
			"Machiya",
			"Mountain View"
		],
		extraTags: 0,
		bedrooms: 4,
		floorArea: 151,
		yearBuilt: 2e3,
		amenity: "Station — 3 min walk",
		description: "Traditional timber construction with tatami rooms, shoji screens and deep eaves. Renovation would suit a long-term owner."
	},
	{
		id: "kagawa-akiya-bank-84",
		title: "Akiya-bank home with garden plot",
		location: "Shodoshima, Kagawa Prefecture",
		prefecture: "Kagawa",
		regionSlug: "shikoku",
		prefectureSlug: "kagawa",
		categorySlug: "house",
		priceUsd: 16e3,
		priceJpy: 24e5,
		addedDaysAgo: 4,
		images: [
			IMAGES.machiya,
			IMAGES.hero,
			IMAGES.street,
			IMAGES.interior
		],
		tags: [
			"Akiya Bank",
			"3K",
			"Snow Country"
		],
		extraTags: 0,
		bedrooms: 3,
		floorArea: 181,
		yearBuilt: 1963,
		landArea: 1892,
		amenity: "Station — 11 min drive",
		description: "Registered through the municipal vacant-house programme; relocation grants may be available to new residents."
	},
	{
		id: "ehime-apartment-85",
		title: "Renovated apartment near the shopping street",
		location: "Uwajima, Ehime Prefecture",
		prefecture: "Ehime",
		regionSlug: "shikoku",
		prefectureSlug: "ehime",
		categorySlug: "apartment",
		priceUsd: 13200,
		priceJpy: 198e4,
		addedDaysAgo: 15,
		images: [
			IMAGES.roof,
			IMAGES.fusuma,
			IMAGES.interiorShoji
		],
		tags: [
			"Apartment",
			"1LDK",
			"Near Station"
		],
		extraTags: 0,
		bedrooms: 1,
		floorArea: 208,
		yearBuilt: 1953,
		amenity: "Station — 14 min walk",
		description: "Managed apartment building with elevator and resident association. Utilities and fittings in working order."
	},
	{
		id: "kochi-house-86",
		title: "Two-storey house with garage",
		location: "Aki, Kochi Prefecture",
		prefecture: "Kochi",
		regionSlug: "shikoku",
		prefectureSlug: "kochi",
		categorySlug: "house",
		priceUsd: 3200,
		priceJpy: 48e4,
		addedDaysAgo: 29,
		images: [
			IMAGES.street,
			IMAGES.mountains,
			IMAGES.temple,
			IMAGES.hokkaido
		],
		tags: [
			"House",
			"1DK",
			"Near Station"
		],
		extraTags: 0,
		bedrooms: 1,
		floorArea: 60,
		yearBuilt: 2003,
		amenity: "Convenience store — 14 min drive",
		description: "Practical family layout across two floors, with parking on site and a small garden. Sound structure with cosmetic work needed in places."
	},
	{
		id: "fukuoka-apartment-87",
		title: "Renovated apartment near the shopping street",
		location: "Yame, Fukuoka Prefecture",
		prefecture: "Fukuoka",
		regionSlug: "kyushu",
		prefectureSlug: "fukuoka",
		categorySlug: "apartment",
		priceUsd: 1e4,
		priceJpy: 15e5,
		addedDaysAgo: 14,
		images: [IMAGES.kyoto, IMAGES.hero],
		tags: [
			"Apartment",
			"3LDK",
			"Near Station"
		],
		extraTags: 0,
		bedrooms: 3,
		floorArea: 200,
		yearBuilt: 1999,
		amenity: "Bus stop — 7 min walk",
		description: "Managed apartment building with elevator and resident association. Utilities and fittings in working order."
	},
	{
		id: "saga-land-88",
		title: "Corner plot in a quiet subdivision",
		location: "Takeo, Saga Prefecture",
		prefecture: "Saga",
		regionSlug: "kyushu",
		prefectureSlug: "saga",
		categorySlug: "land",
		priceUsd: 5e3,
		priceJpy: 75e4,
		addedDaysAgo: 24,
		images: [
			IMAGES.machiya,
			IMAGES.roof,
			IMAGES.hero
		],
		tags: ["Land", "Buildable"],
		extraTags: 0,
		landArea: 529,
		amenity: "Bus stop — 7 min walk",
		description: "Level plot with road access and utilities available at the boundary. No unusual building restrictions."
	},
	{
		id: "nagasaki-house-89",
		title: "Family home on a quiet residential street",
		location: "Hirado, Nagasaki Prefecture",
		prefecture: "Nagasaki",
		regionSlug: "kyushu",
		prefectureSlug: "nagasaki",
		categorySlug: "house",
		priceUsd: 19900,
		priceJpy: 298e4,
		addedDaysAgo: 9,
		images: [IMAGES.machiya, IMAGES.kyoto],
		tags: [
			"House",
			"5LDK",
			"Large Garden"
		],
		extraTags: 0,
		bedrooms: 5,
		floorArea: 156,
		yearBuilt: 2001,
		amenity: "Station — 11 min walk",
		description: "Practical family layout across two floors, with parking on site and a small garden. Sound structure with cosmetic work needed in places."
	},
	{
		id: "kumamoto-apartment-90",
		title: "Renovated apartment near the shopping street",
		location: "Aso, Kumamoto Prefecture",
		prefecture: "Kumamoto",
		regionSlug: "kyushu",
		prefectureSlug: "kumamoto",
		categorySlug: "apartment",
		priceUsd: 5e3,
		priceJpy: 75e4,
		addedDaysAgo: 24,
		images: [
			IMAGES.hero,
			IMAGES.fusuma,
			IMAGES.fuji,
			IMAGES.temple
		],
		tags: [
			"Apartment",
			"2LDK",
			"Near Station"
		],
		extraTags: 0,
		bedrooms: 2,
		floorArea: 144,
		yearBuilt: 1977,
		amenity: "Station — 9 min drive",
		description: "Managed apartment building with elevator and resident association. Utilities and fittings in working order."
	},
	{
		id: "oita-farmhouse-91",
		title: "Countryside farmhouse with storehouse",
		location: "Bungo-Ono, Oita Prefecture",
		prefecture: "Oita",
		regionSlug: "kyushu",
		prefectureSlug: "oita",
		categorySlug: "farmhouse",
		priceUsd: 9e4,
		priceJpy: 135e5,
		addedDaysAgo: 8,
		images: [
			IMAGES.roof,
			IMAGES.interior,
			IMAGES.hero
		],
		tags: [
			"Farmhouse",
			"Kominka",
			"Move-in Ready"
		],
		extraTags: 0,
		bedrooms: 3,
		floorArea: 99,
		yearBuilt: 1985,
		landArea: 518,
		amenity: "Station — 7 min drive",
		description: "Rural property with attached outbuildings and workable land, set among fields and forest."
	},
	{
		id: "miyazaki-house-92",
		title: "Family home on a quiet residential street",
		location: "Nichinan, Miyazaki Prefecture",
		prefecture: "Miyazaki",
		regionSlug: "kyushu",
		prefectureSlug: "miyazaki",
		categorySlug: "house",
		priceUsd: 2e3,
		priceJpy: 3e5,
		addedDaysAgo: 1,
		images: [IMAGES.kyoto, IMAGES.fusuma],
		tags: [
			"House",
			"2LDK",
			"Mountain View"
		],
		extraTags: 0,
		bedrooms: 2,
		floorArea: 209,
		yearBuilt: 1940,
		amenity: "Convenience store — 3 min drive",
		description: "Practical family layout across two floors, with parking on site and a small garden. Sound structure with cosmetic work needed in places."
	},
	{
		id: "kagoshima-traditional-house-93",
		title: "Traditional townhouse with courtyard",
		location: "Ibusuki, Kagoshima Prefecture",
		prefecture: "Kagoshima",
		regionSlug: "kyushu",
		prefectureSlug: "kagoshima",
		categorySlug: "traditional-house",
		priceUsd: 32e3,
		priceJpy: 48e5,
		addedDaysAgo: 7,
		images: [IMAGES.street, IMAGES.village],
		tags: [
			"Traditional House",
			"Kominka",
			"Sea View"
		],
		extraTags: 0,
		bedrooms: 1,
		floorArea: 53,
		yearBuilt: 1939,
		amenity: "Convenience store — 11 min drive",
		description: "Traditional timber construction with tatami rooms, shoji screens and deep eaves. Renovation would suit a long-term owner."
	},
	{
		id: "okinawa-house-94",
		title: "Renovated home near the station",
		location: "Miyakojima, Okinawa",
		prefecture: "Okinawa",
		regionSlug: "okinawa",
		prefectureSlug: "okinawa",
		categorySlug: "house",
		priceUsd: 8e3,
		priceJpy: 12e5,
		addedDaysAgo: 9,
		images: [IMAGES.farmhouse, IMAGES.hokkaido],
		tags: [
			"House",
			"3LDK",
			"Snow Country"
		],
		extraTags: 0,
		bedrooms: 3,
		floorArea: 110,
		yearBuilt: 1971,
		amenity: "Convenience store — 13 min drive",
		description: "Practical family layout across two floors, with parking on site and a small garden. Sound structure with cosmetic work needed in places."
	},
	{
		id: "hokkaido-traditional-house-95",
		title: "Historic house with lattice frontage",
		location: "Furano, Hokkaido",
		prefecture: "Hokkaido",
		regionSlug: "hokkaido",
		prefectureSlug: "hokkaido",
		categorySlug: "traditional-house",
		priceUsd: 73300,
		priceJpy: 11e6,
		addedDaysAgo: 25,
		images: [
			IMAGES.hokkaido,
			IMAGES.hero,
			IMAGES.coast
		],
		tags: [
			"Traditional House",
			"Machiya",
			"Move-in Ready"
		],
		extraTags: 0,
		bedrooms: 3,
		floorArea: 165,
		yearBuilt: 1941,
		amenity: "Station — 8 min drive",
		description: "Traditional timber construction with tatami rooms, shoji screens and deep eaves. Renovation would suit a long-term owner."
	},
	{
		id: "aomori-house-96",
		title: "Family home on a quiet residential street",
		location: "Towada, Aomori Prefecture",
		prefecture: "Aomori",
		regionSlug: "tohoku",
		prefectureSlug: "aomori",
		categorySlug: "house",
		priceUsd: 23300,
		priceJpy: 35e5,
		addedDaysAgo: 1,
		images: [IMAGES.coast, IMAGES.hero],
		tags: [
			"House",
			"4LDK",
			"Large Garden"
		],
		extraTags: 0,
		bedrooms: 4,
		floorArea: 69,
		yearBuilt: 1997,
		amenity: "Supermarket — 17 min drive",
		description: "Practical family layout across two floors, with parking on site and a small garden. Sound structure with cosmetic work needed in places."
	},
	{
		id: "iwate-land-97",
		title: "Corner plot in a quiet subdivision",
		location: "Hanamaki, Iwate Prefecture",
		prefecture: "Iwate",
		regionSlug: "tohoku",
		prefectureSlug: "iwate",
		categorySlug: "land",
		priceUsd: 73300,
		priceJpy: 11e6,
		addedDaysAgo: 6,
		images: [
			IMAGES.fusuma,
			IMAGES.hokkaido,
			IMAGES.farmhouse
		],
		tags: ["Land", "Near Station"],
		extraTags: 0,
		landArea: 531,
		amenity: "Bus stop — 5 min walk",
		description: "Level plot with road access and utilities available at the boundary. No unusual building restrictions."
	},
	{
		id: "miyagi-land-98",
		title: "Corner plot in a quiet subdivision",
		location: "Osaki, Miyagi Prefecture",
		prefecture: "Miyagi",
		regionSlug: "tohoku",
		prefectureSlug: "miyagi",
		categorySlug: "land",
		priceUsd: 32e3,
		priceJpy: 48e5,
		addedDaysAgo: 29,
		images: [IMAGES.garden, IMAGES.street],
		tags: ["Land", "Sea View"],
		extraTags: 0,
		landArea: 303,
		amenity: "Station — 8 min walk",
		description: "Level plot with road access and utilities available at the boundary. No unusual building restrictions."
	},
	{
		id: "akita-land-99",
		title: "Corner plot in a quiet subdivision",
		location: "Kakunodate, Akita Prefecture",
		prefecture: "Akita",
		regionSlug: "tohoku",
		prefectureSlug: "akita",
		categorySlug: "land",
		priceUsd: 43300,
		priceJpy: 65e5,
		addedDaysAgo: 5,
		images: [
			IMAGES.interior,
			IMAGES.fusuma,
			IMAGES.garden,
			IMAGES.temple
		],
		tags: ["Land", "Near Station"],
		extraTags: 0,
		landArea: 338,
		amenity: "Station — 12 min walk",
		description: "Level plot with road access and utilities available at the boundary. No unusual building restrictions."
	},
	{
		id: "yamagata-apartment-100",
		title: "Renovated apartment near the shopping street",
		location: "Sakata, Yamagata Prefecture",
		prefecture: "Yamagata",
		regionSlug: "tohoku",
		prefectureSlug: "yamagata",
		categorySlug: "apartment",
		priceUsd: 52e3,
		priceJpy: 78e5,
		addedDaysAgo: 5,
		images: [
			IMAGES.street,
			IMAGES.okinawa,
			IMAGES.fusuma,
			IMAGES.tokyo
		],
		tags: [
			"Apartment",
			"3LDK",
			"Large Garden"
		],
		extraTags: 0,
		bedrooms: 3,
		floorArea: 209,
		yearBuilt: 1965,
		amenity: "Station — 8 min drive",
		description: "Managed apartment building with elevator and resident association. Utilities and fittings in working order."
	}
];
var properties = [
	...[
		{
			id: "miyako-fukuoka-7ldk",
			title: "7LDK farmhouse with garden and fruit trees",
			location: "Miyako Town, Fukuoka Prefecture",
			prefecture: "Fukuoka",
			regionSlug: "kyushu",
			prefectureSlug: "fukuoka",
			categorySlug: "farmhouse",
			priceUsd: 36667,
			priceJpy: 55e5,
			addedDaysAgo: 2,
			images: [
				IMAGES$1.roof,
				IMAGES$1.garden,
				IMAGES$1.interiorShoji,
				IMAGES$1.fusuma
			],
			tags: [
				"Farmhouse",
				"7LDK",
				"Freehold"
			],
			extraTags: 0,
			bedrooms: 7,
			floorArea: 127,
			landArea: 779,
			yearBuilt: 1928,
			amenity: "Parking for 6 cars",
			description: "Two-storey wooden farmhouse in Miyako Town with seven rooms, a large garden, vegetable patch, and fig and persimmon trees. Freehold land — suited as a second home or quiet rural base."
		},
		{
			id: "kashiwazaki-niigata-5k",
			title: "Vacant 5K house near Kashiwazaki Station",
			location: "Kashiwazaki, Niigata Prefecture",
			prefecture: "Niigata",
			regionSlug: "hokuriku",
			prefectureSlug: "niigata",
			categorySlug: "house",
			priceUsd: 16667,
			priceJpy: 25e5,
			addedDaysAgo: 3,
			images: [
				AKIYA_PHOTOS.kashiwazakiAthome,
				IMAGES$1.interiorShoji,
				IMAGES$1.interior,
				IMAGES$1.roof
			],
			tags: [
				"House",
				"5K",
				"Freehold"
			],
			extraTags: 0,
			bedrooms: 5,
			floorArea: 96,
			landArea: 166,
			yearBuilt: 1980,
			amenity: "Kashiwazaki Station — 17 min walk",
			description: "Two-storey wooden house in Wakaba-cho with a mix of tatami and Western rooms. Utilities connected, parking on site, and flat Category 1 residential land with western road frontage."
		},
		{
			id: "shimabara-nagasaki-6dk",
			title: "Spacious 6DK family home in Midorimachi",
			location: "Shimabara, Nagasaki Prefecture",
			prefecture: "Nagasaki",
			regionSlug: "kyushu",
			prefectureSlug: "nagasaki",
			categorySlug: "house",
			priceUsd: 66667,
			priceJpy: 1e7,
			addedDaysAgo: 4,
			images: [
				IMAGES$1.roof,
				IMAGES$1.interiorShoji,
				IMAGES$1.garden,
				IMAGES$1.fusuma
			],
			tags: [
				"House",
				"6DK",
				"Family Home"
			],
			extraTags: 0,
			bedrooms: 6,
			floorArea: 150,
			landArea: 362,
			yearBuilt: 1970,
			amenity: "Quiet residential street",
			description: "Generously sized two-storey home on a 362 m² Midorimachi plot. Six rooms plus kitchen give room for a large household or a live-in renovation project with outdoor space."
		},
		{
			id: "hadano-kanagawa-4ldk",
			title: "Newly built 4LDK house in Honcho",
			location: "Hadano, Kanagawa Prefecture",
			prefecture: "Kanagawa",
			regionSlug: "kanto",
			prefectureSlug: "kanagawa",
			categorySlug: "house",
			priceUsd: 293267,
			priceJpy: 4399e4,
			addedDaysAgo: 5,
			images: [
				AKIYA_PHOTOS.hadanoExterior,
				AKIYA_PHOTOS.hadanoKitchen,
				AKIYA_PHOTOS.newHouseWhite,
				AKIYA_PHOTOS.hadanoFloorplan
			],
			tags: [
				"House",
				"4LDK",
				"New Build"
			],
			extraTags: 0,
			bedrooms: 4,
			floorArea: 105,
			landArea: 168,
			yearBuilt: 2026,
			amenity: "Quiet residential street",
			description: "Newly built two-storey wooden 4LDK in Honcho 2-chome, Hadano. About 105 m² on a 168 m² freehold plot — a turnkey suburban home with a full photo gallery from the listing."
		},
		{
			id: "miyoshi-tokushima-kominka",
			title: "Single-storey kominka near Kaminyo Station",
			location: "Miyoshi, Tokushima Prefecture",
			prefecture: "Tokushima",
			regionSlug: "shikoku",
			prefectureSlug: "tokushima",
			categorySlug: "traditional-house",
			priceUsd: 1e4,
			priceJpy: 15e5,
			addedDaysAgo: 6,
			images: [
				IMAGES$1.roof,
				IMAGES$1.garden,
				IMAGES$1.interiorShoji,
				IMAGES$1.fusuma
			],
			tags: [
				"Kominka",
				"Akiya Bank",
				"4DK"
			],
			extraTags: 0,
			bedrooms: 4,
			floorArea: 110,
			yearBuilt: 1955,
			amenity: "Kaminyo Station — walking distance",
			description: "Municipal akiya-bank kominka with field, garden, and storage shed. Connected rooms around a corridor, Western flush toilet, and public water — listed as move-in ready without major repairs."
		},
		{
			id: "ayabe-kyoto-kominka",
			title: "Kominka with rice fields and forest land",
			location: "Ayabe, Kyoto Prefecture",
			prefecture: "Kyoto",
			regionSlug: "kansai",
			prefectureSlug: "kyoto",
			categorySlug: "farmhouse",
			priceUsd: 5867,
			priceJpy: 88e4,
			addedDaysAgo: 5,
			images: [
				IMAGES$1.roof,
				IMAGES$1.garden,
				IMAGES$1.fusuma,
				IMAGES$1.interiorShoji
			],
			tags: [
				"Kominka",
				"Akiya Bank",
				"Farmland"
			],
			extraTags: 0,
			bedrooms: 5,
			floorArea: 98,
			landArea: 204,
			yearBuilt: 1960,
			amenity: "Neighborhood association required",
			description: "Single-storey wooden kominka via Ayabe’s akiya bank. Residential plot plus attached rice field, farmland, and forest parcels, with warehouse, shed, and garage buildings. Needs renovation."
		},
		{
			id: "togakushi-nagano-4k",
			title: "4K traditional house with farmland in Togakushi",
			location: "Nagano, Nagano Prefecture",
			prefecture: "Nagano",
			regionSlug: "chubu",
			prefectureSlug: "nagano",
			categorySlug: "farmhouse",
			priceUsd: 14667,
			priceJpy: 22e5,
			addedDaysAgo: 5,
			images: [
				IMAGES$1.interiorShoji,
				IMAGES$1.roof,
				IMAGES$1.garden,
				IMAGES$1.fusuma
			],
			tags: [
				"Akiya Bank",
				"4K",
				"Farmhouse"
			],
			extraTags: 0,
			bedrooms: 4,
			floorArea: 83,
			landArea: 1041,
			yearBuilt: 1970,
			amenity: "Near Togakushi / ski country",
			description: "One-storey wooden house on over 1,000 m² including residential land and farmland. Akiya-bank listing for buyers open to rural living; farmland transfer needs Agricultural Committee approval."
		},
		{
			id: "tsu-mie-3ldk",
			title: "Alpine-style house with workshop",
			location: "Tsu, Mie Prefecture",
			prefecture: "Mie",
			regionSlug: "kansai",
			prefectureSlug: "mie",
			categorySlug: "house",
			priceUsd: 15e3,
			priceJpy: 225e4,
			addedDaysAgo: 4,
			images: [
				IMAGES$1.machiya,
				IMAGES$1.interior,
				IMAGES$1.garden,
				IMAGES$1.village
			],
			tags: [
				"House",
				"3LDK",
				"Renovation Project"
			],
			extraTags: 0,
			bedrooms: 3,
			floorArea: 69,
			yearBuilt: 1980,
			amenity: "Convenience store — 7 min drive",
			description: "A steep-roofed house on a quiet lane outside Tsu. Solid frame, tired interior — a straightforward renovation project with a detached workshop and a small orchard behind the house."
		},
		{
			id: "misato-kumamoto",
			title: "Two-storey family home in a river valley",
			location: "Misato, Kumamoto Prefecture",
			prefecture: "Kumamoto",
			regionSlug: "kyushu",
			prefectureSlug: "kumamoto",
			categorySlug: "house",
			priceUsd: 4900,
			priceJpy: 735e3,
			addedDaysAgo: 2,
			images: [
				IMAGES$1.village,
				IMAGES$1.temple,
				IMAGES$1.mountains,
				IMAGES$1.interior
			],
			tags: [
				"House",
				"4K",
				"Traditional House"
			],
			extraTags: 0,
			bedrooms: 4,
			floorArea: 112,
			yearBuilt: 1974,
			amenity: "Convenience store — 8 min drive",
			description: "Timber-framed home set above terraced rice fields. Tatami rooms on the ground floor, a wide engawa facing south, and a storehouse in reasonable condition."
		},
		{
			id: "nagano-mountain",
			title: "Mountain property with cedar deck",
			location: "Nagano, Nagano Prefecture",
			prefecture: "Nagano",
			regionSlug: "chubu",
			prefectureSlug: "nagano",
			categorySlug: "house",
			priceUsd: 13e3,
			priceJpy: 195e4,
			addedDaysAgo: 3,
			images: [
				IMAGES$1.mountains,
				IMAGES$1.farmhouse,
				IMAGES$1.interiorShoji
			],
			tags: [
				"House",
				"3LDK",
				"Mountain Property"
			],
			extraTags: 0,
			landArea: 797,
			floorArea: 82,
			yearBuilt: 1990,
			amenity: "Convenience store — 8 min drive",
			description: "Insulated mountain house within driving distance of three ski areas. Wood stove, deep eaves and a large cedar deck overlooking the valley."
		},
		{
			id: "kyoto-machiya",
			title: "Machiya townhouse near the canal",
			location: "Kyoto, Kyoto Prefecture",
			prefecture: "Kyoto",
			regionSlug: "kansai",
			prefectureSlug: "kyoto",
			categorySlug: "traditional-house",
			priceUsd: 96e3,
			priceJpy: 144e5,
			addedDaysAgo: 1,
			images: [
				IMAGES$1.kyoto,
				IMAGES$1.interiorShoji,
				IMAGES$1.garden
			],
			tags: [
				"Machiya",
				"2LDK",
				"City Centre"
			],
			extraTags: 0,
			bedrooms: 2,
			floorArea: 88,
			yearBuilt: 1928,
			amenity: "Subway station — 9 min walk",
			description: "Narrow-front machiya with an intact tsuboniwa courtyard garden, lattice frontage and original beams above the earthen-floor entry."
		},
		{
			id: "hakodate-coast",
			title: "Coastal cottage with sea view",
			location: "Hakodate, Hokkaido",
			prefecture: "Hokkaido",
			regionSlug: "hokkaido",
			prefectureSlug: "hokkaido",
			categorySlug: "house",
			priceUsd: 22500,
			priceJpy: 3375e3,
			addedDaysAgo: 5,
			images: [
				IMAGES$1.hokkaido,
				IMAGES$1.coast,
				IMAGES$1.interior
			],
			tags: [
				"House",
				"4LDK",
				"Sea View"
			],
			extraTags: 0,
			bedrooms: 4,
			floorArea: 124,
			yearBuilt: 1986,
			amenity: "Supermarket — 5 min drive",
			description: "Well-kept cottage on a slope above the strait. Double glazing throughout, oil heating and a garage large enough for two cars."
		},
		{
			id: "ishigaki-land",
			title: "Building plot ten minutes from the reef",
			location: "Ishigaki, Okinawa",
			prefecture: "Okinawa",
			regionSlug: "okinawa",
			prefectureSlug: "okinawa",
			categorySlug: "land",
			priceUsd: 41e3,
			priceJpy: 615e4,
			addedDaysAgo: 6,
			images: [IMAGES$1.okinawa, IMAGES$1.coast],
			tags: ["Land", "Residential Zone"],
			extraTags: 0,
			landArea: 512,
			amenity: "Beach — 10 min drive",
			description: "Flat, cleared residential plot with road frontage and utilities at the boundary. No building restrictions beyond standard height limits."
		},
		{
			id: "sendai-apartment",
			title: "Renovated apartment near the station",
			location: "Sendai, Miyagi Prefecture",
			prefecture: "Miyagi",
			regionSlug: "tohoku",
			prefectureSlug: "miyagi",
			categorySlug: "apartment",
			priceUsd: 58e3,
			priceJpy: 87e5,
			addedDaysAgo: 2,
			images: [
				IMAGES$1.interior,
				IMAGES$1.street,
				IMAGES$1.tokyo
			],
			tags: [
				"Apartment",
				"2LDK",
				"Renovated"
			],
			extraTags: 0,
			bedrooms: 2,
			floorArea: 61,
			yearBuilt: 2004,
			amenity: "Station — 6 min walk",
			description: "Sixth-floor corner unit with a full 2023 renovation: new kitchen, bathroom, flooring and wiring. Management fund fully funded."
		},
		{
			id: "okayama-kominka",
			title: "Kominka farmhouse with barn",
			location: "Maniwa, Okayama Prefecture",
			prefecture: "Okayama",
			regionSlug: "chugoku",
			prefectureSlug: "okayama",
			categorySlug: "farmhouse",
			priceUsd: 8200,
			priceJpy: 123e4,
			addedDaysAgo: 4,
			images: [
				IMAGES$1.farmhouse,
				IMAGES$1.village,
				IMAGES$1.roof
			],
			tags: [
				"Kominka",
				"Akiya Bank",
				"Farmland"
			],
			extraTags: 0,
			bedrooms: 5,
			floorArea: 168,
			landArea: 1420,
			yearBuilt: 1952,
			amenity: "Convenience store — 12 min drive",
			description: "Registered through the municipal vacant-house programme. Heavy timber frame, thatch replaced with metal roofing, plus a barn and workable farmland."
		},
		{
			id: "toyama-nanto-kominka",
			title: "Gassho-style house in a mountain hamlet",
			location: "Nanto, Toyama Prefecture",
			prefecture: "Toyama",
			regionSlug: "hokuriku",
			prefectureSlug: "toyama",
			categorySlug: "traditional-house",
			priceUsd: 26e3,
			priceJpy: 39e5,
			addedDaysAgo: 1,
			images: [
				IMAGES$1.village,
				IMAGES$1.roof,
				IMAGES$1.mountains
			],
			tags: [
				"Kominka",
				"Akiya Bank",
				"Snow Country"
			],
			extraTags: 0,
			bedrooms: 5,
			floorArea: 186,
			landArea: 980,
			yearBuilt: 1948,
			amenity: "Bus stop — 4 min walk",
			description: "Steep thatch-profile farmhouse in a preserved hamlet. Reinforced frame, new metal roof and a large irori room facing the valley."
		},
		{
			id: "beppu-onsen-house",
			title: "Hillside house with piped onsen water",
			location: "Beppu, Oita Prefecture",
			prefecture: "Oita",
			regionSlug: "kyushu",
			prefectureSlug: "oita",
			categorySlug: "house",
			priceUsd: 33e3,
			priceJpy: 495e4,
			addedDaysAgo: 3,
			images: [
				IMAGES$1.coast,
				IMAGES$1.interior,
				IMAGES$1.garden
			],
			tags: [
				"House",
				"3LDK",
				"Onsen Rights"
			],
			extraTags: 0,
			bedrooms: 3,
			floorArea: 94,
			yearBuilt: 1992,
			amenity: "Supermarket — 6 min walk",
			description: "Two-storey home above Beppu bay with hot-spring water piped to a private cypress bath. Bay views from the upper floor."
		},
		{
			id: "kanazawa-machiya",
			title: "Merchant townhouse in the old quarter",
			location: "Kanazawa, Ishikawa Prefecture",
			prefecture: "Ishikawa",
			regionSlug: "hokuriku",
			prefectureSlug: "ishikawa",
			categorySlug: "traditional-house",
			priceUsd: 78e3,
			priceJpy: 117e5,
			addedDaysAgo: 2,
			images: [
				IMAGES$1.kyoto,
				IMAGES$1.interiorShoji,
				IMAGES$1.street
			],
			tags: [
				"Machiya",
				"2LDK",
				"Historic District"
			],
			extraTags: 0,
			bedrooms: 2,
			floorArea: 97,
			yearBuilt: 1936,
			amenity: "Bus stop — 3 min walk",
			description: "Lattice-fronted machiya within a preservation district. Two courtyards, kura storehouse and original keyaki beams."
		},
		{
			id: "nara-yoshino-akiya",
			title: "Cedar-clad house above the river",
			location: "Yoshino, Nara Prefecture",
			prefecture: "Nara",
			regionSlug: "kansai",
			prefectureSlug: "nara",
			categorySlug: "house",
			priceUsd: 3200,
			priceJpy: 48e4,
			addedDaysAgo: 5,
			images: [
				IMAGES$1.mountains,
				IMAGES$1.farmhouse,
				IMAGES$1.garden
			],
			tags: [
				"Akiya Bank",
				"Renovation Project",
				"River View"
			],
			extraTags: 0,
			bedrooms: 4,
			floorArea: 108,
			yearBuilt: 1966,
			amenity: "Station — 14 min drive",
			description: "Listed on the municipal akiya bank at a nominal price. Needs full renovation; roof and foundations reported sound."
		},
		{
			id: "matsuyama-apartment",
			title: "Bright corner mansion unit",
			location: "Matsuyama, Ehime Prefecture",
			prefecture: "Ehime",
			regionSlug: "shikoku",
			prefectureSlug: "ehime",
			categorySlug: "apartment",
			priceUsd: 39e3,
			priceJpy: 585e4,
			addedDaysAgo: 6,
			images: [
				IMAGES$1.interior,
				IMAGES$1.tokyo,
				IMAGES$1.street
			],
			tags: [
				"Apartment",
				"3LDK",
				"Castle View"
			],
			extraTags: 0,
			bedrooms: 3,
			floorArea: 72,
			yearBuilt: 1998,
			amenity: "Tram stop — 4 min walk",
			description: "South-east corner unit on the ninth floor with views toward Matsuyama castle. Elevator building with resident management."
		},
		{
			id: "niigata-sado-farmhouse",
			title: "Island farmhouse with rice terraces",
			location: "Sado, Niigata Prefecture",
			prefecture: "Niigata",
			regionSlug: "hokuriku",
			prefectureSlug: "niigata",
			categorySlug: "farmhouse",
			priceUsd: 11500,
			priceJpy: 1725e3,
			addedDaysAgo: 7,
			images: [
				IMAGES$1.farmhouse,
				IMAGES$1.village,
				IMAGES$1.coast
			],
			tags: [
				"Farmhouse",
				"Farmland",
				"Island"
			],
			extraTags: 0,
			bedrooms: 5,
			floorArea: 154,
			landArea: 2100,
			yearBuilt: 1961,
			amenity: "Ferry terminal — 22 min drive",
			description: "Working farmhouse with attached barn and registered farmland. Sea on one side, terraced fields on the other."
		},
		{
			id: "shizuoka-fuji-view",
			title: "Modern house with Mount Fuji view",
			location: "Fujinomiya, Shizuoka Prefecture",
			prefecture: "Shizuoka",
			regionSlug: "chubu",
			prefectureSlug: "shizuoka",
			categorySlug: "house",
			priceUsd: 118e3,
			priceJpy: 177e5,
			addedDaysAgo: 1,
			images: [
				IMAGES$1.fuji,
				IMAGES$1.interior,
				IMAGES$1.garden
			],
			tags: [
				"House",
				"4LDK",
				"Mountain View"
			],
			extraTags: 0,
			bedrooms: 4,
			floorArea: 132,
			yearBuilt: 2012,
			amenity: "Supermarket — 4 min drive",
			description: "Post-2000 build with insulation to current standards, double garage and an unobstructed northern view of Mount Fuji."
		},
		{
			id: "aomori-hirosaki-house",
			title: "Snow-country home near the castle park",
			location: "Hirosaki, Aomori Prefecture",
			prefecture: "Aomori",
			regionSlug: "tohoku",
			prefectureSlug: "aomori",
			categorySlug: "house",
			priceUsd: 6800,
			priceJpy: 102e4,
			addedDaysAgo: 8,
			images: [
				IMAGES$1.hokkaido,
				IMAGES$1.street,
				IMAGES$1.interiorShoji
			],
			tags: [
				"House",
				"4LDK",
				"Under 1.5M"
			],
			extraTags: 0,
			bedrooms: 4,
			floorArea: 118,
			yearBuilt: 1978,
			amenity: "Castle park — 11 min walk",
			description: "Solid family house in a quiet residential street. Kerosene heating, snow-load roof, apple orchards a short drive out of town."
		},
		{
			id: "kagoshima-land",
			title: "Elevated plot facing Sakurajima",
			location: "Kirishima, Kagoshima Prefecture",
			prefecture: "Kagoshima",
			regionSlug: "kyushu",
			prefectureSlug: "kagoshima",
			categorySlug: "land",
			priceUsd: 18500,
			priceJpy: 2775e3,
			addedDaysAgo: 9,
			images: [IMAGES$1.mountains, IMAGES$1.coast],
			tags: [
				"Land",
				"Residential Zone",
				"Volcano View"
			],
			extraTags: 0,
			landArea: 730,
			amenity: "Expressway ramp — 9 min drive",
			description: "Cleared and levelled plot with mains water and electricity at the boundary, looking across the bay to Sakurajima."
		},
		{
			id: "gunma-minakami-lodge",
			title: "Ski lodge with eight bedrooms",
			location: "Minakami, Gunma Prefecture",
			prefecture: "Gunma",
			regionSlug: "kanto",
			prefectureSlug: "gunma",
			categorySlug: "house",
			priceUsd: 62e3,
			priceJpy: 93e5,
			addedDaysAgo: 4,
			images: [
				IMAGES$1.mountains,
				IMAGES$1.roof,
				IMAGES$1.interior
			],
			tags: [
				"House",
				"Guesthouse Potential",
				"Ski Area"
			],
			extraTags: 0,
			bedrooms: 8,
			floorArea: 264,
			landArea: 640,
			yearBuilt: 1989,
			amenity: "Ski lift — 6 min drive",
			description: "Former pension with eight guest rooms, commercial kitchen and dining hall. Previously licensed for lodging."
		},
		{
			id: "chiba-boso-coast",
			title: "Beach cottage on the Boso peninsula",
			location: "Minamiboso, Chiba Prefecture",
			prefecture: "Chiba",
			regionSlug: "kanto",
			prefectureSlug: "chiba",
			categorySlug: "house",
			priceUsd: 27500,
			priceJpy: 4125e3,
			addedDaysAgo: 2,
			images: [
				IMAGES$1.coast,
				IMAGES$1.garden,
				IMAGES$1.interior
			],
			tags: [
				"House",
				"2LDK",
				"Sea View"
			],
			extraTags: 0,
			bedrooms: 2,
			floorArea: 66,
			yearBuilt: 1995,
			amenity: "Beach — 5 min walk",
			description: "Single-storey cottage two streets back from the sand, within two hours of central Tokyo by car."
		},
		{
			id: "tottori-akiya-bank",
			title: "Village house with kura storehouse",
			location: "Chizu, Tottori Prefecture",
			prefecture: "Tottori",
			regionSlug: "chugoku",
			prefectureSlug: "tottori",
			categorySlug: "traditional-house",
			priceUsd: 2100,
			priceJpy: 315e3,
			addedDaysAgo: 10,
			images: [
				IMAGES$1.village,
				IMAGES$1.roof,
				IMAGES$1.farmhouse
			],
			tags: [
				"Akiya Bank",
				"Under 500K",
				"Renovation Project"
			],
			extraTags: 0,
			bedrooms: 4,
			floorArea: 126,
			landArea: 610,
			yearBuilt: 1958,
			amenity: "Station — 8 min drive",
			description: "Municipal akiya-bank listing with relocation grants available to new residents. Includes a two-storey kura in usable condition."
		}
	],
	...moreProperties,
	...bulkListings
].map(withListingPhotos).map(withCoordinates);
IMAGES$1.coast, IMAGES$1.village, IMAGES$1.farmhouse;
var categoryCounts = properties.reduce((counts, property) => {
	counts[property.categorySlug] = (counts[property.categorySlug] ?? 0) + 1;
	return counts;
}, {});
categoryCounts.house, categoryCounts.apartment, categoryCounts.land, categoryCounts["traditional-house"], categoryCounts.farmhouse;
//#endregion
//#region src/lib/repliers.server.ts
var API_URL = "https://api.repliers.io/listings";
var RepliersError = class extends Error {
	status;
	code;
	retryable;
	retryAfter;
	constructor(status, code, message, retryable = false, retryAfter) {
		super(message);
		this.status = status;
		this.code = code;
		this.retryable = retryable;
		this.retryAfter = retryAfter;
		this.name = "RepliersError";
	}
};
function apiKey() {
	const value = process.env["REPLIERS_API_KEY"]?.trim();
	if (!value) {
		logRepliersFailure({ code: "CONFIGURATION_MISSING" });
		throw new RepliersError(503, "CONFIGURATION_MISSING", "MLS search is not configured on this server. Add the Repliers API key and redeploy.");
	}
	return value;
}
function logRepliersFailure(details) {
	console.error("[Repliers] MLS request failed", details);
}
function upstreamMessage(body) {
	try {
		const parsed = JSON.parse(body);
		if (typeof parsed === "string") return parsed.slice(0, 1e3);
		if (Array.isArray(parsed)) return parsed.map((entry) => entry && typeof entry === "object" && "msg" in entry ? String(entry.msg) : "").filter(Boolean).join(" ").slice(0, 1e3);
		if (parsed && typeof parsed === "object") {
			const record = parsed;
			return [
				record["message"],
				record["error"],
				record["msg"]
			].filter((value) => typeof value === "string").join(" ").slice(0, 1e3);
		}
	} catch {}
	return body.slice(0, 1e3);
}
function upstreamError(status, detail, retryAfter) {
	const text = detail.toLowerCase();
	if (status === 401) return new RepliersError(502, "AUTHENTICATION_FAILED", "Repliers rejected the server credentials. Verify the API key in the Repliers portal and deployment settings.");
	if (status === 403) return new RepliersError(403, "MARKET_ACCESS_DENIED", "Repliers denied access to this search. Check MLS market coverage, account permissions, and any Repliers firewall rules.");
	if (status === 404 || status === 400 && /market|board|coverage|location|city/.test(text)) return new RepliersError(422, "UNSUPPORTED_MARKET", "Repliers could not serve this market or location. Check that it is included in the account’s MLS coverage.");
	if (status === 400) return new RepliersError(400, "INVALID_SEARCH", "Repliers rejected the search filters. Review the location and filter values.");
	if (status === 429) return new RepliersError(503, "RATE_LIMITED", "The MLS provider is rate limiting searches. Please retry shortly.", true, retryAfter);
	if (status === 408 || status >= 500) return new RepliersError(503, "UPSTREAM_UNAVAILABLE", "The MLS provider is temporarily unavailable. Please try again.", true, retryAfter);
	return new RepliersError(502, "UPSTREAM_FAILURE", "The MLS provider could not complete the request.");
}
async function request(url, method = "GET") {
	const key = apiKey();
	let response;
	try {
		response = await fetch(url, {
			method,
			headers: {
				"REPLIERS-API-KEY": key,
				Accept: "application/json"
			},
			signal: AbortSignal.timeout(12e3)
		});
	} catch (cause) {
		const causeName = cause instanceof Error ? cause.name : "UnknownError";
		const timedOut = causeName === "TimeoutError" || causeName === "AbortError";
		const error = new RepliersError(503, timedOut ? "UPSTREAM_TIMEOUT" : "UPSTREAM_UNAVAILABLE", timedOut ? "The MLS provider took too long to respond. Please try again." : "The MLS provider is temporarily unreachable. Please try again.", true);
		logRepliersFailure({
			code: error.code,
			causeName
		});
		throw error;
	}
	if (!response.ok) {
		let body = "";
		try {
			body = await response.text();
		} catch {}
		const error = upstreamError(response.status, upstreamMessage(body), response.headers.get("retry-after") ?? void 0);
		logRepliersFailure({
			code: error.code,
			status: response.status
		});
		throw error;
	}
	try {
		return await response.json();
	} catch (cause) {
		const causeName = cause instanceof Error ? cause.name : "UnknownError";
		const error = new RepliersError(502, "INVALID_UPSTREAM_RESPONSE", "The MLS provider returned an unreadable response.");
		logRepliersFailure({
			code: error.code,
			status: response.status,
			causeName
		});
		throw error;
	}
}
function publicListing(item) {
	const permissions = item.permissions;
	if (!permissions) return true;
	if (permissions.displayInternetEntireListing === "N" || permissions.displayPublic === "N") return false;
	return true;
}
function filterPublicListings(data) {
	if (!data || typeof data !== "object") throw new RepliersError(502, "INVALID_UPSTREAM_RESPONSE", "The MLS provider returned an unexpected listings response.");
	const response = data;
	if (!Array.isArray(response.listings)) {
		if (response.aggregates && typeof response.aggregates === "object") return {
			...response,
			listings: []
		};
		throw new RepliersError(502, "INVALID_UPSTREAM_RESPONSE", "The MLS provider returned an unexpected listings response.");
	}
	return {
		...response,
		listings: response.listings.filter(publicListing)
	};
}
function validateFilters(params) {
	const allowed = /* @__PURE__ */ new Set([
		"city",
		"state",
		"area",
		"zip",
		"neighborhood",
		"type",
		"minPrice",
		"maxPrice",
		"propertyType",
		"minBedrooms",
		"minBaths",
		"minSqft",
		"maxSqft",
		"sortBy",
		"pageNum",
		"resultsPerPage",
		"aggregates",
		"listings"
	]);
	for (const name of params.keys()) if (!allowed.has(name)) throw new RepliersError(400, "INVALID_SEARCH", `Unsupported search filter: ${name}.`);
	for (const name of allowed) {
		const values = params.getAll(name);
		if (values.length > 1) throw new RepliersError(400, "INVALID_SEARCH", `Only one ${name} value may be provided.`);
		const value = values[0]?.trim();
		if (value && (value.length > 100 || /[<>\u0000-\u001f]/.test(value))) throw new RepliersError(400, "INVALID_SEARCH", `Invalid ${name} filter.`);
	}
	for (const name of [
		"minPrice",
		"maxPrice",
		"minBedrooms",
		"minBaths",
		"minSqft",
		"maxSqft"
	]) {
		const value = params.get(name);
		if (value != null && (!/^\d+(\.\d+)?$/.test(value) || Number(value) < 0 || Number(value) > 1e9)) throw new RepliersError(400, "INVALID_SEARCH", `Invalid ${name} filter.`);
	}
	if (Number(params.get("minPrice") ?? 0) > Number(params.get("maxPrice") ?? Number.MAX_SAFE_INTEGER)) throw new RepliersError(400, "INVALID_SEARCH", "Minimum price must not exceed maximum price.");
	if (Number(params.get("minSqft") ?? 0) > Number(params.get("maxSqft") ?? Number.MAX_SAFE_INTEGER)) throw new RepliersError(400, "INVALID_SEARCH", "Minimum square footage must not exceed maximum square footage.");
	if (params.get("type") && !["sale", "lease"].includes(params.get("type"))) throw new RepliersError(400, "INVALID_SEARCH", "Listing type must be sale or lease.");
	if (params.get("aggregates") && !["address.state", "details.propertyType"].includes(params.get("aggregates"))) throw new RepliersError(400, "INVALID_SEARCH", "Unsupported aggregate field.");
	if (params.get("listings") && !["true", "false"].includes(params.get("listings"))) throw new RepliersError(400, "INVALID_SEARCH", "Invalid listings option.");
	for (const name of ["pageNum", "resultsPerPage"]) {
		const value = params.get(name);
		if (value != null && !/^\d+$/.test(value)) throw new RepliersError(400, "INVALID_SEARCH", `Invalid ${name}.`);
	}
	const pageNum = Number(params.get("pageNum") ?? 1);
	const resultsPerPage = Number(params.get("resultsPerPage") ?? 24);
	if (!Number.isInteger(pageNum) || pageNum < 1 || pageNum > 1e4) throw new RepliersError(400, "INVALID_SEARCH", "Invalid page number.");
	if (!Number.isInteger(resultsPerPage) || resultsPerPage < 1 || resultsPerPage > 48) throw new RepliersError(400, "INVALID_SEARCH", "Invalid page size.");
	if (params.get("zip") && !/^\d{5}(?:-\d{4})?$/.test(params.get("zip"))) throw new RepliersError(400, "INVALID_SEARCH", "Enter a valid US ZIP code.");
	if (params.get("state") && !/^[A-Za-z]{2}$/.test(params.get("state"))) throw new RepliersError(400, "INVALID_SEARCH", "State must be a two-letter code.");
	return {
		pageNum,
		resultsPerPage
	};
}
async function searchListings(params) {
	const { pageNum, resultsPerPage } = validateFilters(params);
	const url = new URL(API_URL);
	for (const [name, value] of params) {
		const clean = value.trim();
		if (clean) url.searchParams.set(name, clean);
	}
	url.searchParams.set("pageNum", String(pageNum));
	url.searchParams.set("resultsPerPage", String(resultsPerPage));
	url.searchParams.set("status", "A");
	url.searchParams.set("displayInternetEntireListing", "Y");
	url.searchParams.set("displayPublic", "Y");
	return filterPublicListings(await request(url));
}
//#endregion
//#region src/lib/saved-search-matching.ts
function matchesSavedSearch(listing, filters) {
	const term = [
		listing.title,
		listing.category,
		listing.address,
		listing.city,
		listing.state
	].join(" ").toLowerCase();
	const q = filters.q?.trim().toLowerCase();
	const city = (filters.city ?? "").trim().toLowerCase();
	const region = (filters.state ?? filters.region ?? "").trim().toLowerCase();
	if (q && !term.includes(q)) return false;
	if (city && !listing.city.toLowerCase().includes(city) && !listing.address.toLowerCase().includes(city)) return false;
	if (region && !listing.state.toLowerCase().includes(region)) return false;
	if (filters.minPrice && (listing.price == null || listing.price < Number(filters.minPrice))) return false;
	if (filters.maxPrice && (listing.price == null || listing.price > Number(filters.maxPrice))) return false;
	const bedrooms = filters.minBedrooms ?? filters.bedrooms;
	if (bedrooms && (listing.bedrooms == null || listing.bedrooms < Number(bedrooms))) return false;
	if (filters.status && listing.status?.toLowerCase() !== filters.status.toLowerCase()) return false;
	if (filters.category && !(listing.category ?? "").toLowerCase().includes(filters.category.toLowerCase())) return false;
	return true;
}
function changedListingFields(previous, current) {
	const changes = [];
	if (current.actualPrice && previous.price != null && current.price != null && previous.price !== current.price) changes.push({
		type: "price_changed",
		oldValue: previous.price,
		newValue: current.price
	});
	if (previous.status && current.status && previous.status !== current.status) changes.push({
		type: "status_changed",
		oldValue: previous.status,
		newValue: current.status
	});
	if (previous.auctionDate && current.auctionDate && previous.auctionDate !== current.auctionDate) changes.push({
		type: "auction_changed",
		oldValue: previous.auctionDate,
		newValue: current.auctionDate
	});
	return changes;
}
function listingEventKey(searchId, source, listingId, type, oldValue, newValue) {
	return [
		searchId,
		source,
		listingId,
		type,
		oldValue,
		newValue
	].filter((value) => value !== void 0).join(":");
}
//#endregion
//#region src/lib/saved-search-monitor.server.ts
function mapStaticListings() {
	const mapRecord = (item, source, id) => ({
		source,
		id,
		title: item.title,
		category: item.dealCategory ?? item.propertyType ?? item.categorySlug,
		address: item.address ?? item.title,
		city: item.city ?? item.location,
		state: item.state ?? item.prefecture ?? "",
		price: item.priceUsd > 0 ? item.priceUsd : null,
		status: item.status ?? item.leadStatus ?? null,
		image: item.images[0] ?? null,
		url: `/property/${encodeURIComponent(item.id)}`,
		bedrooms: item.bedrooms ?? null,
		bathrooms: item.bathrooms ?? null,
		size: item.floorArea ?? null,
		actualPrice: false,
		auctionDate: item.auctionDate ?? null
	});
	return [...usListings.map((item) => mapRecord(item, "us-static", item.id)), ...tranchiProperties.map((item) => mapRecord(item, "tranchi-static", item.sourcePropertyId))];
}
function mapJapanListings() {
	return properties.map((item) => ({
		source: "japan-static",
		id: item.id,
		title: item.title,
		category: item.propertyType,
		address: item.location,
		city: item.location,
		state: item.prefecture,
		price: item.priceUsd > 0 ? item.priceUsd : null,
		status: null,
		image: item.images[0] ?? null,
		url: `/property/${encodeURIComponent(item.id)}`,
		bedrooms: item.bedrooms ?? null,
		bathrooms: item.bathrooms ?? null,
		size: item.floorArea ?? null,
		actualPrice: false,
		auctionDate: null
	}));
}
function repliersParams(filters) {
	const params = new URLSearchParams({
		resultsPerPage: "48",
		pageNum: "1"
	});
	const location = filters.city?.trim() ?? "";
	if (/^\d{5}(?:-\d{4})?$/.test(location)) params.set("zip", location);
	else if (location) params.set("city", location);
	const region = filters.region?.trim() ?? "";
	if (/^[a-z]{2}$/i.test(region)) params.set("state", region.toUpperCase());
	else if (region) params.set("area", region);
	if (filters.kind && filters.kind !== "all") params.set("type", filters.kind);
	if (filters.minPrice) params.set("minPrice", filters.minPrice);
	if (filters.maxPrice) params.set("maxPrice", filters.maxPrice);
	if (filters.minBedrooms) params.set("minBedrooms", filters.minBedrooms);
	return params;
}
function mapMls(item) {
	const address = item.address ?? {};
	const details = item.details ?? {};
	const text = (value) => typeof value === "string" || typeof value === "number" ? String(value) : "";
	const rawImage = (Array.isArray(item.images) ? item.images : [])[0];
	const image = typeof rawImage === "string" ? rawImage : rawImage && typeof rawImage === "object" ? rawImage.url ?? rawImage.path ?? null : null;
	const mlsNumber = text(item.mlsNumber);
	const boardId = text(item.boardId);
	const id = boardId ? `${boardId}~${mlsNumber}` : mlsNumber;
	const price = Number(item.listPrice ?? item.price);
	return {
		source: "repliers",
		id,
		title: text(details.propertyType) || "MLS listing",
		category: text(details.propertyType),
		address: [
			address.streetNumber,
			address.streetName,
			address.streetSuffix
		].map(text).filter(Boolean).join(" "),
		city: text(address.city),
		state: text(address.state),
		price: Number.isFinite(price) && price > 0 ? price : null,
		status: text(item.status) || null,
		image: typeof image === "string" && /^https?:\/\//i.test(image) ? image : null,
		url: `/properties/${encodeURIComponent(id)}`,
		bedrooms: Number(details.numBedrooms) || null,
		bathrooms: Number(details.numBathrooms) || null,
		size: Number(details.sqft) || null,
		actualPrice: Number.isFinite(price) && price > 0,
		auctionDate: text(item.auctionDate) || null
	};
}
function escapeHtml(value) {
	return value.replace(/[&<>"']/g, (char) => ({
		"&": "&amp;",
		"<": "&lt;",
		">": "&gt;",
		"\"": "&quot;",
		"'": "&#39;"
	})[char] ?? char);
}
function resultsUrl(search, baseUrl) {
	const filters = search.filters;
	if (filters.source === "japan") return `${baseUrl}/search${filters.q ? `?q=${encodeURIComponent(filters.q)}` : ""}`;
	const params = new URLSearchParams();
	const keys = filters.source === "mls" ? [
		"city",
		"region",
		"kind",
		"minPrice",
		"maxPrice",
		"minBedrooms"
	] : [
		"q",
		"minPrice",
		"maxPrice",
		"state",
		"city",
		"category",
		"bedrooms",
		"status"
	];
	for (const key of keys) if (filters[key]) params.set(key, filters[key]);
	return `${baseUrl}${filters.source === "mls" ? "/properties" : "/us-properties"}${params.size ? `?${params.toString()}` : ""}`;
}
async function unsubscribeSignature(searchId, userId) {
	const secret = process.env["SAVED_SEARCH_UNSUBSCRIBE_SECRET"];
	if (!secret) throw new Error("Missing unsubscribe signing secret");
	const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(secret), {
		name: "HMAC",
		hash: "SHA-256"
	}, false, ["sign"]);
	const signature = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(`${searchId}:${userId}`));
	return Array.from(new Uint8Array(signature), (byte) => byte.toString(16).padStart(2, "0")).join("");
}
async function sendDigest(search, email, events) {
	const apiKey = process.env["RESEND_API_KEY"];
	const from = process.env["ALERT_FROM_EMAIL"];
	const baseUrl = process.env["APP_BASE_URL"]?.replace(/\/$/, "");
	if (!apiKey || !from || !baseUrl) throw new Error("Email alert provider is not configured");
	const unsubscribe = `${baseUrl}/api/alerts/unsubscribe?search=${encodeURIComponent(search.id)}&sig=${await unsubscribeSignature(search.id, search.user_id)}`;
	const rows = events.map((event) => {
		const listing = event.current_value;
		const title = escapeHtml(listing.title || listing.address || "Property listing");
		const address = escapeHtml([
			listing.address,
			listing.city,
			listing.state
		].filter(Boolean).join(", "));
		const price = listing.price == null ? "Price unavailable" : new Intl.NumberFormat("en-US", {
			style: "currency",
			currency: "USD",
			maximumFractionDigits: 0
		}).format(listing.price);
		const priceLabel = listing.actualPrice ? "List price" : "Reported price";
		const reason = event.event_type === "new" ? "New match for your saved search" : event.event_type === "price_changed" ? "Listing price changed" : event.event_type === "status_changed" ? "Listing status changed" : "Auction date changed";
		const previous = event.previous_value == null ? "" : escapeHtml(String(event.previous_value));
		const change = event.event_type === "price_changed" ? `<p>Price changed from <strong>$${previous}</strong> to <strong>${price}</strong>.</p>` : event.event_type === "status_changed" ? `<p>Status changed from <strong>${previous}</strong> to <strong>${escapeHtml(listing.status ?? "Unavailable")}</strong>.</p>` : event.event_type === "auction_changed" ? `<p>Auction date changed from <strong>${previous}</strong> to <strong>${escapeHtml(listing.auctionDate ?? "Unavailable")}</strong>.</p>` : "";
		return `<article style="padding:20px 0;border-bottom:1px solid #334155">${listing.image ? `<img src="${escapeHtml(listing.image)}" alt="" width="560" style="display:block;width:100%;max-width:560px;border-radius:12px;margin:0 0 14px" />` : ""}<p style="color:#93c5fd">${escapeHtml(reason)}</p><h2 style="font-size:20px;margin:8px 0">${title}</h2><p>${address}</p><p>Matches your saved search criteria.</p><p><strong>${priceLabel}: ${price}</strong>${listing.status ? ` · ${escapeHtml(listing.status)}` : ""}</p>${change}${listing.bedrooms != null ? `<p>${listing.bedrooms} beds${listing.bathrooms != null ? ` · ${listing.bathrooms} baths` : ""}${listing.size ? ` · ${listing.size.toLocaleString()} sq ft` : ""}</p>` : ""}<p><a href="${baseUrl}${listing.url}" style="color:#60a5fa">View property</a></p></article>`;
	}).join("");
	const html = `<div style="font-family:Arial,sans-serif;background:#0b1423;color:#f8fafc;padding:28px;max-width:640px;margin:auto"><p style="color:#93c5fd">RYLESTATE · SAVED SEARCH ALERT</p><h1 style="font-size:26px">${escapeHtml(search.name)}</h1><p>We found ${events.length} new or changed ${events.length === 1 ? "listing" : "listings"} for your saved search.</p>${rows}<p style="margin-top:24px"><a href="${resultsUrl(search, baseUrl)}" style="color:#60a5fa">View matching properties</a> · <a href="${baseUrl}/saved" style="color:#60a5fa">Manage saved searches</a> · <a href="${unsubscribe}" style="color:#94a3b8">Unsubscribe from this search</a></p></div>`;
	const response = await fetch("https://api.resend.com/emails", {
		method: "POST",
		headers: {
			Authorization: `Bearer ${apiKey}`,
			"Content-Type": "application/json"
		},
		body: JSON.stringify({
			from,
			to: [email],
			subject: `${events.length} update${events.length === 1 ? "" : "s"} for ${search.name}`,
			html
		}),
		signal: AbortSignal.timeout(15e3)
	});
	if (!response.ok) throw new Error(`Email provider returned ${response.status}`);
}
async function runMonitorUnlocked() {
	const { data: cursorRow } = await db.from("saved_search_monitor_lock").select("last_search_id").eq("id", true).maybeSingle();
	const cursor = cursorRow?.last_search_id;
	let query = db.from("saved_searches").select("id, user_id, name, filters, alerts_enabled, alert_frequency, last_notification_at, last_checked_at").eq("alerts_enabled", true).in("alert_frequency", ["daily", "weekly"]).order("id").limit(50);
	if (cursor) query = query.gt("id", cursor);
	let { data: searches, error } = await query;
	if (error) throw error;
	if ((!searches || searches.length === 0) && cursor) {
		const wrapped = await db.from("saved_searches").select("id, user_id, name, filters, alerts_enabled, alert_frequency, last_notification_at, last_checked_at").eq("alerts_enabled", true).in("alert_frequency", ["daily", "weekly"]).order("id").limit(50);
		searches = wrapped.data;
		error = wrapped.error;
		if (error) throw error;
	}
	const results = {
		checked: 0,
		failed: 0,
		discovered: 0,
		emailed: 0
	};
	const staticListings = mapStaticListings();
	const japanListings = mapJapanListings();
	for (const search of searches ?? []) try {
		let listings = [];
		let sourceMatchCount = null;
		if (search.filters.source === "mls") try {
			const response = await searchListings(repliersParams(search.filters));
			listings = response.listings.map(mapMls);
			sourceMatchCount = typeof response.count === "number" && Number.isInteger(response.count) && response.count >= 0 ? response.count : response.listings.length < 48 ? response.listings.length : null;
		} catch (cause) {
			console.warn("[saved-search-monitor] MLS source unavailable for one search", cause instanceof Error ? cause.name : "UnknownError");
			results.failed++;
			continue;
		}
		else if (search.filters.source === "us") listings = staticListings;
		else if (search.filters.source === "japan") listings = japanListings;
		else listings = [];
		const matches = listings.filter((listing) => matchesSavedSearch(listing, search.filters));
		const supportedMlsCountFilters = /* @__PURE__ */ new Set([
			"source",
			"city",
			"region",
			"kind",
			"minPrice",
			"maxPrice",
			"minBedrooms"
		]);
		const upstreamCountIsExact = Object.keys(search.filters).every((key) => supportedMlsCountFilters.has(key));
		const matchCount = search.filters.source !== "mls" ? matches.length : sourceMatchCount !== null && upstreamCountIsExact ? sourceMatchCount : listings.length < 48 ? matches.length : null;
		for (const listing of matches) {
			const { data: existing, error: readError } = await db.from("saved_search_matches").select("id, listing_state").eq("saved_search_id", search.id).eq("source", listing.source).eq("listing_id", listing.id).maybeSingle();
			if (readError) throw readError;
			const state = {
				price: listing.actualPrice ? listing.price : null,
				status: listing.status,
				auctionDate: listing.auctionDate
			};
			if (!existing) {
				const { error: insertError } = await db.from("saved_search_matches").insert({
					saved_search_id: search.id,
					source: listing.source,
					listing_id: listing.id,
					listing_state: state
				});
				if (insertError) throw insertError;
				if (search.last_checked_at) {
					const eventKey = listingEventKey(search.id, listing.source, listing.id, "new");
					const { error: eventError } = await db.from("saved_search_events").upsert({
						saved_search_id: search.id,
						source: listing.source,
						listing_id: listing.id,
						event_type: "new",
						event_key: eventKey,
						current_value: listing
					}, {
						onConflict: "event_key",
						ignoreDuplicates: true
					});
					if (eventError) throw eventError;
					results.discovered++;
				}
			} else {
				const previous = existing.listing_state;
				const changes = changedListingFields(previous, listing);
				for (const { type, oldValue, newValue } of changes) {
					const eventKey = listingEventKey(search.id, listing.source, listing.id, type, oldValue, newValue);
					const { error: eventError } = await db.from("saved_search_events").upsert({
						saved_search_id: search.id,
						source: listing.source,
						listing_id: listing.id,
						event_type: type,
						event_key: eventKey,
						previous_value: oldValue,
						current_value: listing
					}, {
						onConflict: "event_key",
						ignoreDuplicates: true
					});
					if (eventError) throw eventError;
					results.discovered++;
				}
				const { error: updateMatchError } = await db.from("saved_search_matches").update({
					listing_state: state,
					last_seen_at: (/* @__PURE__ */ new Date()).toISOString()
				}).eq("id", existing.id);
				if (updateMatchError) throw updateMatchError;
			}
		}
		const checkedAt = (/* @__PURE__ */ new Date()).toISOString();
		const { error: markError } = await db.from("saved_searches").update({
			last_checked_at: checkedAt,
			last_match_count: matchCount,
			match_count_checked_at: checkedAt
		}).eq("id", search.id);
		if (markError) throw markError;
		results.checked++;
		const now = Date.now();
		const notifiedAt = search.last_notification_at ? Date.parse(search.last_notification_at) : 0;
		if (!(search.alert_frequency === "daily" ? now - notifiedAt >= 828e5 : (/* @__PURE__ */ new Date()).getUTCDay() === 1 && now - notifiedAt >= 5184e5)) continue;
		const { data: events, error: eventsError } = await db.from("saved_search_events").select("*").eq("saved_search_id", search.id).is("sent_at", null).order("created_at", { ascending: true }).limit(10);
		if (eventsError) throw eventsError;
		if (!events?.length) continue;
		const { data: userData, error: userError } = await supabaseAdmin.auth.admin.getUserById(search.user_id);
		if (userError) throw userError;
		const email = userData.user?.email;
		if (!email || !userData.user?.email_confirmed_at) continue;
		await sendDigest(search, email, events);
		const ids = events.map((event) => event.id);
		const { error: sentError } = await db.from("saved_search_events").update({ sent_at: (/* @__PURE__ */ new Date()).toISOString() }).in("id", ids);
		if (sentError) throw sentError;
		await db.from("saved_searches").update({ last_notification_at: (/* @__PURE__ */ new Date()).toISOString() }).eq("id", search.id);
		results.emailed++;
	} catch (cause) {
		results.failed++;
		console.error("[saved-search-monitor] Search processing failed", {
			searchId: search.id,
			errorName: cause instanceof Error ? cause.name : "UnknownError"
		});
	}
	if (searches?.length) {
		const { error: cursorError } = await db.from("saved_search_monitor_lock").update({ last_search_id: searches[searches.length - 1].id }).eq("id", true);
		if (cursorError) throw cursorError;
	}
	return results;
}
async function runSavedSearchMonitor() {
	const { data: acquired, error } = await db.rpc("acquire_saved_search_monitor_lock");
	if (error) throw error;
	if (!acquired) return {
		checked: 0,
		failed: 0,
		discovered: 0,
		emailed: 0,
		lockSkipped: true
	};
	try {
		return {
			...await runMonitorUnlocked(),
			lockSkipped: false
		};
	} finally {
		const { error: releaseError } = await db.rpc("release_saved_search_monitor_lock");
		if (releaseError) console.error("[saved-search-monitor] Could not release monitor lock", releaseError.message);
	}
}
//#endregion
//#region tasks/saved-searches-monitor.ts
var saved_searches_monitor_default = defineTask({
	meta: {
		name: "saved-searches:monitor",
		description: "Monitor opted-in saved searches and send alert digests."
	},
	async run() {
		return { result: await runSavedSearchMonitor() };
	}
});
//#endregion
export { saved_searches_monitor_default as default };
