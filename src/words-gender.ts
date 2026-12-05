// Pachete pentru modul „Fete vs Băieți”.
// FEMALE = cuvinte din „lumea fetelor” → le explică BĂIEȚII între ei.
// MALE   = cuvinte din „lumea băieților” → le explică FETELE între ele.
// Dificultate: ușor spre mediu.

const parse = (s: string) =>
  s
    .split(',')
    .map((w) => w.replace(/\s+/g, ' ').trim())
    .filter(Boolean)

const FEMALE = `
rimel, ruj, gloss, fond de ten, pudră, fard de pleoape, fard de obraz, blush, iluminator, bronzer, contur,
anticearcăn, corector, primer, spray de fixare, creion de ochi, tuș de ochi, eyeliner, dermatograf, gene false,
extensii de gene, laminare de gene, pensetă, pensat, sprâncene, microblading, tatuaj de sprâncene, burete de machiaj,
pensulă de machiaj, paletă de farduri, demachiant, apă micelară, dischete demachiante, șervețele umede, oglindă de buzunar,
trusă de machiaj, portfard, machiaj de mireasă, machiaj nude, smokey eyes, buze conturate, buze mărite, acid hialuronic,
botox, filler, skincare, cremă de zi, cremă de noapte, cremă de ochi, ser facial, mască de față, mască de hârtie,
exfoliant, scrub, tonic, cremă hidratantă, SPF, autobronzant, solar, cosmeticiană, salon de înfrumusețare, tratament facial,
punct negru, cearcăne, riduri, celulită, vergeturi, epilare, ceară, epilator, aparat de epilat, epilare definitivă, laser,
manichiură, pedichiură, oja, lac de unghii, gel-lac, unghii false, unghii cu gel, tipsuri, pilă de unghii, french,
lampă UV, cuticule, manichiuristă, unghii stiletto, unghii migdală, nail art, abțibilduri pentru unghii, acetonă,
placă de păr, ondulator, bigudiuri, uscător de păr, perie rotundă, fixativ, spumă de păr, ser de păr, mască de păr,
balsam, vopsea de păr, șuvițe, balayage, ombre, decolorare, rădăcini crescute, extensii de păr, perucă, breton,
coadă de cal, coc, coc dezordonat, împletitură, cosiță, codiță spic, bentiță, agrafă, clamă de păr, elastic de păr, scrunchie,
tunsoare bob, păr creț, păr lins, vârfuri despicate, coafor, coafură, permanent, keratină, șampon uscat,
rochie de seară, rochie de cocktail, rochie mini, rochie midi, rochie maxi, rochie de mireasă, voal, trenă, fustă creion,
fustă plisată, fustă în clini, salopetă, body, crop top, top, bluză, cardigan, blazer, trench, palton lung, colanți,
dresuri, ciorapi cu model, jambiere, pantaloni evazați, pantaloni mom jeans, blugi skinny, blugi cu talie înaltă, corset,
umeri goi, decolteu în V, guler, volane, paiete, dantelă, catifea, mătase, satin, tul, imprimeu floral, buline, carouri,
pantofi cu toc, toc cui, stiletto, platformă, balerini, botine, cizme peste genunchi, sandale cu toc, espadrile, mocasini,
saboți, papuci de casă pufoși, geantă de mână, poșetă, clutch, rucsac mic, plic, borsetă, geantă tote,
portofel de damă, eșarfă, batic, pălărie de soare, ochelari de soare supradimensionați, bijuterii, cercei cu clips,
colier de perle, perle, pandantiv, brățară cu talismane, inel de logodnă, diamant, verighetă, bijuterii din aur,
broșă, ceas de damă, parfum, apă de toaletă, body lotion, cremă de mâini, balsam de buze, lenjerie de pat cu volane,
lumânare parfumată, difuzor de arome, beţişoare parfumate, pernuțe decorative, plante de apartament, orhidee,
buchet de flori, bujori, lalele, trandafiri, florărie, aranjament floral, vază, decor de toamnă, pătură pufoasă,
cumpărături, reduceri, Black Friday, probator, cabină de probă, retur, colet, curier, comandă online, coș de cumpărături,
wishlist, outfit, ținută, accesorii, look, stil, trend, influenceriță, blogger de modă, revistă de modă, prezentare de modă,
manechin, model, podium, săptămâna modei, designer vestimentar, croitoreasă, atelier de croitorie, ac de cusut, mașină de cusut,
tipar, tricotat, croșetat, andrele, ghem de lână, goblen, broderie,
baby shower, gender reveal, burtică, sarcină, test de sarcină, ecografie, cărucior, pătuț, suzetă, biberon, scutec,
body de bebeluș, alăptare, pompă de sân, bonă, grădiniță, ședință cu părinții,
nuntă, cerere în căsătorie, buchetul miresei, domnișoară de onoare, naşă, rochie de nașă, voal de mireasă, organizator de nunți,
petrecerea burlăcițelor, florărie de nuntă, fotograf de nuntă, tort de nuntă, dar de nuntă, aranjamente de masă, mărturii,
pilates, yoga, zumba, aerobic, saltea de yoga, colanți de sală, bandă elastică, fesieri, genuflexiuni, dietă,
detox, smoothie, salată de quinoa, avocado toast, matcha, latte, cappuccino cu lapte de ovăz, cafenea instagramabilă,
horoscop, zodie, ascendent, retrograd, tarot, cristale, manifestare, jurnal, agendă, sticker, carte de colorat,
telenovelă, serial coreean, comedie romantică, film siropos, Bridgerton, Sex and the City, Gossip Girl, Friends,
Grey's Anatomy, Barbie, Taylor Swift, Beyoncé, Shakira, Adele, Rihanna, Dua Lipa, Inna, Andra, Delia, Lady Gaga,
Kardashian, Kim Kardashian, prințesa Diana, Cenușăreasa, Albă ca Zăpada, Frozen, Elsa, Ariel, Rapunzel, Disney,
bârfă, prietena cea mai bună, ieșire cu fetele, noapte de pijamale, brunch, cocktail colorat, Aperol, prosecco,
selfie, filtru de Instagram, story, poză de profil, unghi bun, influencer, TikTok, trend pe TikTok, dans pe TikTok,
Pinterest, moodboard, vision board, self-care, zi de spa, sauna, masaj, saloane de bronzat, solar, bronz,
călcat, fier de călcat, mașină de spălat, balsam de rufe, mop, aspirator robot, organizare, dulap de haine,
umeraș, cutie de pantofi, cutie de bijuterii, oglindă cu lumini, măsuță de toaletă, ruj roșu, buze roșii,
lacrimi de fericire, sensibilitate, PMS, hormoni, ciclu, calendar menstrual, absorbant, tampon, cupă menstruală,
crampe, ciocolată la supărare, înghețată din cutie, film de plâns, cadou surpriză, flori fără motiv, aniversare de cuplu,
`

const MALE = `
mașină, motor, ambreiaj, cutie de viteze, schimbător de viteze, frână de mână, turbo, turbină, carburator, injector,
bujie, baterie auto, alternator, demaror, radiator, antigel, ulei de motor, schimb de ulei, filtru de ulei, filtru de aer,
curea de distribuție, amortizor, bară de protecție, capotă, portbagaj, jantă, jante de aliaj, anvelope de iarnă, cauciucuri
de vară, pană de cauciuc, roată de rezervă, cric, cheie de roți, vulcanizare, service auto, mecanic, ITP, rovinietă,
asigurare RCA, CASCO, cai putere, cilindree, diesel, benzină, mașină electrică, hibrid, Tesla, BMW, Audi, Mercedes, Dacia,
Logan, Golf, Volkswagen, Ferrari, Lamborghini, Porsche, mașină sport, decapotabilă, SUV, off-road, jeep, ATV, quad,
motocicletă, motor de curse, cască de motor, drift, raliu, Formula 1, pit-stop, pole position, circuit, kart,
tuning, eșapament, toba de eșapament, neoane, sistem audio, subwoofer, folie pe geamuri, mașină coborâtă, accelerație,
claxon, oglindă laterală, parbriz, ștergătoare, faruri, proiectoare, girofar, permis de conducere, puncte de penalizare,
radar, amendă, viteză, autostradă, depășire, bandă de urgență, tractare, platformă auto, remorcă, cârlig de remorcare,
bormașină, flex, polizor, rotopercutor, șurubelniță electrică, autofiletant, dibluri, șuruburi, piulițe, șaibă,
cheie franceză, cheie fixă, cheie inelară, clește, patent, ciocan, baros, daltă, pilă, șmirghel, nivelă, metru, ruletă,
fierăstrău, drujbă, motocoasă, mașină de tuns iarba, cutie de scule, trusă de chei, menghină, banc de lucru, garaj,
atelier, sudură, aparat de sudură, mască de sudură, flex cu disc, bandă izolatoare, cablu electric, prelungitor, siguranță,
tablou electric, priză, întrerupător, bec, LED, instalator, țeavă, robinet, sifon, desfundat chiuveta, centrală termică,
schelă, betoniera, ciment, mortar, cărămidă, rigips, glet, șpaclu, var, gresie, faianță, parchet, laminat, mansardă,
fotbal, minge, poartă, portar, fundaș, mijlocaș, atacant, golgheter, ofsaid, fault, penalty, lovitură liberă, corner,
cartonaș galben, cartonaș roșu, arbitru, VAR, tușier, prelungiri, lovituri de departajare, hat-trick, autogol,
transfer, antrenor, vestiar, gazon, crampoane, teren sintetic, galerie, ultras, derby, Liga Campionilor, Champions League,
Europa League, Campionatul Mondial, Euro, Liga 1, Steaua, FCSB, Dinamo, Rapid, CFR Cluj, Real Madrid, Barcelona,
Manchester United, Liverpool, Bayern, Juventus, Messi, Ronaldo, Hagi, Mbappé, Haaland, Neymar, Balonul de Aur,
pariuri sportive, bilet la pariuri, cotă, pariu combinat, ponturi, casă de pariuri, poker, blackjack, păcănele,
box, MMA, UFC, ring, knockout, KO, mănuși de box, sac de box, kickboxing, lupte, centură de campion, arte marțiale,
sală de forță, bancă de împins, haltere, gantere, bară, discuri, flotări, tracțiuni, abdomene, biceps, triceps, pectorali,
proteină, shake proteic, creatină, masă musculară, definire, antrenament de picioare, ziua pieptului, culturist,
jocuri video, consolă, PlayStation, Xbox, controller, joystick, PC de gaming, placă video, procesor, RAM, SSD, ecran
de 144 Hz, tastatură mecanică, mouse de gaming, căști cu microfon, FIFA, Counter-Strike, GTA, Call of Duty, Fortnite,
Minecraft, League of Legends, Dota, World of Warcraft, Mario, camping, headshot, respawn, lag, ping, noob, boss, nivel,
salvare, cheat, mod, streamer, Twitch, Discord, servere, overclock, ventilator, răcire pe apă, carcasă cu RGB,
router, Wi-Fi, cablu de rețea, hard disk, stick USB, încărcător rapid, power bank, dronă, smartwatch, gadget,
bitcoin, crypto, acțiuni, bursă, investiții, trading, chart, portofel crypto, NFT,
bere, halbă, bere la doză, bere la PET, ladă de bere, desfăcător, berărie, bere artizanală, IPA, țuică, pălincă,
whisky, coniac, vodcă, shot, tequila, rachiu, vin la damigeană, butoi, crâșmă, birt, bar de cartier,
grătar, mici, ceafă de porc, cârnați, frigărui, cărbuni, brichete de grătar, sos de grătar, muștar, șorț de grătar,
ceaun, tochitură, slănină, șorici, pomana porcului, tăiatul porcului, afumătoare, carne de vânat,
pescuit, undiță, mulinetă, nadă, momeală, plută, cârlig, crap, știucă, somn, baltă, scaun pescăresc, cizme de cauciuc,
vânătoare, pușcă, armă, cartuș, lunetă, vânător, câine de vânătoare, mistreț, trofeu, foișor,
armată, soldat, militar, uniformă, camuflaj, tanc, elicopter, avion de luptă, pistol, mitralieră, grenadă, front,
parașută, comando, operațiune, misiune, general, sergent, tura de gardă, cazarmă, bocanci, raniță,
barbierit, aparat de ras, lamă, spumă de ras, aftershave, barbă, mustață, trimmer, frizerie, barber shop, fade,
tuns scurt, ceară de păr, gel de păr, deodorant, parfum bărbătesc, șosete albe, slapi, maiou, trening, șlapi cu șosete,
burtă de bere, telecomandă, canapea, fotoliu, meci la televizor, Netflix, film de acțiune, Rambo, Terminator,
Fast and Furious, Star Wars, James Bond, Rocky, Gladiatorul, Matrix, Batman, Superman, Iron Man, John Wick,
Top Gear, Discovery, documentar despre război, Chuck Norris, Van Damme, Schwarzenegger, Stallone, Jason Statham,
camion, TIR, tractor, excavator, buldozer, macara, stivuitor, locomotivă, avion, pilot, cockpit, aeroport, port, navă,
cort, rucsac de munte, foc de tabără, briceag, lanternă frontală, busolă, drumeție, muntele, cabană, sac de dormit,
`

const FEMALE_SPICY = `
sutien push-up, tanga, lenjerie din dantelă, portjartier, ciorapi cu portjartier, body din dantelă, cămașă de noapte,
halat de mătase, epilare inghinală, epilare brazilian, ceară la picioare, sâni, decolteu adânc, fustă scurtă,
rochie mulată, toc de 12, ruj roșu aprins, buze pline, curbe, fund de sală, dans lasciv, twerk, pole dance,
striptease feminin, petrecerea burlăcițelor, stripper, pompier sexy, calendar cu pompieri, flirt, crush, fluturi în stomac,
mesaj de la fostul, ghosting, situationship, red flag, green flag, Tinder, Bumble, prima întâlnire, al treilea date,
sărut pe gât, noapte de pijamale, jucărie pentru adulți, vibrator, „Cincizeci de umbre ale lui Grey”, Christian Grey,
cartea erotică, test de sarcină, pilulă, pilula de a doua zi, ginecolog, sex shop, cătușe pufoase, eșarfă la ochi,
`

const MALE_SPICY = `
boxeri, chiloți slip, pătrățele, piept păros, mușchi abdominali, fund bombat, bicepși umflați, burlăcie,
petrecerea burlacilor, strip club, stripteuză, dans la bară, lap dance, revistă Playboy, Playboy, film pentru adulți,
OnlyFans, Pornhub, VPN, istoricul browserului, mod incognito, Viagra, prezervativ, „ești trează?”, mesaj la 2 noaptea,
agățat, replică de agățat, aventură de o noapte, walk of shame, amantă, fosta, cuceritor, Don Juan, Casanova,
playboy, mahmureală, beție, shot-uri, bere pe burtă goală, vomitat, taximetrist la 5 dimineața, chef de băieți,
băieți, vestiar, duș comun, pariu pierdut, provocare, mustață de Movember, zgârietură pe spate, ceafă roșie, Tinder,
`

export const WORDS_FEMALE = Array.from(new Set(parse(FEMALE)))
export const WORDS_MALE = Array.from(new Set(parse(MALE)))
export const WORDS_FEMALE_SPICY = Array.from(new Set(parse(FEMALE_SPICY))).filter((w) => !WORDS_FEMALE.includes(w))
export const WORDS_MALE_SPICY = Array.from(new Set(parse(MALE_SPICY))).filter((w) => !WORDS_MALE.includes(w))
