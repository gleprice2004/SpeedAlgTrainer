// =====================================================================
//  algs.js  -  the list of every cube / alg set / case the trainer knows
//
//  This is the ONLY file you need to edit to add things.
//  (Comments start with //  and are ignored. Trailing commas are fine.)
//
//  STRUCTURE:   cube  ->  alg set  ->  case name  ->  { solution, scramble }
//
//  IMAGES must live at:   images/<cube>/<alg set>/<case name>.jpg
//      e.g.   images/3x3/PLL/T.jpg
//  .jpg .jpeg .png .webp .gif all work, and you can mix them.
//  The case name here must match the file name EXACTLY (capital letters
//  matter on GitHub:  T.jpg  is not the same as  t.jpg ).
//
//  FIELDS (all optional):
//      solution : the algorithm that solves the case.
//      scramble : how to get INTO the case. If you leave this out and
//                 you filled in "solution", the trainer makes the
//                 scramble for you by reversing the solution.
//      image    : only needed if a picture does not follow the naming
//                 rule above, e.g.  image: "images/weird-name.png"
//
//  Shown by the Reveal button. Example of a finished entry:
//      "T": { solution: "R U R' U' R' F R2 U' R' U' R U R' F'" },
// =====================================================================

const ALGS = {

  "3x3": {

    "PLL": {
      "Aa": { solution: "" },
      "Ab": { solution: "" },
      "E":  { solution: "" },
      "F":  { solution: "" },
      "Ga": { solution: "" },
      "Gb": { solution: "" },
      "Gc": { solution: "" },
      "Gd": { solution: "" },
      "H":  { solution: "" },
      "Ja": { solution: "" },
      "Jb": { solution: "" },
      "Na": { solution: "" },
      "Nb": { solution: "" },
      "Ra": { solution: "" },
      "Rb": { solution: "" },
      "T":  { solution: "" },
      "Ua": { solution: "" },
      "Ub": { solution: "" },
      "V":  { solution: "" },
      "Y":  { solution: "" },
      "Z":  { solution: "" },
    },

    // ---- To add another 3x3 set, copy this pattern (remove the // at the start of each line):
    // "OLL": {
    //   "1": { solution: "" },
    //   "2": { solution: "" },
    // },

  },

  // ---- To add another cube, copy this pattern (remove the // at the start of each line):
  // "2x2": {
  //   "CLL": {
  //     "Sune": { solution: "" },
  //   },
  // },

};
