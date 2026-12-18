# bloom-pregnancy-prototype

**Nneka** is a pregnancy support app for mums anywhere in the world. Her phone number sets her country, so she joins circles of mums in her own country and sees local languages, care and emergency numbers. Nigeria is the first launch market.


## Sign-up flow (design)

![Nneka sign-up flow](docs/sign-up/Nneka-sign-up-flow.png)

A planned sign-up of 8 steps, about a minute: phone **or** email with a one-time code (no password; the phone number's country code sets her country, email users pick theirs),
a nickname instead of a real name, due date (which picks her week and circle), language and preferences,
optional privacy settings (private PIN, calculator disguise, trusted contacts, hidden notification text),
and a community promise. Codes sent by text or email never mention Nneka.

This is a design only and isn't in the playable app yet. Source: `docs/sign-up/sign-up-flow.html`.

## Try it

Open `index.html` in any browser. It's a standalone, clickable version of all 12 screens.
On a computer it shows in a phone frame; on a phone it fills the screen.
Link straight to a screen with `#` + its name, e.g. `index.html#SOS` or `index.html#Vault`.

## Volunteer training

`training/index.html` is the volunteer guide and 30-question quiz, opened from the app's Volunteer tab (`/training/`). Results are marked and emailed by a Google Apps Script; setup steps are in the separate `bloom-volunteer-training` repo's README. Paste the script's `/exec` link into `ENDPOINT` in `training/index.html`.

## Deploy on Vercel

Import this repo on vercel.com, leave Framework Preset on **Other**, and click Deploy.
No build step is needed: Vercel serves `index.html` as it is.

## Updating the screens

Edit the files in `design/`, then run `python3 build.py` to rebuild `index.html`
(`runtime.js` is the small player that runs the screens outside the design canvas).

## Design source

These are the source files of the Nneka app design (12 phone screens, 390 × 844).

| File | Screen |
|---|---|
| design/Welcome.dc.html | Welcome: logo, tap to open |
| design/Main.dc.html | Home: app-style menu |
| design/Circle.dc.html | Trimester chat room |
| design/Vault.dc.html | Private Safe Vault |
| design/Care.dc.html | Doctors, midwives & therapists |
| design/Guides.dc.html | Trimester & postpartum guides |
| design/Donate.dc.html | Share & Donate |
| design/Volunteer.dc.html | Volunteers: calls & antenatal company |
| design/Companion.dc.html | Nneka Companion: AI morning check-in that remembers her |
| design/SOS.dc.html | SOS emergency |
| design/Tracker.dc.html | Kick counter & contraction timer |
| design/Disguise.dc.html | Disguise mode (calculator) |
| design/canvas.json | Layout of the screens on the design canvas |

Each screen is HTML + inline CSS + a small JavaScript class for its interactions.
They are design-prototype files: they use the canvas's template syntax
(`{{ }}`, `<sc-for>`, `<sc-if>`) and its runtime (`support.js`), so they don't
open on their own in a browser. Use them as the reference for layout, colours,
text and behaviour when building the real app (e.g. React Native or Flutter).

Colours: plum #5B2A86, coral #D9573E, peach #FFB59E, ground #F7F4FA, ink #241B2F.
Font: Plus Jakarta Sans (Google Fonts).
