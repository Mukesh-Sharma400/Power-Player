# Power Player

A working demo of a fantasy cricket feature: pick up to four players, choose two overs for each, and their points are multiplied by 1.5X, 2X, 3X or 4X.

![The first screen of Power Player](./thumbnail.webp)

**Live site:** https://power-player.vercel.app

It is a practice project with sample players and numbers. It isn't run by PlayerzPot, and no money is involved.

## Features

- Add, change and remove Power Players, saved in the browser
- Batting and bowling overs, with clashes blocked
- Filter by role, and sort by popularity, points or credits
- Preview of all boosted overs
- Points example that updates with the multiplier
- Layouts for phone, tablet and laptop

## Run it

Plain HTML, CSS and JavaScript, with nothing to install. The scripts are modules, so open it through a local server:

```bash
npm start   # serves the folder
npm test    # checks the rules
```

## Files

- `index.html`: the page
- `css/style.css`: the styles
- `js/data.js`: players and roles
- `js/rules.js`: slots, overs and points, with no page code
- `js/app.js`: draws the page and handles clicks

## Author

[Mukesh Sharma](https://mukesh-sharma.vercel.app/)
