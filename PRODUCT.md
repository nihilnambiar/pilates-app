# Product

<!-- impeccable:product-schema 1 -->

Facts below come from the repository (site copy, config, git history) and the owner's redesign request of 30 December 2026. Items marked (inferred) have not been confirmed by the owner.

## Platform

web

## Users
Adults in and around NIBM and Salunke Vihar, Pune, deciding whether to try Pilates, mostly on a phone and often after an Instagram ad (inferred). Many are first-timers; common reasons are weight loss, back pain, posture, strength and flexibility, PCOD/PCOS and returning from injury. Secondary: members using the dashboard and studio staff using the admin panel.

## Product Purpose
The public site turns a visitor into a booked ₹1,000 trial session. WhatsApp, phone and the class-finder quiz are the supporting routes.

## Positioning
A small studio with full Pilates apparatus (reformer, Cadillac, chair, barrel ladder) where a trainer guides every session and trial batches are capped at three people.

## Capabilities and Constraints
- Trial booking form with live slot availability, plan carried over from pricing, optional deposit.
- Six-question quiz that recommends a class (rules in `src/content/quiz.js`); AI chat assistant "Vigo"; WhatsApp button.
- Public pages are pre-rendered for search; content must be readable before JavaScript runs.
- Trials: Monday to Saturday mornings. Studio hours 8 AM to 1 PM and 5 PM to 8 PM, closed Sunday.
- Nothing is published to the live site without the owner's approval.

## Brand Commitments
Name: Vigour Pilates Studio. Existing winged logo in blue and yellow-green. Owner asked for a more colourful, highly creative and professional redesign.

## Evidence on Hand
- 18 Google reviews in `src/content/home.js`, 4.9 rating, three trainers with portraits, six studio videos in `public/gallery`.
- Prices and plans in `src/content/home.js`.
- No before/after studies or medical outcomes: do not invent them.

## Product Principles
- The trial is always one obvious step away.
- Show the real studio, trainers and members.
- Beginners should feel the place is for them.
- Health claims stay modest and point to a doctor or physio.
