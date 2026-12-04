# Alg Trainer

Pick cases, pick a speed (0.5 to 30 sec per case), and spam reps. Only the cube image is shown. The setup and algorithm stay hidden until you press **Reveal**. The **Review** tab lets you look any case up (picture, setup, algorithm) at your own pace.

## Files

| File | What it is |
| --- | --- |
| `index.html` | the page |
| `style.css` | how it looks |
| `app.js` | how it works |
| `algs.js` | **the list of cubes / alg sets / cases. This is the file you edit.** |
| `images/` | your pictures (you create this folder, see below) |

## Words used

- **Setup**: the moves that set the case up from a solved cube.
- **Algorithm**: the moves that solve the case back to a solved cube.

The setup is the reverse of the algorithm, so you only have to type the algorithm. The trainer works the setup out for you (you can still type your own).

## Where the pictures go

```
images/
  3x3/
    PLL/
      T.jpg
      Y.jpg
      Aa.png
  FTO/
    LBT/
      Case 1.jpg
      Case 2.jpg
```

Path rule: `images/<cube>/<alg set>/<case name>.<extension>`

- `.jpg .jpeg .png .webp .gif` all work, and you can mix them.
- The file name must match the case name in `algs.js` **exactly**, including capital letters. For names with a space, like `Case 1`, `Case1.jpg` also works.

## Adding algorithms

Open `algs.js` and fill in the `algorithm` for a case:

```js
"T": { algorithm: "R U R' U' R' F R2 U' R' U' R U R' F'" },
```

The setup is made automatically by reversing the algorithm. If you want your own setup, add it:

```js
"T": { algorithm: "...", setup: "..." },
```

(Old files that use `solution` and `scramble` still work.)

## Adding a new alg set (e.g. OLL)

1. Make the folder `images/3x3/OLL/` and put the pictures in it.
2. In `algs.js`, add a block next to `"PLL"` (inside `"3x3"`):

```js
"OLL": {
  "1": { algorithm: "" },
  "2": { algorithm: "" },
},
```

## Adding a new cube (e.g. 2x2)

1. Make the folder `images/2x2/CLL/` and put the pictures in it.
2. In `algs.js`, add a block next to `"3x3"`:

```js
"2x2": {
  "CLL": {
    "Sune": { algorithm: "" },
  },
},
```

## Rounds

On the setup screen, **Rounds** is how many times to go through every selected case. `1` with 21 cases = 21 reps, `2` = 42, and so on. `0` means unlimited, so it keeps going until you stop it. When the rounds are done the session ends and shows the summary.

## Controls while training

| Key | Action |
| --- | --- |
| Space | pause / resume (the timer restarts on the current case) |
| R | reveal setup + algorithm (press again to resume) |
| M | mark the case on screen as missed |
| L | mark the **previous** case as missed (for when the timer already moved on) |
| Right arrow | skip to next case |
| Esc | stop the session |

Pressing M or L a second time undoes it. On a phone, tap the cube to pause.

## Review tab

Choose a cube and alg set, tap a case, and you get its picture, setup and algorithm. On a computer the left and right arrow keys move to the previous and next case.
