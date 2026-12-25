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
  appVersion: '3.10',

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
          zone: 'Under huset (höger)',
          text: 'Stäng ballofixkranen till bastustugan (till höger under Storstugan)',
          handoff: {
            label: 'Gå sedan vidare till',
            doneLabel: 'Ballofix stängd – gå vidare till',
            targets: ['bastu', 'joakims_stuga']
          },
          optional: false
        },
        {
          id: 'st-r1-1',
          phase: 'runda1',
          category: 'water',
          department: 'vatten',
          order: 30,
          zone: 'Pumphuset',
          text: 'Stäng av vattenpumpen i pumphuset',
          optional: false
        },
        {
          id: 'st-r1-4',
          phase: 'runda1',
          category: 'water',
          department: 'vatten',
          order: 35,
          zone: 'Kök',
          text: 'Öppna kökskranen (varmt & kallt) före hydrofortömning',
          optional: false
        },
        {
          id: 'st-r1-7',
          phase: 'runda1',
          category: 'water',
          department: 'vatten',
          order: 36,
          zone: 'Toalett',
          text: 'Öppna handfatskranen (varmt & kallt) före hydrofortömning',
          optional: false
        },
        {
          id: 'st-r1-2',
          phase: 'runda1',
          category: 'water',
          department: 'vatten',
          order: 50,
          zone: 'Pumphuset (lägsta punkt)',
          text: 'Töm hydroforen via kallvattentömningen under den (efter öppnade kranar)',
          optional: false
        },
        {
          id: 'st-r1-5',
          phase: 'runda1',
          category: 'water',
          department: 'vatten',
          order: 52,
          zone: 'Pumphuset (lägsta punkt)',
          text: 'Stäng av och töm varmvattenberedaren i pumphuset (kran på sidan)',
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
          zone: 'Under huset (sist)',
          text: 'Sist vid tömning: öppna ballofixkranen till bastustugan (till höger under Storstugan)',
          optional: false
        },
        {
          id: 'st-r2-1',
          phase: 'runda2',
          category: 'water',
          department: 'vatten',
          order: 90,
          zone: 'Toalett',
          text: 'Spolarvätska i handfatets vattenlås och Separettens urinavlopp',
          optional: false
        },
        {
          id: 'st-r2-2',
          phase: 'runda2',
          category: 'water',
          department: 'vatten',
          order: 90,
          zone: 'Kök',
          text: 'Spolarvätska i kökets diskho / vattenlås',
          optional: false
        },
        {
          id: 'st-r2-3',
          phase: 'runda2',
          category: 'water',
          department: 'vatten',
          order: 95,
          zone: 'Pumphuset',
          text: 'Slutkontroll pumphus & borrhål bakom pumphuset, stäng dörren',
          optional: false
        },
        // --- TOALETT & SEPARETT ---
        {
          id: 'st-r1-6',
          phase: 'runda1',
          category: 'other',
          department: 'toalett',
          zone: 'Toalett',
          text: 'Töm Husqvarna Separetten, rengör och spola urinskålen',
          optional: false
        },
        // --- SOPHANTERING & KÖK ---
        {
          id: 'st-r1-3',
          phase: 'runda1',
          category: 'other',
          department: 'sopor',
          zone: 'Kök',
          text: 'Töm kyl, frys och skafferi – lämna dörrar på glänt',
          optional: false
        },
        {
          id: 'st-r1-8',
          phase: 'runda1',
          category: 'other',
          department: 'sopor',
          zone: 'Kök',
          text: 'Töm sopor och kompost',
          optional: false
        },
        // --- SKADEDJURSBEKÄMPNING ---
        {
          id: 'st-r2-6',
          phase: 'runda2',
          category: 'other',
          department: 'skadedjur',
          zone: 'Kök & skafferi',
          text: 'Lägg ut råttbekämpning i kök, skafferi och vid rörgenomföringar',
          optional: false
        },
        {
          id: 'st-opt-2',
          phase: 'runda2',
          category: 'other',
          department: 'skadedjur',
          zone: 'Under huset',
          text: 'Kolla krypgrund, rörisolering och stäng grundluckor / musgaller',
          optional: true
        },
        // --- EL & LÅSNING ---
        {
          id: 'st-r2-4',
          phase: 'runda2',
          category: 'other',
          department: 'el_las',
          zone: 'Lilla sovrummet',
          text: 'Slå av huvudbrytaren i elcentralen (lilla sovrummet – bryter alla hus)',
          optional: false
        },
        {
          id: 'st-r2-5',
          phase: 'runda2',
          category: 'other',
          department: 'el_las',
          zone: 'Allmänt',
          text: 'Stäng spjäll, regla fönster och lås ytterdörrar',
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
          order: 12,
          zone: 'Förutsättning',
          text: 'Kolla att ballofixkranen till bastustugan är stängd (till höger under Storstugan)',
          optional: false
        },
        {
          id: 'ba-r1-1',
          phase: 'runda1',
          category: 'water',
          department: 'vatten',
          order: 13,
          zone: 'Utedusch',
          text: 'Utedusch: stäng vatten, lossa slang/munstycke och öppna blandaren',
          optional: false
        },
        {
          id: 'ba-r1-2',
          phase: 'runda1',
          category: 'water',
          department: 'vatten',
          order: 14,
          zone: 'Duschdel',
          text: 'Öppna dusch- och handfatskran (varmt & kallt), lägg ner duschslangen',
          optional: false
        },
        {
          id: 'ba-r1-4',
          phase: 'runda1',
          category: 'water',
          department: 'vatten',
          order: 15,
          zone: 'Bastu',
          text: 'Öppna kallvattenkranen i bastun',
          optional: false
        },
        {
          id: 'ba-r1-5',
          phase: 'runda1',
          category: 'water',
          department: 'vatten',
          order: 16,
          zone: 'Kök',
          text: 'Öppna kökskranen (varmt & kallt)',
          optional: false
        },
        {
          id: 'ba-r1-3',
          phase: 'runda1',
          category: 'water',
          department: 'vatten',
          order: 17,
          zone: 'Duschdel',
          text: 'Töm varmvattenberedaren i duschdelen',
          optional: false
        },
        {
          id: 'ba-opt-1',
          phase: 'runda1',
          category: 'water',
          department: 'vatten',
          order: 18,
          zone: 'Under huset (lägsta punkt)',
          text: 'Öppna kall- och varmvattentömningen under bastun',
          optional: false
        },
        {
          id: 'ba-r2-1',
          phase: 'runda2',
          category: 'water',
          department: 'vatten',
          order: 91,
          zone: 'Bastu',
          text: 'Spolarvätska i bastuns avlopp, kolla att kallvattenkranen är öppen',
          optional: false
        },
        {
          id: 'ba-r2-2',
          phase: 'runda2',
          category: 'water',
          department: 'vatten',
          order: 91,
          zone: 'Duschdel',
          text: 'Spolarvätska i golvbrunn, handfatets vattenlås och Separettens urinavlopp',
          optional: false
        },
        {
          id: 'ba-r2-3',
          phase: 'runda2',
          category: 'water',
          department: 'vatten',
          order: 91,
          zone: 'Kök',
          text: 'Spolarvätska i kökets avlopp / vattenlås',
          optional: false
        },
        {
          id: 'ba-r2-4',
          phase: 'runda2',
          category: 'water',
          department: 'vatten',
          order: 95,
          zone: 'Utedusch',
          text: 'Kolla utedusch: blandare öppen och lösa delar inplockade',
          optional: false
        },
        // --- TOALETT & SEPARETT ---
        {
          id: 'ba-r1-6',
          phase: 'runda1',
          category: 'other',
          department: 'toalett',
          zone: 'Duschdel',
          text: 'Töm Husqvarna Separetten (vid varmvattenberedaren), rengör och spola urinskålen',
          optional: false
        },
        // --- SOPHANTERING & KÖK ---
        {
          id: 'ba-r1-7',
          phase: 'runda1',
          category: 'other',
          department: 'sopor',
          zone: 'Bastu',
          text: 'Töm hinkar, vattentunnor och asklådan i bastuaggregatet',
          optional: false
        },
        {
          id: 'ba-r1-8',
          phase: 'runda1',
          category: 'other',
          department: 'sopor',
          zone: 'Kök',
          text: 'Töm sopor, skåp och kyl i köket (lämna kyl på glänt)',
          optional: false
        },
        // --- SKADEDJURSBEKÄMPNING ---
        {
          id: 'ba-r2-6',
          phase: 'runda2',
          category: 'other',
          department: 'skadedjur',
          zone: 'Kök & duschdel',
          text: 'Lägg ut råttbekämpning och kolla musgaller',
          optional: false
        },
        {
          id: 'ba-opt-2',
          phase: 'runda2',
          category: 'other',
          department: 'skadedjur',
          zone: 'Under huset',
          text: 'Kolla krypgrund, vattenrör och stäng lucka under bastuhuset',
          optional: true
        },
        // --- EL & LÅSNING ---
        {
          id: 'ba-r2-7',
          phase: 'runda2',
          category: 'other',
          department: 'el_las',
          zone: 'Kök',
          text: 'Ställ elcentralen i köket i frånläge',
          optional: false
        },
        {
          id: 'ba-r2-5',
          phase: 'runda2',
          category: 'other',
          department: 'el_las',
          zone: 'Allmänt',
          text: 'Kolla ventiler, stäng fönster och lås bastuhuset',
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
          order: 37,
          zone: 'Toalett',
          text: 'Öppna handfatskranen (varmt & kallt) före hydrofortömning',
          optional: false
        },
        {
          id: 'an-opt-1',
          phase: 'runda1',
          category: 'water',
          department: 'vatten',
          order: 56,
          zone: 'Under huset (lägsta punkt)',
          text: 'Öppna kall- och varmvattentömningen under Andreas hus',
          optional: false
        },
        {
          id: 'an-r2-1',
          phase: 'runda2',
          category: 'water',
          department: 'vatten',
          order: 92,
          zone: 'Toalett',
          text: 'Spolarvätska i handfatets vattenlås och Separettens urinavlopp',
          optional: false
        },
        // --- TOALETT & SEPARETT ---
        {
          id: 'an-r1-1',
          phase: 'runda1',
          category: 'other',
          department: 'toalett',
          zone: 'Toalett',
          text: 'Töm Separetten, rengör och spola urinskålen',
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
          text: 'Lägg ut råttbekämpning och kolla tätningar mot möss',
          optional: false
        },
        {
          id: 'an-opt-2',
          phase: 'runda2',
          category: 'other',
          department: 'skadedjur',
          zone: 'Under huset',
          text: 'Kolla krypgrund och rörgenomföringar under stugan',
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
          order: 22,
          zone: 'Utekök',
          text: 'Kolla att vattnet till bastustugan är avstängt och lossa ev. slang',
          optional: false
        },
        {
          id: 'jo-r1-2',
          phase: 'runda1',
          category: 'water',
          department: 'vatten',
          order: 23,
          zone: 'Utekök',
          text: 'Öppna kallvattenkranen i uteköket',
          optional: false
        },
        {
          id: 'jo-opt-1',
          phase: 'runda1',
          category: 'water',
          department: 'vatten',
          order: 24,
          zone: 'Under altanen (lägsta punkt)',
          text: 'Öppna kallvattentömningen under altanen på Joakims hus',
          optional: false
        },
        {
          id: 'jo-r2-1',
          phase: 'runda2',
          category: 'water',
          department: 'vatten',
          order: 93,
          zone: 'Utekök',
          text: 'Frostsäkra avlopp vid uteköket och låt kranen stå öppen',
          optional: false
        },
        // --- SOPHANTERING & KÖK ---
        {
          id: 'jo-r1-3',
          phase: 'runda1',
          category: 'other',
          department: 'sopor',
          zone: 'Utekök',
          text: 'Töm sopor och skåp, plocka in lösa prylar från uteköket',
          optional: false
        },
        // --- SKADEDJURSBEKÄMPNING ---
        {
          id: 'jo-r2-3',
          phase: 'runda2',
          category: 'other',
          department: 'skadedjur',
          zone: 'Allmänt',
          text: 'Lägg ut råttbekämpning och kolla att inget ätbart finns kvar',
          optional: false
        },
        {
          id: 'jo-opt-2',
          phase: 'runda2',
          category: 'other',
          department: 'skadedjur',
          zone: 'Under huset',
          text: 'Kolla grund/plintar och rörskydd under stugan',
          optional: true
        },
        // --- EL & LÅSNING ---
        {
          id: 'jo-r2-4',
          phase: 'runda2',
          category: 'other',
          department: 'el_las',
          zone: 'Elcentral',
          text: 'Ställ elcentralen i frånläge',
          optional: false
        },
        {
          id: 'jo-r2-2',
          phase: 'runda2',
          category: 'other',
          department: 'el_las',
          zone: 'Allmänt',
          text: 'Kolla fönster och lås Joakims stuga',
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
          order: 38,
          zone: 'Kallvattenkran',
          text: 'Kolla att vattnet från pumphuset är avstängt och lossa ev. slang',
          optional: false
        },
        {
          id: 'fo-r1-2',
          phase: 'runda1',
          category: 'water',
          department: 'vatten',
          order: 39,
          zone: 'Kallvattenkran',
          text: 'Öppna kallvattenkranen i förrådet före hydrofortömning',
          optional: false
        },
        {
          id: 'fo-opt-1',
          phase: 'runda1',
          category: 'water',
          department: 'vatten',
          order: 57,
          zone: 'Utsidan (lägsta punkt)',
          text: 'Öppna kallvattentömningen på utsidan under kranen',
          optional: false
        },
        {
          id: 'fo-r2-1',
          phase: 'runda2',
          category: 'water',
          department: 'vatten',
          order: 94,
          zone: 'Kallvattenkran',
          text: 'Kolla att kallvattenkranen står öppen och inte droppar',
          optional: false
        },
        // --- SOPHANTERING & KÖK ---
        {
          id: 'fo-r1-3',
          phase: 'runda1',
          category: 'other',
          department: 'sopor',
          zone: 'Förråd',
          text: 'Ställ in redskap, ta hand om frostkänslig färg/lim/vätskor',
          optional: false
        },
        // --- SKADEDJURSBEKÄMPNING ---
        {
          id: 'fo-r2-3',
          phase: 'runda2',
          category: 'other',
          department: 'skadedjur',
          zone: 'Förråd',
          text: 'Lägg ut råttbekämpning och kolla att dörren sluter tätt',
          optional: false
        },
        // --- EL & LÅSNING ---
        {
          id: 'fo-r2-2',
          phase: 'runda2',
          category: 'other',
          department: 'el_las',
          zone: 'Allmänt',
          text: 'Ta in köldkänsliga batterier och lås förrådet',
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
