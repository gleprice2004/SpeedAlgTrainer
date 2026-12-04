// =====================================================================
//  algs.js  -  the list of every cube / alg set / case the trainer knows
//
//  This is the ONLY file you need to edit to add things.
//  (Comments start with //  and are ignored. Trailing commas are fine.)
//
//  STRUCTURE:   cube  ->  alg set  ->  case name  ->  { algorithm, setup }
//
//  IMAGES must live at:   images/<cube>/<alg set>/<case name>.jpg
//      e.g.   images/3x3/PLL/T.jpg
//             images/FTO/LBT/Case 1.jpg
//  .jpg .jpeg .png .webp .gif all work, and you can mix them.
//  The case name here must match the file name EXACTLY (capital letters
//  matter on GitHub:  T.jpg  is not the same as  t.jpg ).
//
//  FIELDS (all optional):
//      algorithm : the moves that SOLVE the case (puts the cube back to solved).
//      setup     : the moves that SET UP the case from a solved cube.
//                  If you leave this out and you filled in "algorithm",
//                  the trainer makes the setup for you by reversing the algorithm.
//      image     : only needed if a picture does not follow the naming
//                  rule above, e.g.  image: "images/weird-name.png"
//
//  (The old names "solution" and "scramble" still work if you used them.)
//
//  Example of a finished entry:
//      "T": { algorithm: "R U R' U' R' F R2 U' R' U' R U R' F'" },
// =====================================================================

const ALGS = {

  "3x3": {

    "PLL": {
      "Aa": { algorithm: "" },
      "Ab": { algorithm: "" },
      "E":  { algorithm: "" },
      "F":  { algorithm: "" },
      "Ga": { algorithm: "" },
      "Gb": { algorithm: "" },
      "Gc": { algorithm: "" },
      "Gd": { algorithm: "" },
      "H":  { algorithm: "" },
      "Ja": { algorithm: "" },
      "Jb": { algorithm: "" },
      "Na": { algorithm: "" },
      "Nb": { algorithm: "" },
      "Ra": { algorithm: "" },
      "Rb": { algorithm: "" },
      "T":  { algorithm: "" },
      "Ua": { algorithm: "" },
      "Ub": { algorithm: "" },
      "V":  { algorithm: "" },
      "Y":  { algorithm: "" },
      "Z":  { algorithm: "" },
    },

    // ---- To add another 3x3 set, copy this pattern (remove the // at the start of each line):
    // "OLL": {
    //   "1": { algorithm: "" },
    //   "2": { algorithm: "" },
    // },

  },

  "FTO": {

    // Pictures go in:  images/FTO/LBT/Case 1.jpg  ...  Case 10.jpg
    "LBT": {
      "Case 1":  { algorithm: "BL R' L' R L BL'",                       setup: "BL L' R' L R BL'" },
      "Case 2":  { algorithm: "Uo' BR' L R L' R' BR",                   setup: "BR' R L R' L' BR Uo" },
      "Case 3":  { algorithm: "F S H F'",                               setup: "F H' S' F'" },
      "Case 4":  { algorithm: "BL' H S BL",                             setup: "BL' S' H' BL" },
      "Case 5":  { algorithm: "Uw' BL L' R' L R BL'",                   setup: "BL R' L' R L BL' Uw" },
      "Case 6":  { algorithm: "L BL' H BL L'",                          setup: "L BL' H' BL L'" },
      "Case 7":  { algorithm: "BLw' U' H' U B' BLw L",                  setup: "L' BLw' B U' H U BLw" },
      "Case 8":  { algorithm: "Uo' L F (L' R L R') F' R L' R'",         setup: "R L R' F R L' R' L F' L' Uo" },
      "Case 9":  { algorithm: "L R' L R U' H' U L",                     setup: "L' U' H U R' L' R L'" },
      "Case 10": { algorithm: "U R' L' R U S U' L",                     setup: "L' U S' U' R' L R U'" },
    },

  },

  // ---- To add another cube, copy this pattern (remove the // at the start of each line):
  // "2x2": {
  //   "CLL": {
  //     "Sune": { algorithm: "" },
  //   },
  // },

};
