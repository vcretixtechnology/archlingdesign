// Text and photo lists of both studios, as they were before the admin panel was connected.
// The site shows the version saved in the admin panel (admin.html) and uses this one only if Supabase cannot be reached.
// The contact details also stand in the head of index.html and eniyan.html, for Google: change them there too.
const CONTENT = {
  "layout": 2,
  "cloudFrom": 94,
  "next": 94,
  "PEOPLE": {
    "eniyan": {
      "name": "Ar. Eniyan",
      "role": "Architect and Co-founder",
      "square": "images/people/eniyan-square.jpg"
    },
    "sreedevi": {
      "name": "Ar. SreeDevi",
      "role": "Architect and Co-founder",
      "square": "images/people/sreedevi-square.jpg"
    },
    "nivetha": {
      "name": "Ar. Nivetha",
      "role": "Architect",
      "square": "images/people/nivetha-square.jpg"
    }
  },
  "STUDIOS": {
    "archlings": {
      "cover": 1,
      "name": "Archlings Design Studio",
      "word": "Archlings",
      "page": "index.html",
      "email": "info@archlingsdesignstudio.in",
      "architect": "sreedevi",
      "phone": "+91 91235 76618",
      "instagram": "archlings_design_studio",
      "address": "",
      "location": "Medavakkam, Chennai",
      "field": "Interior design",
      "listTitle": "Design Projects",
      "home": [
        [37, 1, 91, 5, 58, 90],
        [89, 88, 87]
      ],
      "tiles": [
        [48, 0, 0, 240.4, 360.6],
        [64, 250.4, 0, 311.5, 175.3],
        [1, 250.4, 185.3, 311.5, 175.3],
        [65, 0, 370.6, 275.7, 367.5],
        [37, 285.7, 370.6, 276.3, 184.2],
        [91, 285.7, 564.8, 276.3, 173.3],
        [43, 571.9, 0, 335.8, 503.7],
        [0, 917.7, 0, 362.3, 203.9],
        [92, 917.7, 213.9, 362.3, 289.8],
        [67, 571.9, 513.7, 299.2, 224.4],
        [5, 881.2, 513.7, 398.8, 224.4]
      ],
      "projects": [
        [
          "Living Room in Oak",
          "Residence",
          [1, 0, 2, 3, 4, 5],
          {}
        ],
        [
          "Dove Dental Clinic",
          "Clinic interior",
          [37, 58, 40, 43, 48, 51],
          {
            "Location": "Manapakkam"
          }
        ],
        [
          "Colour Living",
          "Residence concept",
          [92, 90, 91],
          {}
        ],
        [
          "Brick Screen Residence",
          "Residence interior",
          [65, 67, 69, 75],
          {}
        ],
        [
          "Story Wall",
          "Wall art",
          [64, 93],
          {
            "Year": "2022"
          }
        ]
      ],
      "sketches": [
        [
          "Yercaud Resort",
          "Site plan",
          [6, 7, 9],
          {
            "Location": "Yercaud"
          }
        ],
        [
          "Ashok’s Residence",
          "House front",
          [12, 13],
          {}
        ],
        [
          "Home Interior Concept",
          "Concept boards",
          [14, 15, 17, 19, 20, 21, 23, 24, 25, 26, 27],
          {}
        ],
        [
          "Sparrow Birdhouse",
          "Product design",
          [28, 29, 30, 31, 32],
          {}
        ],
        [
          "House Front Sketches",
          "House fronts",
          [33, 35, 36, 38, 39, 41],
          {}
        ],
        [
          "Garden and Gate",
          "Outdoor design",
          [42, 44],
          {}
        ],
        [
          "Aerial Views",
          "Illustrations",
          [45, 46],
          {}
        ]
      ],
      "sketchTiles": [
        [30, 0, 0, 287.4, 359.3],
        [28, 297.4, 0, 287.4, 359.3],
        [6, 0, 369.3, 238.1, 336.8],
        [12, 248.1, 369.3, 336.8, 336.8],
        [46, 0, 716, 584.8, 584.8],
        [38, 0, 1310.9, 295.9, 394.6],
        [21, 305.9, 1310.9, 278.9, 394.6],
        [26, 0, 1715.4, 287.4, 406.6],
        [7, 297.4, 1715.4, 287.4, 406.6],
        [45, 0, 2132, 287.4, 287.4],
        [39, 297.4, 2132, 287.4, 287.4],
        [36, 0, 2429.4, 287.4, 406.6],
        [27, 297.4, 2429.4, 287.4, 406.6],
        [17, 0, 2846, 287.4, 406.6],
        [9, 297.4, 2846, 287.4, 406.6],
        [41, 594.8, 0, 395.6, 395.6],
        [25, 1000.4, 0, 279.6, 395.6],
        [42, 594.8, 405.6, 300, 250.3],
        [35, 594.8, 665.8, 300, 270.4],
        [19, 904.9, 405.6, 375.1, 530.7],
        [29, 594.8, 946.3, 358.4, 448.1],
        [23, 963.3, 946.3, 316.7, 448.1],
        [33, 594.8, 1404.3, 427.3, 309.8],
        [32, 1032.1, 1404.3, 247.9, 309.8],
        [20, 594.8, 1724.1, 428.4, 606],
        [14, 1033.2, 1724.1, 246.8, 349.2],
        [13, 1033.2, 2083.3, 246.8, 246.8],
        [44, 594.8, 2340.1, 335.2, 424.9],
        [31, 940.1, 2340.1, 339.9, 424.9],
        [15, 594.8, 2775.1, 337.6, 477.6],
        [24, 942.4, 2775.1, 337.6, 477.6]
      ]
    },
    "eniyan": {
      "cover": 8,
      "name": "Eniyan Architects",
      "word": "Eniyan",
      "page": "eniyan.html",
      "email": "info@archlingsdesignstudio.in",
      "architect": "eniyan",
      "phone": "+91 76393 64410",
      "instagram": "archlings_design_studio",
      "address": "",
      "location": "Medavakkam, Chennai",
      "field": "Architecture",
      "listTitle": "Executed Projects",
      "home": [
        [18, 79, 71],
        [8, 16, 10],
        [72, 80, 22]
      ],
      "tiles": [
        [71, 0, 0, 273.5, 364.6],
        [10, 283.5, 0, 315.1, 177.3],
        [16, 283.5, 187.3, 315.1, 177.3],
        [22, 0, 374.6, 303.8, 379.7],
        [72, 313.8, 374.6, 284.8, 379.7],
        [55, 608.6, 0, 238.2, 238.2],
        [79, 856.7, 0, 423.3, 238.2],
        [8, 608.6, 248.2, 248, 310],
        [34, 866.6, 248.2, 413.4, 310],
        [80, 608.6, 568.2, 330.7, 186.1],
        [11, 949.3, 568.2, 330.7, 186.1]
      ],
      "projects": [
        [
          "Terracotta Screen House",
          "Residence",
          [8, 22, 18],
          {}
        ],
        [
          "Brick Screen Residence",
          "Residence",
          [72, 71],
          {}
        ],
        [
          "White Courtyard House",
          "Residence",
          [16, 11],
          {}
        ],
        [
          "Timber Facade",
          "Residence",
          [79, 80],
          {}
        ],
        [
          "Tiled Roof Building",
          "Traditional facade",
          [10],
          {
            "Year": "2022"
          }
        ],
        [
          "Dove Dental Frontage",
          "Commercial entrance",
          [34, 55],
          {
            "Location": "Manapakkam"
          }
        ]
      ]
    }
  },
  "SIZE": {
    "0": [2200, 1238],
    "1": [2200, 1238],
    "2": [2200, 1238],
    "3": [2200, 1238],
    "4": [2200, 1238],
    "5": [2200, 1238],
    "6": [1131, 1600],
    "7": [1131, 1600],
    "8": [1080, 1350],
    "9": [1131, 1600],
    "10": [2200, 1238],
    "11": [2200, 1238],
    "12": [1080, 1080],
    "13": [1080, 1080],
    "14": [1131, 1600],
    "15": [1131, 1600],
    "16": [2200, 1238],
    "17": [1131, 1600],
    "18": [2200, 2750],
    "19": [1131, 1600],
    "20": [1131, 1600],
    "21": [1131, 1600],
    "22": [2200, 2750],
    "23": [1131, 1600],
    "24": [1131, 1600],
    "25": [1131, 1600],
    "26": [1131, 1600],
    "27": [1131, 1600],
    "28": [1280, 1600],
    "29": [1280, 1600],
    "30": [1280, 1600],
    "31": [1280, 1600],
    "32": [1280, 1600],
    "33": [1131, 820],
    "34": [2200, 1650],
    "35": [1115, 1005],
    "36": [1131, 1600],
    "37": [2200, 1467],
    "38": [1200, 1600],
    "39": [1080, 1080],
    "40": [2200, 1467],
    "41": [1080, 1080],
    "42": [1115, 930],
    "43": [2200, 3300],
    "44": [994, 1260],
    "45": [1080, 1080],
    "46": [1600, 1600],
    "48": [2200, 3300],
    "51": [2200, 1467],
    "55": [2200, 2200],
    "58": [2200, 1467],
    "64": [2200, 1238],
    "65": [2200, 2933],
    "67": [2200, 1650],
    "69": [2200, 1650],
    "71": [2200, 2933],
    "72": [2200, 2933],
    "75": [2200, 1650],
    "79": [2200, 1238],
    "80": [2200, 1238],
    "87": [649, 643],
    "88": [1128, 1596],
    "89": [1131, 1599],
    "90": [2118, 1374],
    "91": [2124, 1332],
    "92": [2100, 1680],
    "93": [2200, 2200]
  },
  "INFO": {
    "0": [
      "Window seat and foyer",
      "A built-in bench runs under the window and ends at the foyer, where a fluted wall and framed print face the main door.",
      [
        "Built-in bench with coral cushion",
        "Wood wall shelves",
        "Patterned foyer floor"
      ],
      "3d"
    ],
    "1": [
      "Living room",
      "Seating for a family and guests, arranged around a round table and facing the TV wall. Tall curtains and a long ceiling light draw the eye to the wood panel.",
      [
        "Carved wood wall panel",
        "Floating TV unit",
        "Cove and linear lighting"
      ],
      "3d"
    ],
    "2": [
      "Seating and TV wall",
      "Coral and off-white chairs share one round table. The wood panel gives the plain wall a warm centre.",
      [
        "Wood-framed armchairs",
        "Marble-look table top",
        "Louvred windows"
      ],
      "3d"
    ],
    "3": [
      "TV wall",
      "The TV sits half on the carved panel and half on the plain wall, above a slim drawer unit that keeps the floor clear.",
      [
        "Carved wood panel",
        "Wall-hung drawers",
        "Bench along the window"
      ],
      "3d"
    ],
    "4": [
      "Bench wall",
      "One long bench gives extra seating without extra furniture. Beyond it are the foyer mural and the arched way to the dining room.",
      [
        "Full-length bench",
        "Floral line mural",
        "Wood-lined arch"
      ],
      "3d"
    ],
    "5": [
      "Sofa corner",
      "A coral sofa against a textured grey wall, with a round artwork above it and the dining room seen through the arch.",
      [
        "Textured wall finish",
        "Round wall art",
        "Wood-lined arch"
      ],
      "3d"
    ],
    "6": [
      "Site plan, option 1",
      "Two home stays face each other across the ponds, with an infinity pool between them and the rocks behind. A walk-over bridge leads in from the path.",
      [
        "Infinity pool and two ponds",
        "Walk-over bridge between the home stays",
        "Admin, restaurant and parking near the entrance"
      ],
      "drawing"
    ],
    "7": [
      "Site plan, option 2",
      "Two round home stays with spiral roofs stand among the ponds. The path runs past them to a fire camp beside the rocks.",
      [
        "Spiral roofs on both home stays",
        "Small bridges over the ponds",
        "Green house dining and gazebos"
      ],
      "drawing"
    ],
    "8": [
      "Front elevation",
      "A white frame holds a full-height terracotta screen at the centre of the house, with blue railings and gates on both sides.",
      [
        "Terracotta screen",
        "Blue metal railings",
        "Open stair to the terrace"
      ],
      "3d"
    ],
    "9": [
      "Option 2 without the roofs",
      "The same plan with the roofs taken off, to show the three curved walls that divide each round home stay.",
      [
        "Three curved walls in each home stay",
        "Decks around the round plans",
        "Swing, statue and gazebos in the garden"
      ],
      "drawing"
    ],
    "10": [
      "Revitalised family house",
      "A pre-independence house built by the client's great-grandfather, revitalised in 2022. Curved wood slats close the front under a two-tier tiled roof.",
      [
        "Two-tier tiled roof",
        "Curved wood slat front",
        "Carved roof edge"
      ],
      "photo"
    ],
    "11": [
      "Front elevation",
      "The balcony, the patterned wall and the entrance each have their own part of the front, tied together by one long roof line.",
      [
        "Glass balcony",
        "Dark vertical fins",
        "Long roof overhang"
      ],
      "3d"
    ],
    "12": [
      "House front, option 1",
      "A thick white frame marks the middle of the house, with vertical timber slats on one side and planters on every level.",
      [
        "White frame with timber slats",
        "Planters on the balconies and front wall",
        "Tall plants beside the entrance"
      ],
      "drawing"
    ],
    "13": [
      "House front, option 2",
      "The same front with a slimmer double frame. White slabs mark each floor, and the timber moves to a tall panel beside the frame.",
      [
        "Double frame at the centre",
        "White slabs over the balcony and entrance",
        "Tall timber panels and planters"
      ],
      "drawing"
    ],
    "14": [
      "Foyer feature wall",
      "Two ideas for the wall that greets visitors: timber panelling that runs up onto the ceiling, or a round grey panel with brass birds.",
      [
        "Timber panelling with strip lighting",
        "Ledge with key holder",
        "Metal or brass wall art"
      ],
      "drawing"
    ],
    "15": [
      "Living room: TV and pooja walls",
      "The TV wall has grey panelling with brass or copper strips. The pooja unit sits on a yellow textured wall with wooden ledges on both sides.",
      [
        "Panelled TV wall with slim wall lights",
        "Pooja unit on a yellow textured wall",
        "Wooden storage and ledges"
      ],
      "drawing"
    ],
    "16": [
      "Street view",
      "White walls with cut-out patterns sit over a stone and green ground floor. A bench along the front faces the street.",
      [
        "Patterned cut-out wall",
        "Stone-finish entrance wall",
        "Street-side bench"
      ],
      "3d"
    ],
    "17": [
      "Living room: seating",
      "A blue sofa in front of a sheer curtain, with a swing against timber panelling and spot lights on the wall art.",
      [
        "Blue sofa and wooden swing",
        "Timber wall panelling",
        "Spot lights over the wall art"
      ],
      "drawing"
    ],
    "18": [
      "Gate and screen",
      "Some blocks in the screen push forward and some sit back, so the shadow changes through the day.",
      [
        "Patterned terracotta blocks",
        "Slatted metal gate",
        "Planting at the base"
      ],
      "3d"
    ],
    "19": [
      "Dining room: breakfast counter",
      "Two versions of a breakfast counter between the dining room and kitchen: blue with a hanging plant shelf, or fluted wood with green stools.",
      [
        "Counter with bar stools",
        "Hanging plant shelf or hanging lights",
        "Lit wall niches"
      ],
      "drawing"
    ],
    "20": [
      "Dining balcony",
      "Two ideas for the balcony next to the dining room: a Buddha statue on a grey wall above a planter, or wooden ledges filled with plants.",
      [
        "Hanging plants and wooden planter",
        "Wood and pebble floor, or Moroccan tiles",
        "Glass or wood-topped handrail"
      ],
      "drawing"
    ],
    "21": [
      "Kitchen",
      "The kitchen wall in two colour schemes, green or blue, each with wood cabinets, and an oven unit on the opposite side.",
      [
        "Green or blue cabinets with wood",
        "Breakfast ledge with a high stool",
        "Wall-mounted oven unit"
      ],
      "drawing"
    ],
    "22": [
      "Balcony",
      "Seen from below, the balcony and terrace step back above the screen, and white louvres shade the upper floor.",
      [
        "Stepped balconies",
        "White louvres",
        "Terracotta band"
      ],
      "3d"
    ],
    "23": [
      "Study room",
      "Plan, wall views and chosen finishes for a compact study: an L-shaped desk under overhead cabinets, with a full-height cupboard in the corner.",
      [
        "Grey, blue-grey and wood colour scheme",
        "Fabric pinboard and wall panelling",
        "Full-height cupboard and desk drawers"
      ],
      "drawing"
    ],
    "24": [
      "Master bedroom",
      "Three wall views of the bedroom: the bed against a terracotta panel, a desk between the wardrobes, and a window seat under a blue blind.",
      [
        "Terracotta back panelling",
        "Window seat between the wardrobes",
        "Hanging lights and open shelves"
      ],
      "drawing"
    ],
    "25": [
      "Master bathroom",
      "Grey walls with a deep blue panel behind the WC, a round black-rimmed mirror and matte black fittings.",
      [
        "Glass partition for the shower",
        "Wooden washbasin counter",
        "Lit wall mural with a ledge"
      ],
      "drawing"
    ],
    "26": [
      "Kid’s bedroom",
      "A bunk bed with a pull-out bed below, a study desk beside it, and a wardrobe in cream, mint green and wood.",
      [
        "Bunk bed with pull-out bed",
        "Study desk with overhead cabinet",
        "Mountain wall painting"
      ],
      "drawing"
    ],
    "27": [
      "Kid’s bathroom",
      "Terracotta wall tiles in the shower and terrazzo on the floor and walls, with an oval black-rimmed mirror.",
      [
        "Terracotta wall tiles",
        "Terrazzo flooring and wall tiles",
        "Matte black fittings and hanging lights"
      ],
      "drawing"
    ],
    "28": [
      "Jharokha birdhouse",
      "A birdhouse for the Indian house sparrow, shaped like a jharokha, the carved balcony window of classical Indian architecture.",
      [
        "Inspired by Patwon ki Haveli",
        "For a balcony or an entrance porch",
        "Ornamental as well as functional"
      ],
      "drawing"
    ],
    "29": [
      "Jharokha birdhouse: details",
      "Elevation, section and plan with sizes and materials. The front opens on a hinge, so the birdhouse can be cleaned.",
      [
        "Untreated cedar wood",
        "1.5 inch entrance hole facing away from the sun",
        "Ventilation and drainage holes"
      ],
      "drawing"
    ],
    "30": [
      "Leaf birdhouse",
      "A birdhouse made from a piece of bamboo under a leaf-shaped roof, fixed to a cedar wood plank.",
      [
        "Bamboo body",
        "Leaf roof of green bamboo strips",
        "Cedar wood plank"
      ],
      "drawing"
    ],
    "31": [
      "Leaf birdhouse: concept",
      "How the idea grew from nature: a leaf becomes a woven bamboo roof, and a cut bamboo stem becomes the house.",
      [
        "Natural shapes and materials",
        "Woven bamboo strips for the roof",
        "The bamboo node forms the base"
      ],
      "drawing"
    ],
    "32": [
      "Leaf birdhouse: details",
      "Front and top views with two sections, showing how the roof, bamboo body and plank fit together.",
      [
        "Roof opens on a hinge",
        "Deep overhang keeps the rain out",
        "Ventilation and drainage holes"
      ],
      "drawing"
    ],
    "33": [
      "Stone and timber house",
      "Wide timber-coloured roofs over a grey stone wall, with a glass balcony and a planted entrance.",
      [
        "Grey stone wall with a long window",
        "Wide overhanging roofs",
        "Glass balcony and planters"
      ],
      "drawing"
    ],
    "34": [
      "Entrance",
      "A black signboard and a clear glass front make the clinic easy to spot and open to the street.",
      [
        "Black signboard with white lettering",
        "Full-height glass",
        "Steps with a slim handrail"
      ],
      "photo"
    ],
    "35": [
      "Curved brick house",
      "A brick wall that curves into the balcony, with a large round opening beside the entrance.",
      [
        "Curved brick wall",
        "Round opening with a seat",
        "Balcony with a hanging swing"
      ],
      "drawing"
    ],
    "36": [
      "Round window house",
      "A brick upper floor with a large round window, beside a tall grey wall with an arched window and planter.",
      [
        "Round window in a brick wall",
        "Arched window with a planter",
        "Screen of slim vertical posts"
      ],
      "drawing"
    ],
    "37": [
      "Waiting area",
      "A blue sofa and low table for patients. The soft blue shape on the wall carries gold rings marked body, mind and soul, ending in a smile.",
      [
        "Blue wall and ceiling shape",
        "Gold ring wall art",
        "Grey pinstripe wall"
      ],
      "photo"
    ],
    "38": [
      "Timber line house",
      "A light line drawing of a narrow house, with timber slats around the entrance and balconies.",
      [
        "Vertical timber slats at the entrance",
        "Balcony with planting",
        "House number on the gate post"
      ],
      "drawing"
    ],
    "39": [
      "Green frame house",
      "A tall white frame with hanging plants separates the two parts of the house.",
      [
        "White frame with hanging plants",
        "Timber-lined walls",
        "Tall glass openings"
      ],
      "drawing"
    ],
    "40": [
      "Corridor",
      "Frosted glass gives the treatment rooms privacy and still lets light through to the corridor.",
      [
        "Frosted glass partitions",
        "Blue ceiling with linear light",
        "Wall niche shelf"
      ],
      "photo"
    ],
    "41": [
      "Floating frame house",
      "A large white frame projects from the upper floor and holds a planted balcony.",
      [
        "Projecting balcony frame",
        "Vertical timber slats",
        "Planters on every level"
      ],
      "drawing"
    ],
    "42": [
      "Garden path",
      "A sketch over the house plan: a curved path runs through planting and around a seating area beside the verandah.",
      [
        "Curved path",
        "Planted edges and round tree beds",
        "Seating beside the verandah"
      ],
      "drawing"
    ],
    "43": [
      "Consultation room wall",
      "Layered arches in dusty pink, lit by a slim hanging lamp, beside the clinic name on pale green.",
      [
        "Raised arch panel",
        "Brass-tone hanging lamp",
        "Raised lettering"
      ],
      "photo"
    ],
    "44": [
      "Entrance gate",
      "An 8 foot wide wooden gate between two pillars, with flowering creepers over the top.",
      [
        "Three wooden panels",
        "Pillars on both sides",
        "Flowering creepers above"
      ],
      "drawing"
    ],
    "45": [
      "Fields and river",
      "Fields, roads and a river seen from above.",
      [
        "Aerial view",
        "Ploughed fields",
        "River with trees along it"
      ],
      "drawing"
    ],
    "46": [
      "Courtyard and trees",
      "Buildings around a green court seen from above, half hidden by the trees.",
      [
        "Aerial view",
        "Large tree canopy",
        "People crossing the court"
      ],
      "drawing"
    ],
    "48": [
      "Doctor's desk",
      "The pink arch wall stands behind the desk, with daylight coming in from the side window.",
      [
        "Wood-top desk with plum base",
        "Side storage under the window",
        "Pink arch feature wall"
      ],
      "photo"
    ],
    "51": [
      "Treatment room",
      "Everything the dentist needs sits along one wall, in grey and pink cabinets, so the floor around the chair stays open.",
      [
        "Full-height storage",
        "Grey and pink cabinets",
        "Frosted sliding glass"
      ],
      "photo"
    ],
    "55": [
      "Street view",
      "The dark sign runs across the full width and ends in a tooth symbol that projects over the street.",
      [
        "Full-width signboard",
        "Projecting tooth symbol",
        "Blue-tinted glass door"
      ],
      "photo"
    ],
    "58": [
      "Reception",
      "The blue reception desk faces a quiet striped wall. The clinic's treatments are listed along the slope of the staircase.",
      [
        "Curved blue desk",
        "Striped wall panelling",
        "Lettering under the stair"
      ],
      "photo"
    ],
    "64": [
      "Warli art band",
      "The family's story, from 1925 onwards, runs around the room as a band of white Warli figures on a terracotta base.",
      [
        "Art by Ar. SreeDevi Kannan",
        "Painted with stencils",
        "Terracotta base colour"
      ],
      "photo"
    ],
    "65": [
      "Entrance",
      "A herringbone wood door opens beside a patterned metal grille, so the entrance gets light and air even when it is closed.",
      [
        "Herringbone wood door",
        "Patterned metal grille",
        "Blue window frames"
      ],
      "photo"
    ],
    "67": [
      "Dining",
      "A solid wood table with a bench on one side and cane-back chairs on the other, set beside a full-height curtained window.",
      [
        "Wood table and bench",
        "Cane-back chairs",
        "Large grey floor tiles"
      ],
      "photo"
    ],
    "69": [
      "Living room sofa",
      "A soft green sofa with angled wood arms. Two layers of curtain control the daylight.",
      [
        "Wood-armed sofa",
        "Sheer and heavy curtains",
        "Wood bench"
      ],
      "photo"
    ],
    "71": [
      "Brick screen by day",
      "The open pattern lets in air and soft light and still keeps the porch private from the street.",
      [
        "Terracotta screen blocks",
        "Natural air flow",
        "Open beams above"
      ],
      "photo"
    ],
    "72": [
      "Brick screen at night",
      "Lit from above, the terracotta screen becomes the main feature of the entrance porch.",
      [
        "Terracotta screen blocks",
        "Spotlights from above",
        "Potted plants"
      ],
      "photo"
    ],
    "75": [
      "Bedroom",
      "A green curve painted behind the bed takes the place of a headboard wall, with a small brass reading light.",
      [
        "Green painted curve",
        "Brass reading light",
        "Wood bed"
      ],
      "photo"
    ],
    "79": [
      "Front elevation",
      "A curved brick wall wraps the upper floor above a plain, light ground floor with a planted edge.",
      [
        "Curved brick wall",
        "Thin roof overhangs",
        "Patterned entrance screen"
      ],
      "3d"
    ],
    "80": [
      "Side view",
      "From the corner, the brick curve turns towards the balcony, and the roof follows the same line.",
      [
        "Curved brick wall",
        "Rounded terrace railing",
        "Brick entrance pier"
      ],
      "3d"
    ],
    "87": [
      "House front sketch",
      "A hand-drawn street view of a house: a white frame with timber slats at the centre, and planted balconies on both sides.",
      [
        "White frame with timber slats",
        "Planters on the balconies and front wall",
        "Slatted gate"
      ],
      "drawing"
    ],
    "88": [
      "Study Room",
      "Plan, wall views and chosen finishes for a compact study: an L-shaped desk under overhead cabinets, with a full-height cupboard in the corner.",
      [
        "Grey, blue-grey and wood colour scheme",
        "Fabric pinboard and fluted wall panelling",
        "Full-height cupboard and desk drawers"
      ],
      "drawing"
    ],
    "89": [
      "Residence at Chennai",
      "The front and east elevations, with a balcony plan and two sections that show how far each surface steps forward.",
      [
        "Timber-slat balcony fronts",
        "Planters with storage below",
        "Tall framed window on the east side"
      ],
      "drawing"
    ],
    "90": [
      "Living room",
      "Yellow, blue and wood tones in one room: a navy sofa and armchair on a patterned rug, with prints above.",
      [
        "Yellow wall and floor",
        "Navy seating",
        "Framed prints"
      ],
      "3d"
    ],
    "91": [
      "Sofa and screen wall",
      "A slatted wood screen with a round opening frames a seated Buddha, next to a red arched niche.",
      [
        "Slatted wood screen",
        "Red arched niche",
        "Dark wood pillars"
      ],
      "3d"
    ],
    "92": [
      "TV wall",
      "A bright yellow wall with a green shuttered window, wood shelves and a low cane-front unit below the TV.",
      [
        "Yellow feature wall",
        "Green louvred window",
        "Cane-front storage"
      ],
      "3d"
    ],
    "93": [
      "How it was made",
      "The story was drawn as Warli art, printed to stencils, and then painted on the wall on site.",
      [
        "Drawn by Ar. SreeDevi Kannan",
        "Printed stencils",
        "Painted on site in 2022"
      ],
      "photo"
    ]
  }
}
