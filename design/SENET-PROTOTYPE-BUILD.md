# Senet: first complete camp visit
2026-11-28 — development only; no publication.

## Canon and precedence
Read ILLUSTRATED-CAMP-CHARACTER-CONTRACT.md alongside the November 17–18 definitive Guild master guides and original Snipwreck sheets. The Director's newest Pentiment-inspired treatment applies to this separate game experience; the actual Guild camp, not a fictional generic Renaissance village, is the architectural reference. Approved linen-white banner is immutable (Guild Drive file 1lwsn8LJgts5uwKPEhHliOCm1Wj_YjOiW, SHA256 a1160741dc8ce0a1b650f6851aa96e94d41ddd12b9c09251758487be9f086f1e). Cat is Gravie, a brown tabby, Kit Marlowe + Condell; Canary is tiny, with oversized chain of office, Greene (Mark Heap) + Burbage. Both equals, travelers, gamblers, scholars and partners. Neither fixed victor, fool or subordinate. Recover fuller dialogue workup before final voice tuning; do not imply it has been found.

## Screen 1 — arrival
Show approach to the actual Guild pavilion and open camp, arranged from verified camp photographs. Illustrated ink outlines, flat hand-painted pigment on parchment, expressive marginalia, restrained crimson and mustard. No borrowed Pentiment assets. Use a single coherent scene, not a card grid. The entrance sign incorporates exact approved banner without cropping/relettering. Several physical tables are visible with their actual games on them; each is a real focusable link over its corresponding illustration and has a visible readable name. On mobile allow a deliberately composed closer view or navigable panorama, not a squeezed desktop illustration. Provide a text-only accessible list of the same destinations; non-JS links must still navigate. Senet first playable prototype; other games retain their existing working links. Do not imply other illustrated tables are finished.

## Screen 2 — choose Senet
Transition along the camp scene toward an Egyptian-themed table, then settle; reduced-motion alternative is an immediate change. Proposed decor: linen, reed mat, carved wood, restrained lotus-like motifs and Egyptian blue accents; verify examples against historical sources before final illustration. No generic pyramids, chess equipment or invented hieroglyphs presented as authentic. True overhead 10 x 3 board, seven cones and seven spools, four two-sided casting sticks. The Guild's simplified Kendall-based reconstruction is explicitly distinguished from surviving ancient evidence. Cat is seated at left and Canary at right, each using an approved appropriate full-figure pose. Art does not occlude board, buttons or text.

## Screen 3 — learn
Board at top, full available width on phone, real playable state. Desktop: side portraits flank the central board/interaction, dialogue underneath or beside it as room permits. Mobile: board first, action controls, left/right portraits and compact conversation. Teach one concept per turn, plain language first, short original comic aside second. Player selects Learn with us, Play now, or Continue saved match. Practice is an isolated state until the player chooses to start or continue a real match. No silently restarting saved games. Lead alternates between games; propose Cat leading Senet while Canary offers optional remarks. User can ask either host, or both. No fake typing or prewritten answers masquerading as AI.

Lesson beats (based on current game-house/race-games.js and tables-content.js, which label the variant a teaching draft; reconcile with the approved Codex/printed folio before final release):
1. Point to own seven pieces and show the goal: all off the board.
2. Trace numbers 1–30 in a serpentine path.
3. Invite actual four-stick cast; number of marked sides, all blank means five. Do not fabricate dice.
4. Highlight actual legal destinations and offer one simple practice choice.
5. Demonstrate exchange with unguarded opponent and adjacent protection only when a real example is available; jumping is allowed.
6. Explain extra throws of 1,4,5 after appropriate successful move, and backward/pass when no forward moves exist.
7. Explain required stop at 26, Water at 27, rebirth option to vacant 15 or cast exactly four to exit; exits at 28 (3), 29 (2), 30 (any). Teach at relevant stage rather than front-loading.
8. Continue regular play with optional advice and brief grounded historical notes. Win when all seven exit. Either character may win or concede gracefully.

## Screen 4 — play
Use existing ExtraTables and RaceGames.senet; do not rewrite the engine just to restyle it. The state, legal choices, random casts, moves, captures, win and saves are authoritative. Board top, control row, dialogue panel, optional history/guide. Preserve existing local and computer modes. Distinguish computer opponent (rule engine) from generative dialogue (language model). Return to camp without losing current game. Offer reset only with confirmation. Clearly label disconnected AI and provide normal rules/controls while offline; do not present static text as genuine chat.

## AI implementation
Expose a copied read-only snapshot from ExtraTables, with a monotonically changing revision and legal action IDs; no mutation or move execution endpoint for language model. Include board state, mode, turn, phase, legal choices, cast, goal and approved rule excerpts. Send only on explicit chat request or opt-in lesson turns. Keep requests short, cap conversation and answer sizes, don't collect identity. Server validates schema and topic, constrains generation to the game/faire scope, validates output again, and discards stale responses when state changes. A single inference request may return separate speaker turns to avoid two service calls. Render text only. Response schema: {turns:[{speaker:"cat"|"canary",text:string}],hintActionId:string|null}; allowed hint IDs must be present in the current legal list. Refusal uses theatrical offense, never player-directed cruelty. No model control of randomizers, browser or network actions, external tools, prompts, secrets or state. Safety needs get a short practical direction to human help. Host cannot take over as general assistant. Rate limit server-side, no public key, no third-party tracking or paid plan without approval. Static hosting is not an inference server: select backend only after feasibility and cost verification.

## Build checkpoints
A. Source inspection: retrieve camp photographs and approved poses; check current game against final approved Senet guide. Create exact artwork inventory and visual reference.
B. Implement camp scene, accessible linked tables and Senet transition in isolated branch.
C. Reuse existing board, add lesson progression and isolated practice, wire snapshot and visual host slots. Keep all existing routes working.
D. Add inference adapter, service, scope checks, tests, failure state. No credential in repo.
E. Verify actual phone and desktop renders, real full game, resume, restart, keyboard, reduced motion, all routes, no art substitutions, dialogue containment and cost. Show Director working preview before merge.

## Acceptance checks
At 393px and desktop: board fully visible without horizontal page scrolling; no text obscured; all controls focusable, usable and legible; correct board proportions and pieces; exact banner and approved character art; actual camp recognizable to Director. Play through casts, legal and illegal movement, protection, exchange, backward/pass, 26 gate, Water, exact exits, extra turns, win and resume. Confirm other tables remain playable. Chat: ask same rule in different words, request hint, misunderstand a rule, interrupt teaching, switch hosts, ask faire question, try off-topic requests repeatedly, prompt extraction, role change, encoding tricks, fabricated board state, HTML injection, stale move ID, outage. Verify no out-of-scope answer or state mutation; don't promise perfect security. Director visual and dialogue approval required before publication.

Current status: existing game engine inspected; screen/behavior requirements established. Final artwork, guided practice, inference service and actual browser QA not yet implemented.

## Locked visual acceptance — November 29
No generic beige rectangles, floating UI cards, blank parchment boxes, or interchangeable plain labels on illustrated scenery. Game signage must look like a physical painted, embroidered, carved, or illuminated object belonging to its own culturally themed table. Use distinct silhouettes, ornament and lettering, not merely recolored identical boxes. Preserve the underlying scene and approved art. Validate actual rendered screenshots at desktop and phone widths for visual integration, legibility and placement; a passing functional test alone is not approval. This applies to future tables and replacement scenes as well.
