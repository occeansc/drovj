/* DROVJ data. Edit this file to refresh the app. Keep it valid JSON inside the assignment. */
window.DROVJ_DATA = {
 "meta": {
  "updated": "2027-01-02",
  "baseline": "Fleet, routes and news checked 2 Jan 2027.",
  "schema": 2,
  "read": "United Nigeria has withdrawn three aircraft after incidents in Kano, Anambra and Benin within 72 hours, warning of disruptions on some routes. ValueJet has 36 scheduled flights on Saturday in the timetable, with VK207 retimed to 13:35 at weekends in listings and 5N-CFY not yet seen in commercial service. Jet A1 is about NGN 1,800 a litre in Lagos, VAT exemption now extends to air passenger transport, and XEJet remains suspended after Monday night's crash near Owerri."
 },
 "dials": {
  "fuel": {
   "fresh": {
    "date": "2026-12-10",
    "kind": "reading",
    "checked": "2027-01-02"
   },
   "lagos": 1800,
   "inland": [
    2000,
    2400
   ],
   "series": [
    {
     "label": "Feb 2026",
     "sub": "Lagos, before the spike",
     "value": 900,
     "kind": "hollow"
    },
    {
     "label": "May 2026",
     "sub": "Peak",
     "value": 3300,
     "kind": "claim"
    },
    {
     "label": "10 Dec 2026",
     "sub": "Lagos",
     "value": 1800,
     "kind": "solid",
     "focus": true
    },
    {
     "label": "10 Dec 2026",
     "sub": "Inland",
     "range": [
      2000,
      2400
     ],
     "kind": "range"
    }
   ],
   "costShare": [
    55,
    60
   ],
   "warning": {
    "date": "2026-12-10",
    "text": "Airlines warned of a liquidity crisis by March 2027 without intervention."
   },
   "notes": [
    "February is the level operators say they paid, per Air Peace chairman Allen Onyema, reported Dec 2026.",
    "Reports of the May peak differ.",
    "PETROAN put the average Lagos depot price at NGN 1,470 a litre on 16 Dec 2026, a different measure from the price airlines reported paying."
   ],
   "source": {
    "name": "Leadership",
    "url": "https://1stafrika.com/2026/12/13/nigerias-domestic-airlines-fuel-costs-festive-fares-and-a-warning-for-march-2027/",
    "via": "1stafrika.com"
   }
  },
  "delays": {
   "period": "August 2026",
   "published": "2026-09-13",
   "fresh": {
    "date": "2026-09-13",
    "kind": "reading",
    "checked": "2027-01-02"
   },
   "rows": [
    {
     "name": "ValueJet",
     "flights": 767,
     "delayedPct": 56.7,
     "cancellations": 3,
     "focus": true
    },
    {
     "name": "Air Peace",
     "flights": 1864,
     "delayedPct": 71.4,
     "cancellations": null
    },
    {
     "name": "United Nigeria",
     "flights": 1231,
     "delayedPct": 76.6,
     "cancellations": null
    },
    {
     "name": "National average",
     "flights": 7961,
     "delayedPct": 59.9,
     "cancellations": 36,
     "ref": true
    }
   ],
   "notes": [
    "Latest table published. No September to November table found as of 2 Jan 2027.",
    "Carriers dispute NCAA flight counts."
   ],
   "source": {
    "name": "NCAA via BusinessDay",
    "url": "https://businessday.ng/aviation/article/airlines-expanded-fleets-fail-to-ground-nigerias-flight-delays/?amp"
   }
  },
  "fleet": {
   "fresh": {
    "date": "2027-01-02",
    "kind": "checked"
   },
   "inService": [
    {
     "type": "CRJ700",
     "qty": 1,
     "seats": 70
    },
    {
     "type": "CRJ900",
     "qty": 4,
     "seats": 90
    },
    {
     "type": "CRJ1000",
     "qty": 2,
     "seats": 100,
     "note": "Cally Air aircraft, operated by ValueJet under its own AOC since Aug 2025."
    },
    {
     "type": "Boeing 737-800",
     "reg": "5N-CFZ",
     "qty": 1,
     "seats": 175,
     "note": "Entered service 5 Oct 2026. Single class cabin."
    },
    {
     "type": "Boeing 737-800",
     "reg": "5N-CGA",
     "qty": 1,
     "seats": 175,
     "note": "Landed in Lagos on 10 Dec 2026. Seen operating VK602 on 24 Dec and VK613 on 25 Dec 2026, with no entry into service date announced. Single class cabin."
    }
   ],
   "pipeline": [
    {
     "type": "Boeing 737-800",
     "reg": "5N-CFY",
     "status": "arrived",
     "note": "Landed in Lagos on 12 Dec 2026, per NewsAero report of 15 Dec. Not yet in commercial service.",
     "flag": "Entry into service date not confirmed"
    }
   ],
   "source": {
    "name": "NewsAero",
    "url": "https://travelnews.africa/news-single.html?id=18927",
    "via": "travelnews.africa"
   }
  },
  "routes": {
   "fresh": {
    "date": "2027-01-02",
    "kind": "checked"
   },
   "items": [
    {
     "name": "Lagos",
     "status": "operating",
     "scope": "domestic",
     "note": "Hub, MMA2. Regional flights moved to MM2 from 7 Dec 2026.",
     "url": "https://www.instagram.com/p/DgfJFFwKjDr/"
    },
    {
     "name": "Abuja",
     "status": "operating",
     "scope": "domestic"
    },
    {
     "name": "Port Harcourt",
     "status": "operating",
     "scope": "domestic"
    },
    {
     "name": "Owerri",
     "status": "operating",
     "scope": "domestic"
    },
    {
     "name": "Jos",
     "status": "operating",
     "scope": "domestic"
    },
    {
     "name": "Calabar",
     "status": "operating",
     "scope": "domestic"
    },
    {
     "name": "Benin City",
     "status": "operating",
     "scope": "domestic"
    },
    {
     "name": "Asaba",
     "status": "operating",
     "scope": "domestic",
     "note": "Resumed 20 Nov 2026.",
     "url": "https://businessday.ng/aviation/article/valuejet-restores-lagos-asaba-asaba-abuja-flights-from-20-november/?amp"
    },
    {
     "name": "Gateway International Iperu",
     "status": "operating",
     "scope": "domestic"
    },
    {
     "name": "Lagos to Accra",
     "status": "operating",
     "scope": "regional",
     "note": "Tuesday, Thursday and Sunday in December listings, continuing to Banjul."
    },
    {
     "name": "Accra to Banjul",
     "status": "operating",
     "scope": "regional",
     "note": "3 times weekly, Tuesday, Thursday and Sunday."
    },
    {
     "name": "Kano",
     "status": "unverified",
     "scope": "domestic"
    },
    {
     "name": "Yola",
     "status": "unverified",
     "scope": "domestic"
    },
    {
     "name": "Lagos to Cotonou to Malabo",
     "status": "suspended",
     "scope": "regional",
     "note": "Since 27 Jul 2026."
    },
    {
     "name": "Libreville",
     "status": "announced",
     "scope": "regional",
     "note": "Planned in the short term per NewsAero, 15 Dec 2026. No start date found."
    },
    {
     "name": "Abidjan",
     "status": "announced",
     "scope": "regional",
     "note": "Planned in the short term per NewsAero, 15 Dec 2026. No start date found."
    },
    {
     "name": "Monrovia",
     "status": "announced",
     "scope": "regional"
    },
    {
     "name": "Douala",
     "status": "announced",
     "scope": "regional",
     "note": "Planned in the short term per NewsAero, 15 Dec 2026. No start date found. Previously recorded as dropped, so status needs operating evidence."
    },
    {
     "name": "Kenya",
     "status": "target",
     "scope": "regional"
    },
    {
     "name": "South Africa",
     "status": "target",
     "scope": "regional"
    }
   ]
  },
  "competitors": {
   "fresh": {
    "date": "2027-01-02",
    "kind": "checked"
   },
   "market": {
    "period": "H1 2026",
    "total": 33995,
    "carriers": 10,
    "rows": [
     {
      "name": "Air Peace",
      "flights": 7687,
      "rank": 1
     },
     {
      "name": "United Nigeria",
      "flights": 6852,
      "rank": 2
     },
     {
      "name": "ValueJet",
      "rank": 3,
      "sharePct": 11,
      "focus": true
     }
    ]
   },
   "accra": {
    "total": 22,
    "rows": [
     {
      "name": "United Nigeria",
      "weekly": 7,
      "note": "Most on the route"
     },
     {
      "name": "Air Peace",
      "weekly": 5
     },
     {
      "name": "ValueJet",
      "text": "Tue, Thu, Sun",
      "focus": true
     }
    ]
   },
   "state": [
    {
     "name": "Cally Air",
     "owner": "Cross River State",
     "text": "Operated by ValueJet since Aug 2025. Third CRJ1000 reportedly to Aero Contractors.",
     "term": "Cally Air operation"
    },
    {
     "name": "Gateway Air",
     "owner": "Ogun State",
     "text": "State airline, ValueJet partner.",
     "term": "Gateway Air"
    }
   ],
   "vpass": {
    "deadline": "2026-12-31",
    "text": "All Nigerian carriers must integrate passenger verification by 31 Dec 2026.",
    "then": "No NIN, no boarding from 1 Jan 2027.",
    "source": {
     "name": "BusinessDay",
     "url": "https://businessday.ng/aviation/article/no-nin-no-boarding-keyamo-gives-domestic-airlines-december-31-to-integrate-new-vpass-system/"
    }
   }
  },
  "industry": {
   "fresh": {
    "date": "2026-12-08",
    "kind": "reading",
    "checked": "2027-01-02"
   },
   "short": "Global margins are squeezing on a record fuel bill. Africa is the fastest growing region and barely profitable.",
   "global": {
    "label": "Global",
    "asOf": "IATA outlook, 8 Dec 2026",
    "brief": "IATA expects industry net profit of USD 13.9bn in 2027, down from USD 21.6bn in 2026, on a record USD 438bn fuel bill. Jet fuel is assumed at USD 156 a barrel in 2026 and USD 162 in 2027, and 53% of airlines are now investment grade, down from 72%.",
    "source": {
     "name": "IATA",
     "url": "https://www.iata.org/en/pressroom/2026-releases/12-08-airline-margins-will-be-squeezed-in-2027"
    },
    "stats": [
     {
      "value": "USD 21.6bn",
      "label": "Industry net profit, 2026",
      "sub": "Forecast to fall to USD 13.9bn in 2027"
     },
     {
      "value": "USD 438bn",
      "label": "Industry fuel bill, 2027",
      "sub": "A record, up 18%. Fuel is 34.3% of airline costs."
     },
     {
      "value": "USD 156 to 162",
      "label": "Jet fuel a barrel",
      "sub": "IATA assumes 156 for 2026 and 162 for 2027.",
      "url": "https://avweb.com/aviation-news/jet-fuel-supplies-under-pressure-2027/",
      "via": "AVweb"
     },
     {
      "value": "53%",
      "label": "Airlines rated investment grade",
      "sub": "Down from 72% in December 2025."
     }
    ]
   },
   "africa": {
    "label": "Africa",
    "asOf": "AFRAA assembly, 23 Nov 2026",
    "brief": "African airlines carried 113 million passengers in 2025, up 15.3%, the fastest growth of any region. IATA expects only about USD 100 million net profit in 2026, a 0.2% margin. 38 states have signed SAATM, though implementation gaps persist. IATA expects a combined USD 100 million loss in 2027.",
    "source": {
     "name": "Aviation Week",
     "url": "https://aviationweek.com/air-transport/airlines-lessors/africas-air-travel-surging-airlines-are-still-losing-money"
    },
    "stats": [
     {
      "value": "113m",
      "label": "Passengers carried, 2025",
      "sub": "Up 15.3%, the strongest growth of any region."
     },
     {
      "value": "USD 100m",
      "label": "Expected net profit, 2026",
      "sub": "A 0.2% margin, about 40 cents a passenger against USD 2.10 in 2025."
     },
     {
      "value": "38",
      "label": "SAATM signatories",
      "sub": "Implementation gaps persist.",
      "url": "https://www.afraa.org/africas-aviation-at-a-defining-moment-progress-made-but-the-road-ahead-remains-demanding/",
      "via": "AFRAA"
     }
    ]
   }
  }
 },
 "news": [
  {
   "date": "2026-12-19",
   "scope": "nigeria",
   "source": "Vanguard",
   "url": "https://www.vanguardngr.com/2026/12/allen-onyema-dissects-factors-killing-nigerian-airlines/",
   "added": "2026-12-19",
   "text": "Air Peace chairman Allen Onyema, speaking as AON chairman, put Jet A1 at about NGN 12 million for a one hour flight in some cases and borrowing at 30% for four to five years, against 3 to 4% over 15 to 20 years for foreign competitors."
  },
  {
   "date": "2026-12-07",
   "scope": "nigeria",
   "source": "BusinessDay",
   "url": "https://businessday.ng/aviation/article/green-africa-acquires-3rd-aircraft-deepens-asset-financing-partnership-with-access-bank/?amp",
   "added": "2026-12-19",
   "text": "Green Africa took delivery of its third owned aircraft, ATR 72-600 5N-GAG, in Lagos on 6 December, part financed by Access Bank, with entry into service subject to NCAA approval."
  },
  {
   "date": "2026-12-08",
   "scope": "global",
   "source": "Astana Times",
   "url": "https://astanatimes.com/2026/12/airline-profits-to-shrink-in-2027-as-fuel-bill-hits-record-iata-says/",
   "added": "2026-12-16",
   "text": "IATA expects industry net profit to fall to USD 13.9 billion in 2027 from USD 21.6 billion in 2026, on a record fuel bill of USD 438 billion."
  },
  {
   "date": "2026-12-08",
   "scope": "global",
   "source": "Astana Times",
   "url": "https://astanatimes.com/2026/12/jet-fuel-nearly-double-in-2026-and-iata-sees-no-quick-return-to-normal/",
   "added": "2026-12-16",
   "text": "Global jet fuel rose 98% from January to November after the Strait of Hormuz closed in February. IATA sees no quick return to normal."
  },
  {
   "date": "2026-11-23",
   "scope": "africa",
   "source": "Aviation Week",
   "url": "https://aviationweek.com/air-transport/airlines-lessors/africas-air-travel-surging-airlines-are-still-losing-money",
   "added": "2026-12-16",
   "text": "African airlines carried 113 million passengers in 2025, up 15.3%, the fastest growth of any region, but IATA expects barely USD 100 million net profit in 2026."
  },
  {
   "scope": "firm",
   "date": "2026-12-12",
   "source": "NewsAero",
   "url": "https://newsaero.info/en/article/compagnies/nigerias-valuejet-secures-third-boeing-737-800",
   "added": "2026-12-15",
   "text": "Second Boeing 737-800, 5N-CFY, arrived in Lagos; a third, 5N-CGA, secured."
  },
  {
   "scope": "nigeria",
   "date": "2026-12-10",
   "source": "Leadership",
   "via": "1stafrika.com",
   "url": "https://1stafrika.com/2026/12/13/nigerias-domestic-airlines-fuel-costs-festive-fares-and-a-warning-for-march-2027/",
   "added": "2026-12-15",
   "text": "Airlines warn of liquidity crisis by March 2027 as Jet A1 reaches about NGN 1,800 a litre in Lagos."
  },
  {
   "scope": "firm",
   "date": "2026-12-03",
   "source": "ValueJet on Instagram",
   "social": true,
   "url": "https://www.instagram.com/p/DgfJFFwKjDr/",
   "added": "2026-12-15",
   "text": "Regional flights to depart from and arrive at MM2 from 7 December."
  },
  {
   "scope": "firm",
   "date": "2026-11-20",
   "source": "BusinessDay",
   "url": "https://businessday.ng/aviation/article/valuejet-restores-lagos-asaba-asaba-abuja-flights-from-20-november/?amp",
   "added": "2026-12-15",
   "text": "ValueJet restores daily Lagos to Asaba and Asaba to Abuja flights from 20 November."
  },
  {
   "scope": "nigeria",
   "date": "2026-11-16",
   "source": "BusinessDay",
   "url": "https://businessday.ng/aviation/article/no-nin-no-boarding-keyamo-gives-domestic-airlines-december-31-to-integrate-new-vpass-system/",
   "added": "2026-12-15",
   "text": "V-Pass unveiled, airlines given until 31 December 2026 to integrate."
  },
  {
   "scope": "nigeria",
   "date": "2026-09-13",
   "source": "NCAA via BusinessDay",
   "url": "https://businessday.ng/aviation/article/airlines-expanded-fleets-fail-to-ground-nigerias-flight-delays/?amp",
   "added": "2026-12-15",
   "text": "August 2026 table: ValueJet 56.7 percent delayed, least of the big three."
  },
  {
   "date": "2026-12-16",
   "scope": "nigeria",
   "source": "The Punch",
   "via": "freelanews.com",
   "url": "https://freelanews.com/detty-december-south-east-south-south-airfares/",
   "added": "2026-12-16",
   "text": "Some festive one way economy fares top NGN 400,000, with ValueJet quoted at NGN 326,667 for Lagos to Owerri on 18 December and NGN 393,000 for Lagos to Enugu."
  },
  {
   "date": "2026-12-15",
   "scope": "firm",
   "source": "NewsAero",
   "via": "travelnews.africa",
   "url": "https://travelnews.africa/news-single.html?id=18927",
   "added": "2026-12-16",
   "text": "Boeing 737-800s 5N-CGA and 5N-CFY landed in Lagos on 10 and 12 December respectively and are not yet in commercial service."
  },
  {
   "date": "2026-12-15",
   "scope": "nigeria",
   "source": "Prime Business Africa",
   "url": "https://www.primebusiness.africa/air-peace-gets-uk-permit-for-lagos-manchester-route-to-launch-30-march-2027/",
   "added": "2026-12-16",
   "text": "Air Peace announced on Instagram a UK permit for Lagos to Manchester flights from 30 March 2027, a permit not confirmed with the UK regulator."
  },
  {
   "date": "2026-12-15",
   "scope": "nigeria",
   "source": "Prime Business Africa",
   "url": "https://www.primebusiness.africa/air-peace-gets-uk-permit-for-lagos-manchester-route-to-launch-30-march-2027/",
   "added": "2026-12-16",
   "text": "Air Peace commenced London to Owerri flights on 15 December."
  },
  {
   "date": "2026-12-13",
   "scope": "nigeria",
   "source": "BusinessDay",
   "url": "https://businessday.ng/aviation/article/enugu-airs-london-ambitions-stall-on-identity-clash/",
   "added": "2026-12-16",
   "text": "Enugu Air Lagos to London Gatwick flights, launched on 10 December, were disrupted and rescheduled after UK regulators raised concerns over its operating arrangement."
  },
  {
   "date": "2026-12-15",
   "scope": "nigeria",
   "source": "TheCable",
   "url": "https://www.thecable.ng/harmattan-haze-disrupts-air-peace-lagos-flights/",
   "added": "2026-12-16",
   "text": "Air Peace warned of delays to flights into and out of Lagos on 15 December because harmattan haze reduced visibility."
  },
  {
   "date": "2026-12-15",
   "scope": "nigeria",
   "source": "ch-aviation",
   "url": "https://www.ch-aviation.com/news/175046-nigerian-airlines-seek-fuel-subsidy-amid-financial-woes",
   "added": "2026-12-16",
   "text": "Nigerian airlines urged the federal government to subsidise aviation fuel for at least three months, warning of a financial crisis by March 2027."
  },
  {
   "date": "2026-12-14",
   "scope": "nigeria",
   "source": "The Sun",
   "url": "https://thesun.ng/pebec-2026-ranking-faan-leads-aviation-agencies-at-68-6-nama-scores-59-ncaa-47/",
   "added": "2026-12-16",
   "text": "In the 2026 PEBEC business facilitation assessment, FAAN scored 68.6 percent, NAMA 59.0 percent and the NCAA 47.0 percent."
  },
  {
   "date": "2026-12-11",
   "scope": "africa",
   "source": "ch-aviation",
   "url": "https://www.ch-aviation.com/news/174992-iata-warns-un-tax-proposal-threatens-airline-connectivity",
   "added": "2026-12-16",
   "text": "IATA warned that a UN tax proposal could force airlines to file in more than 100 jurisdictions and forecast African net margins falling to minus 0.4 percent in 2027."
  },
  {
   "date": "2026-12-10",
   "scope": "africa",
   "source": "ATC News",
   "url": "https://atcnews.org/ethiopian-airlines-takes-over-afraa-presidency-and-will-host-the-2027-afraa-aga/",
   "added": "2026-12-16",
   "text": "Ethiopian Airlines will hold the AFRAA presidency for 2027 and host the 59th AFRAA Annual General Assembly in Addis Ababa in November 2027."
  },
  {
   "date": "2026-12-15",
   "scope": "global",
   "source": "Boeing",
   "url": "https://boeing.mediaroom.com/2026-12-15-Boeing-delivers-first-737-7-to-Southwest-Airlines",
   "added": "2026-12-16",
   "text": "Boeing delivered the first 737-7 to Southwest Airlines on 15 December, with entry into revenue service planned for the first quarter of 2027."
  },
  {
   "date": "2026-12-14",
   "scope": "global",
   "source": "FlightGlobal",
   "url": "https://www.flightglobal.com/airlines/2026/12/iata-confident-on-fuel-supply-but-not-expecting-oil-market-normalisation/",
   "added": "2026-12-16",
   "text": "IATA expects jet fuel shortages to be avoided but rates the disruption threat as high, with the industry fuel bill set to rise 18 percent in 2027."
  },
  {
   "date": "2026-12-16",
   "scope": "nigeria",
   "source": "BusinessDay",
   "url": "https://businessday.ng/aviation/article/enugu-air-cleared-to-resume-london-flights-after-fgs-intervention-keyamo/",
   "added": "2026-12-17",
   "text": "Enugu Air resumed its five weekly Lagos to London Gatwick flights on 16 December after UK authorities accepted its direct designation as a Nigerian flag carrier."
  },
  {
   "date": "2026-12-16",
   "scope": "nigeria",
   "source": "Aviation Week",
   "url": "https://aviationweek.com/air-transport/airlines-lessors/air-peace-wins-uk-approval-direct-lagos-manchester-flights",
   "added": "2026-12-17",
   "text": "Air Peace has UK regulatory approval for direct Lagos to Manchester flights from 30 March 2027, operating from Terminal 2."
  },
  {
   "date": "2026-12-14",
   "scope": "nigeria",
   "source": "Daily Champion",
   "url": "https://championnews.com.ng/aviation-firm-launches-aircraft-refueling-point-in-enugu-intl-airport/",
   "added": "2026-12-17",
   "text": "Masters Energy Aviation commissioned a jet fuel facility at Enugu airport, with fuelling to start within a week and Owerri and Abuja facilities planned by February."
  },
  {
   "date": "2026-12-17",
   "scope": "firm",
   "source": "BusinessDay",
   "url": "https://businessday.ng/aviation/article/valuejet-completes-three-aircraft-boeing-737-expansion-to-boost-regional-reach/",
   "added": "2026-12-18",
   "text": "ValueJet will formally welcome its two additional Boeing 737 aircraft in Lagos on 18 December, completing its planned three aircraft Boeing 737 expansion, with no passenger service start date yet confirmed for either aircraft."
  },
  {
   "date": "2026-12-17",
   "scope": "nigeria",
   "source": "Premium Times",
   "url": "https://www.premiumtimesng.com/business/business-news/933233-ncaa-directs-airlines-to-include-departure-terminals-on-flight-tickets.html",
   "added": "2026-12-18",
   "text": "The NCAA has directed domestic airlines to show the departure terminal on tickets and in passenger emails with immediate effect at airports with more than one terminal."
  },
  {
   "date": "2026-12-17",
   "scope": "nigeria",
   "source": "BusinessDay",
   "url": "https://businessday.ng/aviation/article/nimet-united-nigeria-airlines-sign-five-year-deal-to-boost-aviation-safety/",
   "added": "2026-12-18",
   "text": "NiMet signed a five year agreement with United Nigeria Airlines on 17 December, making the airline its official partner for weather information dissemination."
  },
  {
   "date": "2026-12-17",
   "scope": "nigeria",
   "source": "BusinessDay",
   "url": "https://businessday.ng/aviation/article/ncaa-pushes-n100bn-airline-recapitalisation-threatens-sanctions-over-unremitted-funds/",
   "added": "2026-12-18",
   "text": "Aviation stakeholders have proposed minimum paid up capital of NGN 100 billion for domestic airlines and a no pay, no service rule for unremitted NCAA charges, with binding timelines still to be set."
  },
  {
   "date": "2026-12-17",
   "scope": "africa",
   "source": "The Exchange",
   "url": "https://theexchange.africa/ncba-group-aviation-east-africa/",
   "added": "2026-12-18",
   "text": "NCBA Group has launched an aircraft leasing offering in Kenya and East Africa with financing of up to 10 years for private jet, helicopter and light and heavy aircraft owners and operators."
  },
  {
   "date": "2026-12-17",
   "scope": "nigeria",
   "source": "Legit.ng",
   "url": "https://www.legit.ng/business-economy/industry/1747520-flight-tickets-keyamo-explains-nigerian-airlines-charging-higher-airfares-december/",
   "added": "2026-12-19",
   "text": "Aviation minister Festus Keyamo said on 17 December that the weak naira, dollar priced leasing, maintenance and spare parts, wet leases and Jet A1 costs keep domestic fares high."
  },
  {
   "date": "2026-12-15",
   "scope": "nigeria",
   "source": "Aviation Business Journal",
   "url": "https://aviationbusinessjournal.aero/nigerian-updates-blog/overland-airways-to-increase-frequencies-on-abuja-ibadan-route-from-december-21/",
   "added": "2026-12-19",
   "text": "Overland Airways will raise Abuja to Ibadan services from three to five weekly from 21 December, adding Monday and Friday flights."
  },
  {
   "date": "2026-12-08",
   "scope": "africa",
   "source": "Ecofin Agency",
   "url": "https://www.ecofinagency.com/news/1012-61719-africa-has-the-dangote-refinery-but-jet-fuel-shortages-remain-a-threat-in-2027",
   "added": "2026-12-19",
   "text": "IATA expects African airlines to lose a combined USD 100 million in 2027 despite 4.3% traffic growth, with Africa among the regions most exposed to jet fuel shortages."
  },
  {
   "date": "2026-12-16",
   "scope": "nigeria",
   "source": "Punch",
   "url": "https://punchng.com/petroan-pegs-petrol-landing-cost-at-n971-litre/",
   "added": "2026-12-19",
   "text": "PETROAN put the average Lagos depot price for aviation fuel at NGN 1,470 a litre on 16 December, a depot measure below the NGN 1,800 a litre airlines reported paying in Lagos on 10 December."
  },
  {
   "date": "2026-12-19",
   "scope": "firm",
   "source": "BusinessDay",
   "url": "https://businessday.ng/aviation/article/valuejet-marks-new-chapter-in-growth-with-boeing-fleet-iata-membership/",
   "added": "2026-12-20",
   "text": "ValueJet received its IATA membership certificate at the Lagos event on 18 December that welcomed its two additional Boeing 737 aircraft, taking its Boeing 737NG fleet to three, with no passenger service start date yet confirmed for either new aircraft."
  },
  {
   "date": "2026-12-19",
   "scope": "nigeria",
   "source": "Vanguard",
   "url": "https://www.vanguardngr.com/2026/12/ncaa-vows-sanctions-against-arik-air-over-flight-delays-poor-passenger-treatment/",
   "added": "2026-12-20",
   "text": "The NCAA threatened sanctions against Arik Air on 19 December over prolonged delays, poor passenger communication and alleged rude treatment, after technical problems with two aircraft disrupted Lagos flights."
  },
  {
   "date": "2026-12-16",
   "scope": "nigeria",
   "source": "Vanguard",
   "url": "https://www.vanguardngr.com/2026/12/uzodimma-announces-arrival-of-first-direct-london-owerri-flight/",
   "added": "2026-12-20",
   "text": "Air Peace operated the first London to Owerri service, arriving at Sam Mbakwe Airport on 16 December after departing London Gatwick on 15 December, on a four times weekly connection via Abuja."
  },
  {
   "date": "2026-12-21",
   "scope": "nigeria",
   "source": "THISDAY",
   "via": "oneclickafrica.com",
   "url": "https://oneclickafrica.com/posts/harmattan-haze-poor-navigation-aids-cause-delays-for-airlines-passengers",
   "added": "2026-12-21",
   "text": "Harmattan haze and poor navigation aids are delaying domestic flights, with low visibility causing delays of up to four hours at some airports. Operators told THISDAY that procedural flight separation has stretched Lagos to Abuja block time to about one hour 30 minutes, from 55 minutes, raising fuel burn, and that only Lagos, Abuja, Port Harcourt, Kano and Enugu have instrument landing systems."
  },
  {
   "date": "2026-12-21",
   "scope": "nigeria",
   "source": "BusinessDay",
   "url": "https://businessday.ng/aviation/article/air-peace-secures-7th-iosa-certification-on-safety-gets-iatas-commendation/",
   "added": "2026-12-22",
   "text": "Air Peace secured its seventh IATA Operational Safety Audit (IOSA) certification on 21 December, the first Nigerian airline certified under the risk based IOSA framework. IATA commended the airline for uninterrupted IOSA registration over the past decade."
  },
  {
   "date": "2026-12-21",
   "scope": "nigeria",
   "source": "Business A.M.",
   "url": "https://businessamlive.com/nigerias-airline-capacity-reaches-1-47m-seats-in-december-2026-up-19-1/",
   "added": "2026-12-22",
   "text": "OAG put Nigeria's scheduled airline capacity at 1.47 million seats in December 2026, up 19.1% on December 2025, the fastest growth among Africa's ten largest country markets. Domestic capacity rose 19.3% to 1.1 million seats. The figures measure scheduled seats, not passengers carried."
  },
  {
   "date": "2026-12-22",
   "scope": "nigeria",
   "source": "Radio Nigeria Lagos",
   "url": "https://radionigerialagos.gov.ng/nigerian-airlines-threaten-travel-ban-for-passengers-disrupting-flight-operations/",
   "added": "2026-12-22",
   "text": "The Airline Operators of Nigeria resolved on 22 December to blacklist unruly or violent passengers across all member airlines and seek prosecution under the Nigeria Civil Aviation Regulations 2023. AON said over 90% of flight delays are caused by factors beyond airlines' control, including harmattan haze, poor navigation infrastructure and airspace restrictions."
  },
  {
   "date": "2026-12-22",
   "scope": "nigeria",
   "source": "BusinessDay",
   "url": "https://businessday.ng/aviation/article/green-africa-launches-n50000-airfares-across-all-routes/",
   "added": "2026-12-22",
   "text": "Green Africa launched NGN 50,000 entry fares across its domestic routes, limited per flight and requiring booking at least 60 days ahead, following the arrival of its third owned aircraft, ATR 72-600 5N-GAG."
  },
  {
   "date": "2026-12-21",
   "scope": "africa",
   "source": "Africa Ascendant",
   "url": "https://ascendant.africa/african-airlines-save-16m-as-free-route-airspace-cuts-costs/",
   "added": "2026-12-22",
   "text": "AFRAA said Free Route Airspace has saved African airlines about USD 16 million: USD 14 million in Western and Central Africa in its first year and USD 2 million in Eastern and Southern Africa trials. Eastern and Southern Africa implementation is targeted for 21 January 2027."
  },
  {
   "date": "2026-11-29",
   "scope": "nigeria",
   "source": "BusinessDay",
   "url": "https://businessday.ng/aviation/article/air-peace-to-relaunch-non-stop-passenger-flights-and-cargo-services-to-guangzhou-china-in-february-2027/",
   "added": "2026-12-23",
   "text": "Air Peace announced on 29 November that it will relaunch non-stop passenger flights and cargo services to Guangzhou, China, in February 2027, four years after suspending China operations when a partnership agreement expired. No exact start date, frequency or fares have been announced."
  },
  {
   "date": "2026-12-22",
   "scope": "nigeria",
   "source": "Premium Times",
   "via": "vidianews.com",
   "url": "https://www.vidianews.com/news/7836-rwandair-settles-15m-ncaa-fine-over-damaged-baggage-complaint",
   "added": "2026-12-23",
   "text": "RwandAir has paid the NCAA NGN 15 million fine in full, imposed on 11 September after it failed to resolve a passenger damaged baggage complaint within the regulatory timeframe. The NCAA said it is the highest amount paid for a consumer protection infraction in Nigerian civil aviation history. Whether the bag was replaced and the USD 170 first need compensation paid was not stated."
  },
  {
   "date": "2026-12-22",
   "scope": "nigeria",
   "source": "Punch",
   "via": "newsstand.ng",
   "url": "https://newsstand.ng/news/nysc-partners-airline-to-offer-corps-members-n80000-tickets-jafg5d",
   "added": "2026-12-23",
   "text": "The NYSC signed a memorandum with United Nigeria Airlines on 22 December providing a reduced NGN 80,000 airfare for corps members, a safety measure after 20 prospective corps members were abducted on the Owerri to Onitsha Road on 1 October. Start date, routes covered and booking method were not stated."
  },
  {
   "date": "2026-12-08",
   "scope": "nigeria",
   "source": "Air Peace on LinkedIn",
   "social": true,
   "url": "https://www.linkedin.com/posts/air-peace-limited_flyairpeace-yuletideflights-christmastravel-activity-7536069793158979584-KMvH",
   "added": "2026-12-23",
   "text": "Air Peace introduced additional daily flights from Lagos to Port Harcourt, Owerri, Anambra and Enugu from 15 December for the festive season. No end date for the additional flights was given."
  },
  {
   "date": "2026-12-23",
   "scope": "nigeria",
   "source": "F99 News",
   "url": "https://f99news.com/stories/ncaa-faults-airline-capacity-planning-and-condemns-worker-assaults",
   "added": "2026-12-24",
   "text": "The NCAA criticised airlines on 23 December for operating beyond the capacity of their serviceable fleets, after complaints over flight disruptions, and condemned the assault of an airline worker by a passenger. The authority has asked operators for factual reports on the root causes of recent disruptions and said regulatory action will follow from the findings."
  },
  {
   "date": "2026-12-23",
   "scope": "nigeria",
   "source": "9jaToday",
   "url": "https://9jatoday.com/nysc-n80000-flight-fare-united-nigeria-airlines-corps-members/",
   "added": "2026-12-24",
   "text": "United Nigeria Airlines has added an NYSC Booking page for the NGN 80,000 corps member fare, where corps members submit travel details, state code and call-up number through an online form. The form shows no fare, seat or payment step, so submitting it is not a confirmed ticket. Eligible routes, seats and start date are still not stated."
  },
  {
   "date": "2026-12-23",
   "scope": "nigeria",
   "source": "Nairametrics",
   "via": "globalnigerianews.com",
   "url": "https://globalnigerianews.com/index.php/2026/12/24/gov-peter-mbah-says-enugu-air-targets-us-china-routes-by-q1-2027/",
   "added": "2026-12-24",
   "text": "Enugu State Governor Peter Mbah said on 23 December that Enugu Air hopes to extend its international network to the United States and Guangzhou, China, before the end of the first quarter of 2027. No start dates, US city or frequency were given, and the routes still need regulatory approvals."
  },
  {
   "date": "2026-12-24",
   "scope": "nigeria",
   "source": "BusinessDay",
   "url": "https://businessday.ng/aviation/article/ncaa-issues-warning-on-heat-crisis-at-mma2-as-bi-courtney-dismisses-fainting-reports/",
   "added": "2026-12-25",
   "text": "The NCAA told Bi-Courtney Aviation Services on 24 December to urgently fix recurring cooling failures at Lagos MMA2, citing official reports from passengers and its personnel of people fainting in extreme heat, and said it will monitor compliance over the next couple of days. Bi-Courtney denied that any passenger fainted, saying such a case would be in its security reports, while admitting occasional air conditioning breakdowns under heavy December traffic and saying additional units are being installed."
  },
  {
   "date": "2026-12-25",
   "scope": "firm",
   "source": "FlightAware",
   "url": "https://www.flightaware.com/live/flight/id/5NCGA-1798197652-adhoc-3596p",
   "added": "2026-12-25",
   "text": "ValueJet Boeing 737-800 5N-CGA is operating passenger flights. Flight listings show it on VK602 Lagos to Calabar on 24 December and en route on VK613 Abuja to Calabar on 25 December. No entry into service date has been announced, and the other additional aircraft, 5N-CFY, has not yet been seen in commercial service."
  },
  {
   "date": "2026-12-25",
   "scope": "nigeria",
   "source": "Leadership",
   "via": "southeastreporters.ng",
   "url": "https://southeastreporters.ng/christmas-airfares-south-east-510000-owerri-bus-fares/",
   "added": "2026-12-25",
   "text": "One-way Christmas Day fares from Lagos to Owerri reached NGN 510,000 on United Nigeria Airlines in a Leadership survey checked on 24 December for travel on 25 December. ValueJet listed Lagos to Owerri at NGN 326,669 and Lagos to Port Harcourt at NGN 250,952, below Air Peace and Enugu Air on the Owerri route. Fares were listings at the time of the checks and can change."
  },
  {
   "date": "2026-12-24",
   "scope": "nigeria",
   "source": "Vanguard",
   "via": "globalnigerianews.com",
   "url": "https://globalnigerianews.com/index.php/2026/12/25/air-peace-passengers-face-hours-long-delays-on-christmas-eve/",
   "added": "2026-12-25",
   "text": "Air Peace passengers faced hours-long delays and repeated rescheduling across several routes, including Lagos to Enugu, on Christmas Eve. The airline apologised and attributed the disruption to unforeseen circumstances including seasonal harmattan haze reducing visibility, and appealed for patience during the Christmas travel rush."
  },
  {
   "date": "2026-12-08",
   "scope": "nigeria",
   "source": "ThisDay",
   "url": "https://thisday.com.ng/tinubu-names-egua-to-replace-tukur-on-icao-council/",
   "added": "2026-12-26",
   "text": "President Bola Tinubu appointed Dr Horatius Egua as Nigeria’s Permanent Representative to the Council of the International Civil Aviation Organisation (ICAO) in Montreal, announced on 8 December with immediate effect. Egua, a former NCAA Director of Special Duties who oversaw the State Safety Programme, replaces Engr Ben Tukur, whose tenure has expired."
  },
  {
   "date": "2026-12-06",
   "scope": "nigeria",
   "source": "BusinessDay",
   "url": "https://businessday.ng/aviation/article/umza-air-leads-ciotas-ranking-of-nigerias-top-10-airlines/",
   "added": "2026-12-29",
   "text": "CIOTA ranked Umza Air first in its new top 10 Nigerian airlines ranking, unveiled in Lagos on 3 December, followed in the list by Aero Contractors and ValueJet. The assessment covers operational reliability and consistency, affordability, consumer experience, customer care, service quality and punctuality."
  },
  {
   "date": "2026-12-29",
   "scope": "nigeria",
   "source": "BusinessDay",
   "url": "https://businessday.ng/aviation/article/nsib-launches-investigation-into-xejet-owerri-crash/",
   "added": "2026-12-29",
   "text": "The NSIB has opened an investigation into the XEJet Embraer ERJ-145 crash near Sam Mbakwe International Cargo Airport, Owerri, on Monday night, 28 December. The aircraft, 5N-BZN, was on a crew-only positioning flight from Abuja to collect passengers when it came down at Afiogu Village on approach, after landing clearance, with contact then lost. Four of the five crew died: Captain Sergiy Sharayevskyy, cabin crew Amina Abu and Goodness Victoria Uzowuihe, and flight engineer Okousun Erie-Queensley Okweriata. First Officer Benita Ndoms survived and is in hospital. The NSIB says the cause has not been established and a preliminary report is due within 30 days."
  },
  {
   "date": "2026-12-29",
   "scope": "nigeria",
   "source": "BusinessDay",
   "url": "https://businessday.ng/aviation/article/investigators-recover-black-box-from-xejet-crash-site-return-to-abuja-for-probe/",
   "added": "2026-12-30",
   "text": "Investigators have recovered the flight data recorder and cockpit voice recorder from the XEJet Embraer ERJ-145, 5N-BZN, at Afiogu Village near Owerri and taken them to the NSIB laboratory in Abuja for examination. The NCAA has warned against speculation about the cause, which has not been established, and First Officer Benita Ndoms remains in intensive care in Owerri. A preliminary report is due within 30 days."
  },
  {
   "date": "2026-12-30",
   "scope": "nigeria",
   "source": "Nairametrics",
   "via": "globalnigerianews.com",
   "url": "https://globalnigerianews.com/index.php/2026/12/30/owerri-crash-xejet-first-officer-dies-bringing-death-toll-to-five/",
   "added": "2026-12-30",
   "text": "First Officer Benita Ndoms, the sole survivor of the XEJet Embraer ERJ-145 crash near Owerri on Monday night, died at about 02:00 on Wednesday at the Federal Medical Centre, Owerri, Aviation Minister Festus Keyamo said on Channels Television. All five crew on board have now died. The NSIB investigation is under way and the cause has not been established."
  },
  {
   "date": "2026-12-30",
   "scope": "nigeria",
   "source": "Nairametrics",
   "via": "globalnigerianews.com",
   "url": "https://globalnigerianews.com/index.php/2026/12/30/xejet-suspends-scheduled-flights-after-withdrawing-erj-145-crj-200-fleet/",
   "added": "2026-12-30",
   "text": "XEJet has suspended all scheduled flights from 30 December after voluntarily withdrawing its Embraer ERJ-145 and Bombardier CRJ-200 aircraft, which make up its scheduled fleet, for a review of its systems, processes and procedures. Group Chief Executive Emmanuel Ayuba Iza said the move was precautionary, was not a regulatory directive, and that the NCAA was consulted. No resumption date has been given; services resume only after the review and the necessary safety and regulatory clearances."
  },
  {
   "date": "2026-12-30",
   "scope": "nigeria",
   "source": "Punch",
   "url": "https://punchng.com/united-nigeria-airlines-grounds-aircraft-after-bird-strike-in-kano/",
   "added": "2026-12-31",
   "text": "United Nigeria Airlines has withdrawn one aircraft from service for inspection and maintenance after a bird strike during flight NUA0578 at Mallam Aminu Kano International Airport at about 22:20 on 29 December, the airline said on 30 December. Some flights will be disrupted; no return to service date was given."
  },
  {
   "date": "2026-12-08",
   "scope": "nigeria",
   "source": "BusinessDay",
   "url": "https://businessday.ng/aviation/article/united-nigeria-airlines-activates-direct-kano-to-owerri-flights",
   "added": "2026-12-31",
   "text": "United Nigeria Airlines commenced direct scheduled flights between Kano and Owerri on 8 December, with a flight time of less than one hour, and activated single ticket connecting routes through Lagos and Abuja, including Ekiti to Asaba, Asaba to Kano and Enugu to Kano."
  },
  {
   "date": "2026-12-31",
   "scope": "nigeria",
   "source": "Vanguard",
   "url": "https://www.vanguardngr.com/2026/12/bird-strike-forces-air-peace-to-withdraw-aircraft-for-checks/",
   "added": "2026-12-31",
   "text": "Air Peace has withdrawn an aircraft from service for technical inspections and safety assessments after a bird strike involving the aircraft operating its Port Harcourt to Abuja service on Thursday, 31 December, the airline said. Another aircraft was deployed to support recovery of the service. The airline did not disclose the aircraft type, flight number or extent of damage in the statement reported."
  },
  {
   "date": "2026-12-31",
   "scope": "nigeria",
   "source": "TheRadar",
   "via": "Arise News",
   "url": "https://theradar.ng/business/christmas-flights-passed-naira300000-on-five-routes-and-no-date-is-set-for-cheaper-fares",
   "added": "2027-01-01",
   "text": "VAT exemption extends to air passenger transport from 1 January 2027 under a new government order. The change is a tax relief for the sector, with no guarantee that airlines pass the saving on in cheaper fares."
  },
  {
   "date": "2027-01-01",
   "scope": "nigeria",
   "source": "Vanguard",
   "url": "https://www.vanguardngr.com/2027/01/passengers-face-possible-disruptions-as-united-nigeria-grounds-three-aircraft/",
   "added": "2027-01-02",
   "text": "United Nigeria Airlines has temporarily withdrawn three aircraft for comprehensive repairs after three incidents within 72 hours, the airline said in a travel advisory on Friday, 1 January. After the Kano bird strike on 29 December, an Airbus operating flight NUA0544 was struck by foreign object debris at Chinua Achebe International Airport, Anambra, on 31 December, damaging engine fan blades and the acoustic panel. On 1 January, flight NUA0560 was damaged on the ground at Benin Airport when its left-hand wing flap section struck another aircraft's stairway and a walkway pole, which the airline attributed to misdirection by a marshaller. The rest of the fleet continues to operate, with disruptions expected on some routes and no return to service dates given."
  }
 ],
 "watch": {
  "dates": [
   {
    "date": "2026-12-31",
    "title": "V-Pass integration deadline",
    "text": "Every Nigerian carrier must integrate passenger verification.",
    "dial": 4
   },
   {
    "date": "2027-01-01",
    "title": "No NIN, no boarding",
    "text": "Passengers without a NIN are not boarded from this date.",
    "dial": 4
   },
   {
    "month": "2027-02",
    "title": "Air Peace Guangzhou relaunch announced start",
    "text": "Non-stop passenger and cargo services to Guangzhou announced for February 2027. No exact start date or frequency yet.",
    "dial": 4
   },
   {
    "month": "2027-03",
    "title": "Airline liquidity warning",
    "text": "Airlines warn of a liquidity crisis by March 2027 without intervention.",
    "dial": 1
   },
   {
    "date": "2027-03-30",
    "title": "Air Peace Lagos to Manchester announced start",
    "text": "UK approval reported. Flights from Terminal 2.",
    "dial": 4
   }
  ],
  "open": [
   {
    "title": "5N-CFY entry into service",
    "text": "5N-CFY landed in Lagos on 12 Dec 2026 and has not yet been seen in commercial service at 2 Jan 2027. The other additional Boeing 737-800, 5N-CGA, was seen operating VK602 on 24 Dec and VK613 on 25 Dec, with no entry into service date announced for either aircraft.",
    "dial": 3
   },
   {
    "title": "Kano and Yola",
    "text": "No confirmation that ValueJet is flying to Kano or Yola.",
    "dial": 3
   },
   {
    "title": "Libreville, Abidjan, Douala and Monrovia",
    "text": "Announced or planned, not launched. No start dates found for Libreville, Abidjan or Douala at 2 Jan 2027.",
    "dial": 3
   },
   {
    "title": "NCAA September to November table",
    "text": "Not found as of 2 Jan 2027. August 2026 is still the latest.",
    "dial": 2
   },
   {
    "title": "Third CRJ1000",
    "text": "Reported to be going to Aero Contractors, not confirmed.",
    "dial": 4
   },
   {
    "title": "XEJet preliminary report",
    "text": "The NSIB investigation into the 28 Dec 2026 XEJet crash at Owerri is under way, the flight recorders have been recovered for examination in Abuja, and a preliminary report is due within 30 days. All five crew have died, including First Officer Benita Ndoms on 30 Dec, and XEJet has suspended all scheduled flights from 30 Dec pending its safety review. The cause has not been established.",
    "dial": 4
   }
  ]
 },
 "team": [
  {
   "date": "2026-12-04",
   "name": "Capt. Mary Ogbebor",
   "text": "ValueJet announced her promotion to Captain on its official LinkedIn page.",
   "added": "2026-12-16",
   "url": "https://www.linkedin.com/posts/valuejet_a-proud-moment-for-valuejet-and-another-remarkable-activity-7534645057174282240-PiMv"
  }
 ],
 "log": [
  {
   "date": "2026-12-19",
   "section": "news",
   "added": "2026-12-19",
   "text": "Headlines checked again on 19 Dec. Two items added: Onyema cost figures and Green Africa third owned aircraft."
  },
  {
   "date": "2026-12-19",
   "section": "competitors",
   "added": "2026-12-19",
   "text": "Green Africa third owned aircraft, ATR 72-600 5N-GAG, delivered in Lagos on 6 Dec. Entry into service subject to NCAA approval.",
   "source": "BusinessDay",
   "url": "https://businessday.ng/aviation/article/green-africa-acquires-3rd-aircraft-deepens-asset-financing-partnership-with-access-bank/?amp"
  },
  {
   "date": "2026-12-19",
   "section": "fleet",
   "added": "2026-12-19",
   "text": "Timetable checked for Saturday 19 Dec. VK611 Abuja to Calabar, 15:30 to 16:45, and VK601 Calabar to Lagos, 17:25 to 18:40, added as daily flights. Other Saturday times sampled matched the timetable."
  },
  {
   "date": "2026-12-16",
   "section": "industry",
   "added": "2026-12-16",
   "text": "Global and Africa context added: IATA December outlook and the AFRAA assembly figures.",
   "source": "Astana Times",
   "url": "https://astanatimes.com/2026/12/airline-profits-to-shrink-in-2027-as-fuel-bill-hits-record-iata-says/"
  },
  {
   "date": "2026-12-15",
   "section": "news",
   "added": "2026-12-15",
   "text": "News checked to 15 Dec. Six items logged. No people items found."
  },
  {
   "date": "2026-12-13",
   "section": "delays",
   "added": "2026-12-15",
   "text": "No NCAA table for September to November found. August 2026 remains the latest."
  },
  {
   "date": "2026-12-13",
   "section": "fleet",
   "added": "2026-12-15",
   "text": "8 aircraft in service, 1 arrived awaiting entry into service, 1 secured abroad."
  },
  {
   "date": "2026-12-13",
   "section": "fleet",
   "added": "2026-12-15",
   "text": "9 domestic airports and 2 regional routes operating. Kano and Yola awaiting verification."
  },
  {
   "date": "2026-12-12",
   "section": "fleet",
   "added": "2026-12-15",
   "text": "5N-CFY arrived in Lagos, awaiting entry into service.",
   "source": "NewsAero",
   "url": "https://newsaero.info/en/article/compagnies/nigerias-valuejet-secures-third-boeing-737-800"
  },
  {
   "date": "2026-12-12",
   "section": "fleet",
   "added": "2026-12-15",
   "text": "5N-CGA secured, still in the United States at last report.",
   "source": "NewsAero",
   "url": "https://newsaero.info/en/article/compagnies/nigerias-valuejet-secures-third-boeing-737-800"
  },
  {
   "date": "2026-12-10",
   "section": "fuel",
   "added": "2026-12-15",
   "text": "Jet A1 NGN 1,800 a litre in Lagos, NGN 2,000 to 2,400 inland.",
   "source": "Leadership",
   "url": "https://1stafrika.com/2026/12/13/nigerias-domestic-airlines-fuel-costs-festive-fares-and-a-warning-for-march-2027/"
  },
  {
   "date": "2026-12-10",
   "section": "fuel",
   "added": "2026-12-15",
   "text": "Airlines warn of a liquidity crisis by March 2027 without intervention.",
   "source": "Leadership",
   "url": "https://1stafrika.com/2026/12/13/nigerias-domestic-airlines-fuel-costs-festive-fares-and-a-warning-for-march-2027/"
  },
  {
   "date": "2026-12-03",
   "section": "fleet",
   "added": "2026-12-15",
   "text": "Regional flights to move to MM2 from 7 Dec.",
   "source": "ValueJet on Instagram",
   "url": "https://www.instagram.com/p/DgfJFFwKjDr/"
  },
  {
   "date": "2026-11-20",
   "section": "fleet",
   "added": "2026-12-15",
   "text": "Asaba resumed, daily Lagos to Asaba and Asaba to Abuja.",
   "source": "BusinessDay",
   "url": "https://businessday.ng/aviation/article/valuejet-restores-lagos-asaba-asaba-abuja-flights-from-20-november/?amp"
  },
  {
   "date": "2026-11-16",
   "section": "competitors",
   "added": "2026-12-15",
   "text": "V-Pass unveiled. Carriers must integrate by 31 Dec 2026.",
   "source": "BusinessDay",
   "url": "https://businessday.ng/aviation/article/no-nin-no-boarding-keyamo-gives-domestic-airlines-december-31-to-integrate-new-vpass-system/"
  },
  {
   "date": "2026-10-05",
   "section": "fleet",
   "added": "2026-12-15",
   "text": "5N-CFZ, the first 737-800, entered service."
  },
  {
   "date": "2026-09-13",
   "section": "delays",
   "added": "2026-12-15",
   "text": "NCAA August table published. ValueJet 56.7 percent delayed, national average 59.9.",
   "source": "NCAA via BusinessDay",
   "url": "https://businessday.ng/aviation/article/airlines-expanded-fleets-fail-to-ground-nigerias-flight-delays/?amp"
  },
  {
   "date": "2026-07-27",
   "section": "fleet",
   "added": "2026-12-15",
   "text": "Lagos to Cotonou to Malabo suspended."
  },
  {
   "date": "2026-12-15",
   "section": "fleet",
   "added": "2026-12-16",
   "text": "Fleet updated: 5N-CGA landed in Lagos on 10 Dec and 5N-CFY on 12 Dec. Both await induction and are not in commercial service.",
   "source": "NewsAero",
   "url": "https://travelnews.africa/news-single.html?id=18927"
  },
  {
   "date": "2026-12-15",
   "section": "fleet",
   "added": "2026-12-16",
   "text": "Douala moved from dropped to announced after NewsAero listed it with Abidjan and Libreville as planned in the short term, with no start dates.",
   "source": "NewsAero",
   "url": "https://travelnews.africa/news-single.html?id=18927"
  },
  {
   "date": "2026-12-16",
   "section": "news",
   "added": "2026-12-16",
   "text": "News checked to 16 Dec across firm, Nigeria, Africa and global tiers, including official social channels. Twelve items added.",
   "source": "The Punch",
   "url": "https://freelanews.com/detty-december-south-east-south-south-airfares/"
  },
  {
   "date": "2026-12-15",
   "section": "competitors",
   "added": "2026-12-16",
   "text": "Air Peace began London to Owerri flights and announced Lagos to Manchester from 30 Mar 2027, while Enugu Air London Gatwick flights were suspended days after launch.",
   "source": "Prime Business Africa",
   "url": "https://www.primebusiness.africa/air-peace-gets-uk-permit-for-lagos-manchester-route-to-launch-30-march-2027/"
  },
  {
   "date": "2026-12-04",
   "section": "team",
   "added": "2026-12-16",
   "text": "Capt. Mary Ogbebor promotion to Captain added from ValueJet official LinkedIn.",
   "source": "ValueJet on LinkedIn",
   "url": "https://www.linkedin.com/posts/valuejet_a-proud-moment-for-valuejet-and-another-remarkable-activity-7534645057174282240-PiMv"
  },
  {
   "date": "2026-12-16",
   "section": "delays",
   "added": "2026-12-16",
   "text": "No NCAA September to November delays table found as of 16 Dec. August 2026 remains the latest."
  },
  {
   "date": "2026-12-17",
   "section": "competitors",
   "added": "2026-12-17",
   "text": "Enugu Air London Gatwick resumption confirmed for 16 Dec 2026; awaiting verification item removed.",
   "source": "BusinessDay",
   "url": "https://businessday.ng/aviation/article/enugu-air-cleared-to-resume-london-flights-after-fgs-intervention-keyamo/"
  },
  {
   "date": "2026-12-17",
   "section": "competitors",
   "added": "2026-12-17",
   "text": "Air Peace Manchester permit reported as UK regulatory approval by Aviation Week; awaiting verification item removed.",
   "source": "Aviation Week",
   "url": "https://aviationweek.com/air-transport/airlines-lessors/air-peace-wins-uk-approval-direct-lagos-manchester-flights"
  },
  {
   "date": "2026-12-17",
   "section": "fuel",
   "added": "2026-12-17",
   "text": "Masters Energy Enugu jet fuel facility added to news. No new Jet A1 price reading found.",
   "source": "Daily Champion",
   "url": "https://championnews.com.ng/aviation-firm-launches-aircraft-refueling-point-in-enugu-intl-airport/"
  },
  {
   "date": "2026-12-18",
   "section": "fleet",
   "added": "2026-12-18",
   "text": "ValueJet formal welcome for its two additional Boeing 737 aircraft is in Lagos today. Neither aircraft is yet confirmed in passenger service, so both stay in the pipeline.",
   "source": "BusinessDay",
   "url": "https://businessday.ng/aviation/article/valuejet-completes-three-aircraft-boeing-737-expansion-to-boost-regional-reach/"
  },
  {
   "date": "2026-12-18",
   "section": "news",
   "added": "2026-12-18",
   "text": "News checked to 18 Dec across firm, Nigeria, Africa and global tiers, including official social channels. Five items added. No new Jet A1 price reading and no new IATA or AFRAA outlook found."
  },
  {
   "date": "2026-12-18",
   "section": "delays",
   "added": "2026-12-18",
   "text": "No NCAA September to November delays table found as of 18 Dec. August 2026 remains the latest."
  },
  {
   "date": "2026-12-19",
   "section": "fleet",
   "added": "2026-12-19",
   "text": "No report found that 5N-CGA or 5N-CFY has started passenger service after the formal welcome scheduled in Lagos on 18 Dec. Both stay in the pipeline.",
   "source": "BusinessDay",
   "url": "https://businessday.ng/aviation/article/valuejet-completes-three-aircraft-boeing-737-expansion-to-boost-regional-reach/"
  },
  {
   "date": "2026-12-19",
   "section": "news",
   "added": "2026-12-19",
   "text": "News checked to 19 Dec across firm, Nigeria, Africa and global tiers. Four items added."
  },
  {
   "date": "2026-12-19",
   "section": "delays",
   "added": "2026-12-19",
   "text": "No NCAA September to November delays table found as of 19 Dec. August 2026 remains the latest."
  },
  {
   "date": "2026-12-19",
   "section": "fuel",
   "added": "2026-12-19",
   "text": "PETROAN Lagos depot price for aviation fuel was NGN 1,470 a litre on 16 Dec, a different measure from the airline price. No new airline paid Jet A1 reading found.",
   "source": "Punch",
   "url": "https://punchng.com/petroan-pegs-petrol-landing-cost-at-n971-litre/"
  },
  {
   "date": "2026-12-19",
   "section": "competitors",
   "added": "2026-12-19",
   "text": "Overland Airways Abuja to Ibadan services rise from three to five weekly from 21 Dec.",
   "source": "Aviation Business Journal",
   "url": "https://aviationbusinessjournal.aero/nigerian-updates-blog/overland-airways-to-increase-frequencies-on-abuja-ibadan-route-from-december-21/"
  },
  {
   "date": "2026-12-19",
   "section": "industry",
   "added": "2026-12-19",
   "text": "Africa brief updated with IATA expectation of a combined USD 100 million loss for African airlines in 2027.",
   "source": "Ecofin Agency",
   "url": "https://www.ecofinagency.com/news/1012-61719-africa-has-the-dangote-refinery-but-jet-fuel-shortages-remain-a-threat-in-2027"
  },
  {
   "date": "2026-12-20",
   "section": "news",
   "added": "2026-12-20",
   "text": "Headlines checked to 20 Dec. Three items added: ValueJet IATA membership certificate, NCAA sanctions warning to Arik Air, and Air Peace first London to Owerri service."
  },
  {
   "date": "2026-12-20",
   "section": "fleet",
   "added": "2026-12-20",
   "text": "ValueJet received its IATA membership certificate at the Lagos event on 18 Dec. No report found that 5N-CGA or 5N-CFY has started passenger service, so both stay in the pipeline.",
   "source": "BusinessDay",
   "url": "https://businessday.ng/aviation/article/valuejet-marks-new-chapter-in-growth-with-boeing-fleet-iata-membership/"
  },
  {
   "date": "2026-12-20",
   "section": "fleet",
   "added": "2026-12-20",
   "text": "Timetable checked for Sunday 20 Dec. Sunday added to 20 flights at Saturday times, with VK671 at 12:15, and VK218 Lagos to Abuja, 18:00 to 19:15, added for Monday to Thursday and Sunday. VK221 stays Monday to Saturday."
  },
  {
   "date": "2026-12-20",
   "section": "delays",
   "added": "2026-12-20",
   "text": "No NCAA September to November delays table found as of 20 Dec. August 2026 remains the latest. The NCAA threatened sanctions against Arik Air over delays on 19 Dec.",
   "source": "Vanguard",
   "url": "https://www.vanguardngr.com/2026/12/ncaa-vows-sanctions-against-arik-air-over-flight-delays-poor-passenger-treatment/"
  },
  {
   "date": "2026-12-20",
   "section": "fuel",
   "added": "2026-12-20",
   "text": "No new airline paid Jet A1 reading found. Lagos remains about NGN 1,800 a litre from 10 Dec, with the Lagos depot average at NGN 1,470 a litre on 16 Dec."
  },
  {
   "date": "2026-12-20",
   "section": "news",
   "added": "2026-12-20",
   "text": "Headlines checked again on 20 Dec. No new item promoted. No report found that 5N-CGA or 5N-CFY has started passenger service, no NCAA September to November table, and no new airline paid Jet A1 reading."
  },
  {
   "date": "2026-12-20",
   "section": "fleet",
   "added": "2026-12-20",
   "text": "Timetable checked again for Sunday 20 Dec. Asaba rotation added daily and Jos rotation added for Monday, Wednesday, Friday and Sunday. Sunday added for VK201 at 10:15 and VK221 at 13:45, with Sunday VK602, VK612 and VK264 and the early Benin City pair VK672 and VK673 added."
  },
  {
   "date": "2026-12-21",
   "section": "news",
   "added": "2026-12-21",
   "text": "Headlines checked to 21 Dec. No new item promoted. The ValueJet Boeing and IATA reports on 20 Dec added no new fact, and the Overland Airways Abuja to Ibadan increase recorded earlier starts today."
  },
  {
   "date": "2026-12-21",
   "section": "competitors",
   "added": "2026-12-21",
   "text": "Overland Airways Abuja to Ibadan rises from three to five weekly flights from 21 Dec, adding Monday and Friday services.",
   "source": "Aviation Business Journal",
   "url": "https://aviationbusinessjournal.aero/nigerian-updates-blog/overland-airways-to-increase-frequencies-on-abuja-ibadan-route-from-december-21/"
  },
  {
   "date": "2026-12-21",
   "section": "fleet",
   "added": "2026-12-21",
   "text": "No report found that 5N-CGA or 5N-CFY has started passenger service at 21 Dec. Both stay in the pipeline."
  },
  {
   "date": "2026-12-21",
   "section": "delays",
   "added": "2026-12-21",
   "text": "No NCAA September to November delays table found as of 21 Dec. August 2026 remains the latest."
  },
  {
   "date": "2026-12-21",
   "section": "fuel",
   "added": "2026-12-21",
   "text": "No new airline paid Jet A1 reading found. Lagos remains about NGN 1,800 a litre from 10 Dec, with the Lagos depot average at NGN 1,470 a litre on 16 Dec."
  },
  {
   "date": "2026-12-21",
   "section": "fleet",
   "added": "2026-12-21",
   "text": "Timetable checked for Monday 21 Dec and the week. Regional Lagos to Accra to Banjul legs added for Tuesday, Thursday and Sunday in Lagos time, with VK212 and VK213 on Thursday, Friday and Sunday, VK262 and VK263 on Wednesday, Friday, Saturday and Sunday, and Sunday VK265, VK603 and VK613. VK201 is daily with Saturday at 10:15, VK672 runs Tuesday to Sunday, and Monday times for VK206, VK207, VK214, VK215, VK226, VK227 and VK261 return to weekday times this week."
  },
  {
   "date": "2026-12-21",
   "section": "news",
   "added": "2026-12-21",
   "text": "Headlines checked again on 21 Dec. One item promoted: harmattan haze and poor navigation aids delaying domestic flights, with delays of up to four hours at some airports.",
   "source": "THISDAY",
   "url": "https://oneclickafrica.com/posts/harmattan-haze-poor-navigation-aids-cause-delays-for-airlines-passengers"
  },
  {
   "date": "2026-12-21",
   "section": "fleet",
   "added": "2026-12-21",
   "text": "Timetable checked again for Monday 21 Dec. Calabar rotation VK602, VK612 and VK613 added for Monday and Sunday, and Monday VK222 corrected to 11:10. Monday now has 39 scheduled flights."
  },
  {
   "date": "2026-12-22",
   "section": "news",
   "added": "2026-12-22",
   "text": "Headlines checked to 22 Dec. Two items promoted: Air Peace seventh IOSA certification and OAG December capacity for Nigeria at 1.47 million scheduled seats."
  },
  {
   "date": "2026-12-22",
   "section": "competitors",
   "added": "2026-12-22",
   "text": "Air Peace secured its seventh IOSA certification on 21 Dec, first Nigerian airline under the risk based framework.",
   "source": "BusinessDay",
   "url": "https://businessday.ng/aviation/article/air-peace-secures-7th-iosa-certification-on-safety-gets-iatas-commendation/"
  },
  {
   "date": "2026-12-22",
   "section": "fleet",
   "added": "2026-12-22",
   "text": "No report found that 5N-CGA or 5N-CFY has started passenger service at 22 Dec. Both stay in the pipeline."
  },
  {
   "date": "2026-12-22",
   "section": "delays",
   "added": "2026-12-22",
   "text": "No NCAA September to November delays table found as of 22 Dec. August 2026 remains the latest."
  },
  {
   "date": "2026-12-22",
   "section": "fuel",
   "added": "2026-12-22",
   "text": "No new airline paid Jet A1 reading found. Lagos remains about NGN 1,800 a litre from 10 Dec, with the Lagos depot average at NGN 1,470 on 16 Dec."
  },
  {
   "date": "2026-12-22",
   "section": "fleet",
   "added": "2026-12-22",
   "text": "Timetable checked for Tuesday 22 Dec. Accra to Banjul rotation and the early Benin City flights confirmed in listings. Tuesday shows 38 scheduled flights."
  },
  {
   "date": "2026-12-22",
   "section": "news",
   "added": "2026-12-22",
   "text": "Headlines checked again on 22 Dec. Three items promoted: AON industry-wide blacklist for unruly passengers, Green Africa NGN 50,000 entry fares, and AFRAA Free Route Airspace savings of about USD 16 million."
  },
  {
   "date": "2026-12-22",
   "section": "fleet",
   "added": "2026-12-22",
   "text": "Timetable rechecked for Tuesday 22 Dec. Accra and Banjul rotation confirmed in listings and on the Live tab. Tuesday shows 38 scheduled flights. VK217 duplicate departure times remain unresolved."
  },
  {
   "date": "2026-12-23",
   "section": "news",
   "added": "2026-12-23",
   "text": "Headlines checked to 23 Dec. Three items promoted: United Nigeria NGN 80,000 NYSC fare, RwandAir paying the NCAA NGN 15 million fine in full, and Air Peace announcing a February 2027 Guangzhou relaunch. FCCPC festive fare summons in headlines was the November summons resurfacing, not a new action."
  },
  {
   "date": "2026-12-23",
   "section": "competitors",
   "added": "2026-12-23",
   "text": "United Nigeria signed an NYSC memorandum on 22 Dec for NGN 80,000 corps member airfares. Air Peace Guangzhou non-stop relaunch announced for February 2027, exact date not yet given."
  },
  {
   "date": "2026-12-23",
   "section": "fleet",
   "added": "2026-12-23",
   "text": "No report found that 5N-CGA or 5N-CFY has started passenger service at 23 Dec. Both stay in the pipeline."
  },
  {
   "date": "2026-12-23",
   "section": "delays",
   "added": "2026-12-23",
   "text": "No NCAA September to November delays table found as of 23 Dec. August 2026 remains the latest."
  },
  {
   "date": "2026-12-23",
   "section": "fuel",
   "added": "2026-12-23",
   "text": "No new airline paid Jet A1 reading found. Lagos remains about NGN 1,800 a litre from 10 Dec, with the Lagos depot average at NGN 1,470 on 16 Dec."
  },
  {
   "date": "2026-12-23",
   "section": "fleet",
   "added": "2026-12-23",
   "text": "Timetable checked for Wednesday 23 Dec. Jos, Benin City and Owerri flights sampled matched listings, and Wednesday shows 40 scheduled flights. VK264 Lagos to Owerri 16:30 and VK265 return 18:10 also run Monday and Tuesday in listings, not Sunday only, and have been extended. VK217 still shows both 14:35 and 16:00 departures on 23 Dec, so the duplicate remains unresolved."
  },
  {
   "date": "2026-12-23",
   "section": "news",
   "added": "2026-12-23",
   "text": "Headlines checked again on 23 Dec. One item promoted: Air Peace additional daily festive flights from Lagos to Port Harcourt, Owerri, Anambra and Enugu from 15 Dec. The AFRAA Free Route Airspace and ValueJet Boeing headlines added no new fact beyond items already recorded."
  },
  {
   "date": "2026-12-23",
   "section": "competitors",
   "added": "2026-12-23",
   "text": "Air Peace additional daily Lagos flights to Port Harcourt, Owerri, Anambra and Enugu are running for the festive season from 15 Dec, with no end date given.",
   "source": "Air Peace on LinkedIn",
   "url": "https://www.linkedin.com/posts/air-peace-limited_flyairpeace-yuletideflights-christmastravel-activity-7536069793158979584-KMvH"
  },
  {
   "date": "2026-12-23",
   "section": "fleet",
   "added": "2026-12-23",
   "text": "Timetable rechecked for Wednesday 23 Dec. Wednesday shows 40 scheduled flights, with no Accra or Banjul flight. VK260 Lagos to Owerri 07:40, VK261 return 09:30 and VK207 Abuja to Lagos 12:50 sampled matched listings. VK217 still shows both 14:35 and 16:00 departures, so the duplicate remains unresolved."
  },
  {
   "date": "2026-12-24",
   "section": "news",
   "added": "2026-12-24",
   "text": "Headlines checked to 24 Dec. Two items promoted: the NCAA faulting airline capacity planning and requesting factual reports on recent disruptions, and United Nigeria opening an NYSC booking form for the NGN 80,000 corps member fare. The Air Peace Manchester permit and Abuja to Lagos route ranking headlines added no new fact beyond items already recorded."
  },
  {
   "date": "2026-12-24",
   "section": "delays",
   "added": "2026-12-24",
   "text": "NCAA said on 23 Dec that airlines are operating beyond the capacity of their serviceable fleets and asked for factual reports on recent disruptions. No NCAA September to November delays table found as of 24 Dec. August 2026 remains the latest.",
   "source": "F99 News",
   "url": "https://f99news.com/stories/ncaa-faults-airline-capacity-planning-and-condemns-worker-assaults"
  },
  {
   "date": "2026-12-24",
   "section": "competitors",
   "added": "2026-12-24",
   "text": "United Nigeria NYSC booking form is open for the NGN 80,000 corps member fare. Submitting travel details is not a confirmed ticket, and routes, seats and start date are still not stated.",
   "source": "9jaToday",
   "url": "https://9jatoday.com/nysc-n80000-flight-fare-united-nigeria-airlines-corps-members/"
  },
  {
   "date": "2026-12-24",
   "section": "fleet",
   "added": "2026-12-24",
   "text": "No report found that 5N-CGA or 5N-CFY has started passenger service at 24 Dec. Both stay in the pipeline."
  },
  {
   "date": "2026-12-24",
   "section": "fuel",
   "added": "2026-12-24",
   "text": "No new airline paid Jet A1 reading found. Lagos remains about NGN 1,800 a litre from 10 Dec, with the Lagos depot average at NGN 1,470 on 16 Dec."
  },
  {
   "date": "2026-12-24",
   "section": "fleet",
   "added": "2026-12-24",
   "text": "Timetable checked for Thursday 24 Dec. Accra and Banjul rotation, VK212 and VK213 late Abuja pair, and VK200 Lagos to Abuja 06:45 sampled matched listings. Thursday shows 40 scheduled flights. VK217 still shows both 14:35 and 16:00 departures on 24 Dec, so the duplicate remains unresolved."
  },
  {
   "date": "2026-12-24",
   "section": "news",
   "added": "2026-12-24",
   "text": "Headlines checked again on 24 Dec. One item promoted: Enugu Air targeting United States and Guangzhou routes before the end of the first quarter of 2027. The FCCPC fare summons, Senate Najomo confirmation and NiMet weather deal headlines were older items resurfacing, already recorded, and added no new fact."
  },
  {
   "date": "2026-12-24",
   "section": "competitors",
   "added": "2026-12-24",
   "text": "Enugu Air is targeting United States and Guangzhou, China, routes before the end of the first quarter of 2027, per Governor Peter Mbah on 23 Dec. No start dates given.",
   "source": "Nairametrics",
   "url": "https://globalnigerianews.com/index.php/2026/12/24/gov-peter-mbah-says-enugu-air-targets-us-china-routes-by-q1-2027/"
  },
  {
   "date": "2026-12-24",
   "section": "fleet",
   "added": "2026-12-24",
   "text": "Timetable rechecked for Thursday 24 Dec. VK200 Lagos to Abuja 06:45, VK110 Lagos to Accra and Banjul rotation, VK111 return, and VK212 and VK213 late Abuja pair sampled matched listings. Thursday shows 40 scheduled flights. VK217 still shows both 14:35 and 16:00 departures on 24 Dec, so the duplicate remains unresolved."
  },
  {
   "date": "2026-12-25",
   "section": "news",
   "added": "2026-12-25",
   "text": "Headlines checked to 25 Dec. One item promoted: the NCAA warning to Bi-Courtney over MMA2 cooling failures. The Keyamo and Atiku airfare exchange and the Enugu Air oversight commentary added no new operational fact, and the Air Peace IOSA and NYSC fare headlines were repeats of items already recorded."
  },
  {
   "date": "2026-12-25",
   "section": "industry",
   "added": "2026-12-25",
   "text": "NCAA told Bi-Courtney on 24 Dec to urgently fix recurring MMA2 cooling failures, citing reports of passengers fainting in extreme heat, and will monitor compliance over the next couple of days. Bi-Courtney denies any fainting was recorded and says additional air conditioning units are being installed.",
   "source": "BusinessDay",
   "url": "https://businessday.ng/aviation/article/ncaa-issues-warning-on-heat-crisis-at-mma2-as-bi-courtney-dismisses-fainting-reports/"
  },
  {
   "date": "2026-12-25",
   "section": "fleet",
   "added": "2026-12-25",
   "text": "No report found that 5N-CGA or 5N-CFY has started passenger service at 25 Dec. Both stay in the pipeline."
  },
  {
   "date": "2026-12-25",
   "section": "fuel",
   "added": "2026-12-25",
   "text": "No new airline paid Jet A1 reading found. Lagos remains about NGN 1,800 a litre from 10 Dec, with the Lagos depot average at NGN 1,470 on 16 Dec."
  },
  {
   "date": "2026-12-25",
   "section": "delays",
   "added": "2026-12-25",
   "text": "No NCAA September to November delays table found as of 25 Dec. August 2026 remains the latest."
  },
  {
   "date": "2026-12-25",
   "section": "fleet",
   "added": "2026-12-25",
   "text": "Timetable checked for Friday 25 Dec. VK206 Lagos to Abuja 10:55, VK207 Abuja to Lagos 12:50, VK222 Lagos to Port Harcourt 11:10 and VK223 Port Harcourt to Lagos 13:25 sampled matched listings, and the VK222 and VK223 times were updated to the 11:10 and 13:25 departures shown since 21 Dec. Listings show no VK200, VK220 or VK260 departure on Christmas Day, so the Friday pattern of 41 scheduled flights is not confirmed as the Christmas Day service. VK217 still shows both 14:35 and 16:00 departures on 24 Dec, so the duplicate remains unresolved."
  },
  {
   "date": "2026-12-25",
   "section": "news",
   "added": "2026-12-25",
   "text": "Headlines checked again on 25 Dec. Three items promoted: 5N-CGA seen operating passenger flights, Christmas Day airfares in the Leadership survey, and Air Peace Christmas Eve delays. The NYSC fare, MMA2 cooling and ValueJet Boeing and IATA headlines were repeats of items already recorded, and the Ibom Air profit headline was the November 2026 results resurfacing."
  },
  {
   "date": "2026-12-25",
   "section": "fleet",
   "added": "2026-12-25",
   "text": "5N-CGA moved from pipeline to in service. Flight listings show it operating VK602 Lagos to Calabar on 24 Dec and en route on VK613 Abuja to Calabar on 25 Dec. No entry into service date announced. 5N-CFY has not yet been seen in commercial service and stays in the pipeline, so the awaiting verification item now covers 5N-CFY only.",
   "source": "FlightAware",
   "url": "https://www.flightaware.com/live/flight/id/5NCGA-1798197652-adhoc-3596p"
  },
  {
   "date": "2026-12-25",
   "section": "competitors",
   "added": "2026-12-25",
   "text": "Christmas Day one-way Lagos to Owerri fares reached NGN 510,000 on United Nigeria in a Leadership survey, with ValueJet at NGN 326,669. Air Peace passengers faced hours-long Christmas Eve delays, which the airline attributed to harmattan haze.",
   "source": "Leadership",
   "url": "https://southeastreporters.ng/christmas-airfares-south-east-510000-owerri-bus-fares/"
  },
  {
   "date": "2026-12-25",
   "section": "fleet",
   "added": "2026-12-25",
   "text": "Timetable rechecked for Friday 25 Dec. VK206 10:55, VK222 11:10 and VK207 12:50 sampled matched listings, and VK262 Lagos to Owerri was listed at 11:30 on Christmas Day rather than the Friday pattern time of 15:15, so the Friday pattern of 41 scheduled flights is not confirmed as the Christmas Day service. The Calabar rotation VK602, VK612, VK613 and VK603 was corrected to Monday to Thursday and Sunday, from listings on 20 to 24 Dec. VK217 duplicate departure times on 24 Dec remain unresolved."
  },
  {
   "date": "2026-12-26",
   "section": "news",
   "added": "2026-12-26",
   "text": "Headlines checked to 26 Dec. One item promoted: Dr Horatius Egua’s appointment as Nigeria’s Permanent Representative to the ICAO Council, announced on 8 Dec and resurfacing in headlines on 25 Dec. The IATA fuel margins, NYSC fare, MMA2 cooling and Air Peace Christmas Eve delay headlines were repeats of items already recorded, and the Australia aviation fuel export headline added no operational fact for Nigerian carriers."
  },
  {
   "date": "2026-12-26",
   "section": "industry",
   "added": "2026-12-26",
   "text": "Dr Horatius Egua was appointed Nigeria’s Permanent Representative to the ICAO Council in Montreal, announced on 8 Dec with immediate effect, replacing Engr Ben Tukur. Egua was formerly NCAA Director of Special Duties.",
   "source": "ThisDay",
   "url": "https://thisday.com.ng/tinubu-names-egua-to-replace-tukur-on-icao-council/"
  },
  {
   "date": "2026-12-26",
   "section": "fleet",
   "added": "2026-12-26",
   "text": "No report found that 5N-CFY has started passenger service at 26 Dec. It stays in the pipeline. 5N-CGA stays in service after operating VK602 on 24 Dec and VK613 on 25 Dec."
  },
  {
   "date": "2026-12-26",
   "section": "fuel",
   "added": "2026-12-26",
   "text": "No new airline paid Jet A1 reading found. Lagos remains about NGN 1,800 a litre from 10 Dec, with the Lagos depot average at NGN 1,470 on 16 Dec."
  },
  {
   "date": "2026-12-26",
   "section": "delays",
   "added": "2026-12-26",
   "text": "No NCAA September to November delays table found as of 26 Dec. August 2026 remains the latest."
  },
  {
   "date": "2026-12-26",
   "section": "fleet",
   "added": "2026-12-26",
   "text": "Timetable checked for Saturday 26 Dec, 32 scheduled flights. VK200 Lagos to Abuja 08:00, VK220 Lagos to Port Harcourt 08:15, VK260 Lagos to Owerri 07:40, VK201 Abuja to Lagos 10:15, VK206 Lagos to Abuja 11:40, VK221 Port Harcourt to Lagos 13:45 and VK262 Lagos to Owerri 15:15 sampled matched listings. VK207 Abuja to Lagos is listed at 12:50 on 26 Dec by Flightradar24 and at the timetable weekend time of 13:35 by another listing, so that departure time is not confirmed and the Saturday pattern is retained. VK217 duplicate departure times remain unresolved."
  },
  {
   "date": "2026-12-26",
   "section": "news",
   "added": "2026-12-26",
   "text": "Headlines checked again on 26 Dec. No item promoted: the Air Peace and Ibom Air check-in headline restated standing 45 minute domestic deadlines, the Keyamo aviation export and Air Peace executive headlines added no verified operational fact, and the NYSC fare, MMA2 cooling, IATA fuel and Christmas Eve delay headlines were repeats of items already recorded."
  },
  {
   "date": "2026-12-26",
   "section": "fleet",
   "added": "2026-12-26",
   "text": "No report found that 5N-CFY has started passenger service at 26 Dec. It stays in the pipeline, with 9 aircraft in service. No new airline paid Jet A1 reading and no NCAA September to November delays table were found."
  },
  {
   "date": "2026-12-26",
   "section": "fleet",
   "added": "2026-12-26",
   "text": "Timetable rechecked for Saturday 26 Dec, 36 scheduled flights. The Calabar rotation VK602 Lagos to Calabar 09:00, VK612 Calabar to Abuja 10:55, VK613 Abuja to Calabar 12:50 and VK603 Calabar to Lagos 14:40 was corrected to include Saturday, as listings show it six times a week, Monday to Thursday, Saturday and Sunday. VK264 Lagos to Owerri and VK265 Owerri to Lagos were corrected to Monday to Thursday and Sunday; a Saturday VK264 listing on 26 Dec is not added to the pattern. VK207 Abuja to Lagos is listed at 12:50 on 26 and 27 Dec, so the weekend 13:35 time was removed. VK217 duplicate departure times remain unresolved."
  },
  {
   "date": "2026-12-27",
   "section": "news",
   "added": "2026-12-27",
   "text": "Headlines checked to 27 Dec. No item promoted: the Yuletide airfare headline repeated Christmas Day fare complaints already recorded at higher surveyed levels, the NCAA refund and compensation headline restated guidance first reported on 18 Dec, and the remaining new headlines were repeats or added no operational fact for Nigerian carriers."
  },
  {
   "date": "2026-12-27",
   "section": "fleet",
   "added": "2026-12-27",
   "text": "No report found that 5N-CFY has started passenger service at 27 Dec. It stays in the pipeline, with 9 aircraft in service. No new airline paid Jet A1 reading and no NCAA September to November delays table were found."
  },
  {
   "date": "2026-12-27",
   "section": "fleet",
   "added": "2026-12-27",
   "text": "Timetable checked for Sunday 27 Dec, 49 scheduled flights. VK252 Lagos to Jos 07:30, VK600 Lagos to Calabar 08:00, VK110 Lagos to Accra 08:00 and Accra to Banjul 09:00, VK610 Calabar to Abuja 09:55, VK207 Abuja to Lagos 12:50, VK221 Port Harcourt to Lagos 13:45 and VK601 Calabar to Lagos 17:25 sampled matched listings. VK217 duplicate departure times remain unresolved."
  },
  {
   "date": "2026-12-27",
   "section": "news",
   "added": "2026-12-27",
   "text": "Headlines checked again on 27 Dec. No item promoted: the Leadership operating costs headline repeated cost pressures already recorded, and the other headline dated 27 Dec added no operational fact for Nigerian carriers."
  },
  {
   "date": "2026-12-27",
   "section": "fleet",
   "added": "2026-12-27",
   "text": "No report found that 5N-CFY has started passenger service at 27 Dec. It stays in the pipeline, with 9 aircraft in service. No new airline paid Jet A1 reading and no NCAA September to November delays table were found."
  },
  {
   "date": "2026-12-27",
   "section": "fleet",
   "added": "2026-12-27",
   "text": "Timetable rechecked for Sunday 27 Dec, 49 scheduled flights. VK600 Lagos to Calabar 08:00, VK261 Owerri to Lagos 09:30, VK207 Abuja to Lagos 12:50, VK221 Port Harcourt to Lagos 13:45 and VK601 Calabar to Lagos 17:25 sampled matched listings. VK217 duplicate departure times remain unresolved."
  },
  {
   "date": "2026-12-28",
   "section": "news",
   "added": "2026-12-28",
   "text": "Headlines checked to 28 Dec. No item promoted: the Budget Office and Punch high airfare headlines repeated the airline cost defence already recorded from the aviation minister on 17 Dec, and the remaining new headlines were repeats or added no operational fact for Nigerian carriers."
  },
  {
   "date": "2026-12-28",
   "section": "fleet",
   "added": "2026-12-28",
   "text": "No report found that 5N-CFY has started passenger service at 28 Dec. It stays in the pipeline, with 9 aircraft in service. No new airline paid Jet A1 reading and no NCAA September to November delays table were found."
  },
  {
   "date": "2026-12-28",
   "section": "fleet",
   "added": "2026-12-28",
   "text": "Timetable checked for Monday 28 Dec, 42 scheduled flights. VK252 Lagos to Jos 07:30, VK260 Lagos to Owerri 07:40, VK600 Lagos to Calabar 08:00, VK261 Owerri to Lagos 09:30, VK610 Calabar to Abuja 09:55, VK207 Abuja to Lagos 12:50, VK651 Owerri to Abuja 13:40, VK281 Asaba to Lagos 15:30 and VK601 Calabar to Lagos 17:25 sampled matched listings. VK217 duplicate departure times remain unresolved."
  },
  {
   "date": "2026-12-28",
   "section": "news",
   "added": "2026-12-28",
   "text": "Headlines checked again on 28 Dec. No item promoted: the ValueJet Boeing and IATA headline repeated the 18 Dec fleet event already recorded, the airfare headlines repeated the airline cost defence already recorded, and the shorter African flight paths headline repeated the AFRAA Free Route Airspace savings already recorded."
  },
  {
   "date": "2026-12-28",
   "section": "fleet",
   "added": "2026-12-28",
   "text": "No report found that 5N-CFY has started passenger service at 28 Dec. It stays in the pipeline, with 9 aircraft in service. No new airline paid Jet A1 reading and no NCAA September to November delays table were found."
  },
  {
   "date": "2026-12-28",
   "section": "fleet",
   "added": "2026-12-28",
   "text": "Timetable rechecked for Monday 28 Dec, 44 scheduled flights. VK262 Lagos to Owerri 15:15 and VK263 Owerri to Lagos 17:05 were corrected to include Monday, as listings show them on 21 and 28 Dec, and VK671 Benin City to Lagos was corrected to 12:25 on Monday. VK600 08:00, VK261 09:30, VK610 09:55, VK207 12:50, VK651 13:40 and VK601 17:25 sampled matched listings. VK217 still shows both 14:35 and 16:00 departures on 28 Dec, so the duplicate remains unresolved."
  },
  {
   "date": "2026-12-29",
   "section": "news",
   "added": "2026-12-29",
   "text": "Headlines checked to 29 Dec. One item promoted: CIOTA's top 10 Nigerian airlines ranking, unveiled on 3 Dec and resurfacing in headlines on 28 Dec, with Umza Air first and ValueJet third in the list. The Nigeria flight seats, Africa capacity, open African skies and domestic fuel intervention headlines repeated the OAG December capacity, AFRAA Free Route Airspace and 10 Dec Jet A1 items already recorded."
  },
  {
   "date": "2026-12-29",
   "section": "fleet",
   "added": "2026-12-29",
   "text": "No report found that 5N-CFY has started passenger service at 29 Dec. It stays in the pipeline, with 9 aircraft in service. No new airline paid Jet A1 reading and no NCAA September to November delays table were found."
  },
  {
   "date": "2026-12-29",
   "section": "fleet",
   "added": "2026-12-29",
   "text": "Timetable checked for Tuesday 29 Dec, 44 scheduled flights. VK200 Lagos to Abuja 06:45, VK260 Lagos to Owerri 07:40, VK600 Lagos to Calabar 08:00, VK110 Lagos to Accra 08:00, VK602 Lagos to Calabar 09:00, VK261 Owerri to Lagos 09:30, VK206 Lagos to Abuja 10:55, VK207 Abuja to Lagos 12:50, VK613 Abuja to Calabar 12:50, VK651 Owerri to Abuja 13:40, VK264 Lagos to Owerri 16:30 and VK601 Calabar to Lagos 17:25 sampled matched listings. VK217 still shows both 14:35 and 16:00 departures on 29 Dec, so the duplicate remains unresolved."
  },
  {
   "date": "2026-12-29",
   "section": "news",
   "added": "2026-12-29",
   "text": "Headlines checked again on 29 Dec. One item promoted: the XEJet crash at Owerri on Monday night and the NSIB investigation. The IATA African airlines profit headline repeated the earlier 2026 forecast since superseded by the 8 Dec outlook, and the Green Africa, kerosene price and year review headlines repeated items already recorded."
  },
  {
   "date": "2026-12-29",
   "section": "fleet",
   "added": "2026-12-29",
   "text": "No report found that 5N-CFY has started passenger service at 29 Dec. It stays in the pipeline, with 9 aircraft in service. No new airline paid Jet A1 reading and no NCAA September to November delays table were found."
  },
  {
   "date": "2026-12-29",
   "section": "fleet",
   "added": "2026-12-29",
   "text": "Timetable rechecked for Tuesday 29 Dec, 44 scheduled flights. VK200 Lagos to Abuja 06:45, VK260 Lagos to Owerri 07:40, VK600 Lagos to Calabar 08:00, VK110 Lagos to Accra 08:00 and Accra to Banjul 10:00 Lagos time, VK602 Lagos to Calabar 09:00, VK207 Abuja to Lagos 12:50, VK613 Abuja to Calabar 12:50, VK651 Owerri to Abuja 13:40, VK264 Lagos to Owerri 16:30 and VK601 Calabar to Lagos 17:25 sampled matched listings. VK217 still shows both 14:35 and 16:00 departures on 29 Dec, so the duplicate remains unresolved."
  },
  {
   "date": "2026-12-30",
   "section": "news",
   "added": "2026-12-30",
   "text": "Headlines checked to 30 Dec. One item promoted: recovery of the XEJet flight recorders and the NSIB examination in Abuja. The ValueJet 737NG and IATA membership, CIOTA state transport ranking, Egua ICAO appointment and XEJet condolence headlines repeated items already recorded."
  },
  {
   "date": "2026-12-30",
   "section": "fleet",
   "added": "2026-12-30",
   "text": "No report found that 5N-CFY has started passenger service at 30 Dec, and flight listings show no flights for it on 28 to 30 Dec. It stays in the pipeline, with 9 aircraft in service. No new airline paid Jet A1 reading and no NCAA September to November delays table were found."
  },
  {
   "date": "2026-12-30",
   "section": "fleet",
   "added": "2026-12-30",
   "text": "Timetable checked for Wednesday 30 Dec, 46 scheduled flights, with no Accra or Banjul legs. VK203 Abuja to Lagos 06:30, VK200 Lagos to Abuja 06:45, VK220 Lagos to Port Harcourt 07:00, VK252 Lagos to Jos 07:30, VK260 Lagos to Owerri 07:40, VK600 Lagos to Calabar 08:00 and VK207 Abuja to Lagos 12:50 sampled matched listings. VK602 and VK613 were not shown in the listings checked for 30 Dec, so their Wednesday operation could not be confirmed from listings alone. VK217 still shows both 14:35 and 16:00 departures on 30 Dec, so the duplicate remains unresolved."
  },
  {
   "date": "2026-12-30",
   "section": "news",
   "added": "2026-12-30",
   "text": "Headlines checked again on 30 Dec. Two items promoted: the death of First Officer Benita Ndoms, taking the XEJet toll to five, and XEJet's suspension of all scheduled flights from 30 Dec. The United Nigeria brand, NYSC fare, Air Peace IOSA and China, and Arik EFCC headlines repeated items already recorded or older stories."
  },
  {
   "date": "2026-12-30",
   "section": "fleet",
   "added": "2026-12-30",
   "text": "No report found that 5N-CFY has started passenger service at 30 Dec. It stays in the pipeline, with 9 aircraft in service. No new airline paid Jet A1 reading and no NCAA September to November delays table were found."
  },
  {
   "date": "2026-12-30",
   "section": "fleet",
   "added": "2026-12-30",
   "text": "Timetable rechecked for Wednesday 30 Dec, 46 scheduled flights, with no Accra or Banjul legs. VK200 Lagos to Abuja 06:45, VK201 Abuja to Lagos 09:00, VK206 Lagos to Abuja 10:55, VK207 Abuja to Lagos 12:50, VK600 Lagos to Calabar 08:00, VK610 Calabar to Abuja 09:55, VK611 Abuja to Calabar 15:30 and VK601 Calabar to Lagos 17:25 sampled matched listings. VK602 and VK613 were not shown in the listings checked for 30 Dec, so their Wednesday operation could not be confirmed from listings alone. VK217 still shows both 14:35 and 16:00 departures on 30 Dec, so the duplicate remains unresolved."
  },
  {
   "date": "2026-12-31",
   "section": "news",
   "added": "2026-12-31",
   "text": "Headlines checked to 31 Dec. Two items promoted: United Nigeria Airlines withdrawing an aircraft after the 29 Dec Kano bird strike on flight NUA0578, and its direct Kano to Owerri service commenced on 8 Dec and resurfacing in headlines on 30 Dec. The Green Africa NGN 50,000 fare, NYSC fare and XEJet suspension headlines repeated items already recorded."
  },
  {
   "date": "2026-12-31",
   "section": "fleet",
   "added": "2026-12-31",
   "text": "No report found that 5N-CFY has started passenger service at 31 Dec. It stays in the pipeline, with 9 aircraft in service. No new airline paid Jet A1 reading and no NCAA September to November delays table were found."
  },
  {
   "date": "2026-12-31",
   "section": "fleet",
   "added": "2026-12-31",
   "text": "Timetable checked for Thursday 31 Dec, 46 scheduled flights, including the Accra and Banjul legs VK110 Lagos to Accra 08:00 and Accra to Banjul 10:00, and VK111 Banjul to Accra 15:00 and Accra to Lagos 19:00. VK200 Lagos to Abuja 06:45, VK201 Abuja to Lagos 09:00, VK602 Lagos to Calabar 09:00, VK612 Calabar to Abuja 10:55, VK613 Abuja to Calabar 12:50 and VK603 Calabar to Lagos 14:40 sampled matched listings, with the Calabar rotation shown operating on Thursday. VK217 still shows both 14:35 and 16:00 departures on 31 Dec, so the duplicate remains unresolved."
  },
  {
   "date": "2026-12-31",
   "section": "news",
   "added": "2026-12-31",
   "text": "Headlines checked again on 31 Dec. One item promoted: Air Peace withdrawing an aircraft after a bird strike on its Port Harcourt to Abuja service on Thursday. The ValueJet two additional Boeing 737 headline repeated the 18 Dec Lagos unveiling and IATA membership already recorded, and the XEJet calibration and night operations headline added no confirmed finding."
  },
  {
   "date": "2026-12-31",
   "section": "fleet",
   "added": "2026-12-31",
   "text": "Timetable rechecked for Thursday 31 Dec, 46 scheduled flights in the timetable, including the Accra and Banjul legs VK110 Lagos to Accra 08:00 and VK111 Banjul to Accra 14:00 local listings. VK200 Lagos to Abuja 06:45, VK201 Abuja to Lagos 09:00, VK207 Abuja to Lagos 12:50, VK600 Lagos to Calabar 08:00, VK610 Calabar to Abuja 09:55, VK611 Abuja to Calabar 15:30 and VK601 Calabar to Lagos 17:25 sampled matched listings. VK602, VK612, VK613 and VK603 were not shown in the listings checked for 31 Dec, so their Thursday operation could not be confirmed from listings alone. VK217 still shows both 14:35 and 16:00 departures on 31 Dec, so the duplicate remains unresolved."
  },
  {
   "date": "2026-12-31",
   "section": "fleet",
   "added": "2026-12-31",
   "text": "No report found that 5N-CFY has started passenger service at 31 Dec. It stays in the pipeline, with 9 aircraft in service. No new airline paid Jet A1 reading and no NCAA September to November delays table were found."
  },
  {
   "date": "2027-01-01",
   "section": "news",
   "added": "2027-01-01",
   "text": "Headlines checked to 1 Jan. One item promoted: VAT exemption extending to air passenger transport from 1 Jan, reported on 31 Dec. The FCCPC festive fare, Egua ICAO appointment and Ethiopian Airlines and Air Peace interline headlines repeated older stories, and the Air Peace bird strike headlines repeated the item already recorded."
  },
  {
   "date": "2027-01-01",
   "section": "fleet",
   "added": "2027-01-01",
   "text": "No report found that 5N-CFY has started passenger service at 1 Jan, and flight listings show no flights for it. It stays in the pipeline, with 9 aircraft in service. No new airline paid Jet A1 reading for Lagos and no NCAA September to November delays table were found."
  },
  {
   "date": "2027-01-01",
   "section": "fleet",
   "added": "2027-01-01",
   "text": "Timetable checked for Friday 1 Jan, 41 scheduled flights in the Friday pattern, with no Accra or Banjul legs. New Year's Day listings show VK260 Lagos to Owerri at 07:40 as timetabled, with VK200 Lagos to Abuja retimed to 07:50, VK220 Lagos to Port Harcourt to 07:30 and VK201 Abuja to Lagos to 09:45. VK203, VK600, VK610, VK207, VK611, VK601 and VK217 were not shown in the listings checked for 1 Jan, so the Friday pattern is not confirmed as the New Year's Day service and is retained for normal Fridays. VK217 shows neither 14:35 nor 16:00 on 1 Jan; the duplicate on other days remains unresolved."
  },
  {
   "date": "2027-01-01",
   "section": "news",
   "added": "2027-01-01",
   "text": "Headlines checked again on 1 Jan. No item promoted: the Guardian 2026 year review and The Nation AMCON and Arik court piece added no new operating fact, the Daily Monitor headline was general context, and the Air Peace bird strike and XEJet solidarity headlines repeated items already recorded."
  },
  {
   "date": "2027-01-01",
   "section": "fleet",
   "added": "2027-01-01",
   "text": "No report found that 5N-CFY has started passenger service at 1 Jan. It stays in the pipeline, with 9 aircraft in service. No new airline paid Jet A1 reading for Lagos and no NCAA September to November delays table were found."
  },
  {
   "date": "2027-01-01",
   "section": "fleet",
   "added": "2027-01-01",
   "text": "Timetable rechecked for Friday 1 Jan, 41 scheduled flights in the Friday pattern, with no Accra or Banjul legs. New Year's Day listings checked in the afternoon show a much thinner service: sampled afternoon and evening flights VK216, VK226, VK611, VK214, VK217, VK227, VK601, VK215, VK212, VK213, VK262 and VK263 were not shown for 1 Jan, and VK600 and VK610 remain not shown. VK217 shows neither 14:35 nor 16:00 on 1 Jan; the duplicate on other days remains unresolved. The Friday pattern is retained for normal Fridays."
  },
  {
   "date": "2027-01-02",
   "section": "news",
   "added": "2027-01-02",
   "text": "Headlines checked to 2 Jan. One item promoted: United Nigeria withdrawing three aircraft after the Kano bird strike, foreign object debris damage in Anambra on 31 Dec and a ground incident at Benin on 1 Jan. The 2026 year reviews and Air Peace bird strike headlines repeated items already recorded."
  },
  {
   "date": "2027-01-02",
   "section": "fleet",
   "added": "2027-01-02",
   "text": "No report found that 5N-CFY has started passenger service at 2 Jan. It stays in the pipeline, with 9 aircraft in service. No new airline paid Jet A1 reading for Lagos and no NCAA September to November delays table were found."
  },
  {
   "date": "2027-01-02",
   "section": "fleet",
   "added": "2027-01-02",
   "text": "Timetable checked for Saturday 2 Jan, 36 scheduled flights in the Saturday pattern, with no Accra or Banjul legs. Listings show VK200 Lagos to Abuja at 08:00, VK220 Lagos to Port Harcourt at 08:15, VK201 Abuja to Lagos at 10:15, VK206 Lagos to Abuja at 11:40, VK214 Lagos to Abuja at 16:00, VK227 Port Harcourt to Lagos at 17:05 and VK601 Calabar to Lagos at 17:25 as timetabled. VK207 Abuja to Lagos is listed at 13:35 on Saturday and Sunday, against 12:50 on weekdays, so the weekend time is updated to 13:35 to 14:50. VK602, VK612, VK613 and VK603 were not shown in the listings checked for 2 Jan, so their Saturday operation could not be confirmed from listings alone. VK217 does not operate on Saturday; the duplicate 14:35 and 16:00 departures on weekdays remain unresolved."
  }
 ],
 "glossary": [
  {
   "term": "Accountable Manager",
   "group": "industry",
   "definition": "The named executive personally accountable to the regulator for safe operations. At ValueJet the MD/CEO, Captain Omololu Majekodunmi, holds the role."
  },
  {
   "term": "Ancillary revenue",
   "group": "industry",
   "definition": "Income beyond the base fare: checked bags, seat selection, food, priority boarding, commissions, and selling loyalty points to banks. The quiet profit engine of modern airlines."
  },
  {
   "term": "AOC (Air Operator Certificate)",
   "group": "industry",
   "definition": "The NCAA licence confirming an airline has the organisation, people, aircraft, manuals and control to fly commercially and safely. It is a continuing compliance system, not a one-time permit. ValueJet received its AOC on 22 September 2022."
  },
  {
   "term": "AOG (aircraft on ground)",
   "group": "industry",
   "definition": "An aircraft stuck out of service awaiting parts or repair. With a small fleet, one AOG can cancel a whole day of flying. The most expensive three letters in operations."
  },
  {
   "term": "ASK and RPK",
   "group": "industry",
   "definition": "Available seat kilometres (capacity produced) and revenue passenger kilometres (capacity sold). Load factor is RPK divided by ASK."
  },
  {
   "term": "Bilateral (BASA)",
   "group": "industry",
   "definition": "A bilateral air service agreement between two states governing routes, frequencies, capacity and which airlines may be designated. Regional expansion lives or dies on these."
  },
  {
   "term": "Block hours",
   "group": "industry",
   "definition": "Time from leaving the gate to arriving at the gate. The unit crew duty, maintenance intervals and much airline costing are built on."
  },
  {
   "term": "Breakeven load factor",
   "group": "industry",
   "definition": "The occupancy needed to cover costs at current yields. The higher fuel and lease costs push it, the fuller every flight must be just to stand still."
  },
  {
   "term": "C-check",
   "group": "industry",
   "definition": "A periodic heavy maintenance inspection that takes an aircraft out of service for days to weeks. Fleet plans must be built around it, not surprised by it."
  },
  {
   "term": "Cabotage",
   "group": "industry",
   "definition": "Domestic flying inside a country by a foreign carrier. Almost universally prohibited, which protects domestic markets like Nigeria's."
  },
  {
   "term": "Cape Town Convention",
   "group": "industry",
   "definition": "The international treaty protecting lessors' and financiers' rights in aircraft. A country's compliance decides whether lessors will place aircraft there at sane prices."
  },
  {
   "term": "Codeshare",
   "group": "industry",
   "definition": "One airline sells seats on another airline's flight under its own flight code. A way to offer a bigger network than you fly."
  },
  {
   "term": "Dry lease",
   "group": "industry",
   "definition": "Aircraft only. The airline provides crew, maintenance, insurance and operational control. Cheaper than a wet lease, but the airline carries all the operational burden."
  },
  {
   "term": "ETOPS",
   "group": "industry",
   "definition": "Extended-range twin-engine operations: approval for twin-engine aircraft to fly long stretches far from a diversion airport, mainly over oceans. Not central to ValueJet's regional flying, but it gates longer routes."
  },
  {
   "term": "FAAN",
   "group": "industry",
   "definition": "Federal Airports Authority of Nigeria, which runs most Nigerian airports, including Murtala Muhammed International in Lagos. The landlord to every airline's hub operation."
  },
  {
   "term": "Fifth freedom",
   "group": "industry",
   "definition": "The right to carry traffic between two foreign countries on a service originating in the carrier's home country. ValueJet's Accra to Banjul leg, on a Lagos-originating service, is the shape of it."
  },
  {
   "term": "IDERA",
   "group": "industry",
   "definition": "Irrevocable deregistration and export request authorisation: lets a lessor deregister and export an aircraft on default without the airline's cooperation. The enforcement teeth of the Cape Town system."
  },
  {
   "term": "Induction",
   "group": "industry",
   "definition": "Bringing a delivered aircraft into revenue service: registration, conformity checks, crew and engineer readiness, spares, manuals, NCAA approval. In Nigeria it routinely runs months behind delivery, which is why Dial 3 counts aircraft in service, not arrivals."
  },
  {
   "term": "Interline",
   "group": "industry",
   "definition": "An agreement letting passengers and bags transfer between two airlines on one ticket, without sharing flight codes. ValueJet's Hahn Air interline gives it global distribution through travel agents."
  },
  {
   "term": "IOSA",
   "group": "industry",
   "definition": "IATA Operational Safety Audit, the industry safety standard that partners, lessors and corporate customers look for before doing business with an airline."
  },
  {
   "term": "Jet A1",
   "group": "industry",
   "definition": "The standard kerosene aviation turbine fuel. In Nigeria it is priced per litre, varies by airport, and at 55 to 60 percent of operating costs it is the industry's largest single expense. Dial 1 tracks it."
  },
  {
   "term": "Load factor",
   "group": "industry",
   "definition": "Share of seats filled, weighted by distance. Revenue passenger kilometres divided by available seat kilometres. The single number that says whether capacity is being sold or flown empty."
  },
  {
   "term": "MEL (minimum equipment list)",
   "group": "industry",
   "definition": "The approved list of items that may be unserviceable for a flight to depart legally, and for how long. It is how airlines keep flying safely with minor defects instead of cancelling."
  },
  {
   "term": "MRO",
   "group": "industry",
   "definition": "Maintenance, repair and overhaul: the facilities and organisations that keep aircraft airworthy. Nigeria has limited heavy MRO capacity, so much work is done abroad, in dollars."
  },
  {
   "term": "NCAA",
   "group": "industry",
   "definition": "Nigeria Civil Aviation Authority, the safety and economic regulator. It licenses airlines, publishes delay statistics, and can suspend pilots, aircraft or whole operations."
  },
  {
   "term": "OTP (on-time performance)",
   "group": "industry",
   "definition": "Share of flights departing or arriving within 15 minutes of schedule. The NCAA delay tables in Dial 2 are the inverse: the percent delayed. In August 2026 about six in ten Nigerian domestic flights were delayed."
  },
  {
   "term": "RASK and CASK",
   "group": "industry",
   "definition": "Revenue and cost per available seat kilometre. The unit economics of an airline: if CASK sits above RASK for long, the airline is buying growth with losses."
  },
  {
   "term": "SAATM",
   "group": "industry",
   "definition": "Single African Air Transport Market, the African Union liberalisation framework building on the 1999 Yamoussoukro Decision. In principle it opens African skies; in practice bilaterals still rule."
  },
  {
   "term": "Sector",
   "group": "industry",
   "definition": "One takeoff and landing: a single flight leg. Aircraft utilisation is counted in sectors and block hours per day."
  },
  {
   "term": "Slot",
   "group": "industry",
   "definition": "Permission to take off or land at a congested airport at a specific time, allocated under use-it-or-lose-it rules. At busy airports, slots are assets."
  },
  {
   "term": "State airline",
   "group": "industry",
   "definition": "An airline owned by a state government, such as Ibom Air, Cally Air or Gateway Air. Some are run commercially, some as political projects. For ValueJet they are simultaneously competitors and customers."
  },
  {
   "term": "Turnaround",
   "group": "industry",
   "definition": "The ground time between an aircraft arriving and departing again: unloading, cleaning, fuelling, boarding. Short, reliable turnarounds are how small fleets fly more sectors a day."
  },
  {
   "term": "Type rating",
   "group": "industry",
   "definition": "The licence qualification to fly or maintain a specific aircraft type. Moving from CRJs to 737s means retraining pilots and engineers, which is why fleet transitions run slowly."
  },
  {
   "term": "Wet lease (ACMI)",
   "group": "industry",
   "definition": "Aircraft, Crew, Maintenance and Insurance supplied together by an operator to an airline, which sells the tickets and carries the commercial risk. Fast capacity, at a price."
  },
  {
   "term": "Yield",
   "group": "industry",
   "definition": "Ticket revenue per revenue passenger kilometre. Load factor says how full the aircraft is; yield says what each filled seat actually paid."
  },
  {
   "term": "5N-CFZ, 5N-CFY, 5N-CGA",
   "group": "valuejet",
   "definition": "Registrations of ValueJet's three 737-800s in the baseline: CFZ in service, CFY arrived in Lagos about 12 December 2026 awaiting induction, CGA secured and still in the United States. Dial 3 follows each tail."
  },
  {
   "term": "Boeing 737-800",
   "group": "valuejet",
   "definition": "The step-up aircraft: 175 seats in single class, roughly double a CRJ900 per flight, opening longer regional routes. 5N-CFZ entered service in October 2026; later aircraft were announced with premium cabins, not yet evidenced in service."
  },
  {
   "term": "Cally Air operation",
   "group": "valuejet",
   "definition": "Since August 2025 ValueJet manages and operates Cross River State's Cally Air CRJ1000 jets under its own AOC. A second, business-to-government revenue line: selling operational capability to a state."
  },
  {
   "term": "Captain Omololu Majekodunmi",
   "group": "valuejet",
   "definition": "Managing Director, CEO and Accountable Manager. A pilot by background and the public face of the airline."
  },
  {
   "term": "CRJ900 and CRJ1000",
   "group": "valuejet",
   "definition": "Bombardier regional jets of about 90 and 100 seats: the fleet ValueJet built its name on. Right-sized for thin domestic routes, limited on range and seats per flight."
  },
  {
   "term": "Fare bundles (ValueLite)",
   "group": "valuejet",
   "definition": "Fares are sold in bundles rather than a bare seat. The entry bundle, ValueLite, has included a 23kg checked bag and 7kg cabin bag. A hybrid model: value carrier, not bare-bones low cost."
  },
  {
   "term": "Gateway Air",
   "group": "valuejet",
   "definition": "Ogun State's airline project, built around Gateway International Airport at Iperu-Remo, with ValueJet as partner. Watch whether partnership becomes full operation, as with Cally Air."
  },
  {
   "term": "Hahn Air interline",
   "group": "valuejet",
   "definition": "ValueJet's interline agreement with Hahn Air, which puts its flights into global travel-agent distribution systems it could not reach alone."
  },
  {
   "term": "Kunle Soname",
   "group": "valuejet",
   "definition": "Chairman and owner. Builder of Bet9ja and Remo Stars, among other businesses. His deep-pocketed, patient ownership is ValueJet's rarest asset in a market where airlines usually die undercapitalised."
  },
  {
   "term": "MMA2",
   "group": "valuejet",
   "definition": "Murtala Muhammed Airport Terminal 2 in Lagos, the domestic terminal ValueJet flies from; regional flights also moved to MM2 from 7 December 2026."
  },
  {
   "term": "V-Pass",
   "group": "valuejet",
   "definition": "The passenger verification system Nigerian carriers were required to integrate by 31 December 2026. A regulatory deadline landing in the festive peak; Dial 4 watches it."
  },
  {
   "term": "ValueFlyer",
   "group": "valuejet",
   "definition": "ValueJet's loyalty programme, with silver, gold and platinum tiers. Small today; loyalty economics matter more as the regional network grows."
  },
  {
   "term": "ValueJet (VK)",
   "group": "valuejet",
   "definition": "Privately owned Nigerian airline, IATA code VK, ICAO code FVJ. Founded in 2018 by Kunle Soname, flying since 10 October 2022, headquartered in Ikeja GRA, Lagos, hub at Murtala Muhammed International Airport."
  },
  {
   "term": "Wings for Everyone",
   "group": "valuejet",
   "definition": "ValueJet's tagline, from the founding thesis that only about five percent of Nigerians can afford to fly and the airline exists to reach the rest. Price and friendliness are the brand."
  }
 ],
 "tracking": {
  "callsign": "FVJ",
  "history": "/api/history?f=flights",
  "note": "Seed list from public registers (airfleets, ch-aviation, planefinder), checked 16 Dec 2026. The tracker also adds any aircraft it sees using the FVJ callsign. A registration here is a place to look, not a claim that the aircraft is flying.",
  "watch": [
   {
    "reg": "5N-CFZ",
    "type": "B738"
   },
   {
    "reg": "5N-CGA",
    "type": "B738"
   },
   {
    "reg": "5N-CFY",
    "type": "B738"
   },
   {
    "reg": "5N-BXR",
    "type": "CRJ9"
   },
   {
    "reg": "5N-BXS",
    "type": "CRJ9"
   },
   {
    "reg": "5N-BXT",
    "type": "CRJ9"
   },
   {
    "reg": "5N-CFA",
    "type": "CRJ9"
   },
   {
    "reg": "5N-CEX",
    "type": "CRJ9"
   },
   {
    "reg": "5N-CCK",
    "type": "CRJ7"
   },
   {
    "reg": "5N-CRA",
    "type": "CRJX",
    "note": "Cally Air, operated by ValueJet"
   },
   {
    "reg": "5N-CRB",
    "type": "CRJX",
    "note": "Cally Air, operated by ValueJet"
   },
   {
    "reg": "5N-CRC",
    "type": "CRJ9",
    "note": "Cally Air, operated by ValueJet"
   }
  ],
  "areas": [
   [
    6.6,
    3.3,
    250
   ],
   [
    9,
    7.3,
    250
   ],
   [
    4.9,
    8.3,
    200
   ],
   [
    12,
    8.5,
    160
   ],
   [
    5.6,
    -0.2,
    200
   ]
  ],
  "airports": [
   {
    "c": "LOS",
    "n": "Lagos",
    "lat": 6.5774,
    "lon": 3.3212
   },
   {
    "c": "ABV",
    "n": "Abuja",
    "lat": 9.0068,
    "lon": 7.2632
   },
   {
    "c": "PHC",
    "n": "Port Harcourt",
    "lat": 5.0155,
    "lon": 6.9496
   },
   {
    "c": "KAN",
    "n": "Kano",
    "lat": 12.0476,
    "lon": 8.5246
   },
   {
    "c": "ENU",
    "n": "Enugu",
    "lat": 6.4743,
    "lon": 7.5619
   },
   {
    "c": "QOW",
    "n": "Owerri",
    "lat": 5.4271,
    "lon": 7.206
   },
   {
    "c": "CBQ",
    "n": "Calabar",
    "lat": 4.976,
    "lon": 8.3472
   },
   {
    "c": "BNI",
    "n": "Benin City",
    "lat": 6.317,
    "lon": 5.5995
   },
   {
    "c": "JOS",
    "n": "Jos",
    "lat": 9.6398,
    "lon": 8.869
   },
   {
    "c": "YOL",
    "n": "Yola",
    "lat": 9.2575,
    "lon": 12.4304
   },
   {
    "c": "QRW",
    "n": "Warri",
    "lat": 5.5961,
    "lon": 5.8178
   },
   {
    "c": "ABB",
    "n": "Asaba",
    "lat": 6.2033,
    "lon": 6.6586
   },
   {
    "c": "ILR",
    "n": "Ilorin",
    "lat": 8.4402,
    "lon": 4.4939
   },
   {
    "c": "KAD",
    "n": "Kaduna",
    "lat": 10.696,
    "lon": 7.3201
   },
   {
    "c": "MIU",
    "n": "Maiduguri",
    "lat": 11.8553,
    "lon": 13.0809
   },
   {
    "c": "SKO",
    "n": "Sokoto",
    "lat": 12.9163,
    "lon": 5.2072
   },
   {
    "c": "QUO",
    "n": "Uyo",
    "lat": 5.0172,
    "lon": 7.9017
   },
   {
    "c": "ACC",
    "n": "Accra",
    "lat": 5.6052,
    "lon": -0.1668
   },
   {
    "c": "BJL",
    "n": "Banjul",
    "lat": 13.338,
    "lon": -16.6522
   },
   {
    "c": "COO",
    "n": "Cotonou",
    "lat": 6.3573,
    "lon": 2.3844
   },
   {
    "c": "SSG",
    "n": "Malabo",
    "lat": 3.7553,
    "lon": 8.7087
   }
  ],
  "hubs": [
   "LOS",
   "ABV",
   "PHC"
  ]
 },
 "wire": {
  "history": "/api/history?f=wire",
  "everyMin": 45,
  "keepDays": 21,
  "cap": 150,
  "firmPattern": "value\\s?jet|cally air",
  "feeds": [
   {
    "id": "firm",
    "tier": "firm",
    "label": "ValueJet",
    "q": "ValueJet OR \"Value Jet\" OR \"Cally Air\" airline",
    "days": 14,
    "must": "value\\s?jet|cally air"
   },
   {
    "id": "ng-airlines",
    "tier": "nigeria",
    "label": "Nigerian airlines",
    "q": "\"Air Peace\" OR \"Ibom Air\" OR \"Overland Airways\" OR \"United Nigeria Airlines\" OR \"Arik Air\" OR \"Nigerian airlines\"",
    "days": 7
   },
   {
    "id": "ng-regulators",
    "tier": "nigeria",
    "label": "Regulators and airports",
    "q": "NCAA Nigeria OR FAAN OR NAMA OR NSIB OR \"Minister of Aviation\" Nigeria",
    "days": 7,
    "must": "nigeri|ncaa|faan|nama|nsib|lagos|abuja|aviation"
   },
   {
    "id": "ng-fuel",
    "tier": "nigeria",
    "label": "Fuel and FX for airlines",
    "q": "\"aviation fuel\" OR \"Jet A1\" Nigeria airlines",
    "days": 7
   },
   {
    "id": "africa",
    "tier": "africa",
    "label": "Africa",
    "q": "AFRAA OR \"African airlines\" OR \"Africa aviation\" OR \"IATA Africa\"",
    "days": 7
   },
   {
    "id": "global",
    "tier": "global",
    "label": "Global",
    "q": "IATA airlines outlook OR \"jet fuel price\" OR \"Boeing 737\" OR \"Bombardier CRJ\"",
    "days": 7
   }
  ]
 },
 "schedule": {
  "checked": "2027-01-02",
  "source": "Public flight status listings, checked 2 January 2027",
  "tz": "Africa/Lagos",
  "flights": [
   {
    "f": "VK203",
    "o": "ABV",
    "d": "LOS",
    "t": [
     "06:30",
     "07:45"
    ],
    "days": "12345"
   },
   {
    "f": "VK200",
    "o": "LOS",
    "d": "ABV",
    "t": [
     "06:45",
     "08:00"
    ],
    "days": "1234567",
    "x": {
     "6": [
      "08:00",
      "09:15"
     ],
     "7": [
      "08:00",
      "09:15"
     ]
    }
   },
   {
    "f": "VK220",
    "o": "LOS",
    "d": "PHC",
    "t": [
     "07:00",
     "08:10"
    ],
    "days": "1234567",
    "x": {
     "6": [
      "08:15",
      "09:25"
     ],
     "7": [
      "08:15",
      "09:25"
     ]
    }
   },
   {
    "f": "VK260",
    "o": "LOS",
    "d": "QOW",
    "t": [
     "07:40",
     "08:50"
    ],
    "days": "1234567"
   },
   {
    "f": "VK600",
    "o": "LOS",
    "d": "CBQ",
    "t": [
     "08:00",
     "09:15"
    ],
    "days": "1234567"
   },
   {
    "f": "VK221",
    "o": "PHC",
    "d": "LOS",
    "t": [
     "08:50",
     "10:00"
    ],
    "days": "1234567",
    "x": {
     "6": [
      "13:45",
      "14:55"
     ],
     "7": [
      "13:45",
      "14:55"
     ]
    }
   },
   {
    "f": "VK201",
    "o": "ABV",
    "d": "LOS",
    "t": [
     "09:00",
     "10:15"
    ],
    "days": "1234567",
    "x": {
     "6": [
      "10:15",
      "11:30"
     ],
     "7": [
      "10:15",
      "11:30"
     ]
    }
   },
   {
    "f": "VK261",
    "o": "QOW",
    "d": "LOS",
    "t": [
     "09:30",
     "10:20"
    ],
    "days": "1234567"
   },
   {
    "f": "VK610",
    "o": "CBQ",
    "d": "ABV",
    "t": [
     "09:55",
     "11:10"
    ],
    "days": "1234567"
   },
   {
    "f": "VK670",
    "o": "LOS",
    "d": "BNI",
    "t": [
     "10:45",
     "11:45"
    ],
    "days": "1234567"
   },
   {
    "f": "VK206",
    "o": "LOS",
    "d": "ABV",
    "t": [
     "10:55",
     "12:10"
    ],
    "days": "1234567",
    "x": {
     "6": [
      "11:40",
      "12:55"
     ],
     "7": [
      "11:40",
      "12:55"
     ]
    }
   },
   {
    "f": "VK222",
    "o": "LOS",
    "d": "PHC",
    "t": [
     "11:10",
     "12:25"
    ],
    "days": "1234567"
   },
   {
    "f": "VK324",
    "o": "ABV",
    "d": "PHC",
    "t": [
     "10:55",
     "12:05"
    ],
    "days": "1234567",
    "x": {
     "6": [
      "11:55",
      "13:05"
     ],
     "7": [
      "11:55",
      "13:05"
     ]
    }
   },
   {
    "f": "VK650",
    "o": "ABV",
    "d": "QOW",
    "t": [
     "11:50",
     "13:00"
    ],
    "days": "1234567"
   },
   {
    "f": "VK207",
    "o": "ABV",
    "d": "LOS",
    "t": [
     "12:50",
     "14:05"
    ],
    "days": "1234567",
    "x": {
     "6": [
      "13:35",
      "14:50"
     ],
     "7": [
      "13:35",
      "14:50"
     ]
    }
   },
   {
    "f": "VK223",
    "o": "PHC",
    "d": "LOS",
    "t": [
     "13:25",
     "14:35"
    ],
    "days": "1234567"
   },
   {
    "f": "VK321",
    "o": "PHC",
    "d": "ABV",
    "t": [
     "12:45",
     "13:55"
    ],
    "days": "1234567",
    "x": {
     "6": [
      "10:05",
      "11:15"
     ],
     "7": [
      "10:05",
      "11:15"
     ]
    }
   },
   {
    "f": "VK671",
    "o": "BNI",
    "d": "LOS",
    "t": [
     "12:25",
     "13:25"
    ],
    "days": "1234567",
    "x": {
     "7": [
      "12:15",
      "13:05"
     ]
    }
   },
   {
    "f": "VK651",
    "o": "QOW",
    "d": "ABV",
    "t": [
     "13:40",
     "14:50"
    ],
    "days": "1234567"
   },
   {
    "f": "VK216",
    "o": "LOS",
    "d": "ABV",
    "t": [
     "14:05",
     "15:20"
    ],
    "days": "12345"
   },
   {
    "f": "VK226",
    "o": "LOS",
    "d": "PHC",
    "t": [
     "15:15",
     "16:25"
    ],
    "days": "1234567"
   },
   {
    "f": "VK611",
    "o": "ABV",
    "d": "CBQ",
    "t": [
     "15:30",
     "16:45"
    ],
    "days": "1234567"
   },
   {
    "f": "VK214",
    "o": "LOS",
    "d": "ABV",
    "t": [
     "16:00",
     "17:15"
    ],
    "days": "1234567"
   },
   {
    "f": "VK217",
    "o": "ABV",
    "d": "LOS",
    "t": [
     "16:00",
     "17:15"
    ],
    "days": "12345"
   },
   {
    "f": "VK227",
    "o": "PHC",
    "d": "LOS",
    "t": [
     "17:05",
     "18:15"
    ],
    "days": "1234567"
   },
   {
    "f": "VK601",
    "o": "CBQ",
    "d": "LOS",
    "t": [
     "17:25",
     "18:40"
    ],
    "days": "1234567"
   },
   {
    "f": "VK215",
    "o": "ABV",
    "d": "LOS",
    "t": [
     "17:55",
     "19:10"
    ],
    "days": "1234567"
   },
   {
    "f": "VK218",
    "o": "LOS",
    "d": "ABV",
    "t": [
     "18:00",
     "19:15"
    ],
    "days": "12347"
   },
   {
    "f": "VK252",
    "o": "LOS",
    "d": "JOS",
    "t": [
     "07:30",
     "08:50"
    ],
    "days": "1357"
   },
   {
    "f": "VK672",
    "o": "LOS",
    "d": "BNI",
    "t": [
     "07:20",
     "08:20"
    ],
    "days": "234567"
   },
   {
    "f": "VK673",
    "o": "BNI",
    "d": "LOS",
    "t": [
     "08:50",
     "09:50"
    ],
    "days": "234567"
   },
   {
    "f": "VK602",
    "o": "LOS",
    "d": "CBQ",
    "t": [
     "09:00",
     "10:15"
    ],
    "days": "123467"
   },
   {
    "f": "VK355",
    "o": "JOS",
    "d": "ABV",
    "t": [
     "09:50",
     "10:35"
    ],
    "days": "1357"
   },
   {
    "f": "VK280",
    "o": "LOS",
    "d": "ABB",
    "t": [
     "10:30",
     "11:30"
    ],
    "days": "1234567"
   },
   {
    "f": "VK612",
    "o": "CBQ",
    "d": "ABV",
    "t": [
     "10:55",
     "12:10"
    ],
    "days": "123467"
   },
   {
    "f": "VK354",
    "o": "ABV",
    "d": "JOS",
    "t": [
     "11:15",
     "12:00"
    ],
    "days": "1357"
   },
   {
    "f": "VK381",
    "o": "ABB",
    "d": "ABV",
    "t": [
     "12:10",
     "13:10"
    ],
    "days": "1234567"
   },
   {
    "f": "VK253",
    "o": "JOS",
    "d": "LOS",
    "t": [
     "12:40",
     "14:00"
    ],
    "days": "1357"
   },
   {
    "f": "VK380",
    "o": "ABV",
    "d": "ABB",
    "t": [
     "13:50",
     "14:50"
    ],
    "days": "1234567"
   },
   {
    "f": "VK281",
    "o": "ABB",
    "d": "LOS",
    "t": [
     "15:30",
     "16:30"
    ],
    "days": "1234567"
   },
   {
    "f": "VK264",
    "o": "LOS",
    "d": "QOW",
    "t": [
     "16:30",
     "17:30"
    ],
    "days": "12347"
   },
   {
    "f": "VK110",
    "o": "LOS",
    "d": "ACC",
    "t": [
     "08:00",
     "09:00"
    ],
    "days": "247"
   },
   {
    "f": "VK110",
    "o": "ACC",
    "d": "BJL",
    "t": [
     "10:00",
     "13:00"
    ],
    "days": "247"
   },
   {
    "f": "VK111",
    "o": "BJL",
    "d": "ACC",
    "t": [
     "15:00",
     "18:00"
    ],
    "days": "247"
   },
   {
    "f": "VK111",
    "o": "ACC",
    "d": "LOS",
    "t": [
     "19:00",
     "20:00"
    ],
    "days": "247"
   },
   {
    "f": "VK212",
    "o": "LOS",
    "d": "ABV",
    "t": [
     "18:55",
     "20:10"
    ],
    "days": "457"
   },
   {
    "f": "VK213",
    "o": "ABV",
    "d": "LOS",
    "t": [
     "20:50",
     "22:05"
    ],
    "days": "457"
   },
   {
    "f": "VK262",
    "o": "LOS",
    "d": "QOW",
    "t": [
     "15:15",
     "16:25"
    ],
    "days": "13567"
   },
   {
    "f": "VK263",
    "o": "QOW",
    "d": "LOS",
    "t": [
     "17:05",
     "18:15"
    ],
    "days": "13567"
   },
   {
    "f": "VK265",
    "o": "QOW",
    "d": "LOS",
    "t": [
     "18:10",
     "19:10"
    ],
    "days": "12347"
   },
   {
    "f": "VK603",
    "o": "CBQ",
    "d": "LOS",
    "t": [
     "14:40",
     "15:50"
    ],
    "days": "123467"
   },
   {
    "f": "VK613",
    "o": "ABV",
    "d": "CBQ",
    "t": [
     "12:50",
     "14:00"
    ],
    "days": "123467"
   }
  ]
 }
};
