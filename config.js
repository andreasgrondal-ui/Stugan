/**
 * STUGAN – Konfiguration för tomtkarta, byggnader, avdelningar, standardchecklistor, lager och To-Do.
 *
 * Varje checklistepunkt har:
 *   - phase: 'runda1' | 'runda2'
 *   - category: 'water' (Vattenhantering) | 'other' (Annan hantering)
 *   - department: 'vatten' | 'toalett' | 'sopor' | 'skadedjur' | 'el_las'
 *   - zone: rum eller plats
 *   - optional: true/false (valfria punkter hindrar inte ett hus från att bli grönt)
 */

window.STUGA_CONFIG = {
  appVersion: '3.6',

  // Tomtkartans bildfiler (balanserat beskurna 780 x 800 med plats för statusrad längst ner)
  map: {
    imageSrc: 'assets/tomtkarta-light.jpg?v=2.2',
    imageSrcLight: 'assets/tomtkarta-light.jpg?v=2.2',
    imageSrcDark: 'assets/tomtkarta-dark.jpg?v=2.2',
    viewBoxWidth: 780,
    viewBoxHeight: 800
  },

  // Snabbfilter överst (görs ofta vid olika tidpunkter)
  categories: [
    { id: 'all', label: 'Alla' },
    { id: 'water', label: 'Vatten' },
    { id: 'other', label: 'Övrigt' }
  ],

  // Avdelningar / kategorier för listuppdelning (samma tydliga struktur som i Matlistan)
  departments: [
    {
      id: 'vatten',
      label: 'Vatten & avlopp',
      category: 'water',
      iconSvg:
        '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
          '<path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z"/>' +
        '</svg>'
    },
    {
      id: 'toalett',
      label: 'Toalett & Separett',
      category: 'other',
      iconSvg:
        '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
          '<path d="M12 3l1.7 4L18 8.7l-4.3 1.7L12 14.5l-1.7-4.1L6 8.7 10.3 7 12 3z"/>' +
          '<path d="M18.5 14.5l.8 1.9 1.9.8-1.9.8-.8 1.9-.8-1.9-1.9-.8 1.9-.8.8-1.9z"/>' +
        '</svg>'
    },
    {
      id: 'sopor',
      label: 'Sophantering & kök',
      category: 'other',
      iconSvg:
        '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
          '<polyline points="3 6 5 6 21 6"/>' +
          '<path d="M8 6V4a1 1 0 0 1 1-1h6a1 1 0 0 1 1 1v2"/>' +
          '<path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/>' +
          '<line x1="10" y1="11" x2="10" y2="17"/>' +
          '<line x1="14" y1="11" x2="14" y2="17"/>' +
        '</svg>'
    },
    {
      id: 'skadedjur',
      label: 'Skadedjursbekämpning',
      category: 'other',
      iconSvg:
        '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
          '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>' +
          '<path d="M9 12l2 2 4-4"/>' +
        '</svg>'
    },
    {
      id: 'el_las',
      label: 'El & låsning',
      category: 'other',
      iconSvg:
        '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
          '<rect x="5" y="11" width="14" height="10" rx="2"/>' +
          '<path d="M8 11V7a4 4 0 0 1 8 0v4"/>' +
        '</svg>'
    }
  ],

  // Faser för stugavstängningen
  phases: [
    {
      id: 'all',
      label: 'Alla',
      shortLabel: 'Alla'
    },
    {
      id: 'runda1',
      label: 'Runda 1: Tömning',
      shortLabel: 'Runda 1'
    },
    {
      id: 'runda2',
      label: 'Runda 2: Slutkontroll & frostskydd',
      shortLabel: 'Runda 2'
    }
  ],

  // De fem byggnaderna på fastigheten
  // Koordinaterna anges i SVG-viewBox (0..780, 0..800)
  buildings: [
    {
      id: 'storstugan',
      name: 'Storstugan',
      shortName: 'Storstugan',
      subtitle: 'Kök, toalett & pumphus (egen ingång bakom)',
      mapRect: { cx: 410, cy: 493, w: 204, h: 126, angle: -5 },
      labelOffset: { dx: 0, dy: 0 },
      floorplanImage: '',
      floorplanNote: 'Planlösning för Storstugan (kök, toalett & pumphus med egen ingång bakom) kan läggas in via floorplanImage i config.js.',
      checklist: [
        // --- VATTEN & AVLOPP ---
        {
          id: 'st-r1-0',
          phase: 'runda1',
          category: 'water',
          department: 'vatten',
          order: 10,
          zone: 'Under huset (till höger)',
          text: 'Först: Stäng ballofixkranen för vattnet ned till bastustugan (sitter till höger under Storstugan – bryter även matningen vidare till Joakims stuga)',
          optional: false
        },
        {
          id: 'st-r1-1',
          phase: 'runda1',
          category: 'water',
          department: 'vatten',
          order: 20,
          zone: 'Pumphuset',
          text: 'Bryt strömmen / stäng av vattenpumpen i pumphuset (egen ingång bakom Storstugan)',
          optional: false
        },
        {
          id: 'st-r1-4',
          phase: 'runda1',
          category: 'water',
          department: 'vatten',
          order: 30,
          zone: 'Kök',
          text: 'Öppna kökskranen (varmt & kallt) innan hydroforen töms för att släppa ut tryck och dränera ledningarna',
          optional: false
        },
        {
          id: 'st-r1-7',
          phase: 'runda1',
          category: 'water',
          department: 'vatten',
          order: 31,
          zone: 'Toalett',
          text: 'Öppna handfatskranen (varmt & kallt) innan hydroforen töms så rören dräneras',
          optional: false
        },
        {
          id: 'st-r1-2',
          phase: 'runda1',
          category: 'water',
          department: 'vatten',
          order: 50,
          zone: 'Pumphuset (lägsta punkt)',
          text: 'Töm hydroforen och öppna kallvattentömningen under hydroforen i pumphuset (efter att kranarna i Storstugan, Andreas stuga och Förråd är öppnade)',
          optional: false
        },
        {
          id: 'st-r1-5',
          phase: 'runda1',
          category: 'water',
          department: 'vatten',
          order: 52,
          zone: 'Pumphuset (lägsta punkt)',
          text: 'Slå av strömmen och töm varmvattenberedaren via tömningskranen på sidan av beredaren i pumphuset (försörjer Storstugan & Andreas hus)',
          optional: false
        },
        {
          id: 'st-r1-10',
          phase: 'runda1',
          category: 'water',
          department: 'vatten',
          order: 54,
          zone: 'Borrhålet (utomhus)',
          text: 'Töm ned vattnet i borrhålet (utomhus bakom pumphuset)',
          optional: false
        },
        {
          id: 'st-r1-9',
          phase: 'runda1',
          category: 'water',
          department: 'vatten',
          order: 70,
          zone: 'Under huset (sist vid tömning)',
          text: 'Sist vid tömning: Öppna ballofixkranen mellan Storstugan och Bastustugan (sitter till höger under Storstugan)',
          optional: false
        },
        {
          id: 'st-r2-1',
          phase: 'runda2',
          category: 'water',
          department: 'vatten',
          order: 90,
          zone: 'Toalett',
          text: 'Häll spolarvätska i handfatets vattenlås samt en skvätt i Separettens urinavlopp',
          optional: false
        },
        {
          id: 'st-r2-2',
          phase: 'runda2',
          category: 'water',
          department: 'vatten',
          order: 90,
          zone: 'Kök',
          text: 'Häll spolarvätska i kökets diskho / vattenlås',
          optional: false
        },
        {
          id: 'st-r2-3',
          phase: 'runda2',
          category: 'water',
          department: 'vatten',
          order: 95,
          zone: 'Pumphuset',
          text: 'Slutkontroll i pumphuset (hydrofor & varmvattenberedare avtappade, rätt ventilläge), kolla borrhålet bakom pumphuset och stäng pumphusdörren',
          optional: false
        },
        // --- TOALETT & SEPARETT ---
        {
          id: 'st-r1-6',
          phase: 'runda1',
          category: 'other',
          department: 'toalett',
          zone: 'Toalett',
          text: 'Töm latrinbehållaren i Husqvarna Separetten, rengör och spola igenom urinskålen',
          optional: false
        },
        // --- SOPHANTERING & KÖK ---
        {
          id: 'st-r1-3',
          phase: 'runda1',
          category: 'other',
          department: 'sopor',
          zone: 'Kök',
          text: 'Töm kyl, frys och skafferi – torka ur och lämna kyl-/frysdörrar på glänt',
          optional: false
        },
        {
          id: 'st-r1-8',
          phase: 'runda1',
          category: 'other',
          department: 'sopor',
          zone: 'Kök & allmänt',
          text: 'Töm sopor och kompost och ta med hem',
          optional: false
        },
        // --- SKADEDJURSBEKÄMPNING ---
        {
          id: 'st-r2-6',
          phase: 'runda2',
          category: 'other',
          department: 'skadedjur',
          zone: 'Kök & skafferi',
          text: 'Lägg ut råttbekämpning / fällor i kök, skafferi och vid rörgenomföringar',
          optional: false
        },
        {
          id: 'st-opt-2',
          phase: 'runda2',
          category: 'other',
          department: 'skadedjur',
          zone: 'Under huset',
          text: 'Inspektera krypgrund, rörisolering och stäng grundluckor / musgaller',
          optional: true
        },
        // --- EL & LÅSNING ---
        {
          id: 'st-r2-4',
          phase: 'runda2',
          category: 'other',
          department: 'el_las',
          zone: 'Lilla sovrummet',
          text: 'Slå av huvudbrytaren i elcentralen i lilla sovrummet (bryter strömmen för alla hus)',
          optional: false
        },
        {
          id: 'st-r2-5',
          phase: 'runda2',
          category: 'other',
          department: 'el_las',
          zone: 'Allmänt',
          text: 'Stäng spjäll, regla alla fönster och lås ytterdörrar',
          optional: false
        }
      ]
    },

    {
      id: 'bastu',
      name: 'Bastu',
      shortName: 'Bastu',
      subtitle: 'Bastu, duschdel, kök & utedusch',
      mapRect: { cx: 190, cy: 285, w: 112, h: 114, angle: 5 },
      labelOffset: { dx: 0, dy: 0 },
      floorplanImage: '',
      floorplanNote: 'Planlösning för Bastuhuset (bastu, duschdel, kök & utedusch) kan läggas in via floorplanImage i config.js.',
      checklist: [
        // --- VATTEN & AVLOPP ---
        {
          id: 'ba-r1-0',
          phase: 'runda1',
          category: 'water',
          department: 'vatten',
          order: 15,
          zone: 'Förutsättning',
          text: 'Först: Kontrollera att vattnet till bastustugan är avstängt (ballofixkranen till höger under Storstugan – krävs innan tömning av Bastu och Joakims stuga)',
          optional: false
        },
        {
          id: 'ba-r1-1',
          phase: 'runda1',
          category: 'water',
          department: 'vatten',
          order: 36,
          zone: 'Utedusch',
          text: 'Stäng av vattnet till uteduschen, skruva loss duschslang och munstycke samt öppna blandaren',
          optional: false
        },
        {
          id: 'ba-r1-2',
          phase: 'runda1',
          category: 'water',
          department: 'vatten',
          order: 37,
          zone: 'Duschdel',
          text: 'Öppna dusch- och handfatskran (varmt & kallt) och lägg ner duschslangen för dränering',
          optional: false
        },
        {
          id: 'ba-r1-4',
          phase: 'runda1',
          category: 'water',
          department: 'vatten',
          order: 38,
          zone: 'Bastu',
          text: 'Öppna kallvattenkranen i bastun så röret rinner ur',
          optional: false
        },
        {
          id: 'ba-r1-5',
          phase: 'runda1',
          category: 'water',
          department: 'vatten',
          order: 39,
          zone: 'Kök',
          text: 'Öppna kökskranen (varmt & kallt) så ledningarna rinner ur',
          optional: false
        },
        {
          id: 'ba-r1-3',
          phase: 'runda1',
          category: 'water',
          department: 'vatten',
          order: 55,
          zone: 'Duschdel',
          text: 'Töm varmvattenberedaren i duschdelen',
          optional: false
        },
        {
          id: 'ba-opt-1',
          phase: 'runda1',
          category: 'water',
          department: 'vatten',
          order: 58,
          zone: 'Under huset (lägsta punkt)',
          text: 'Öppna lägsta punkten under bastun för tömning av kall- och varmvatten',
          optional: false
        },
        {
          id: 'ba-r2-1',
          phase: 'runda2',
          category: 'water',
          department: 'vatten',
          order: 91,
          zone: 'Bastu',
          text: 'Häll spolarvätska i bastuns avlopp och kontrollera att kallvattenkranen står öppen',
          optional: false
        },
        {
          id: 'ba-r2-2',
          phase: 'runda2',
          category: 'water',
          department: 'vatten',
          order: 91,
          zone: 'Duschdel',
          text: 'Häll spolarvätska i duschdelens golvbrunn, handfatets vattenlås samt en skvätt i Separettens urinavlopp',
          optional: false
        },
        {
          id: 'ba-r2-3',
          phase: 'runda2',
          category: 'water',
          department: 'vatten',
          order: 91,
          zone: 'Kök',
          text: 'Häll spolarvätska i kökets avlopp / vattenlås',
          optional: false
        },
        {
          id: 'ba-r2-4',
          phase: 'runda2',
          category: 'water',
          department: 'vatten',
          order: 95,
          zone: 'Utedusch',
          text: 'Slutkontroll utedusch: blandare öppen/dränerad och lösa delar inplockade',
          optional: false
        },
        // --- TOALETT & SEPARETT ---
        {
          id: 'ba-r1-6',
          phase: 'runda1',
          category: 'other',
          department: 'toalett',
          zone: 'Duschdel',
          text: 'Töm latrinbehållaren i Husqvarna Separetten (bredvid varmvattenberedaren), rengör och spola igenom urinskålen',
          optional: false
        },
        // --- SOPHANTERING & KÖK ---
        {
          id: 'ba-r1-7',
          phase: 'runda1',
          category: 'other',
          department: 'sopor',
          zone: 'Bastu',
          text: 'Töm hinkar / vattentunnor och töm asklådan i bastuaggregatet',
          optional: false
        },
        {
          id: 'ba-r1-8',
          phase: 'runda1',
          category: 'other',
          department: 'sopor',
          zone: 'Kök',
          text: 'Töm sopor, skåp och kyl i bastuhusets kök (lämna kyl på glänt)',
          optional: false
        },
        // --- SKADEDJURSBEKÄMPNING ---
        {
          id: 'ba-r2-6',
          phase: 'runda2',
          category: 'other',
          department: 'skadedjur',
          zone: 'Kök & duschdel',
          text: 'Lägg ut råttbekämpning och kontrollera musgaller i bastuhuset',
          optional: false
        },
        {
          id: 'ba-opt-2',
          phase: 'runda2',
          category: 'other',
          department: 'skadedjur',
          zone: 'Under huset',
          text: 'Kontrollera krypgrund, vattenrör och stäng lucka under bastuhuset',
          optional: true
        },
        // --- EL & LÅSNING ---
        {
          id: 'ba-r2-7',
          phase: 'runda2',
          category: 'other',
          department: 'el_las',
          zone: 'Kök',
          text: 'Ställ elcentralen i bastuhusets kök i frånläge',
          optional: false
        },
        {
          id: 'ba-r2-5',
          phase: 'runda2',
          category: 'other',
          department: 'el_las',
          zone: 'Allmänt',
          text: 'Kontrollera ventiler, stäng fönster och lås bastuhuset',
          optional: false
        }
      ]
    },

    {
      id: 'andreas_stuga',
      name: 'Andreas stuga',
      shortName: 'Andreas',
      subtitle: 'Sovstuga & toalett (bakom Storstugan)',
      mapRect: { cx: 560, cy: 617, w: 93, h: 97, angle: -5 },
      labelOffset: { dx: 0, dy: 0 },
      floorplanImage: '',
      floorplanNote: 'Planlösning för Andreas stuga (med toalett) kan läggas in via floorplanImage i config.js.',
      checklist: [
        // --- VATTEN & AVLOPP ---
        {
          id: 'an-r1-2',
          phase: 'runda1',
          category: 'water',
          department: 'vatten',
          order: 32,
          zone: 'Toalett',
          text: 'Öppna handfatskranen (varmt & kallt) innan hydroforen töms så ledningarna rinner ur',
          optional: false
        },
        {
          id: 'an-opt-1',
          phase: 'runda1',
          category: 'water',
          department: 'vatten',
          order: 56,
          zone: 'Under huset (lägsta punkt)',
          text: 'Öppna lägsta punkten under Andreas hus för tömning av kall- och varmvatten',
          optional: false
        },
        {
          id: 'an-r2-1',
          phase: 'runda2',
          category: 'water',
          department: 'vatten',
          order: 92,
          zone: 'Toalett',
          text: 'Häll spolarvätska i handfatets vattenlås samt en skvätt i Separettens urinavlopp',
          optional: false
        },
        // --- TOALETT & SEPARETT ---
        {
          id: 'an-r1-1',
          phase: 'runda1',
          category: 'other',
          department: 'toalett',
          zone: 'Toalett',
          text: 'Töm latrinbehållaren i Separetten, rengör och spola igenom urinskålen',
          optional: false
        },
        // --- SOPHANTERING & KÖK ---
        {
          id: 'an-r1-3',
          phase: 'runda1',
          category: 'other',
          department: 'sopor',
          zone: 'Allmänt',
          text: 'Töm sopor och ta hem fuktkänsliga saker',
          optional: false
        },
        // --- SKADEDJURSBEKÄMPNING ---
        {
          id: 'an-r2-3',
          phase: 'runda2',
          category: 'other',
          department: 'skadedjur',
          zone: 'Allmänt',
          text: 'Lägg ut råttbekämpning och kontrollera tätningar mot möss',
          optional: false
        },
        {
          id: 'an-opt-2',
          phase: 'runda2',
          category: 'other',
          department: 'skadedjur',
          zone: 'Under huset',
          text: 'Kontrollera krypgrund och rörgenomföringar under stugan',
          optional: true
        },
        // --- EL & LÅSNING ---
        {
          id: 'an-r2-2',
          phase: 'runda2',
          category: 'other',
          department: 'el_las',
          zone: 'Allmänt',
          text: 'Stäng fönster och lås Andreas stuga',
          optional: false
        }
      ]
    },

    {
      id: 'joakims_stuga',
      name: 'Joakims stuga',
      shortName: 'Joakim',
      subtitle: 'Stuga längst fram & utekök (endast kallvatten)',
      mapRect: { cx: 120, cy: 96, w: 68, h: 80, angle: 5 },
      labelOffset: { dx: 0, dy: 0 },
      floorplanImage: '',
      floorplanNote: 'Planlösning för Joakims stuga och utekök kan läggas in via floorplanImage i config.js.',
      checklist: [
        // --- VATTEN & AVLOPP ---
        {
          id: 'jo-r1-1',
          phase: 'runda1',
          category: 'water',
          department: 'vatten',
          order: 40,
          zone: 'Utekök',
          text: 'Kontrollera att vattnet till bastustugan är avstängt (vattnet hit går via bastuhuset) och koppla loss ev. slang',
          optional: false
        },
        {
          id: 'jo-r1-2',
          phase: 'runda1',
          category: 'water',
          department: 'vatten',
          order: 41,
          zone: 'Utekök',
          text: 'Öppna kallvattenkranen i uteköket så röret töms helt',
          optional: false
        },
        {
          id: 'jo-opt-1',
          phase: 'runda1',
          category: 'water',
          department: 'vatten',
          order: 59,
          zone: 'Under altanen (lägsta punkt)',
          text: 'Öppna lägsta punkten under altanen på Joakims hus för tömning av kallvatten',
          optional: false
        },
        {
          id: 'jo-r2-1',
          phase: 'runda2',
          category: 'water',
          department: 'vatten',
          order: 93,
          zone: 'Utekök',
          text: 'Töm/frostsäkra ev. vattenlås eller avlopp vid uteköket och låt kranen stå öppen',
          optional: false
        },
        // --- SOPHANTERING & KÖK ---
        {
          id: 'jo-r1-3',
          phase: 'runda1',
          category: 'other',
          department: 'sopor',
          zone: 'Utekök & allmänt',
          text: 'Töm sopor, plocka in lösa prylar från uteköket och töm skåp',
          optional: false
        },
        // --- SKADEDJURSBEKÄMPNING ---
        {
          id: 'jo-r2-3',
          phase: 'runda2',
          category: 'other',
          department: 'skadedjur',
          zone: 'Allmänt',
          text: 'Lägg ut råttbekämpning och kontrollera att inget ätbart finns kvar',
          optional: false
        },
        {
          id: 'jo-opt-2',
          phase: 'runda2',
          category: 'other',
          department: 'skadedjur',
          zone: 'Under huset',
          text: 'Kolla grund/plintar och skydd runt rör under stugan',
          optional: true
        },
        // --- EL & LÅSNING ---
        {
          id: 'jo-r2-4',
          phase: 'runda2',
          category: 'other',
          department: 'el_las',
          zone: 'Elcentral',
          text: 'Ställ elcentralen i Joakims stuga i frånläge',
          optional: false
        },
        {
          id: 'jo-r2-2',
          phase: 'runda2',
          category: 'other',
          department: 'el_las',
          zone: 'Allmänt',
          text: 'Kontrollera fönster och lås Joakims stuga',
          optional: false
        }
      ]
    },

    {
      id: 'forrad',
      name: 'Förråd',
      shortName: 'Förråd',
      subtitle: 'Förråd längst till höger (kallvattenkran)',
      mapRect: { cx: 678, cy: 329, w: 66, h: 102, angle: 5 },
      labelOffset: { dx: 0, dy: 0 },
      floorplanImage: '',
      floorplanNote: 'Planlösning / hyllöversikt för Förrådet kan läggas in via floorplanImage i config.js.',
      checklist: [
        // --- VATTEN & AVLOPP ---
        {
          id: 'fo-r1-1',
          phase: 'runda1',
          category: 'water',
          department: 'vatten',
          order: 33,
          zone: 'Kallvattenkran',
          text: 'Kontrollera att vattnet från pumphuset är avstängt och koppla loss ev. trädgårdsslang',
          optional: false
        },
        {
          id: 'fo-r1-2',
          phase: 'runda1',
          category: 'water',
          department: 'vatten',
          order: 34,
          zone: 'Kallvattenkran',
          text: 'Öppna kallvattenkranen i förrådet innan hydroforen töms så ledningen rinner ur helt',
          optional: false
        },
        {
          id: 'fo-opt-1',
          phase: 'runda1',
          category: 'water',
          department: 'vatten',
          order: 57,
          zone: 'Utsidan (lägsta punkt)',
          text: 'Öppna lägsta punkten på utsidan av förrådet (under kranen) för tömning av kallvatten',
          optional: false
        },
        {
          id: 'fo-r2-1',
          phase: 'runda2',
          category: 'water',
          department: 'vatten',
          order: 94,
          zone: 'Kallvattenkran',
          text: 'Dubbelkolla att kallvattenkranen står öppen/dränerad och att inget droppar',
          optional: false
        },
        // --- SOPHANTERING & KÖK ---
        {
          id: 'fo-r1-3',
          phase: 'runda1',
          category: 'other',
          department: 'sopor',
          zone: 'Förråd',
          text: 'Ställ in redskap och ta hand om frostkänslig färg, lim eller vätskor',
          optional: false
        },
        // --- SKADEDJURSBEKÄMPNING ---
        {
          id: 'fo-r2-3',
          phase: 'runda2',
          category: 'other',
          department: 'skadedjur',
          zone: 'Förråd',
          text: 'Lägg ut råttbekämpning i förrådet och se till att dörren sluter tätt',
          optional: false
        },
        // --- EL & LÅSNING ---
        {
          id: 'fo-r2-2',
          phase: 'runda2',
          category: 'other',
          department: 'el_las',
          zone: 'Allmänt',
          text: 'Ta in ev. batterier som inte tål kyla och lås förrådet',
          optional: false
        }
      ]
    }
  ],

  // Standardtaggar för To-Do-fliken (byggs ut automatiskt med alla hus + Tomt/Allmänt)
  extraTodoTags: [
    { id: 'allmant', label: 'Tomt / Allmänt' }
  ],

  // Standardlager (vad som finns hemma i stugan – markera "Slut" när det är dags att köpa nytt)
  defaultInventory: [
    {
      id: 'inv-seed-1',
      name: 'Spolarvätska',
      amount: '',
      notes: 'Frostskydd för vattenlås & avlopp',
      tag: 'forrad',
      status: 'in_stock', // 'in_stock' | 'low' | 'out'
      updatedAt: 1735000001000
    },
    {
      id: 'inv-seed-2',
      name: 'Råttbekämpning',
      amount: '',
      notes: '',
      tag: 'forrad',
      status: 'in_stock',
      updatedAt: 1735000002000
    }
  ],

  // Exempeluppgifter under "Att göra" första gången appen öppnas (kan fritt redigeras eller raderas)
  defaultTodos: [
    {
      id: 'todo-seed-1',
      title: 'Kolla tätningslist på dörren till pumphuset',
      notes: 'Se till att den sluter tätt innan vintern.',
      tag: 'storstugan',
      priority: 'high',
      done: false,
      createdAt: 1735000001000
    },
    {
      id: 'todo-seed-2',
      title: 'Rensa hängrännor på baksidan av bastuhuset',
      notes: '',
      tag: 'bastu',
      priority: 'medium',
      done: false,
      createdAt: 1735000002000
    }
  ]
};
