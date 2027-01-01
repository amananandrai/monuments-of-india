// Where each monument stands: in a packed old city, a big modern city, a green and spread-out part of
// a city, a small town or a hill town, or in open country. js/parts/foliage.js reads this to fill the
// land out to the horizon with houses or with trees. A monument in no city list is in open country.
// To move one, move its id. tools/check-registry.mjs fails if an id is unknown or listed twice.
export const SURROUNDINGS = {
  // Narrow lanes, houses wall to wall, hardly a tree.
  old: `charminar mecca-masjid-hyderabad kashi-vishwanath-temple jama-masjid red-fort golden-temple jallianwala-bagh
    hawa-mahal jantar-mantar-jaipur meenakshi-temple bara-imambara rumi-darwaza chota-imambara jagannath-puri-temple
    city-palace-udaipur mehrangarh-fort jaisalmer-fort soniji-ki-nasiyan adhai-din-ka-jhonpra sidi-saiyyed-mosque
    shaniwar-wada mattancherry-palace paradesi-synagogue takht-sri-patna-sahib mahakaleshwar-temple lingaraja-temple
    taj-ul-masajid`,
  // Blocks of flats and offices, with towers among them.
  metro: `gateway-of-india csmt bandra-worli-sea-link mumbai-airport-t2 knesseth-eliyahoo-synagogue wadiaji-atash-behram
    eros-cinema bombay-high-court rajabai-clock-tower bmc-building mumbai-gpo asiatic-society-town-hall vidhan-bhavan-mumbai
    howrah-bridge howrah-station dakshineswar-kali-temple calcutta-high-court writers-building kolkata-gpo
    raj-bhavan-kolkata west-bengal-assembly chennai-central madras-high-court senate-house-chennai ripon-building
    fort-st-george san-thome-basilica iskcon-temple-bangalore telangana-high-court telangana-assembly falaknuma-palace
    charbagh-station vidhan-bhavan-lucknow gurudwara-bangla-sahib agrasen-ki-baoli patna-high-court bihar-vidhan-sabha
    takht-sri-hazur-sahib`,
  // Parks, avenues and campuses: trees and buildings by halves.
  leafy: `qutub-minar india-gate lotus-temple old-parliament-house rashtrapati-bhavan humayuns-tomb new-parliament-house
    akshardham safdarjung-tomb national-war-memorial purana-qila tughlaqabad-fort bara-gumbad supreme-court-of-india
    secretariat-new-delhi st-stephens-college delhi-vidhan-sabha victoria-memorial shaheed-minar st-pauls-cathedral-kolkata
    capitol-complex vidhana-soudha karnataka-high-court iisc-bangalore golconda-fort qutb-shahi-tombs mysore-palace
    laxmi-vilas-palace umaid-bhawan-palace iim-ahmedabad gujarat-vidhan-sabha vidhan-bhavan-bhopal vidhan-bhavan-jaipur
    vidhan-bhavan-nagpur la-martiniere-lucknow allahabad-high-court iit-roorkee odisha-vidhan-sabha mukteswara-temple
    kerala-niyamasabha taj-mahal agra-fort itmad-ud-daulah akbars-tomb ujjayanta-palace tripura-assembly assam-assembly
    kangla-fort manipur-assembly goa-assembly`,
  // Low houses in clusters, with fields and trees between.
  town: `ram-mandir brihadeeswara-temple gol-gumbaz ibrahim-rauza mahabodhi-temple padmanabhaswamy-temple
    mahmud-gawan-madrasa bibi-ka-maqbara gwalior-fort teli-ka-mandir somnath-temple dwarkadhish-temple trimbakeshwar-temple
    baidyanath-temple ramanathaswamy-temple chittorgarh-fort warangal-fort sher-shah-suri-tomb tipu-sultan-gumbaz kirti-mandir
    cooch-behar-palace bishnupur-temples hazarduari-palace prem-mandir sheikh-chilli-tomb shore-temple pancha-rathas
    airavatesvara-temple kailasanathar-temple hoysaleswara-temple takht-sri-keshgarh-sahib vadakkunnathan-temple
    st-francis-church-kochi cheraman-juma-masjid immaculate-conception-panaji moti-daman-fort puducherry-assembly
    aayi-mandapam hazratbal-shrine dhamek-stupa rang-ghar talatal-ghar adalaj-stepwell`,
  // Houses up the slopes among the conifers.
  hill: `christ-church-shimla himachal-vidhan-sabha solomons-temple-aizawl kohima-war-cemetery nagaland-assembly
    sikkim-assembly arunachal-assembly kamakhya-temple`,
};
const KIND = new Map(Object.entries(SURROUNDINGS).flatMap(([k, ids]) => ids.split(/\s+/).map((id) => [id, k])));
export const surroundingsOf = (id) => KIND.get(id) || 'open';

// Sides of a city monument where no house stands, as a test of (x, z) from its middle, in metres:
// across the river behind the Taj lie gardens and fields.
export const GREEN_SIDE = { 'taj-mahal': (x, z) => z < 0 };

// Cities of one colour, which four houses in five wear (linear red, green, blue): blue Jodhpur, pink
// Jaipur, golden Jaisalmer.
const PINK = [0.55, 0.2, 0.13];
export const CITY_PAINT = { 'mehrangarh-fort': [0.2, 0.4, 0.62], 'hawa-mahal': PINK, 'jantar-mantar-jaipur': PINK, 'jaisalmer-fort': [0.6, 0.38, 0.15] };
