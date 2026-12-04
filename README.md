# Alg Trainer

Pick cases, pick a speed (0.5 to 30 sec per case), and spam reps. Only the cube image is shown. The scramble and algorithm stay hidden until you press **Reveal**.

## Files

| File | What it is |
| --- | --- |
| `index.html` | the page |
| `style.css` | how it looks |
| `app.js` | how it works |
| `algs.js` | **the list of cubes / alg sets / cases. This is the file you edit.** |
| `images/` | your pictures (you create this folder, see below) |

## Where the pictures go

```
images/
  3x3/
    PLL/
      T.jpg
      Y.jpg
      Aa.png
      ...
```

Path rule: `images/<cube>/<alg set>/<case name>.<extension>`

- `.jpg .jpeg .png .webp .gif` all work, and you can mix them.
- The file name must match the case name in `algs.js` **exactly**, including capital letters.

## Adding algs (for the Reveal button)

Open `algs.js` and fill in the `solution` for a case:

```js
"T": { solution: "R U R' U' R' F R2 U' R' U' R U R' F'" },
```

The scramble is made automatically by reversing the solution. If you want your own scramble, add it:

```js
"T": { solution: "...", scramble: "..." },
```

## Adding a new alg set (e.g. OLL)

1. Make the folder `images/3x3/OLL/` and put the pictures in it.
2. In `algs.js`, add a block next to `"PLL"` (inside `"3x3"`):

```js
"OLL": {
  "1": { solution: "" },
  "2": { solution: "" },
},
```

## Adding a new cube (e.g. 2x2)

1. Make the folder `images/2x2/CLL/` and put the pictures in it.
2. In `algs.js`, add a block next to `"3x3"`:

```js
"2x2": {
  "CLL": {
    "Sune": { solution: "" },
  },
},
```

## Controls

| Key | Action |
| --- | --- |
| Space | pause / resume (the timer restarts on the current case) |
| R | reveal scramble + solution (press again to resume) |
| M | mark the current case as missed |
| Right arrow | skip to next case |
| Esc | stop the session |

On a phone, tap the cube to pause.
