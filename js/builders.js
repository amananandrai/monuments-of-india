// Every monument's builder, imported up front, for code that must build any monument at once and
// without waiting: the film in video/ renders each frame as a function of time alone. The site
// itself loads each builder only when its monument is opened (js/data.js), and never imports this.
// Keep in step with js/data.js.
import { preload as preloadLepakshi } from './monuments/lepakshi-temple.js';
import { preload as preloadNageshwar } from './monuments/nageshwar-temple.js';
import { preload as preloadAdiyogi } from './monuments/adiyogi.js';
import { buildQutub } from './monuments/qutub-minar.js';
import { buildGateway } from './monuments/gateway-of-india.js';
import { buildTaj } from './monuments/taj-mahal.js';
import { buildCharminar } from './monuments/charminar.js';
import { buildRamMandir } from './monuments/ram-mandir.js';
import { buildBrihadeeswara } from './monuments/brihadeeswara-temple.js';
import { buildIndiaGate } from './monuments/india-gate.js';
import { buildStatue } from './monuments/statue-of-unity.js';
import { buildHowrah } from './monuments/howrah-bridge.js';
import { buildJagannath } from './monuments/jagannath-puri-temple.js';
import { buildGoldenTemple } from './monuments/golden-temple.js';
import { buildHawaMahal } from './monuments/hawa-mahal.js';
import { buildKonark } from './monuments/konark-sun-temple.js';
import { buildMeenakshi } from './monuments/meenakshi-temple.js';
import { buildLotusTemple } from './monuments/lotus-temple.js';
import { buildGolGumbaz } from './monuments/gol-gumbaz.js';
import { buildMysorePalace } from './monuments/mysore-palace.js';
import { buildSanchi } from './monuments/sanchi-stupa.js';
import { buildMahabodhi } from './monuments/mahabodhi-temple.js';
import { buildRedFort } from './monuments/red-fort.js';
import { buildOldParliament } from './monuments/old-parliament-house.js';
import { buildRashtrapatiBhavan } from './monuments/rashtrapati-bhavan.js';
import { buildHumayun } from './monuments/humayuns-tomb.js';
import { buildJamaMasjid } from './monuments/jama-masjid.js';
import { buildNewParliament } from './monuments/new-parliament-house.js';
import { buildDilwara } from './monuments/dilwara-temples.js';
import { buildAkshardham } from './monuments/akshardham.js';
import { buildKandariya } from './monuments/kandariya-mahadeva.js';
import { buildRanakpur } from './monuments/ranakpur-jain-temple.js';
import { buildChennakesava } from './monuments/chennakesava-temple.js';
import { buildVictoriaMemorial } from './monuments/victoria-memorial.js';
import { buildCsmt } from './monuments/csmt.js';
import { buildKailasa } from './monuments/kailasa-temple.js';
import { buildVittala } from './monuments/vittala-temple-hampi.js';
import { buildPadmanabhaswamy } from './monuments/padmanabhaswamy-temple.js';
import { buildBomJesus } from './monuments/basilica-of-bom-jesus.js';
import { buildKamakhya } from './monuments/kamakhya-temple.js';
import { buildTawang } from './monuments/tawang-monastery.js';
import { buildAmberFort } from './monuments/amber-fort.js';
import { buildRaniKiVav } from './monuments/rani-ki-vav.js';
import { buildRamappa } from './monuments/ramappa-temple.js';
import { buildKedarnath } from './monuments/kedarnath-temple.js';
import { buildHazratbal } from './monuments/hazratbal-shrine.js';
import { buildShoreTemple } from './monuments/shore-temple.js';
import { buildGwaliorFort } from './monuments/gwalior-fort.js';
import { buildNalanda } from './monuments/nalanda-mahavihara.js';
import { buildTirumala } from './monuments/tirumala-venkateswara-temple.js';
import { buildCapitolComplex } from './monuments/capitol-complex.js';
import { buildHidimba } from './monuments/hidimba-devi-temple.js';
import { buildBandraWorli } from './monuments/bandra-worli-sea-link.js';
import { buildBulandDarwaza } from './monuments/buland-darwaza.js';
import { buildPanchMahal } from './monuments/panch-mahal.js';
import { buildBaraImambara } from './monuments/bara-imambara.js';
import { buildRumiDarwaza } from './monuments/rumi-darwaza.js';
import { buildChotaImambara } from './monuments/chota-imambara.js';
import { buildItmadUdDaulah } from './monuments/itmad-ud-daulah.js';
import { buildAkbarsTomb } from './monuments/akbars-tomb.js';
import { buildAgraFort } from './monuments/agra-fort.js';
import { buildBibiKaMaqbara } from './monuments/bibi-ka-maqbara.js';
import { buildSafdarjung } from './monuments/safdarjung-tomb.js';
import { buildSomnath } from './monuments/somnath-temple.js';
import { buildMallikarjuna } from './monuments/mallikarjuna-temple.js';
import { buildMahakaleshwar } from './monuments/mahakaleshwar-temple.js';
import { buildOmkareshwar } from './monuments/omkareshwar-temple.js';
import { buildBhimashankar } from './monuments/bhimashankar-temple.js';
import { buildKashiVishwanath } from './monuments/kashi-vishwanath-temple.js';
import { buildTrimbakeshwar } from './monuments/trimbakeshwar-temple.js';
import { buildBaidyanath } from './monuments/baidyanath-temple.js';
import { buildNageshwar } from './monuments/nageshwar-temple.js';
import { buildRamanathaswamy } from './monuments/ramanathaswamy-temple.js';
import { buildGrishneshwar } from './monuments/grishneshwar-temple.js';
import { buildDhamek } from './monuments/dhamek-stupa.js';
import { buildAjanta } from './monuments/ajanta-caves.js';
import { buildRumtek } from './monuments/rumtek-monastery.js';
import { buildThiksey } from './monuments/thiksey-monastery.js';
import { buildKeyMonastery } from './monuments/key-monastery.js';
import { buildGommateshwara } from './monuments/gommateshwara.js';
import { buildPalitana } from './monuments/palitana-temples.js';
import { buildShikharji } from './monuments/shikharji.js';
import { buildParshvanath } from './monuments/parshvanath-temple-khajuraho.js';
import { buildSonijiKiNasiyan } from './monuments/soniji-ki-nasiyan.js';
import { buildMehrangarh } from './monuments/mehrangarh-fort.js';
import { buildChittorgarh } from './monuments/chittorgarh-fort.js';
import { buildJaisalmer } from './monuments/jaisalmer-fort.js';
import { buildGolconda } from './monuments/golconda-fort.js';
import { buildDaulatabad } from './monuments/daulatabad-fort.js';
import { buildCityPalaceUdaipur } from './monuments/city-palace-udaipur.js';
import { buildLaxmiVilas } from './monuments/laxmi-vilas-palace.js';
import { buildFortAguada } from './monuments/fort-aguada.js';
import { buildBekal } from './monuments/bekal-fort.js';
import { buildCoochBehar } from './monuments/cooch-behar-palace.js';
import { buildSherShahSuri } from './monuments/sher-shah-suri-tomb.js';
import { buildCellularJail } from './monuments/cellular-jail.js';
import { buildShaheedMinar } from './monuments/shaheed-minar.js';
import { buildTipuGumbaz } from './monuments/tipu-sultan-gumbaz.js';
import { buildQutbShahiTombs } from './monuments/qutb-shahi-tombs.js';
import { buildVivekanandaRock } from './monuments/vivekananda-rock-memorial.js';
import { buildJallianwala } from './monuments/jallianwala-bagh.js';
import { buildKargilMemorial } from './monuments/kargil-war-memorial.js';
import { buildNationalWarMemorial } from './monuments/national-war-memorial.js';
import { buildKirtiMandir } from './monuments/kirti-mandir.js';
import { buildLingaraja } from './monuments/lingaraja-temple.js';
import { buildModhera } from './monuments/modhera-sun-temple.js';
import { buildDwarkadhish } from './monuments/dwarkadhish-temple.js';
import { buildBadrinath } from './monuments/badrinath-temple.js';
import { buildJantarMantar } from './monuments/jantar-mantar-jaipur.js';
import { buildChandBaori } from './monuments/chand-baori.js';
import { buildBishnupur } from './monuments/bishnupur-temples.js';
import { buildDakshineswar } from './monuments/dakshineswar-kali-temple.js';
import { buildRangGhar } from './monuments/rang-ghar.js';
import { buildUjjayanta } from './monuments/ujjayanta-palace.js';
import { buildBhoramdeo } from './monuments/bhoramdeo-temple.js';
import { buildLehPalace } from './monuments/leh-palace.js';
import { buildVirupaksha } from './monuments/virupaksha-temple-hampi.js';
import { buildHowrahStation } from './monuments/howrah-station.js';
import { buildChennaiCentral } from './monuments/chennai-central.js';
import { buildCharbagh } from './monuments/charbagh-station.js';
import { buildMumbaiT2 } from './monuments/mumbai-airport-t2.js';
import { buildBengaluruT2 } from './monuments/bengaluru-airport-t2.js';
import { buildChenabBridge } from './monuments/chenab-rail-bridge.js';
import { buildPambanBridge } from './monuments/new-pamban-bridge.js';
import { buildVidhanaSoudha } from './monuments/vidhana-soudha.js';
import { buildMatrimandir } from './monuments/matrimandir.js';
import { buildStatueOfEquality } from './monuments/statue-of-equality.js';
import { buildSriharikota } from './monuments/satish-dhawan-space-centre.js';
import { buildPremMandir } from './monuments/prem-mandir.js';
import { buildIskconBangalore } from './monuments/iskcon-temple-bangalore.js';
import { buildAdiyogi } from './monuments/adiyogi.js';
import { buildSheikhChilli } from './monuments/sheikh-chilli-tomb.js';
import { buildMartand } from './monuments/martand-sun-temple.js';
import { buildJahazMahal } from './monuments/jahaz-mahal.js';
import { buildPanchaRathas } from './monuments/pancha-rathas.js';
import { buildAiravatesvara } from './monuments/airavatesvara-temple.js';
import { buildMukteswara } from './monuments/mukteswara-temple.js';
import { buildKumbhalgarh } from './monuments/kumbhalgarh-fort.js';
import { buildWarangalFort } from './monuments/warangal-fort.js';
import { buildLepakshi } from './monuments/lepakshi-temple.js';
import { buildJageshwar } from './monuments/jageshwar-temples.js';
import { buildHazarduari } from './monuments/hazarduari-palace.js';
import { buildShaniwarWada } from './monuments/shaniwar-wada.js';
import { buildKangraFort } from './monuments/kangra-fort.js';
import { buildTalatalGhar } from './monuments/talatal-ghar.js';
import { buildMattancherry } from './monuments/mattancherry-palace.js';
import { buildSeCathedral } from './monuments/se-cathedral.js';
import { buildLaxmanSirpur } from './monuments/laxman-temple-sirpur.js';
import { buildPuranaQila } from './monuments/purana-qila.js';
import { buildPattadakal } from './monuments/pattadakal-temples.js';
import { buildVikramshila } from './monuments/vikramshila-mahavihara.js';
import { buildJahangirMahal } from './monuments/jahangir-mahal-orchha.js';
import { buildBhojeshwar } from './monuments/bhojeshwar-temple.js';
import { buildLotusMahal } from './monuments/lotus-mahal-hampi.js';
import { buildTakhtSriHazurSahib } from './monuments/takht-sri-hazur-sahib.js';
import { buildTakhtSriPatnaSahib } from './monuments/takht-sri-patna-sahib.js';
import { buildTakhtSriKeshgarhSahib } from './monuments/takht-sri-keshgarh-sahib.js';
import { buildGurudwaraBanglaSahib } from './monuments/gurudwara-bangla-sahib.js';
import { buildHemkundSahib } from './monuments/hemkund-sahib.js';
import { buildStPaulsCathedralKolkata } from './monuments/st-pauls-cathedral-kolkata.js';
import { buildSanThomeBasilica } from './monuments/san-thome-basilica.js';
import { buildChristChurchShimla } from './monuments/christ-church-shimla.js';
import { buildImmaculateConceptionPanaji } from './monuments/immaculate-conception-panaji.js';
import { buildSolomonsTempleAizawl } from './monuments/solomons-temple-aizawl.js';
import { buildStFrancisChurchKochi } from './monuments/st-francis-church-kochi.js';
import { buildTajUlMasajid } from './monuments/taj-ul-masajid.js';
import { buildMeccaMasjidHyderabad } from './monuments/mecca-masjid-hyderabad.js';
import { buildAdhaiDinKaJhonpra } from './monuments/adhai-din-ka-jhonpra.js';
import { buildCheramanJumaMasjid } from './monuments/cheraman-juma-masjid.js';
import { buildSidiSaiyyedMosque } from './monuments/sidi-saiyyed-mosque.js';
import { buildParadesiSynagogue } from './monuments/paradesi-synagogue.js';
import { buildKnessethEliyahooSynagogue } from './monuments/knesseth-eliyahoo-synagogue.js';
import { buildWadiajiAtashBehram } from './monuments/wadiaji-atash-behram.js';
import { buildNamdrolingMonastery } from './monuments/namdroling-monastery.js';
import { buildDholavira } from './monuments/dholavira.js';
import { buildLothal } from './monuments/lothal.js';
import { buildBarabarCaves } from './monuments/barabar-caves.js';
import { buildAshokanPillarVaishali } from './monuments/ashokan-pillar-vaishali.js';
import { buildKarlaCaves } from './monuments/karla-caves.js';
import { buildElephantaCaves } from './monuments/elephanta-caves.js';
import { buildGangaikondaCholapuram } from './monuments/gangaikonda-cholapuram.js';
import { buildKailasanatharTemple } from './monuments/kailasanathar-temple.js';
import { buildHoysaleswaraTemple } from './monuments/hoysaleswara-temple.js';
import { buildDurgaTempleAihole } from './monuments/durga-temple-aihole.js';
import { buildTeliKaMandir } from './monuments/teli-ka-mandir.js';
import { buildVadakkunnathanTemple } from './monuments/vadakkunnathan-temple.js';
import { buildMasrurTemples } from './monuments/masrur-temples.js';
import { buildBateshwarTemples } from './monuments/bateshwar-temples.js';
import { buildAdalajStepwell } from './monuments/adalaj-stepwell.js';
import { buildAgrasenKiBaoli } from './monuments/agrasen-ki-baoli.js';
import { buildTughlaqabadFort } from './monuments/tughlaqabad-fort.js';
import { buildMahmudGawanMadrasa } from './monuments/mahmud-gawan-madrasa.js';
import { buildIbrahimRauza } from './monuments/ibrahim-rauza.js';
import { buildBaraGumbad } from './monuments/bara-gumbad.js';
import { buildViceregalLodgeShimla } from './monuments/viceregal-lodge-shimla.js';
import { buildErosCinema } from './monuments/eros-cinema.js';
import { buildUmaidBhawanPalace } from './monuments/umaid-bhawan-palace.js';
import { buildIimAhmedabad } from './monuments/iim-ahmedabad.js';
import { buildFalaknumaPalace } from './monuments/falaknuma-palace.js';
import { buildKanglaFort } from './monuments/kangla-fort.js';
import { buildLivingRootBridgeNongriat } from './monuments/living-root-bridge-nongriat.js';
import { buildKohimaWarCemetery } from './monuments/kohima-war-cemetery.js';
import { buildMotiDamanFort } from './monuments/moti-daman-fort.js';
import { buildAayiMandapam } from './monuments/aayi-mandapam.js';
import { buildBombayHighCourt } from './monuments/bombay-high-court.js';
import { buildRajabaiClockTower } from './monuments/rajabai-clock-tower.js';
import { buildBmcBuilding } from './monuments/bmc-building.js';
import { buildMumbaiGpo } from './monuments/mumbai-gpo.js';
import { buildAsiaticSocietyTownHall } from './monuments/asiatic-society-town-hall.js';
import { buildTelanganaHighCourt } from './monuments/telangana-high-court.js';
import { buildCalcuttaHighCourt } from './monuments/calcutta-high-court.js';
import { buildWritersBuilding } from './monuments/writers-building.js';
import { buildKolkataGpo } from './monuments/kolkata-gpo.js';
import { buildRajBhavanKolkata } from './monuments/raj-bhavan-kolkata.js';
import { buildPatnaHighCourt } from './monuments/patna-high-court.js';
import { buildLaMartiniereLucknow } from './monuments/la-martiniere-lucknow.js';
import { buildMadrasHighCourt } from './monuments/madras-high-court.js';
import { buildSenateHouseChennai } from './monuments/senate-house-chennai.js';
import { buildRiponBuilding } from './monuments/ripon-building.js';
import { buildFortStGeorge } from './monuments/fort-st-george.js';
import { buildKarnatakaHighCourt } from './monuments/karnataka-high-court.js';
import { buildIiscBangalore } from './monuments/iisc-bangalore.js';
import { buildSupremeCourtOfIndia } from './monuments/supreme-court-of-india.js';
import { buildSecretariatNewDelhi } from './monuments/secretariat-new-delhi.js';
import { buildStStephensCollege } from './monuments/st-stephens-college.js';
import { buildAllahabadHighCourt } from './monuments/allahabad-high-court.js';
import { buildIitRoorkee } from './monuments/iit-roorkee.js';
import { buildForestResearchInstitute } from './monuments/forest-research-institute.js';
import { buildVidhanBhavanLucknow } from './monuments/vidhan-bhavan-lucknow.js';
import { buildBiharVidhanSabha } from './monuments/bihar-vidhan-sabha.js';
import { buildWestBengalAssembly } from './monuments/west-bengal-assembly.js';
import { buildTelanganaAssembly } from './monuments/telangana-assembly.js';
import { buildVidhanBhavanBhopal } from './monuments/vidhan-bhavan-bhopal.js';
import { buildVidhanBhavanJaipur } from './monuments/vidhan-bhavan-jaipur.js';
import { buildGujaratVidhanSabha } from './monuments/gujarat-vidhan-sabha.js';
import { buildKeralaNiyamasabha } from './monuments/kerala-niyamasabha.js';
import { buildSuvarnaVidhanaSoudha } from './monuments/suvarna-vidhana-soudha.js';
import { buildDelhiVidhanSabha } from './monuments/delhi-vidhan-sabha.js';
import { buildVidhanBhavanMumbai } from './monuments/vidhan-bhavan-mumbai.js';
import { buildVidhanBhavanNagpur } from './monuments/vidhan-bhavan-nagpur.js';
import { buildHimachalVidhanSabha } from './monuments/himachal-vidhan-sabha.js';
import { buildTapovanVidhanSabha } from './monuments/tapovan-vidhan-sabha.js';
import { buildOdishaVidhanSabha } from './monuments/odisha-vidhan-sabha.js';
import { buildJharkhandVidhanSabha } from './monuments/jharkhand-vidhan-sabha.js';
import { buildChhattisgarhVidhanSabha } from './monuments/chhattisgarh-vidhan-sabha.js';
import { buildAssamAssembly } from './monuments/assam-assembly.js';
import { buildTripuraAssembly } from './monuments/tripura-assembly.js';
import { buildArunachalAssembly } from './monuments/arunachal-assembly.js';
import { buildSikkimAssembly } from './monuments/sikkim-assembly.js';
import { buildGoaAssembly } from './monuments/goa-assembly.js';
import { buildManipurAssembly } from './monuments/manipur-assembly.js';
import { buildNagalandAssembly } from './monuments/nagaland-assembly.js';
import { buildPuducherryAssembly } from './monuments/puducherry-assembly.js';

// Builders by the name js/data.js gives each monument (its `fn`).
export const BUILDERS = {
  buildQutub,
  buildGateway,
  buildTaj,
  buildCharminar,
  buildRamMandir,
  buildBrihadeeswara,
  buildIndiaGate,
  buildStatue,
  buildHowrah,
  buildJagannath,
  buildGoldenTemple,
  buildHawaMahal,
  buildKonark,
  buildMeenakshi,
  buildLotusTemple,
  buildGolGumbaz,
  buildMysorePalace,
  buildSanchi,
  buildMahabodhi,
  buildRedFort,
  buildOldParliament,
  buildRashtrapatiBhavan,
  buildHumayun,
  buildJamaMasjid,
  buildNewParliament,
  buildDilwara,
  buildAkshardham,
  buildKandariya,
  buildRanakpur,
  buildChennakesava,
  buildVictoriaMemorial,
  buildCsmt,
  buildKailasa,
  buildVittala,
  buildPadmanabhaswamy,
  buildBomJesus,
  buildKamakhya,
  buildTawang,
  buildAmberFort,
  buildRaniKiVav,
  buildRamappa,
  buildKedarnath,
  buildHazratbal,
  buildShoreTemple,
  buildGwaliorFort,
  buildNalanda,
  buildTirumala,
  buildCapitolComplex,
  buildHidimba,
  buildBandraWorli,
  buildBulandDarwaza,
  buildPanchMahal,
  buildBaraImambara,
  buildRumiDarwaza,
  buildChotaImambara,
  buildItmadUdDaulah,
  buildAkbarsTomb,
  buildAgraFort,
  buildBibiKaMaqbara,
  buildSafdarjung,
  buildSomnath,
  buildMallikarjuna,
  buildMahakaleshwar,
  buildOmkareshwar,
  buildBhimashankar,
  buildKashiVishwanath,
  buildTrimbakeshwar,
  buildBaidyanath,
  buildNageshwar,
  buildRamanathaswamy,
  buildGrishneshwar,
  buildDhamek,
  buildAjanta,
  buildRumtek,
  buildThiksey,
  buildKeyMonastery,
  buildGommateshwara,
  buildPalitana,
  buildShikharji,
  buildParshvanath,
  buildSonijiKiNasiyan,
  buildMehrangarh,
  buildChittorgarh,
  buildJaisalmer,
  buildGolconda,
  buildDaulatabad,
  buildCityPalaceUdaipur,
  buildLaxmiVilas,
  buildFortAguada,
  buildBekal,
  buildCoochBehar,
  buildSherShahSuri,
  buildCellularJail,
  buildShaheedMinar,
  buildTipuGumbaz,
  buildQutbShahiTombs,
  buildVivekanandaRock,
  buildJallianwala,
  buildKargilMemorial,
  buildNationalWarMemorial,
  buildKirtiMandir,
  buildLingaraja,
  buildModhera,
  buildDwarkadhish,
  buildBadrinath,
  buildJantarMantar,
  buildChandBaori,
  buildBishnupur,
  buildDakshineswar,
  buildRangGhar,
  buildUjjayanta,
  buildBhoramdeo,
  buildLehPalace,
  buildVirupaksha,
  buildHowrahStation,
  buildChennaiCentral,
  buildCharbagh,
  buildMumbaiT2,
  buildBengaluruT2,
  buildChenabBridge,
  buildPambanBridge,
  buildVidhanaSoudha,
  buildMatrimandir,
  buildStatueOfEquality,
  buildSriharikota,
  buildPremMandir,
  buildIskconBangalore,
  buildAdiyogi,
  buildSheikhChilli,
  buildMartand,
  buildJahazMahal,
  buildPanchaRathas,
  buildAiravatesvara,
  buildMukteswara,
  buildKumbhalgarh,
  buildWarangalFort,
  buildLepakshi,
  buildJageshwar,
  buildHazarduari,
  buildShaniwarWada,
  buildKangraFort,
  buildTalatalGhar,
  buildMattancherry,
  buildSeCathedral,
  buildLaxmanSirpur,
  buildPuranaQila,
  buildPattadakal,
  buildVikramshila,
  buildJahangirMahal,
  buildBhojeshwar,
  buildLotusMahal,
  buildTakhtSriHazurSahib,
  buildTakhtSriPatnaSahib,
  buildTakhtSriKeshgarhSahib,
  buildGurudwaraBanglaSahib,
  buildHemkundSahib,
  buildStPaulsCathedralKolkata,
  buildSanThomeBasilica,
  buildChristChurchShimla,
  buildImmaculateConceptionPanaji,
  buildSolomonsTempleAizawl,
  buildStFrancisChurchKochi,
  buildTajUlMasajid,
  buildMeccaMasjidHyderabad,
  buildAdhaiDinKaJhonpra,
  buildCheramanJumaMasjid,
  buildSidiSaiyyedMosque,
  buildParadesiSynagogue,
  buildKnessethEliyahooSynagogue,
  buildWadiajiAtashBehram,
  buildNamdrolingMonastery,
  buildDholavira,
  buildLothal,
  buildBarabarCaves,
  buildAshokanPillarVaishali,
  buildKarlaCaves,
  buildElephantaCaves,
  buildGangaikondaCholapuram,
  buildKailasanatharTemple,
  buildHoysaleswaraTemple,
  buildDurgaTempleAihole,
  buildTeliKaMandir,
  buildVadakkunnathanTemple,
  buildMasrurTemples,
  buildBateshwarTemples,
  buildAdalajStepwell,
  buildAgrasenKiBaoli,
  buildTughlaqabadFort,
  buildMahmudGawanMadrasa,
  buildIbrahimRauza,
  buildBaraGumbad,
  buildViceregalLodgeShimla,
  buildErosCinema,
  buildUmaidBhawanPalace,
  buildIimAhmedabad,
  buildFalaknumaPalace,
  buildKanglaFort,
  buildLivingRootBridgeNongriat,
  buildKohimaWarCemetery,
  buildMotiDamanFort,
  buildAayiMandapam,
  buildBombayHighCourt,
  buildRajabaiClockTower,
  buildBmcBuilding,
  buildMumbaiGpo,
  buildAsiaticSocietyTownHall,
  buildTelanganaHighCourt,
  buildCalcuttaHighCourt,
  buildWritersBuilding,
  buildKolkataGpo,
  buildRajBhavanKolkata,
  buildPatnaHighCourt,
  buildLaMartiniereLucknow,
  buildMadrasHighCourt,
  buildSenateHouseChennai,
  buildRiponBuilding,
  buildFortStGeorge,
  buildKarnatakaHighCourt,
  buildIiscBangalore,
  buildSupremeCourtOfIndia,
  buildSecretariatNewDelhi,
  buildStStephensCollege,
  buildAllahabadHighCourt,
  buildIitRoorkee,
  buildForestResearchInstitute,
  buildVidhanBhavanLucknow,
  buildBiharVidhanSabha,
  buildWestBengalAssembly,
  buildTelanganaAssembly,
  buildVidhanBhavanBhopal,
  buildVidhanBhavanJaipur,
  buildGujaratVidhanSabha,
  buildKeralaNiyamasabha,
  buildSuvarnaVidhanaSoudha,
  buildDelhiVidhanSabha,
  buildVidhanBhavanMumbai,
  buildVidhanBhavanNagpur,
  buildHimachalVidhanSabha,
  buildTapovanVidhanSabha,
  buildOdishaVidhanSabha,
  buildJharkhandVidhanSabha,
  buildChhattisgarhVidhanSabha,
  buildAssamAssembly,
  buildTripuraAssembly,
  buildArunachalAssembly,
  buildSikkimAssembly,
  buildGoaAssembly,
  buildManipurAssembly,
  buildNagalandAssembly,
  buildPuducherryAssembly,
};

// The sculpture some builders need fetched first (js/baked.js): await this once, before building any.
export const preloadSculpture = () => Promise.all([preloadLepakshi(), preloadNageshwar(), preloadAdiyogi()]);
