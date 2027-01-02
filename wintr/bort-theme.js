// Bort theme settings for the hosted analysis site (analysis.bortmc.de).
// Generated from board_manifest.json / piece_manifest.json + PIECE_METRICS;
// regenerate with the repo's tooling rather than editing by hand.
// Guarded: runs only on the public https/http site, never in the desktop
// client's loopback review server or the browser-extension iframe (those
// already pass board/piece/pscale/pmetrics in the URL fragment).
(function () {
  var proto = location.protocol;
  if (proto !== 'https:' && proto !== 'http:') { return; }
  var host = location.hostname;
  if (host === '127.0.0.1' || host === 'localhost' || host === '::1') { return; }

  var DATA = {"boards":[{"k":"2025_freestyle_chess_gst","n":"2025 Freestyle Chess GST"},{"k":"8_bit","n":"8-Bit"},{"k":"alien","n":"Alien"},{"k":"american_football","n":"American Football"},{"k":"back_to_school","n":"Back To School"},{"k":"band_class","n":"Band Class"},{"k":"ohdxn","n":"Band Class (2)"},{"k":"baseball","n":"Baseball"},{"k":"bases","n":"Bases"},{"k":"bbq","n":"Bbq"},{"k":"bcc_2024","n":"BCC 2024"},{"k":"bcc_2026","n":"BCC 2026"},{"k":"biel_masters_and_biel_challengers","n":"Biel Masters And Biel Challengers"},{"k":"blitzchamps_maryland","n":"Blitzchamps Maryland"},{"k":"4fs27","n":"Blue"},{"k":"blue_new","n":"Blue New"},{"k":"brilliancy","n":"Brilliancy"},{"k":"brown","n":"Brown"},{"k":"bubblegum","n":"Bubblegum"},{"k":"burled_wood","n":"Burled Wood"},{"k":"cct_2024","n":"Cct 2024"},{"k":"cct_finals_2023","n":"Cct Finals 2023"},{"k":"checkers","n":"Checkers"},{"k":"chess_the_musical","n":"Chess The Musical"},{"k":"my2xa","n":"Chess The Musical (2)"},{"k":"chessboart","n":"Chessboart"},{"k":"chessboart 2","n":"Chessboart 2"},{"k":"christmas","n":"Christmas"},{"k":"christmas_alt","n":"Christmas Alt"},{"k":"circus","n":"Circus"},{"k":"clash_of_clans","n":"Clash Of Clans"},{"k":"clash_royale","n":"Clash Royale"},{"k":"collegiate_chess_league_fall","n":"Collegiate Chess League Fall"},{"k":"collegiate_chess_league_spring","n":"Collegiate Chess League Spring"},{"k":"community_chess960_championship","n":"Community Chess960 Championship"},{"k":"cryptids","n":"Cryptids"},{"k":"cs_blueprint","n":"Cs Blueprint"},{"k":"cs_bubblegum","n":"Cs Bubblegum"},{"k":"cs_chalkboard","n":"Cs Chalkboard"},{"k":"cs_chalkboard 2","n":"Cs Chalkboard 2"},{"k":"cs_circuit","n":"Cs Circuit"},{"k":"cs_classic","n":"Cs Classic"},{"k":"cs_classic 2","n":"Cs Classic 2"},{"k":"cs_dunes","n":"Cs Dunes"},{"k":"cs_espresso","n":"Cs Espresso"},{"k":"cs_glacier","n":"Cs Glacier"},{"k":"cs_glass","n":"Cs Glass"},{"k":"cs_kraft","n":"Cs Kraft"},{"k":"cs_maple","n":"Cs Maple"},{"k":"cs_maple 2","n":"Cs Maple 2"},{"k":"cs_marble","n":"Cs Marble"},{"k":"cs_marble 2","n":"Cs Marble 2"},{"k":"cs_midnight","n":"Cs Midnight"},{"k":"cs_midnight 2","n":"Cs Midnight 2"},{"k":"cs_moss","n":"Cs Moss"},{"k":"cs_moss 2","n":"Cs Moss 2"},{"k":"cs_nebula","n":"Cs Nebula"},{"k":"cs_neon_grid","n":"Cs Neon Grid"},{"k":"cs_newsprint","n":"Cs Newsprint"},{"k":"cs_newsprint 2","n":"Cs Newsprint 2"},{"k":"cs_obsidian","n":"Cs Obsidian"},{"k":"cs_obsidian 2","n":"Cs Obsidian 2"},{"k":"cs_parchment","n":"Cs Parchment"},{"k":"cs_parchment 2","n":"Cs Parchment 2"},{"k":"cs_pixel_park","n":"Cs Pixel Park"},{"k":"cs_sakura","n":"Cs Sakura"},{"k":"cs_sakura 2","n":"Cs Sakura 2"},{"k":"cs_tatami","n":"Cs Tatami"},{"k":"cs_tidepool","n":"Cs Tidepool"},{"k":"cs_tidepool 2","n":"Cs Tidepool 2"},{"k":"cs_tournament","n":"Cs Tournament"},{"k":"cs_walnut","n":"Cs Walnut"},{"k":"cs_walnut 2","n":"Cs Walnut 2"},{"k":"cs_watercolor","n":"Cs Watercolor"},{"k":"cs_watercolor 2","n":"Cs Watercolor 2"},{"k":"blue","n":"Dark Blue"},{"k":"dash","n":"Dash"},{"k":"dating_bachelor","n":"Dating Bachelor"},{"k":"dinosaurs","n":"Dinosaurs"},{"k":"discord","n":"Discord"},{"k":"earth_day","n":"Earth Day"},{"k":"ej_bots_event","n":"Ej Bots Event"},{"k":"enter_the_dojo","n":"Enter The Dojo"},{"k":"esports_world_cup","n":"Esports World Cup"},{"k":"esports_world_cup_2026","n":"Esports World Cup 2026"},{"k":"z4m3d","n":"Event - Esports World Cup 2026"},{"k":"bju81","n":"Event - Naroditsky Memorial"},{"k":"fide_candidates_2024","n":"FIDE Candidates 2024"},{"k":"fide_world_championship_2024","n":"FIDE World Championship 2024"},{"k":"generations","n":"Generations"},{"k":"generations_a","n":"Generations A"},{"k":"generations_b","n":"Generations B"},{"k":"generations_boomers","n":"Generations Boomers"},{"k":"generations_x","n":"Generations X"},{"k":"generations_z","n":"Generations Z"},{"k":"geometric","n":"Geometric"},{"k":"glass","n":"Glass"},{"k":"graffiti","n":"Graffiti"},{"k":"grand_chess_auto","n":"Grand Chess Auto"},{"k":"green","n":"Green"},{"k":"9rdwe","n":"Green (2)"},{"k":"halloween","n":"Halloween"},{"k":"halloween_old","n":"Halloween Old"},{"k":"heist","n":"Heist"},{"k":"holiday","n":"Holiday"},{"k":"holidays","n":"Holidays"},{"k":"hot_pink","n":"Hot Pink"},{"k":"icy_sea","n":"Icy Sea"},{"k":"jaime_jaquez","n":"Jaime Jaquez"},{"k":"kids_vs_stars","n":"Kids Vs Stars"},{"k":"kpop","n":"KPOP"},{"k":"lichess_blue","n":"Lichess Blue"},{"k":"lichess_blue_marble","n":"Lichess Blue Marble"},{"k":"lichess_blue2","n":"Lichess Blue2"},{"k":"lichess_blue3","n":"Lichess Blue3"},{"k":"lichess_brown","n":"Lichess Brown"},{"k":"lichess_canvas","n":"Lichess Canvas"},{"k":"lichess_green","n":"Lichess Green"},{"k":"lichess_green_plastic","n":"Lichess Green Plastic"},{"k":"lichess_grey","n":"Lichess Grey"},{"k":"lichess_horsey","n":"Lichess Horsey"},{"k":"lichess_ic","n":"Lichess Ic"},{"k":"lichess_leather","n":"Lichess Leather"},{"k":"lichess_maple","n":"Lichess Maple"},{"k":"lichess_maple2","n":"Lichess Maple2"},{"k":"lichess_marble","n":"Lichess Marble"},{"k":"lichess_metal","n":"Lichess Metal"},{"k":"lichess_newspaper","n":"Lichess Newspaper"},{"k":"lichess_olive","n":"Lichess Olive"},{"k":"lichess_pink","n":"Lichess Pink"},{"k":"lichess_purple","n":"Lichess Purple"},{"k":"lichess_purple_diag","n":"Lichess Purple Diag"},{"k":"lichess_wood","n":"Lichess Wood"},{"k":"lichess_wood2","n":"Lichess Wood2"},{"k":"lichess_wood3","n":"Lichess Wood3"},{"k":"lichess_wood4","n":"Lichess Wood4"},{"k":"light","n":"Light"},{"k":"lneo_amboyna","n":"Lneo Amboyna"},{"k":"lneo_blueprint","n":"Lneo Blueprint"},{"k":"lneo_brushed","n":"Lneo Brushed"},{"k":"lneo_burl","n":"Lneo Burl"},{"k":"lneo_burl_gloss","n":"Lneo Burl Gloss"},{"k":"lneo_cocobolo","n":"Lneo Cocobolo"},{"k":"lneo_cork","n":"Lneo Cork"},{"k":"lneo_felt","n":"Lneo Felt"},{"k":"lneo_halftone","n":"Lneo Halftone"},{"k":"lneo_leather","n":"Lneo Leather"},{"k":"lneo_marble","n":"Lneo Marble"},{"k":"lneo_olmo","n":"Lneo Olmo"},{"k":"lneo_padauk","n":"Lneo Padauk"},{"k":"lneo_palisander","n":"Lneo Palisander"},{"k":"lneo_pomelle","n":"Lneo Pomelle"},{"k":"lneo_portoro","n":"Lneo Portoro"},{"k":"lneo_slate","n":"Lneo Slate"},{"k":"lneo_spun","n":"Lneo Spun"},{"k":"lneo_terrazzo","n":"Lneo Terrazzo"},{"k":"lneo_vavona","n":"Lneo Vavona"},{"k":"lneo_zellige","n":"Lneo Zellige"},{"k":"lolz","n":"Lolz"},{"k":"marble","n":"Marble"},{"k":"martins_family","n":"Martins Family"},{"k":"metal","n":"Metal"},{"k":"naroditsky_memorial","n":"Naroditsky Memorial"},{"k":"neon","n":"Neon"},{"k":"new_years","n":"New Years"},{"k":"newpaper","n":"Newpaper"},{"k":"newspaper","n":"Newspaper"},{"k":"odyssey","n":"Odyssey"},{"k":"olympiad_2024","n":"Olympiad 2024"},{"k":"orange","n":"Orange"},{"k":"overlay","n":"Overlay"},{"k":"translucent","n":"Overlay (2)"},{"k":"parchment","n":"Parchment"},{"k":"pink","n":"Pink"},{"k":"g715q","n":"Pink (2)"},{"k":"pirate","n":"Pirate"},{"k":"pogchamps_6_2025","n":"Pogchamps 6/2025"},{"k":"pogchamps_es","n":"Pogchamps Es"},{"k":"purple","n":"Purple"},{"k":"pygmy","n":"Pygmy"},{"k":"qootee","n":"Qootee"},{"k":"red","n":"Red"},{"k":"roman_empire","n":"Roman Empire"},{"k":"rose_pink","n":"Rose Pink"},{"k":"runescape","n":"Runescape"},{"k":"sand","n":"Sand"},{"k":"scc","n":"Scc"},{"k":"sea","n":"Sea"},{"k":"sky","n":"Sky"},{"k":"sky_and_sea","n":"Sky And Sea"},{"k":"6m5lc","n":"Sky and Sea (2)"},{"k":"stone","n":"Stone"},{"k":"summer","n":"Summer"},{"k":"tan","n":"Tan"},{"k":"team_chess_battle","n":"Team Chess Battle"},{"k":"the_woods","n":"The Woods"},{"k":"titled_cup_2024","n":"Titled Cup 2024"},{"k":"tournament","n":"Tournament"},{"k":"travel","n":"Travel"},{"k":"vector_wood","n":"Vector Wood"},{"k":"walnut","n":"Walnut"},{"k":"war_is_over","n":"War Is Over"},{"k":"wellington","n":"Wellington"},{"k":"winter_athletes","n":"Winter Athletes"},{"k":"womens_speed_chess_championship","n":"Womens Speed Chess Championship"},{"k":"dark_wood","n":"Wood"}],"pieces":[{"k":"3d_chesskid","n":"3D - ChessKid","b":{"bb":14.0,"bk":10.0,"bn":13.3,"bp":15.3,"bq":9.3,"br":14.0,"wb":14.0,"wk":10.0,"wn":13.3,"wp":15.3,"wq":9.3,"wr":14.0}},{"k":"3d_plastic","n":"3D - Plastic","b":{"bb":13.3,"bk":9.3,"bn":13.3,"bp":14.7,"bq":10.0,"br":13.3,"wb":13.3,"wk":9.3,"wn":13.3,"wp":14.7,"wq":9.3,"wr":13.3}},{"k":"3d_staunton","n":"3D - Staunton","b":{"bb":8.7,"bk":3.3,"bn":8.7,"bp":9.3,"bq":4.0,"br":8.7,"wb":8.0,"wk":2.7,"wn":8.7,"wp":8.0,"wq":4.0,"wr":7.3}},{"k":"8_bit","n":"8-Bit","s":1.1},{"k":"alien","n":"Alien","s":1.69},{"k":"alpha","n":"Alpha","s":1.04},{"k":"american_football","n":"American Football","s":1.68},{"k":"amogus_1","n":"Amogus 1","s":1.01},{"k":"amogus_2","n":"Amogus 2","s":1.02},{"k":"back_to_school","n":"Back To School","s":1.73},{"k":"band_class","n":"Band Class","s":1.68},{"k":"ca09k","n":"Band Class (2)","s":0.99},{"k":"baseball","n":"Baseball","s":1.66},{"k":"bases","n":"Bases","s":1.01},{"k":"basketball","n":"Basketball","s":1.73},{"k":"bbq","n":"Bbq","s":1.7},{"k":"blindfold","n":"Blindfold","s":1.0},{"k":"book","n":"Book","s":0.96},{"k":"bubblegum","n":"Bubblegum","s":1.04},{"k":"carbolite","n":"Carbolite","s":1.22},{"k":"cases","n":"Cases","s":1.08},{"k":"celtic","n":"Celtic","s":0.9},{"k":"chess_pieces","n":"Chess Pieces","s":1.69},{"k":"chessboart","n":"Chessboart","s":1.06},{"k":"chessvision","n":"Chessvision","s":1.28},{"k":"chicago","n":"Chicago","s":1.12},{"k":"chips","n":"Chips","s":0.94},{"k":"christmas","n":"Christmas","s":0.89},{"k":"circus","n":"Circus","s":1.7},{"k":"clash_chess","n":"Clash Chess","s":1.83},{"k":"classic","n":"Classic","s":1.03},{"k":"club","n":"Club","s":1.01},{"k":"condal","n":"Condal","s":1.0},{"k":"cryptids","n":"Cryptids","s":1.66},{"k":"cs_cosmos","n":"Cs Cosmos","s":0.93},{"k":"cs_deep_sea","n":"Cs Deep Sea","s":0.94},{"k":"cs_dinos","n":"Cs Dinos","s":0.91},{"k":"cs_dojo","n":"Cs Dojo","s":0.96},{"k":"cs_doodle","n":"Cs Doodle","s":0.95},{"k":"cs_duckies","n":"Cs Duckies","s":0.97},{"k":"cs_garden_bugs","n":"Cs Garden Bugs","s":0.95},{"k":"cs_goofball","n":"Cs Goofball","s":0.93},{"k":"cs_high_seas","n":"Cs High Seas","s":0.96},{"k":"cs_invaders","n":"Cs Invaders","s":0.98},{"k":"cs_midnight_gothic","n":"Cs Midnight Gothic","s":1.03},{"k":"cs_monster_mash","n":"Cs Monster Mash","s":1.01},{"k":"cs_neon_grid","n":"Cs Neon Grid","s":0.9},{"k":"cs_pixel","n":"Cs Pixel","s":0.92},{"k":"cs_polar","n":"Cs Polar","s":1.02},{"k":"cs_robots","n":"Cs Robots","s":0.94},{"k":"cs_snack_attack","n":"Cs Snack Attack","s":1.02},{"k":"cs_spellbound","n":"Cs Spellbound","s":0.95},{"k":"cs_spooky","n":"Cs Spooky","s":0.96},{"k":"cs_sweet_tooth","n":"Cs Sweet Tooth","s":1.06},{"k":"cs_thin_line","n":"Cs Thin Line","s":1.04},{"k":"cs_valhalla","n":"Cs Valhalla","s":0.97},{"k":"cs_wild_west","n":"Cs Wild West","s":0.94},{"k":"cs_woodland","n":"Cs Woodland","s":0.92},{"k":"dash","n":"Dash","s":1.01},{"k":"dating_bachelor","n":"Dating Bachelor","s":1.7},{"k":"dinosaurs","n":"Dinosaurs","s":1.7},{"k":"doge","n":"Doge","s":1.13},{"k":"earth_day","n":"Earth Day","s":1.7},{"k":"echiquier","n":"Echiquier","s":1.06},{"k":"enter_the_dojo","n":"Enter The Dojo","s":1.7},{"k":"esports_world_cup","n":"Esports World Cup","s":1.71},{"k":"eyes","n":"Eyes","s":0.93},{"k":"falcon","n":"Falcon","s":2.5},{"k":"fantasy","n":"Fantasy","s":0.93},{"k":"fantasy_alt","n":"Fantasy Alt","s":0.95},{"k":"fly_or_dream","n":"Fly Or Dream","s":0.89},{"k":"freak","n":"Freak","s":0.91},{"k":"freestaunton","n":"Freestaunton","s":1.0},{"k":"game_room","n":"Game Room","s":1.02},{"k":"geometric","n":"Geometric","s":1.04},{"k":"glass","n":"Glass","s":1.0},{"k":"gothic","n":"Gothic","s":1.02},{"k":"graffiti","n":"Graffiti","s":1.05},{"k":"grand_chess_auto","n":"Grand Chess Auto","s":1.71},{"k":"halloween","n":"Halloween","s":1.71},{"k":"hartwig","n":"Hartwig","s":1.15},{"k":"heist","n":"Heist","s":1.7},{"k":"hl_anime","n":"Hl Anime","s":0.91},{"k":"hl_apollo","n":"Hl Apollo","s":0.88},{"k":"hl_artemis","n":"Hl Artemis","s":0.92},{"k":"hl_attack","n":"Hl Attack","s":0.98},{"k":"hl_clash","n":"Hl Clash","s":0.96},{"k":"hl_cyborg","n":"Hl Cyborg","s":1.02},{"k":"hl_hades","n":"Hl Hades","s":0.94},{"k":"hl_halloween","n":"Hl Halloween","s":0.98},{"k":"hl_hera","n":"Hl Hera","s":0.89},{"k":"hl_juno","n":"Hl Juno","s":1.06},{"k":"hl_jupiter","n":"Hl Jupiter","s":0.97},{"k":"hl_mars","n":"Hl Mars","s":1.09},{"k":"hl_minerva","n":"Hl Minerva","s":0.82},{"k":"hl_stone","n":"Hl Stone","s":0.84},{"k":"hl_venus","n":"Hl Venus","s":1.11},{"k":"holiday","n":"Holiday","s":1.71},{"k":"holidays","n":"Holidays","s":1.71},{"k":"icy_sea","n":"Icy Sea","s":1.01},{"k":"iowa","n":"Iowa","s":1.16},{"k":"julius","n":"Julius","s":0.97},{"k":"kaneo","n":"Kaneo","s":1.05},{"k":"kaneo_midnight","n":"Kaneo Midnight","s":1.05},{"k":"kpop","n":"KPOP","s":1.71},{"k":"libra","n":"Libra","s":1.1},{"k":"lichess_alpha","n":"Lichess Alpha","s":1.02},{"k":"lichess_anarcandy","n":"Lichess Anarcandy","s":0.96},{"k":"lichess_caliente","n":"Lichess Caliente","s":1.0},{"k":"lichess_california","n":"Lichess California","s":1.04},{"k":"lichess_cardinal","n":"Lichess Cardinal","s":1.04},{"k":"lichess_cburnett","n":"Lichess Cburnett","s":1.07},{"k":"lichess_celtic","n":"Lichess Celtic","s":0.93},{"k":"lichess_chess7","n":"Lichess Chess7","s":0.94},{"k":"lichess_chessnut","n":"Lichess Chessnut","s":1.06},{"k":"lichess_companion","n":"Lichess Companion","s":1.01},{"k":"lichess_cooke","n":"Lichess Cooke","s":1.04},{"k":"lichess_dubrovny","n":"Lichess Dubrovny","s":1.06},{"k":"lichess_fantasy","n":"Lichess Fantasy","s":0.96},{"k":"lichess_firi","n":"Lichess Firi","s":1.04},{"k":"lichess_fresca","n":"Lichess Fresca","s":1.1},{"k":"lichess_gioco","n":"Lichess Gioco","s":1.08},{"k":"lichess_governor","n":"Lichess Governor","s":1.03},{"k":"lichess_horsey","n":"Lichess Horsey","s":1.02},{"k":"lichess_icpieces","n":"Lichess Icpieces","s":1.15},{"k":"lichess_kiwen_suwi","n":"Lichess Kiwen Suwi","s":1.03},{"k":"lichess_kosal","n":"Lichess Kosal","s":1.0},{"k":"lichess_leipzig","n":"Lichess Leipzig","s":0.95},{"k":"lichess_letter","n":"Lichess Letter","s":1.47},{"k":"lichess_maestro","n":"Lichess Maestro","s":0.98},{"k":"lichess_merida","n":"Lichess Merida","s":0.97},{"k":"lichess_minimal_warmth","n":"Lichess Minimal Warmth","s":1.02},{"k":"lichess_monarchy","n":"Lichess Monarchy","s":0.82},{"k":"lichess_mpchess","n":"Lichess Mpchess","s":1.11},{"k":"lichess_papercut","n":"Lichess Papercut","s":0.98},{"k":"lichess_pirouetti","n":"Lichess Pirouetti","s":0.96},{"k":"lichess_pixel","n":"Lichess Pixel","s":0.96},{"k":"lichess_reillycraig","n":"Lichess Reillycraig","s":0.92},{"k":"lichess_rhosgfx","n":"Lichess Rhosgfx","s":0.99},{"k":"lichess_riohacha","n":"Lichess Riohacha","s":1.0},{"k":"lichess_shahi_ivory_brown","n":"Lichess Shahi Ivory Brown","s":1.01},{"k":"lichess_shapes","n":"Lichess Shapes","s":1.01},{"k":"lichess_spatial","n":"Lichess Spatial","s":0.97},{"k":"lichess_staunty","n":"Lichess Staunty","s":1.05},{"k":"lichess_tatiana","n":"Lichess Tatiana","s":1.05},{"k":"lichess_totoy","n":"Lichess Totoy","s":1.1},{"k":"lichess_xkcd","n":"Lichess Xkcd","s":1.1},{"k":"light","n":"Light","s":1.05},{"k":"linear","n":"Linear","s":1.02},{"k":"livius","n":"Livius","s":1.04},{"k":"lneo_bitty","n":"Lneo Bitty","s":1.02},{"k":"lneo_bop","n":"Lneo Bop","s":0.91},{"k":"lneo_fold","n":"Lneo Fold","s":1.0},{"k":"lneo_loop","n":"Lneo Loop","s":0.94},{"k":"lneo_mellow","n":"Lneo Mellow","s":1.03},{"k":"lneo_mochi","n":"Lneo Mochi","s":0.92},{"k":"lneo_pebble","n":"Lneo Pebble","s":1.03},{"k":"lneo_poppy","n":"Lneo Poppy","s":1.06},{"k":"lolz","n":"Lolz","s":1.0},{"k":"luca","n":"Luca","s":0.99},{"k":"luca_wood","n":"Luca Wood","s":1.68},{"k":"lucas_alfonsox","n":"Lucas Alfonsox","s":1.06},{"k":"lucas_book_classic","n":"Lucas Book Classic","s":0.84},{"k":"lucas_book_diagram","n":"Lucas Book Diagram","s":0.86},{"k":"lucas_book_strategie","n":"Lucas Book Strategie","s":0.86},{"k":"lucas_cartoon","n":"Lucas Cartoon","s":0.96},{"k":"lucas_etruscan","n":"Lucas Etruscan","s":1.06},{"k":"lucas_kilfiger","n":"Lucas Kilfiger","s":0.98},{"k":"lucas_montreal","n":"Lucas Montreal","s":0.93},{"k":"lucas_qwertyxp","n":"Lucas Qwertyxp","s":0.98},{"k":"marble","n":"Marble","s":0.96},{"k":"martins_family","n":"Martins Family","s":1.7},{"k":"maya","n":"Maya","s":1.0},{"k":"meridian","n":"Meridian","s":0.97},{"k":"metal","n":"Metal","s":1.01},{"k":"metaltops","n":"Metaltops","s":1.04},{"k":"mockou","n":"Mockou","s":1.0},{"k":"modern","n":"Modern","s":1.08},{"k":"moldenke","n":"Moldenke","s":1.01},{"k":"msfrog","n":"Msfrog","s":1.0},{"k":"nature","n":"Nature","s":1.04},{"k":"neo","n":"Neo","s":1.78},{"k":"ejgfv","n":"Neo (2)","s":1.0},{"k":"neo_angle","n":"Neo Angle","s":1.57},{"k":"8qetl","n":"Neo Angle (2)","s":0.92},{"k":"neo_new","n":"Neo New","s":1.71},{"k":"neo_wood","n":"Neo-Wood","s":1.03},{"k":"neon","n":"Neon","s":0.9},{"k":"new_years","n":"New Years","s":1.7},{"k":"newspaper","n":"Newspaper","s":0.93},{"k":"noun_alfarishy","n":"Noun Alfarishy","s":1.04},{"k":"noun_bogart","n":"Noun Bogart","s":1.07},{"k":"noun_icon54","n":"Noun Icon54","s":1.08},{"k":"noun_kinard","n":"Noun Kinard","s":1.12},{"k":"noun_saakyan","n":"Noun Saakyan","s":1.02},{"k":"noun_vecon","n":"Noun Vecon","s":1.04},{"k":"nyc","n":"Nyc","s":0.94},{"k":"ocean","n":"Ocean","s":1.01},{"k":"odyssey","n":"Odyssey","s":1.68},{"k":"oslo","n":"Oslo","s":1.29},{"k":"penguin","n":"Penguin","s":0.92},{"k":"pirate","n":"Pirate","s":1.7},{"k":"pokemon","n":"Pokemon","s":2.11},{"k":"pony","n":"Pony","s":0.84},{"k":"prmi","n":"Prmi","s":0.93},{"k":"pumpkins","n":"Pumpkins","s":1.13},{"k":"qootee","n":"Qootee","s":1.01},{"k":"3d_wood","n":"Real 3D","b":{"bb":13.3,"bk":9.3,"bn":13.3,"bp":14.7,"bq":9.3,"br":13.3,"wb":13.3,"wk":9.3,"wn":13.3,"wp":14.7,"wq":9.3,"wr":13.3}},{"k":"roman_empire","n":"Roman Empire","s":1.72},{"k":"royale","n":"Royale","s":0.91},{"k":"runescape","n":"Runescape","s":1.66},{"k":"sahne","n":"Sahne","s":1.04},{"k":"sea","n":"Sea","s":1.78},{"k":"sketch","n":"Sketch","s":0.97},{"k":"skulls","n":"Skulls","s":0.97},{"k":"sky","n":"Sky","s":0.96},{"k":"space","n":"Space","s":1.02},{"k":"spatial","n":"Spatial","s":1.02},{"k":"summer","n":"Summer","s":1.72},{"k":"symmetric","n":"Symmetric","s":0.97},{"k":"the_woods","n":"The Woods","s":1.72},{"k":"tigers","n":"Tigers","s":0.96},{"k":"tournament","n":"Tournament","s":1.01},{"k":"ultra","n":"Ultra","s":1.01},{"k":"vintage","n":"Vintage","s":1.0},{"k":"wb_brilliants","n":"Wb Brilliants","s":0.99},{"k":"wb_calendar","n":"Wb Calendar","s":1.04},{"k":"wb_halloween","n":"Wb Halloween","s":1.15},{"k":"wb_knights_dragons","n":"Wb Knights Dragons","s":1.02},{"k":"wehrmacht_soviet","n":"Wehrmacht Soviet","s":2.5},{"k":"winter_athletes","n":"Winter Athletes","s":1.71},{"k":"wood","n":"Wood","s":1.01}]};
  var STORE_KEY = 'bort.analysis.theme.v2';
  var RECENT_KEY = 'bort.analysis.recent.v1';
  var DEFAULTS = { board: 'green', piece: 'neo' };
  var SOUNDS = [
    ['', 'Default'], ['chessdotcomdefault', 'Chess.com Default'], ['lichess_standard', 'Lichess Standard'],
    ['lichess_woodland', 'Lichess Woodland'], ['lichess_piano', 'Lichess Piano'], ['lichess_robot', 'Lichess Robot'],
    ['lichess_nes', 'Lichess NES'], ['lichess_futuristic', 'Lichess Futuristic'], ['lichess_lisp', 'Lichess Lisp'],
    ['lichess_sfx', 'Lichess SFX'], ['retro_8bit', 'Retro 8-bit'], ['lneo_boxwood', 'Neo Boxwood'],
    ['lneo_warm_wood', 'Neo Warm Wood'], ['marble', 'Marble'], ['metal', 'Metal'],
    ['nature', 'Nature'], ['space', 'Space'], ['chess_the_musical', 'Chess Musical'],
    ['esports_world_cup', 'Esports World Cup'], ['go_stones', 'Go Stones'], ['kenney_wood', 'Kenney Wood'],
    ['kenney_stone', 'Kenney Stone'], ['kenney_glass', 'Kenney Glass'], ['kenney_casino', 'Kenney Casino'],
    ['crokinole', 'Crokinole'], ['xboard', 'XBoard'], ['pychess', 'PyChess'], ['beat', 'Beat'],
    ['silly', 'Silly'], ['synth_ui', 'Synth UI']
  ];

  function hashPairs() {
    var raw = (location.hash || '').replace(/^#/, '');
    var pairs = [];
    if (!raw) { return pairs; }
    raw.split('&').forEach(function (part) {
      if (!part) { return; }
      var i = part.indexOf('=');
      if (i < 0) { pairs.push([decodeURIComponent(part), '']); }
      else { pairs.push([decodeURIComponent(part.slice(0, i)), decodeURIComponent(part.slice(i + 1))]); }
    });
    return pairs;
  }
  function getParam(pairs, key) {
    for (var i = 0; i < pairs.length; i++) { if (pairs[i][0] === key) { return pairs[i][1]; } }
    return '';
  }
  function setParam(pairs, key, value) {
    for (var i = 0; i < pairs.length; i++) {
      if (pairs[i][0] === key) { pairs[i][1] = value; return; }
    }
    pairs.push([key, value]);
  }
  function writeHash(pairs) {
    var text = pairs.map(function (p) {
      return encodeURIComponent(p[0]) + '=' + encodeURIComponent(p[1]);
    }).join('&');
    history.replaceState(null, '', location.pathname + location.search + (text ? '#' + text : ''));
  }
  function b64url(text) {
    return btoa(unescape(encodeURIComponent(text)))
      .replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }
  function b64urlDecode(text) {
    var normal = String(text || '').replace(/-/g, '+').replace(/_/g, '/');
    while (normal.length % 4) { normal += '='; }
    var binary = atob(normal);
    var bytes = Uint8Array.from(binary, function (ch) { return ch.charCodeAt(0); });
    return new TextDecoder().decode(bytes);
  }
  function pieceEntry(key) {
    for (var i = 0; i < DATA.pieces.length; i++) {
      if (DATA.pieces[i].k === key) { return DATA.pieces[i]; }
    }
    return null;
  }
  function applyThemeParams(pairs, theme) {
    setParam(pairs, 'board', theme.board || DEFAULTS.board);
    var piece = pieceEntry(theme.piece || DEFAULTS.piece) || pieceEntry(DEFAULTS.piece);
    setParam(pairs, 'piece', piece.k);
    setParam(pairs, 'pscale', String(piece.s || 1));
    if (piece.b) { setParam(pairs, 'pmetrics', b64url(JSON.stringify(piece.b))); }
  }

  var stored = {};
  try { stored = JSON.parse(localStorage.getItem(STORE_KEY) || '{}') || {}; } catch (e) { stored = {}; }

  var pairs = hashPairs();
  var urlBoard = getParam(pairs, 'board');
  var urlPiece = getParam(pairs, 'piece');
  if (urlBoard || urlPiece) {
    try {
      localStorage.setItem(STORE_KEY, JSON.stringify({
        board: urlBoard || stored.board || DEFAULTS.board,
        piece: urlPiece || stored.piece || DEFAULTS.piece
      }));
    } catch (e) {}
  } else {
    applyThemeParams(pairs, {
      board: stored.board || DEFAULTS.board,
      piece: stored.piece || DEFAULTS.piece
    });
    writeHash(pairs);
  }

  function initUI() {
    if (document.getElementById('bort-theme-root')) { return; }

    var current = hashPairs();
    var curBoard = getParam(current, 'board') || DEFAULTS.board;
    var curPiece = getParam(current, 'piece') || DEFAULTS.piece;
    var FAV_KEY = 'bort.analysis.favorites.v1';
    var favs = { boards: [], pieces: [] };
    try {
      var savedFavs = JSON.parse(localStorage.getItem(FAV_KEY) || '{}') || {};
      if (Object.prototype.toString.call(savedFavs.boards) === '[object Array]') { favs.boards = savedFavs.boards; }
      if (Object.prototype.toString.call(savedFavs.pieces) === '[object Array]') { favs.pieces = savedFavs.pieces; }
    } catch (e) {}
    function saveFavs() {
      try { localStorage.setItem(FAV_KEY, JSON.stringify(favs)); } catch (e) {}
    }

    var root = document.createElement('div');
    root.id = 'bort-theme-root';
    root.innerHTML =
      '<style>' +
      '#bort-theme-root{position:fixed;right:12px;top:68px;z-index:2147483647;' +
        'font:600 13px/1.2 "Segoe UI",system-ui,sans-serif;color:#f7f4ff}' +
      '#bt-fab{padding:9px 12px;border-radius:10px;border:1px solid rgba(159,119,255,.35);cursor:pointer;' +
        'background:linear-gradient(120deg,#873ee0,#5849d9);color:#fff;font:inherit;' +
        'box-shadow:0 6px 22px rgba(111,57,216,.45)}' +
      '#bt-panel{position:absolute;right:0;top:44px;width:min(430px,calc(100vw - 24px));max-height:78vh;overflow:auto;' +
        'background:linear-gradient(145deg,rgba(27,23,55,.98),rgba(16,15,36,.99));' +
        'border:1px solid rgba(159,119,255,.35);border-radius:14px;box-shadow:0 18px 50px rgba(0,0,0,.6);padding:14px}' +
      '#bt-panel[hidden]{display:none}' +
      '.bt-head{display:flex;align-items:center;gap:9px;margin-bottom:10px}' +
      '.bt-logo{width:30px;height:30px;border-radius:9px;display:grid;place-items:center;font-size:18px;' +
        'background:radial-gradient(ellipse at 50% 0%,#211044,#100d25 75%);border:1px solid rgba(159,119,255,.35)}' +
      '.bt-title{font-weight:800;font-size:15px}.bt-sub{font-size:11px;color:#9b96b3;font-weight:600;margin-top:2px}' +
      '.bt-label{display:block;font-size:11px;letter-spacing:.12em;text-transform:uppercase;color:#b58aff;margin:12px 0 6px;font-weight:800}' +
      '.bt-search{width:100%;background:#0b1121;color:#f7f4ff;border:1px solid rgba(159,119,255,.22);' +
        'border-radius:8px;padding:8px 9px;font:inherit;font-size:12px;outline:none}' +
      '.bt-search:focus{border-color:rgba(170,126,255,.65)}' +
      '.bt-grid{display:grid;grid-template-columns:repeat(auto-fill,52px);gap:6px;max-height:190px;overflow:auto;' +
        'padding:3px 1px 3px 0;align-content:start}' +
      '.bt-tile{position:relative;width:52px;height:52px;padding:0;border:2px solid transparent;border-radius:10px;' +
        'background:#0b1121;cursor:pointer;overflow:hidden;display:grid;place-items:center}' +
      '.bt-tile:hover{border-color:rgba(167,139,250,.55)}' +
      '.bt-tile.selected{border-color:#a78bfa;box-shadow:0 0 12px rgba(167,139,250,.55)}' +
      '.bt-board{display:block;width:100%;height:100%;background-position:center;background-size:cover;background-repeat:no-repeat}' +
      '.bt-tile img{width:100%;height:100%;object-fit:contain;display:block;pointer-events:none}' +
      '.bt-star{position:absolute;top:2px;right:2px;z-index:2;width:18px;height:18px;border-radius:6px;display:grid;place-items:center;' +
        'font-size:11px;line-height:1;color:#8d86aa;background:rgba(9,8,23,.68);cursor:pointer;user-select:none}' +
      '.bt-star:hover{color:#ffe39a}.bt-star.on{color:#ffcf4d}' +
      '.bt-empty{grid-column:1/-1;color:#8f89a7;font-size:11px;padding:8px 2px}' +
      '.bt-text{width:100%;min-height:76px;resize:vertical;background:#0b1121;color:#f7f4ff;border:1px solid rgba(159,119,255,.22);' +
        'border-radius:8px;padding:8px 9px;font:11px/1.45 Consolas,monospace;outline:none}' +
      '.bt-text:focus{border-color:rgba(170,126,255,.65)}' +
      '.bt-actions{display:flex;flex-wrap:wrap;gap:6px;margin:7px 0}' +
      '.bt-btn{border:1px solid rgba(159,119,255,.28);background:#17142f;color:#f7f4ff;border-radius:8px;padding:7px 9px;' +
        'font:700 11px/1 "Segoe UI",system-ui,sans-serif;cursor:pointer}' +
      '.bt-btn:hover{border-color:rgba(170,126,255,.65);background:#211a45}' +
      '.bt-btn.primary{background:linear-gradient(120deg,#873ee0,#5849d9);border-color:transparent;box-shadow:0 5px 16px rgba(111,57,216,.35)}' +
      '.bt-btn.tiny{padding:4px 7px;font-size:10px;border-radius:7px}' +
      '.bt-recent-head{display:flex;align-items:center;justify-content:space-between;gap:8px}' +
      '.bt-recent-head .bt-label{margin-bottom:6px}' +
      '.bt-recent{display:grid;gap:5px;max-height:154px;overflow:auto;padding-right:2px}' +
      '.bt-recent-row{display:flex;align-items:center;gap:5px;background:#0b1121;border:1px solid rgba(159,119,255,.14);border-radius:9px;padding:5px 6px}' +
      '.bt-recent-open{flex:1;min-width:0;text-align:left;background:none;border:0;color:inherit;cursor:pointer;padding:2px}' +
      '.bt-recent-name{display:block;font-size:11px;font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}' +
      '.bt-recent-meta{display:block;font-size:9px;color:#8f89a7;margin-top:2px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}' +
      '.bt-recent-del{flex:none;width:24px;height:24px;border-radius:7px;border:1px solid rgba(255,91,123,.25);background:rgba(255,91,123,.08);color:#ff9aac;cursor:pointer}' +
      '.bt-msg{min-height:14px;font-size:10.5px;color:#b58aff;margin-top:5px;line-height:1.35}' +
      '.bt-note{font-size:11px;color:#9b96b3;margin-top:11px;line-height:1.5}' +
      '::-webkit-scrollbar{width:9px;height:9px}::-webkit-scrollbar-thumb{background:#3a2b5e;border-radius:6px;border:2px solid #100d25}' +
      '</style>' +
      '<button id="bt-fab" title="Bort board and piece theme">&#9822; Theme</button>' +
      '<section id="bt-panel" hidden aria-label="Bort theme settings">' +
        '<div class="bt-head"><div class="bt-logo">&#9822;</div><div><div class="bt-title">Bort Lab</div>' +
        '<div class="bt-sub">Games, sounds, boards and pieces</div></div></div>' +
        '<div class="bt-actions">' +
          '<button type="button" class="bt-btn" id="bt-flip" title="Flip board">&#8645; Flip</button>' +
          '<button type="button" class="bt-btn" id="bt-share" title="Copy shareable analysis link">&#128279; Share</button>' +
          '<button type="button" class="bt-btn" id="bt-random" title="Random board and pieces">&#127922; Random</button>' +
          '<button type="button" class="bt-btn" id="bt-reset" title="Reset Bort theme">&#8634; Reset</button>' +
        '</div>' +
        '<label class="bt-label" for="bt-pgn">PGN / FEN</label>' +
        '<textarea class="bt-text" id="bt-pgn" placeholder="Paste a PGN or FEN here, then load it..."></textarea>' +
        '<div class="bt-actions">' +
          '<button type="button" class="bt-btn primary" id="bt-load-game">Load analysis</button>' +
          '<button type="button" class="bt-btn" id="bt-upload">Upload .pgn</button>' +
          '<button type="button" class="bt-btn" id="bt-sample">Sample</button>' +
          '<input type="file" id="bt-file" accept=".pgn,application/x-chess-pgn,text/plain" hidden>' +
        '</div>' +
        '<div class="bt-msg" id="bt-lab-msg"></div>' +
        '<label class="bt-label" for="bt-sound">Move sounds</label>' +
        '<select id="bt-sound" class="bt-search"></select>' +
        '<div class="bt-recent-head"><span class="bt-label">Recent games</span>' +
          '<button type="button" class="bt-btn tiny" id="bt-clear-recent">Clear</button></div>' +
        '<div class="bt-recent" id="bt-recent"></div>' +
        '<label class="bt-label" for="bt-board-search">Boards</label>' +
        '<input class="bt-search" id="bt-board-search" type="search" placeholder="Search boards..." autocomplete="off">' +
        '<div class="bt-grid" id="bt-board-grid"></div>' +
        '<label class="bt-label" for="bt-piece-search">Pieces &middot; knight preview</label>' +
        '<input class="bt-search" id="bt-piece-search" type="search" placeholder="Search piece sets..." autocomplete="off">' +
        '<div class="bt-grid" id="bt-piece-grid"></div>' +
        '<div class="bt-note">Favorites and the selected theme are saved in this browser and applied to the analysis board.</div>' +
      '</section>';
    document.body.appendChild(root);

    var panel = root.querySelector('#bt-panel');
    root.querySelector('#bt-fab').addEventListener('click', function () { panel.hidden = !panel.hidden; });

    var boardSearch = root.querySelector('#bt-board-search');
    var pieceSearch = root.querySelector('#bt-piece-search');
    var boardGrid = root.querySelector('#bt-board-grid');
    var pieceGrid = root.querySelector('#bt-piece-grid');

    function sorted(items, favList) {
      return items.slice().sort(function (a, b) {
        var af = favList.indexOf(a.k) !== -1 ? 0 : 1;
        var bf = favList.indexOf(b.k) !== -1 ? 0 : 1;
        if (af !== bf) { return af - bf; }
        return String(a.n).localeCompare(String(b.n));
      });
    }
    function star(favList, key, rerender) {
      var el = document.createElement('span');
      var on = favList.indexOf(key) !== -1;
      el.className = 'bt-star' + (on ? ' on' : '');
      el.textContent = '\u2605';
      el.title = on ? 'Remove from favorites' : 'Add to favorites';
      el.addEventListener('click', function (e) {
        e.preventDefault(); e.stopPropagation();
        var idx = favList.indexOf(key);
        if (idx === -1) { favList.push(key); } else { favList.splice(idx, 1); }
        saveFavs(); rerender();
      });
      return el;
    }
    function choose(board, piece) {
      var theme = { board: board, piece: piece };
      try {
        localStorage.setItem(STORE_KEY, JSON.stringify(theme));
        document.cookie = STORE_KEY + '=' + encodeURIComponent(JSON.stringify(theme)) +
          '; path=/; max-age=31536000; SameSite=Lax';
      } catch (e) {}
      var next = hashPairs();
      applyThemeParams(next, theme);
      writeHash(next);
      location.reload();
    }
    function empty(grid, text) {
      var d = document.createElement('div');
      d.className = 'bt-empty'; d.textContent = text; grid.appendChild(d);
    }
    function renderBoards() {
      var q = (boardSearch.value || '').trim().toLowerCase();
      boardGrid.innerHTML = '';
      var items = sorted(DATA.boards, favs.boards).filter(function (b) {
        return !q || String(b.n).toLowerCase().indexOf(q) !== -1 || String(b.k).toLowerCase().indexOf(q) !== -1;
      });
      if (!items.length) { empty(boardGrid, 'No boards match your search.'); return; }
      items.forEach(function (b) {
        var tile = document.createElement('button');
        tile.type = 'button'; tile.className = 'bt-tile' + (b.k === curBoard ? ' selected' : '');
        tile.title = b.n;
        var preview = document.createElement('span');
        preview.className = 'bt-board';
        preview.style.backgroundImage = "url('/boards/" + encodeURIComponent(b.k) + ".webp')";
        tile.appendChild(preview);
        tile.appendChild(star(favs.boards, b.k, renderBoards));
        tile.addEventListener('click', function () { choose(b.k, curPiece); });
        boardGrid.appendChild(tile);
      });
    }
    function renderPieces() {
      var q = (pieceSearch.value || '').trim().toLowerCase();
      pieceGrid.innerHTML = '';
      var items = sorted(DATA.pieces, favs.pieces).filter(function (p) {
        return !q || String(p.n).toLowerCase().indexOf(q) !== -1 || String(p.k).toLowerCase().indexOf(q) !== -1;
      });
      if (!items.length) { empty(pieceGrid, 'No piece sets match your search.'); return; }
      items.forEach(function (p) {
        var tile = document.createElement('button');
        tile.type = 'button'; tile.className = 'bt-tile' + (p.k === curPiece ? ' selected' : '');
        tile.title = p.n;
        var img = document.createElement('img');
        img.loading = 'lazy'; img.alt = '';
        img.src = '/pieces/' + encodeURIComponent(p.k) + '/wn.webp';
        img.addEventListener('error', function () {
          img.src = '/pieces/' + encodeURIComponent(p.k) + '/wp.webp';
        });
        tile.appendChild(img);
        tile.appendChild(star(favs.pieces, p.k, renderPieces));
        tile.addEventListener('click', function () { choose(curBoard, p.k); });
        pieceGrid.appendChild(tile);
      });
    }
    boardSearch.addEventListener('input', renderBoards);
    pieceSearch.addEventListener('input', renderPieces);
    renderBoards();
    renderPieces();

    // ---- Game Lab: recent games, PGN/FEN import, sounds, quick actions ----
    var RECENT_SAMPLE = '[Event "Bort Chess Sample"]\n[White "Bort"]\n[Black "Sample"]\n\n' +
      '1. e4 e5 2. Qh5 Nc6 3. Bc4 Nf6 4. Qxf7# 1-0';
    var recentList = root.querySelector('#bt-recent');
    var pgnInput = root.querySelector('#bt-pgn');
    var fileInput = root.querySelector('#bt-file');
    var labMsg = root.querySelector('#bt-lab-msg');
    var soundSelect = root.querySelector('#bt-sound');

    function say(message) {
      labMsg.textContent = message || '';
    }
    function pgnLabel(pgn) {
      function tag(name) {
        var m = String(pgn || '').match(new RegExp('\\[' + name + '\\s+"([^"]*)"'));
        return m ? m[1] : '';
      }
      var white = tag('White'), black = tag('Black'), event = tag('Event');
      if (white && black) { return white + ' vs ' + black; }
      if (event) { return event; }
      var moves = String(pgn || '').replace(/\[[\s\S]*?\]/g, ' ').replace(/\s+/g, ' ').trim();
      return moves.slice(0, 48) || 'Imported position';
    }
    function readRecent() {
      try {
        var list = JSON.parse(localStorage.getItem(RECENT_KEY) || '[]');
        return Object.prototype.toString.call(list) === '[object Array]' ? list : [];
      } catch (e) { return []; }
    }
    function writeRecent(list) {
      try { localStorage.setItem(RECENT_KEY, JSON.stringify(list.slice(0, 8))); } catch (e) {}
    }
    function saveRecent(pgn) {
      pgn = String(pgn || '').trim();
      if (!pgn) { return; }
      var list = readRecent().filter(function (item) { return item.pgn !== pgn; });
      list.unshift({ id: Date.now().toString(36), label: pgnLabel(pgn), pgn: pgn, at: Date.now() });
      writeRecent(list);
    }
    function serializePairs(pairs) {
      return pairs.map(function (p) {
        return encodeURIComponent(p[0]) + '=' + encodeURIComponent(p[1]);
      }).join('&');
    }
    function startGame(text) {
      text = String(text || '').trim();
      if (!text) { say('Paste a PGN or FEN first.'); return; }
      var pgn = text;
      var fields = text.split(/\s+/).filter(Boolean);
      var looksLikeFen = text.indexOf('/') !== -1 && fields.length >= 4 &&
        !/\[Event|\[FEN|\b\d+\.\s/.test(text);
      if (looksLikeFen) {
        pgn = '[Event "Custom position"]\n[SetUp "1"]\n[FEN "' + text.replace(/"/g, '') + '"]\n\n*';
      } else if (!/(\[Event|\[FEN|\b\d+\.)/.test(text)) {
        say('That does not look like a PGN or FEN.');
        return;
      }
      saveRecent(pgn);
      var next = hashPairs();
      setParam(next, 'pgn', b64url(pgn));
      if (!getParam(next, 'board') || !getParam(next, 'piece')) {
        applyThemeParams(next, { board: curBoard, piece: curPiece });
      }
      var query = serializePairs(next);
      history.replaceState(null, '', location.pathname + location.search + (query ? '#' + query : ''));
      location.reload();
    }
    function renderRecent() {
      var list = readRecent();
      recentList.innerHTML = '';
      if (!list.length) {
        var empty = document.createElement('div');
        empty.className = 'bt-empty';
        empty.textContent = 'Loaded games appear here on this device.';
        recentList.appendChild(empty);
        return;
      }
      list.forEach(function (item) {
        var row = document.createElement('div');
        row.className = 'bt-recent-row';
        var open = document.createElement('button');
        open.type = 'button';
        open.className = 'bt-recent-open';
        var name = document.createElement('span');
        name.className = 'bt-recent-name';
        name.textContent = item.label || 'Analysis';
        var meta = document.createElement('span');
        meta.className = 'bt-recent-meta';
        try { meta.textContent = new Date(item.at || Date.now()).toLocaleString(undefined, { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' }); }
        catch (e) { meta.textContent = 'Saved on this device'; }
        open.appendChild(name); open.appendChild(meta);
        open.addEventListener('click', function () { startGame(item.pgn); });
        var del = document.createElement('button');
        del.type = 'button'; del.className = 'bt-recent-del'; del.title = 'Remove'; del.textContent = '\u00d7';
        del.addEventListener('click', function () {
          writeRecent(readRecent().filter(function (x) { return x.id !== item.id; }));
          renderRecent();
        });
        row.appendChild(open); row.appendChild(del);
        recentList.appendChild(row);
      });
    }

    var initialPgn = getParam(current, 'pgn');
    if (initialPgn) {
      try { saveRecent(b64urlDecode(initialPgn)); } catch (e) {}
    }
    renderRecent();

    SOUNDS.forEach(function (sound) {
      var option = document.createElement('option');
      option.value = sound[0]; option.textContent = sound[1];
      soundSelect.appendChild(option);
    });
    soundSelect.value = getParam(current, 'sound') || '';
    soundSelect.addEventListener('change', function () {
      var next = hashPairs();
      setParam(next, 'sound', soundSelect.value);
      writeHash(next);
      location.reload();
    });

    root.querySelector('#bt-load-game').addEventListener('click', function () { startGame(pgnInput.value); });
    root.querySelector('#bt-sample').addEventListener('click', function () {
      pgnInput.value = RECENT_SAMPLE;
      startGame(RECENT_SAMPLE);
    });
    root.querySelector('#bt-upload').addEventListener('click', function () { fileInput.click(); });
    fileInput.addEventListener('change', function () {
      var file = fileInput.files && fileInput.files[0];
      if (!file) { return; }
      var reader = new FileReader();
      reader.onload = function () {
        pgnInput.value = String(reader.result || '');
        say('Loaded ' + file.name + '. Click Load analysis.');
      };
      reader.onerror = function () { say('Could not read that file.'); };
      reader.readAsText(file);
      fileInput.value = '';
    });
    root.querySelector('#bt-clear-recent').addEventListener('click', function () {
      writeRecent([]); renderRecent();
    });
    root.querySelector('#bt-flip').addEventListener('click', function () {
      var next = hashPairs();
      setParam(next, 'flip', getParam(next, 'flip') === 'black' ? 'white' : 'black');
      writeHash(next); location.reload();
    });
    root.querySelector('#bt-share').addEventListener('click', function () {
      var btn = this;
      function copied() {
        var old = btn.innerHTML;
        btn.textContent = 'Copied!';
        setTimeout(function () { btn.innerHTML = old; }, 1200);
      }
      function fallback() {
        var ta = document.createElement('textarea');
        ta.value = location.href;
        ta.style.position = 'fixed'; ta.style.opacity = '0';
        document.body.appendChild(ta); ta.select();
        try { document.execCommand('copy'); copied(); } catch (e) { say('Copy this URL from the address bar.'); }
        ta.remove();
      }
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(location.href).then(copied).catch(fallback);
      } else { fallback(); }
    });
    root.querySelector('#bt-random').addEventListener('click', function () {
      var board = DATA.boards[Math.floor(Math.random() * DATA.boards.length)].k;
      var piece = DATA.pieces[Math.floor(Math.random() * DATA.pieces.length)].k;
      choose(board, piece);
    });
    root.querySelector('#bt-reset').addEventListener('click', function () {
      try {
        localStorage.removeItem(STORE_KEY);
        document.cookie = STORE_KEY + '=; path=/; max-age=0; SameSite=Lax';
      } catch (e) {}
      choose(DEFAULTS.board, DEFAULTS.piece);
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initUI);
  } else {
    initUI();
  }
})();
