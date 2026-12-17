# bloom-pregnancy-prototype


These are the source files of the Bloom app design (10 phone screens, 390 × 844).

| File | Screen |
|---|---|
| design/Main.dc.html | Home: app-style menu |
| design/Circle.dc.html | Trimester chat room |
| design/Vault.dc.html | Private Safe Vault |
| design/Care.dc.html | Doctors, midwives & therapists |
| design/Guides.dc.html | Trimester & postpartum guides |
| design/Donate.dc.html | Share & Donate |
| design/Volunteer.dc.html | Volunteers: calls & antenatal company |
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
