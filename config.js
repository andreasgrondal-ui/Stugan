/**
 * STUGAN – Konfiguration för tomtkarta, byggnader, standardchecklistor och To-Do-taggar.
 *
 * Redigera gärna husnamn, positioner (cx, cy, w, h, angle), planlösningsbilder
 * och checklistepunkter direkt i denna fil.
 *
 * Tips: Använd kalibreringsläget i appen för att finjustera husens koordinater
 * och kopiera färdig JSON hit.
 */

window.STUGA_CONFIG = {
  appVersion: '2.7',

  // Tomtkartans bildfiler (balanserat beskurna 780 x 800 med plats för statusrad längst ner)
  map: {
    imageSrc: 'assets/tomtkarta-light.jpg?v=2.2',
    imageSrcLight: 'assets/tomtkarta-light.jpg?v=2.2',
    imageSrcDark: 'assets/tomtkarta-dark.jpg?v=2.2',
    viewBoxWidth: 780,
    viewBoxHeight: 800
  },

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
      // Takets centrum, bredd, höjd och vinkel i grader
      mapRect: { cx: 410, cy: 493, w: 204, h: 126, angle: -5 },
      labelOffset: { dx: 0, dy: 0 },
      // Förberett för framtida planlösningsbild (t.ex. 'assets/plan-storstugan.png')
      floorplanImage: '',
      floorplanNote: 'Planlösning för Storstugan (kök, toalett & pumphus med egen ingång bakom) kan läggas in via floorplanImage i config.js.',
      checklist: [
        // Runda 1: Tömning (alla vattenledningar utgår från pumphuset)
        {
          id: 'st-r1-0',
          phase: 'runda1',
          zone: 'Pumphuset',
          text: 'Först: Stäng av vattnet till bastuhuset (bryter även matningen vidare till Joakims stuga)',
          optional: false
        },
        {
          id: 'st-r1-1',
          phase: 'runda1',
          zone: 'Pumphuset',
          text: 'Bryt strömmen / stäng av vattenpumpen i pumphuset (egen ingång bakom Storstugan)',
          optional: false
        },
        {
          id: 'st-r1-2',
          phase: 'runda1',
          zone: 'Pumphuset (lägsta punkt)',
          text: 'Töm hydroforen och öppna kallvattentömningen under hydroforen i pumphuset',
          optional: false
        },
        {
          id: 'st-r1-5',
          phase: 'runda1',
          zone: 'Pumphuset (lägsta punkt)',
          text: 'Slå av strömmen och töm varmvattenberedaren via tömningskranen på sidan av beredaren i pumphuset (försörjer Storstugan & Andreas hus)',
          optional: false
        },
        {
          id: 'st-r1-10',
          phase: 'runda1',
          zone: 'Borrhålet (utomhus)',
          text: 'Töm ned vattnet i borrhålet (utomhus bakom pumphuset)',
          optional: false
        },
        {
          id: 'st-r1-3',
          phase: 'runda1',
          zone: 'Kök',
          text: 'Töm kyl, frys och skafferi – torka ur och lämna kyl-/frysdörrar på glänt',
          optional: false
        },
        {
          id: 'st-r1-4',
          phase: 'runda1',
          zone: 'Kök',
          text: 'Öppna kökskranen (varmt & kallt) för att släppa ut tryck och tömma ledningarna',
          optional: false
        },
        {
          id: 'st-r1-6',
          phase: 'runda1',
          zone: 'Toalett',
          text: 'Töm latrinbehållaren i Husqvarna Separetten, rengör och spola igenom urinskålen',
          optional: false
        },
        {
          id: 'st-r1-7',
          phase: 'runda1',
          zone: 'Toalett',
          text: 'Öppna handfatskranen (varmt & kallt) så rören dräneras',
          optional: false
        },
        {
          id: 'st-r1-8',
          phase: 'runda1',
          zone: 'Allmänt',
          text: 'Töm sopor, kompost och dra ur kontakter till kaffebryggare/småelektronik',
          optional: false
        },
        {
          id: 'st-r1-9',
          phase: 'runda1',
          zone: 'Under huset (sist vid tömning)',
          text: 'Sist vid tömning: Öppna kranen mellan Storstugan och Bastuhuset (sitter under Storstugan, till vänster mitt under huset)',
          optional: false
        },
        // Runda 2: Slutkontroll & frostskydd
        {
          id: 'st-r2-1',
          phase: 'runda2',
          zone: 'Toalett',
          text: 'Häll frostskyddsmedel (spolarvätska) i handfatets vattenlås samt en skvätt i Separettens urinavlopp och slå av fläkt/el vid behov',
          optional: false
        },
        {
          id: 'st-r2-2',
          phase: 'runda2',
          zone: 'Kök',
          text: 'Häll frostskyddsmedel i kökets diskho / vattenlås',
          optional: false
        },
        {
          id: 'st-r2-3',
          phase: 'runda2',
          zone: 'Pumphuset',
          text: 'Slutkontroll i pumphuset (hydrofor & varmvattenberedare avtappade, rätt ventilläge), kolla borrhålet bakom pumphuset och stäng pumphusdörren',
          optional: false
        },
        {
          id: 'st-r2-4',
          phase: 'runda2',
          zone: 'Allmänt',
          text: 'Ställ element/elcentral i vinterläge (avstängt eller underhållsvärme)',
          optional: false
        },
        {
          id: 'st-r2-5',
          phase: 'runda2',
          zone: 'Allmänt',
          text: 'Stäng spjäll, regla alla fönster och lås ytterdörrar',
          optional: false
        },
        // Valfria / Under huset
        {
          id: 'st-opt-2',
          phase: 'runda2',
          zone: 'Under huset',
          text: 'Inspektera krypgrund, rörisolering och stäng grundluckor/musgaller',
          optional: true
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
        // Runda 1: Tömning (vattnet kommer från pumphuset och går vidare till Joakims stuga)
        {
          id: 'ba-r1-0',
          phase: 'runda1',
          zone: 'Förutsättning',
          text: 'Först: Kontrollera att vattnet till bastuhuset är avstängt (från pumphuset – krävs innan tömning av Bastu och Joakims stuga)',
          optional: false
        },
        {
          id: 'ba-r1-1',
          phase: 'runda1',
          zone: 'Utedusch',
          text: 'Stäng av vattnet till uteduschen, skruva loss duschslang och munstycke samt öppna blandaren',
          optional: false
        },
        {
          id: 'ba-r1-2',
          phase: 'runda1',
          zone: 'Duschdel',
          text: 'Öppna dusch- och handfatskran (varmt & kallt) och lägg ner duschslangen för dränering',
          optional: false
        },
        {
          id: 'ba-r1-3',
          phase: 'runda1',
          zone: 'Duschdel',
          text: 'Töm varmvattenberedaren i duschdelen',
          optional: false
        },
        {
          id: 'ba-r1-6',
          phase: 'runda1',
          zone: 'Duschdel',
          text: 'Töm latrinbehållaren i Husqvarna Separetten (bredvid varmvattenberedaren), rengör och spola igenom urinskålen',
          optional: false
        },
        {
          id: 'ba-r1-4',
          phase: 'runda1',
          zone: 'Bastu',
          text: 'Öppna kallvattenkranen i bastun så röret rinner ur, töm hinkar och töm asklådan i bastuaggregatet',
          optional: false
        },
        {
          id: 'ba-r1-5',
          phase: 'runda1',
          zone: 'Kök',
          text: 'Töm skåp och kyl samt öppna kökskranen (varmt & kallt) så ledningarna rinner ur',
          optional: false
        },
        {
          id: 'ba-opt-1',
          phase: 'runda1',
          zone: 'Under huset (lägsta punkt)',
          text: 'Öppna lägsta punkten under bastun för tömning av kall- och varmvatten',
          optional: false
        },
        // Runda 2: Slutkontroll & frostskydd
        {
          id: 'ba-r2-1',
          phase: 'runda2',
          zone: 'Bastu',
          text: 'Häll frostskyddsmedel i bastuns avlopp och kontrollera att kallvattenkranen står öppen',
          optional: false
        },
        {
          id: 'ba-r2-2',
          phase: 'runda2',
          zone: 'Duschdel',
          text: 'Häll frostskyddsmedel (spolarvätska) i duschdelens golvbrunn, handfatets vattenlås samt en skvätt i Separettens urinavlopp',
          optional: false
        },
        {
          id: 'ba-r2-3',
          phase: 'runda2',
          zone: 'Kök',
          text: 'Häll frostskyddsmedel i kökets avlopp / vattenlås',
          optional: false
        },
        {
          id: 'ba-r2-4',
          phase: 'runda2',
          zone: 'Utedusch',
          text: 'Slutkontroll utedusch: blandare öppen/dränerad och lösa delar inplockade',
          optional: false
        },
        {
          id: 'ba-r2-5',
          phase: 'runda2',
          zone: 'Allmänt',
          text: 'Slå av el/värme, kontrollera ventiler, stäng fönster och lås bastuhuset',
          optional: false
        },
        // Valfria / Under huset
        {
          id: 'ba-opt-2',
          phase: 'runda2',
          zone: 'Under huset',
          text: 'Kontrollera krypgrund, vattenrör och stäng lucka under bastuhuset',
          optional: true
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
        // Runda 1: Tömning
        {
          id: 'an-r1-1',
          phase: 'runda1',
          zone: 'Toalett',
          text: 'Töm latrinbehållaren i Separetten, rengör och spola igenom urinskålen',
          optional: false
        },
        {
          id: 'an-r1-2',
          phase: 'runda1',
          zone: 'Toalett',
          text: 'Öppna handfatskranen (varmt & kallt) så ledningarna rinner ur',
          optional: false
        },
        {
          id: 'an-opt-1',
          phase: 'runda1',
          zone: 'Under huset (lägsta punkt)',
          text: 'Öppna lägsta punkten under Andreas hus för tömning av kall- och varmvatten',
          optional: false
        },
        {
          id: 'an-r1-3',
          phase: 'runda1',
          zone: 'Allmänt',
          text: 'Töm sopor, ta hem fuktkänsliga saker och dra ur kontakter',
          optional: false
        },
        // Runda 2: Slutkontroll & frostskydd
        {
          id: 'an-r2-1',
          phase: 'runda2',
          zone: 'Toalett',
          text: 'Häll frostskyddsmedel (spolarvätska) i handfatets vattenlås samt en skvätt i Separettens urinavlopp och slå av fläkt/el vid behov',
          optional: false
        },
        {
          id: 'an-r2-2',
          phase: 'runda2',
          zone: 'Allmänt',
          text: 'Ställ element/el i vinterläge, stäng fönster och lås Andreas stuga',
          optional: false
        },
        // Valfria / Under huset
        {
          id: 'an-opt-2',
          phase: 'runda2',
          zone: 'Under huset',
          text: 'Kontrollera krypgrund och rörgenomföringar under stugan',
          optional: true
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
        // Runda 1: Tömning (kallvattnet till uteköket går via bastuhuset)
        {
          id: 'jo-r1-1',
          phase: 'runda1',
          zone: 'Utekök',
          text: 'Kontrollera att vattnet till bastuhuset är avstängt (vattnet hit går via bastuhuset) och koppla loss ev. slang',
          optional: false
        },
        {
          id: 'jo-r1-2',
          phase: 'runda1',
          zone: 'Utekök',
          text: 'Öppna kallvattenkranen i uteköket så röret töms helt',
          optional: false
        },
        {
          id: 'jo-opt-1',
          phase: 'runda1',
          zone: 'Under altanen (lägsta punkt)',
          text: 'Öppna lägsta punkten under altanen på Joakims hus för tömning av kallvatten',
          optional: false
        },
        {
          id: 'jo-r1-3',
          phase: 'runda1',
          zone: 'Allmänt',
          text: 'Plocka in lösa prylar från uteköket, töm skåp och dra ur elkontakter',
          optional: false
        },
        // Runda 2: Slutkontroll & frostskydd
        {
          id: 'jo-r2-1',
          phase: 'runda2',
          zone: 'Utekök',
          text: 'Töm/frostsäkra ev. vattenlås eller avlopp vid uteköket och låt kranen stå öppen',
          optional: false
        },
        {
          id: 'jo-r2-2',
          phase: 'runda2',
          zone: 'Allmänt',
          text: 'Stäng av el/element, kontrollera fönster och lås Joakims stuga',
          optional: false
        },
        // Valfria / Under huset
        {
          id: 'jo-opt-2',
          phase: 'runda2',
          zone: 'Under huset',
          text: 'Kolla grund/plintar och skydd runt rör under stugan',
          optional: true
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
        // Runda 1: Tömning (matning från pumphuset)
        {
          id: 'fo-r1-1',
          phase: 'runda1',
          zone: 'Kallvattenkran',
          text: 'Kontrollera att vattnet från pumphuset är avstängt och koppla loss ev. trädgårdsslang',
          optional: false
        },
        {
          id: 'fo-r1-2',
          phase: 'runda1',
          zone: 'Kallvattenkran',
          text: 'Öppna kallvattenkranen i förrådet så ledningen rinner ur helt',
          optional: false
        },
        {
          id: 'fo-opt-1',
          phase: 'runda1',
          zone: 'Utsidan (lägsta punkt)',
          text: 'Öppna lägsta punkten på utsidan av förrådet (under kranen) för tömning av kallvatten',
          optional: false
        },
        {
          id: 'fo-r1-3',
          phase: 'runda1',
          zone: 'Allmänt',
          text: 'Ställ in redskap och ta hand om frostkänslig färg, lim eller vätskor',
          optional: false
        },
        // Runda 2: Slutkontroll & frostskydd
        {
          id: 'fo-r2-1',
          phase: 'runda2',
          zone: 'Kallvattenkran',
          text: 'Dubbelkolla att kallvattenkranen står öppen/dränerad och att inget droppar',
          optional: false
        },
        {
          id: 'fo-r2-2',
          phase: 'runda2',
          zone: 'Allmänt',
          text: 'Koppla ur batteriladdare/el, släck belysning och lås förrådet',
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
