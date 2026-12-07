/* 調調助手 Modulate — English overlay for the knowledge base */
(function (G) {
'use strict';
const KB = G.KB || (typeof require !== 'undefined' ? require('./kb.js') : null);
const EN = {};

EN.concepts = {
  '轉調、離調、移調': { h: 'Modulation, tonicization, transposition', p: [
    'Modulation moves a piece from one tonal center to another and settles there. The test is whether the new key is confirmed—usually by a cadence in the new key—and lasts long enough.',
    'Tonicization only briefly emphasizes a chord, such as inserting V/V and returning; it lasts less than a phrase and normally does not count as modulation.',
    'Transposition moves the whole song to another pitch level, like changing the key at karaoke; the relationships inside the song stay the same.',
    'The new key is only established once both its tonic and its dominant have appeared; before that it is just a tonicization.'] },
  '轉調的三個階段': { h: 'The three stages of a modulation', p: [
    'Leave the old key → make the switch (pivot chord, common tone, enharmonic respelling or a direct shift) → confirm the new key with a cadence.',
    'Harmonically the new key needs its own tonic and dominant; melodically its leading tone or a segment of its scale appears; metrically the new dominant and tonic usually land on strong beats.'] },
  '調性關係': { h: 'Key relationships', p: [
    'Closely related keys differ by at most one sharp or flat: the dominant, the subdominant, the relative key and their relatives. For C major they are G, F, a, e and d.',
    'The most common common-chord modulations: major to its dominant or relative minor; minor to its relative major or minor dominant.',
    'Distant keys differ by two or more accidentals and share few or no chords, so they need borrowed chords, enharmonic respellings or common tones.',
    'Parallel keys (same tonic) such as C major and c minor share the same dominant chord.',
    'Chromatic mediants are chords or keys whose roots are a third apart, of the same quality, sharing only one note (C with A♭, E♭, A, E).',
    'The tritone relationship puts two keys opposite each other on the circle of fifths (C and F♯/G♭) — the most distant modulation.',
    'A common Chinese classification: same-collection modulation (notes unchanged, only the tonic moves, e.g. C major → a minor), same-tonic modulation (tonic unchanged, collection changes, e.g. C major → c minor), closely related and distant modulation. To reach a distant key you can also step through closely related keys one by one.'] },
  '三大類與其他手法': { h: 'Three families and other techniques', p: [
    'By the nature of the pivot chord, modulations are usually grouped as diatonic, chromatic and enharmonic.',
    'Techniques without a pivot chord include direct (phrase) modulation, common-tone modulation and sequential modulation.'] },
  '調式（mode）與色彩音': { h: 'Modes and color notes', p: [
    'Church modes are the same diatonic collection started on different notes: on the white keys, D is Dorian, E Phrygian, F Lydian, G Mixolydian and A Aeolian (natural minor).',
    'By their third they fall into two groups: Ionian, Mixolydian and Lydian have a major third; Aeolian, Dorian and Phrygian a minor third.',
    'Each mode differs from the nearest major or minor scale by one note, its color note: Dorian ♮6, Phrygian ♭2, Lydian ♯4, Mixolydian ♭7. Chords containing that note — Dorian’s major IV, Phrygian ♭II, Lydian major II, Mixolydian ♭VII — represent the mode best.',
    'Modal music has no leading tone, so it relies more on plagal cadences or color chords moving to the tonic than on V–I; a dominant with a leading tone pulls the color back to major/minor.'] },
  '流行歌裡的轉調': { h: 'Key changes in pop songs', p: [
    'Pop songs most often change key between the last two choruses or in the bridge, usually up a half or whole step.',
    'From the 1960s to the 1990s roughly a quarter of US number-one singles had a key change; in the 2010s they almost disappeared.',
    'Arranging tip: the band often moves to the new key’s harmony on the last word of the previous line, so the singer can find the new key.'] }
};

EN.methods = {
  pivot: { name: 'Pivot-chord modulation', family: 'Diatonic', summary: 'Find a chord that belongs to both keys, let it work in both, then confirm the new key with a cadence.',
    how: 'Closely related keys share many chords. The best pivot is a predominant in the new key (ii or IV; iv or ii° in minor), because the new V follows it naturally. Label it with a double analysis, e.g. C: vi = G: ii.',
    steps: ['List the diatonic chords of both keys and find the overlaps.', 'Prefer a chord that is ii or IV in the new key.', 'Reach the pivot normally in the old key.', 'Continue with the new key’s V7 (classical style may use I⁶₄ first) and resolve to I.', 'Stay a bar or two to confirm, e.g. with IV–V–I in the new key.'],
    example: 'C major → G major: C – Am (C: vi = G: ii) – D7 – G', pitfalls: 'Without the new key’s dominant and a cadence after the pivot, the ear hears only a brief tonicization.' },
  chromatic: { name: 'Chromatic pivot', family: 'Chromatic', summary: 'The pivot is chromatic in at least one key: a borrowed iv, ♭VI or ♭VII, a secondary dominant, or the Neapolitan ♭II.',
    how: 'Counting the parallel key’s chords (modal mixture) gives distant keys many more pivots. Since the 19th century, mixture chords such as iv and ♭VI are used almost as freely as diatonic ones and often become the new tonic.',
    steps: ['List the parallel key’s chords, secondary dominants and ♭II along with the diatonic ones.', 'Pick one that is diatonic—ideally a predominant—in the new key.', 'Old key → borrowed chord (pivot) → new V7 → I.'],
    example: 'C → E♭: C – Fm (C: iv = E♭: ii) – B♭7 – E♭; C → A♭: C – D♭ (C: ♭II = A♭: IV) – E♭7 – A♭', pitfalls: 'If the borrowed chord goes back to the old key’s V, it is just modal mixture, not a modulation.' },
  neapolitan: { name: 'Neapolitan pivot', family: 'Chromatic', summary: '♭II is chromatic in the old key but can be IV, V, I or ♭VI in another key.',
    how: 'The Neapolitan reaches far keys in one step: in C, D♭ is IV of A♭ major; in d minor, E♭ can act as the dominant of a♭ minor, a tritone away.',
    steps: ['Reach ♭II in the old key (often as N⁶).', 'Treat it as the matching chord (IV or V) in the new key.', 'Confirm with a cadence in the new key.'],
    example: 'C → A♭: C – D♭ (N = A♭: IV) – E♭7 – A♭', pitfalls: 'If the Neapolitan moves on to the old key’s V, no modulation happens.' },
  secdom: { name: 'Dominant approach', family: 'Diatonic / pop', summary: 'Put the new key’s dominant (or ii–V) at the modulation point and let the leading tone pull the ear across.',
    how: 'A dominant seventh contains the new leading tone and fourth degree; its resolution defines the tonic. If the new V is already a secondary dominant in the old key (D7 = V7/V in C) it sounds very smooth. The basic church-musician and pop move is to insert the new key’s V7 between sections, adding the new iv or ii when there is more time.',
    steps: ['End the old phrase (often on I or V).', 'Play the new key’s V7, or V7sus4 → V7 to build tension.', 'With more time use ii–V (jazz), iv–V7 (pop, worship) or I⁶₄–V7 (classical).', 'Arrive on the new tonic and switch the melody to the new scale.'],
    example: 'C → D: C – A7 – D; C → E♭: C – Fm – B♭7 – E♭', pitfalls: 'Stay in the new key long enough after resolving, or it is only a tonicization.' },
  direct: { name: 'Direct (phrase) modulation', family: 'No pivot', summary: 'No pivot and no preparation: one phrase ends in the old key and the next starts in the new one.',
    how: 'It usually happens at a phrase or section boundary, where the contrast of a new section lets the ear accept it — the most common key change in pop. In Schubert’s “Kriegers Ahnung” a half cadence in c minor is followed directly by the A♭ major tonic.',
    steps: ['Close the old section clearly (cadence or half cadence).', 'Optionally leave a beat of rest, a drum fill or a vocal pickup.', 'Start the new section on the new tonic, ideally followed by IV–V–I.'],
    example: 'Chorus ends on C in C major → next section in E♭: E♭ – A♭ – B♭7 – E♭', pitfalls: 'If the first new chord also fits the old key, listeners may not notice the change yet.' },
  truck: { name: 'Truck-driver key change', family: 'Pop', summary: 'Near the end of a song (usually the last chorus) everything moves up a half or whole step to push the energy higher.',
    how: 'The nickname comes from TV Tropes — like a tired truck driver shifting gears. Scholars also call it a pump-up, arranger’s modulation or elevating modulation. Everett distinguishes four connections: old I → new I, V → V, V → I and I → V.',
    steps: ['Choose the size: half step, whole step or minor third.', 'Choose the connection: shift directly; insert the new key’s V7 as a “gear-change” chord; or charge in with the new ♭VI–♭VII.', 'Transpose the chorus melody and chords as a block.', 'Check that the singer can still reach the top notes.'],
    example: 'Chorus in C → A7 (gear change) → chorus in D', pitfalls: 'Overuse sounds formulaic; this kind of lift almost vanished from 2010s number-one singles.' },
  commontone: { name: 'Common-tone modulation & chromatic mediants', family: 'No pivot', summary: 'Use one or two shared notes as a hinge: sustain or stress them while the harmony underneath changes key.',
    how: 'Most often used between keys a third apart. Chromatic mediants are chords a third apart, of the same quality, sharing one note; the C major triad shares one note each with A♭, E♭, A and E major.',
    steps: ['Find the common tone between the old chord and a new-key chord (ideally the new I).', 'Put it in the top voice and hold or repeat it.', 'Change the harmony underneath to the new key.', 'Confirm with a cadence in the new key.'],
    example: 'C → A♭: hold C (root of C → third of A♭); C → E: hold E (third of C → root of E)', pitfalls: 'If the common tone is hidden in an inner voice, the ear misses the hinge and hears a sudden jump.' },
  dim7: { name: 'Enharmonic modulation via °7', family: 'Enharmonic', summary: 'A diminished seventh divides the octave into four minor thirds; respelled, it is the leading-tone seventh of four different keys.',
    how: 'Each diminished seventh can resolve to four tonics a minor third apart, major or minor; lowering one note turns it into a dominant seventh. There are only three distinct diminished sevenths, so any key can reach any key.',
    steps: ['Find the new key’s vii°7.', 'Introduce it in the old key as vii°7, vii°7/V or vii°7/ii.', 'Respell it in the new key (e.g. A♭ = G♯) and resolve to I, or to I⁶₄–V7–I.'],
    example: 'C → a: B°7 (B–D–F–A♭) respelled G♯–B–D–F → Am', pitfalls: 'Notate with the new key’s spelling, or the resolution will be misread.' },
  ger6: { name: 'Enharmonic modulation via Ger⁺⁶ ↔ V7', family: 'Enharmonic', summary: 'A German sixth sounds exactly like a dominant seventh, differing only in one spelling, so each can be reinterpreted as the other.',
    how: 'Respell an old-key (secondary) dominant seventh as the new key’s German sixth and resolve to the new I⁶₄–V; or respell the old key’s German sixth as the new key’s V7 and move up a half step.',
    steps: ['Find the root of the new key’s German sixth (its ♭6̂).', 'Find a dominant seventh on that root in the old key: V7, V7/IV, V7/V…', 'Respell the seventh as an augmented sixth and resolve to the new I⁶₄ → V7 → I (the I⁶₄ avoids parallel fifths).'],
    example: 'C → B: G7 (C: V7) = German sixth of B (G–B–D–E♯) → F♯ → B; C → E: C7 (V7/IV) = German sixth of E', pitfalls: 'A German sixth moving straight to V risks parallel fifths; classical writing usually passes through I⁶₄.' },
  sequence: { name: 'Sequential modulation', family: 'No pivot', summary: 'Repeat a chord pattern or melodic idea at new pitch levels and stop once it lands in the new key.',
    how: 'Three common types: a descending-fifths chain (each chord the dominant of the next), rising or falling steps (each V7 → I unit moves by step), and the jazz ii–V–I descending by whole steps (as in “Tune Up”, where each I becomes a minor seventh acting as the next key’s ii).',
    steps: ['Design a two- or three-chord unit, e.g. V7 → I or ii–V–I.', 'Move it toward the target each time (by fifth, whole step or half step).', 'After two or three units land in the new key and confirm it.'],
    example: 'C → E♭: C – C7 – F7 – B♭7 – E♭; D → B♭ (Tune Up): Em7 A7 Dmaj7 | Dm7 G7 Cmaj7 | Cm7 F7 B♭maj7', pitfalls: 'Long sequences lose direction; two or three units are usually enough.' },
  stepwise: { name: 'Stepwise modulation through related keys', family: 'Diatonic', summary: 'To reach a far key, first move to a closely related key, then to its closely related key, station by station.',
    how: 'Distant keys share almost no chords, but neighboring related keys always do. Each station uses a pivot chord and a cadence until the target is reached.',
    steps: ['Find a path on the circle of fifths (one accidental per step).', 'Pivot into each station and confirm it with V–I.', 'Keep the middle stations short and stay longer at the last one.'],
    example: 'C → G → D: C – Am (C: vi = G: ii) – D7 – G – Em (G: vi = D: ii) – A7 – D', pitfalls: 'Without a cadence at each station it sounds like a string of secondary dominants, not a modulation.' },
  mario: { name: '♭VI–♭VII–I lift', family: 'Pop / film', summary: 'Charge into the new key with its ♭VI–♭VII–I; ♭VI acts as a predominant and ♭VII as a dominant, giving a triumphant feel.',
    how: 'Named after the Super Mario Bros. course-clear jingle; it is the major-tonic version of the Aeolian cadence. It is smoothest when the old tonic already equals the new ♭VI (up a major third, C → E) or ♭VII (up a whole step, C → D).',
    steps: ['Work out the new key’s ♭VI and ♭VII.', 'Move from the old chord to ♭VI (skip it if the old I already is ♭VI or ♭VII).', 'Go ♭VII → new I, with the melody landing on the new tonic or third.'],
    example: 'C → E: C (= E: ♭VI) – D – E; C → D: C – B♭ – C – D', pitfalls: '♭VII has no leading tone, so the cadence is weaker; follow it with a V–I in the new key.' },
  coltrane: { name: 'Coltrane major-third cycle', family: 'Jazz', summary: 'Key centers move by major thirds (dividing the octave in three), each preceded by its V7 or ii–V.',
    how: 'The three key centers of “Giant Steps” — B, G and E♭ — lie a major third apart; earlier, the bridge of “Have You Met Miss Jones?” already linked B♭, G♭ and D with ii–Vs.',
    steps: ['Place the target a major third away (up or down).', 'Put each new center’s V7 (or ii–V) before it.', 'End on the target’s Imaj7.'],
    example: 'C → A♭ → E: Cmaj7 – E♭7 – A♭maj7 – B7 – Emaj7', pitfalls: 'The changes go by quickly; the melody must outline each center’s leading tone clearly.' },
  parallel: { name: 'Parallel key change (same tonic)', family: 'Diatonic', summary: 'Keep the tonic and swap major and minor; both keys share the dominant, so V7 is a natural pivot.',
    how: 'Major to minor brings in ♭3 and ♭6 (and ♭7); minor to major raises them back. Borrowed iv and ♭VI also make good transitions.',
    steps: ['Reach V or V7 in the old key.', 'Resolve to the other mode’s tonic.', 'Switch the melody to the new mode’s third and sixth.'],
    example: 'C major → c minor: C – Fm (borrowed iv) – G7 – Cm', pitfalls: 'Borrowing iv or ♭VI briefly and returning to major is modal mixture, not modulation.' },
  melodic: { name: 'Melodic lead-in (pickup)', family: 'Pop', summary: 'Let the melody — a vocal pickup or a single instrumental line — sing the new key’s notes first, especially the new leading tone, and the harmony follows.',
    how: 'A single voice can imply the new key: once its characteristic notes appear, the ear starts re-centering. A singer can even lead the band into the new key.',
    steps: ['On the second half of the last old chord, sing 2–4 notes of the new scale.', 'Pass through the new leading tone and land on a note of the new tonic chord.', 'Change the harmony on the next strong beat.'],
    example: 'C → D: at the end of the C chord sing D–C♯–B, landing on A of the D chord', pitfalls: 'If the pickup notes also belong to the old key, the hint is weak.' },
  modal: { name: 'Modal modulation', family: 'Modal', summary: 'Change not just the tonic but the mode: Dorian, Phrygian, Lydian or Mixolydian colors beyond major and minor.',
    how: 'Find the target mode’s color note and color chord, then move from that chord straight to the new tonic (Dorian IV–i, Phrygian ♭II–i, Lydian II–I, Mixolydian ♭VII–I or ♭VII–IV–I) and repeat it two or three times so the ear accepts the new center. Depending on the two keys there are four routes: change only the mode, change only the center within one collection, pivot on the new mode’s color chord, or shift the whole mode.',
    steps: ['Decide whether you keep the tonic, keep the collection, or change both.', 'Find the target mode’s color note and color chord.', 'Move from the color chord to the new tonic and repeat (e.g. i–IV–i–IV).', 'Let the melody use the color note and avoid the leading tone.'],
    example: 'C major → C Mixolydian: C – B♭ – F – C; C major → D Dorian: C – G (= Dorian IV) – Dm – G – Dm', pitfalls: 'A V7–I authentic cadence after reaching the mode erases its color; two major triads a step apart may just be IV–V of another key, not Lydian.' },
  modalshift: { name: 'Modal shift (So What)', family: 'Modal', summary: 'Move the whole mode, unchanged, to another pitch level — e.g. D Dorian straight up a half step to E♭ Dorian and back.',
    how: 'Common in modal jazz: “So What” and “Impressions” are both AABA, with A sections in D Dorian and the B section a half step higher in E♭ Dorian. No pivot and no dominant — the contrast comes from the section boundary and the shift itself. The head of “So What” is 16 bars of D Dorian, 8 bars of E♭ Dorian, then 8 more of D Dorian.',
    steps: ['Let the original mode settle (one chord or an i–IV vamp).', 'At a section boundary move the tonic and color chord together.', 'Stay in the new mode long enough before moving back or onward.'],
    example: 'D Dorian (Dm7 vamp) → E♭ Dorian (E♭m7 vamp) → D Dorian', pitfalls: 'Shifting too often loses the still, open quality of modal music.' },
  modalcenter: { name: 'Re-centering within one collection', family: 'Modal', summary: 'Keep the notes and almost the same chords, and let repetition and metric stress make the ear hear a different tonic.',
    how: 'The chords barely change, yet the perceived key or mode moves through repetition and accent. The ending of “Man in the Mirror” lingers on IV (C♯) until it sounds like C♯ Lydian instead of G♯ major; in Grateful Dead’s “China Cat Sunflower” the unresolved V7 and a D Mixolydian jam make D the tonic of “I Know You Rider”.',
    steps: ['Stop on a non-tonic chord and leave it unresolved.', 'Repeat or improvise over it at length, stressing its root.', 'When the new root lands on strong beats and the melody settles there, the center has moved.'],
    example: 'G major … D7 (unresolved) → D Mixolydian: D – C – D – C → D major', pitfalls: 'If it soon resolves back to the old tonic, it was just a prolonged dominant.' }
};

EN.modes = [
  { name: 'Ionian (major)', rel: 'Natural major', color: '—', chord: 'V (with leading tone)', prog: 'IV–V–I', ex: 'Most pop songs' },
  { name: 'Dorian', rel: 'Natural minor with raised 6th', color: '♮6', chord: 'Major IV', prog: 'i–IV vamp, IV–i', ex: '“Get Lucky” (B Dorian, IV–i every four bars), “So What” (D Dorian), “Riders on the Storm” (i–IV)' },
  { name: 'Phrygian', rel: 'Natural minor with lowered 2nd', color: '♭2', chord: '♭II', prog: 'i–♭II–i', ex: '“HUMBLE.” (i–♭II–i–iv)' },
  { name: 'Lydian', rel: 'Major with raised 4th', color: '♯4', chord: 'Major II', prog: 'I–II vamp, II–IV–I', ex: '“To Build a Home” (I–V–II), the ending of “Man in the Mirror” (C♯ Lydian)' },
  { name: 'Mixolydian', rel: 'Major with lowered 7th', color: '♭7', chord: '♭VII', prog: 'I–♭VII vamp, ♭VII–IV–I (double plagal)', ex: '“Norwegian Wood” verse (E Mixolydian), “Hey Jude” outro (F Mixolydian)' },
  { name: 'Aeolian (natural minor)', rel: 'Natural minor', color: '♭6', chord: '♭VI, ♭VII', prog: '♭VI–♭VII–i (Aeolian cadence)', ex: 'The game-music “Mario cadence” is its major-triad version' },
  { name: 'Locrian', rel: 'Phrygian with lowered 5th', color: '♭5', chord: 'Diminished tonic triad', prog: 'Rarely used as a home mode', ex: '“Army of Me” (Björk)' }
];

EN.cheat = [
  ['Dominant, subdominant, relative (closely related)', 'Pivot chord (first choice), dominant approach, enharmonic °7', 'C → G: C – Am – D7 – G'],
  ['Parallel key (C ↔ c)', 'Shared V7, borrowed iv, direct change of mode', 'C – Fm – G7 – Cm'],
  ['Up a half step', 'Direct (truck driver), new V7 as gear change, old German sixth = new V7', 'C – A♭7 – D♭'],
  ['Up a whole step', 'New V7 (= old V7/ii), ♭VI–♭VII–I, direct', 'C – A7 – D; C – B♭ – C – D'],
  ['Up a minor third', 'Common tone (old 5th = new 3rd), borrowed iv = new ii, fifths sequence', 'C – Fm – B♭7 – E♭'],
  ['Up a major third', 'Common tone (old 3rd = new root), ♭VI–♭VII–I, German sixth (old V7/IV)', 'C – D – E'],
  ['Up a perfect fourth (subdominant)', 'Pivot chord, V7/IV', 'C – C7 – F'],
  ['Tritone', 'Enharmonic °7, German sixth (old V7/V), Neapolitan (♭II = new V)', 'C – D7 (= Ger⁺⁶) – C♯7 – F♯'],
  ['Up a minor sixth (down a major third)', 'Common tone (old root = new 3rd), Neapolitan = new IV, Coltrane', 'C – D♭ – E♭7 – A♭'],
  ['Up a major sixth (down a minor third)', 'Common tone (old 3rd = new 5th), stepwise sequence, borrowed ♭VI', 'C – F7 – B♭ – E7 – A'],
  ['Down a whole step', 'ii–V descending by whole steps (Tune Up), old ♭VII = new I', 'C – Cm7 – F7 – B♭'],
  ['Down a half step', 'German sixth (old V7 = new Ger⁺⁶), direct', 'C – G7 (= Ger⁺⁶) – F♯7 – B'],
  ['Same tonic, new mode (e.g. C → C Dorian)', 'Modal modulation: repeat the color chord (i–IV, I–♭VII)', 'C – F – Cm – F – Cm'],
  ['Same notes, new center (e.g. C major → D Dorian)', 'Modal modulation: pivot on the new mode’s color chord', 'C – G – Dm – G – Dm'],
  ['Shift the whole mode (e.g. D Dorian → E♭ Dorian)', 'Modal shift, direct', 'Dm7 (vamp) → E♭m7 (vamp)']
];

EN.connect = [
  ['Passing tone', 'A non-chord tone that fills the gap between two chord tones by step, usually on a weak beat.'],
  ['Chromatic passing tone', 'A half step inserted between two notes a whole step apart, e.g. bass C – C♯ – D.'],
  ['Bass walk-up / walk-down', 'The bass steps through the scale to the next chord’s root — a strong sense of direction during a modulation.'],
  ['New-key characteristic tone', 'A note only the new key has (F♯ for C → G; E♭, A♭, B♭ for C → E♭). Putting it in passing tones or a pickup hints at the new key early.'],
  ['Pickup (lead-in)', 'The melody sings the new key’s notes at the end of the previous chord; the harmony changes on the strong beat.'],
  ['Held common tone', 'In a common-tone modulation, hold the common tone in the top voice so the ear catches the hinge.'],
  ['Tendency-tone resolution', 'Sevenths resolve down by step and leading tones up to the new tonic; the augmented sixth expands outward.'],
  ['Band changes early', 'The accompaniment switches to the new key’s harmony on the last word of the line, helping the singer find it.'],
  ['Suspension and dominant pedal', 'Use sus4 on the new V, or hold the new dominant in the bass, to build anticipation before resolving.']
];

EN.pitfalls = [
  'Only a secondary dominant and no cadence in the new key: that is a tonicization, and the ear quickly returns home.',
  'The harmony changes but the melody keeps old-key notes (especially the old leading tone), which sounds out of tune.',
  'A German sixth straight to V creates parallel fifths: pass through I⁶₄.',
  'Keeping the old spelling after an enharmonic modulation makes the resolution misread: notate in the new key.',
  'After the lift the melody exceeds the singer’s range, or the band and singer change key at different moments.',
  'Key changes that are too frequent or have no emotional reason sound formulaic.'
];

EN.practice = [
  'Take one phrase and modulate it to each of the five closely related keys.',
  'Play ii–V–I descending by whole steps as in “Tune Up” through all twelve keys.',
  'Each week pick one distant-key technique (common tone, borrowed iv, Neapolitan, °7, German sixth) and write a four-bar modulation.',
  'Analyze three songs with key changes: mark the modulation point, the pivot or connection, and the cadence that confirms the new key.',
  'Enter your own progression in this tool, compare the methods and pick the one that fits the lyric’s mood.'
];

EN.scoring = {
  intro: 'Every method’s actual output is measured with the same six criteria, out of 100; stars use one shared set of cutoffs, and no method has a preset ceiling.',
  items: [
    ['Voice-leading smoothness', 'At each chord change all notes move the shortest way to the next chord (doubling allowed); we average how many semitones each voice moves. 0.7 or less earns full marks, 2.5 or more earns 0, linear in between. Only the stretch from the departure chord to the new tonic counts.'],
    ['Arrival strength', 'The chord before the new tonic: the new dominant (authentic cadence) scores full; leading-tone seventh or tritone sub 90%; German sixth 80%; ♭VII 65%; subdominant 50%; no preparation 25%. A later confirming cadence raises it to at least 85%. For modal targets a color chord moving to the tonic counts as full and a dominant with a leading tone 75%. If the new key’s characteristic notes never appear the score is halved; old-key-only notes after arrival cost a further 15%.'],
    ['Chord foreignness', 'Each chord in the middle: diatonic to the old or new key scores 1, a secondary dominant 0.7, other chromatic chords (borrowed, Neapolitan, °7, augmented sixth) 0.35, averaged. Chords in the new-key region are judged against the new key only. No middle chords scores full.'],
    ['Key connection', 'A pivot chord that works in both keys scores full; without one, the common tones between the departure chord and the next chord count: two or more 80%, one 60%, none 15%.'],
    ['Efficiency', 'Reaching the new tonic within three chords of the departure chord scores full; the 4th chord 85%, the 5th 70%, the 6th 55%, later 40%.'],
    ['Common practice', 'From the knowledge-base cheat sheet (compiled from theory textbooks and pop/jazz practice): first recommendation for the interval scores full, second 85%, third 70%, unlisted 30%. When either key is modal, modal modulation is the first recommendation.']
  ],
  limits: 'The score measures harmony and voice leading only — not melody, the singer’s range or the lyric’s mood. Techniques that deliberately create impact or use parallel chords, such as direct modulation or ♭VI–♭VII–I, naturally score lower on smoothness and connection; if that effect is what you want, check the sub-scores before deciding.'
};

EN.genre = { '西洋流行': 'Western pop', '韓國流行': 'K-pop', '搖滾': 'Rock', 'R&B': 'R&B', '華語流行': 'Mandopop', '電影': 'Film', '古典': 'Classical', '遊戲': 'Game', '爵士': 'Jazz' };
EN.src = { '官方 MV': 'Official MV', 'MV': 'MV', '官方音訊（華研）': 'Official audio (HIM)', '歌詞版影片（專輯錄音）': 'Lyric video (album audio)', '原唱錄音（網友上傳）': 'Original recording (fan upload)',
  '官方音訊（2020 Remaster）': 'Official audio (2020 remaster)', '官方影片（1959 年電視演出）': 'Official video (1959 TV performance)', '《Giant Steps》全專輯（網友上傳）': 'Full “Giant Steps” album (fan upload)', '官方音訊（Remastered 2009）': 'Official audio (2009 remaster)' };
EN.artist = { '方大同': 'Khalil Fong', '方大同、薛凱琪': 'Khalil Fong & Fiona Sit', '黃小琥（方大同作曲）': 'Tiger Huang (written by Khalil Fong)', '孫燕姿': 'Stefanie Sun', '曾淑勤': 'Tseng Shu-chin', '藍又時': 'Shiga Lin',
  '貝多芬': 'Beethoven', '舒伯特': 'Schubert', '莫札特': 'Mozart', '華格納': 'Wagner', '威爾第': 'Verdi', '近藤浩治': 'Koji Kondo', '《獅子王》': 'The Lion King', 'Rodgers & Hart（Oscar Peterson Trio 錄音）': 'Rodgers & Hart (Oscar Peterson Trio recording)', 'Miles Davis（一說 Eddie Vinson）': 'Miles Davis (or Eddie Vinson)' };
// title → [English title or null, change, note, at (video time note) or null]
EN.songs = {
  'Man in the Mirror': [null, 'G → A♭', 'Up a half step, landing right on the word “change”.', '2:53'],
  'Man in the Mirror（結尾）': ['Man in the Mirror (ending)', 'G♯ major → C♯ Lydian (same chords)', 'The ending lingers on IV (C♯) until the heard tonic moves from G♯ to C♯.', '3:50'],
  'Will You Be There': [null, 'D → E → F♯ → G♯', 'Three successive whole-step lifts.', '2:07, 2:30, 2:53'],
  'I Will Always Love You': [null, 'A♭ → B♭', 'Up a whole step; the band stops, a drum hit, and the voice leads everyone into the new key.', 'about 3:06'],
  'I Wanna Dance with Somebody': [null, 'G♭ → A♭', 'Up a whole step in the third chorus.', 'third chorus (no time given by source)'],
  'Love On Top': [null, 'C → D♭ → D → E♭ → E', 'Four half-step lifts in a row near the end, each with a new look.', '1:43, 2:05, 2:25, 2:45'],
  'betty': [null, 'C → D', 'Up a whole step on the third “showed up at your party” in the last chorus.', 'about 4:07'],
  'Getaway Car': [null, 'C → D', 'An unannounced whole-step direct modulation in the bridge.', 'bridge (no time given by source)'],
  'Love Story': [null, 'D → E', 'The last chorus after the bridge rises a whole step; the I–V–vi–IV shape is unchanged.', 'after the bridge (no time given by source)'],
  'Dynamite': [null, 'E → F♯', 'Up a whole step in the final section.', 'about 2:40 on streaming; the official MV has a longer intro, so it comes a little later'],
  'I Want It That Way': [null, 'A → B', 'Up a whole step after the bridge; the chorus repeats note for note, just higher. Time per Smooth Radio.', 'about 2:32'],
  'Livin’ on a Prayer': [null, 'Up a minor third', 'The last chorus jumps up a minor third.', 'about 3:23'],
  'My Heart Will Go On': [null, 'Direct modulation in the final section', 'A textbook example of a direct modulation in pop.', null],
  'To Be with You': [null, 'E → G → E', 'The outro chorus rises to G and the very last chorus returns to the original key — rare. Time per Smooth Radio.', 'about 2:31'],
  'Armageddon It': [null, 'E → up a minor third', 'Verse and pre-chorus in E major; the chorus jumps up a minor third.', 'first chorus (no time given by source)'],
  'Stand': [null, 'One key change in each of the last two choruses', 'Deliberately unsettling on a lyric about standing firm.', 'about 2:29, 2:46'],
  'Thong Song': [null, 'c♯ minor → d minor', 'Up a half step after the orchestral break.', 'about 2:46'],
  'Doing It to Death': [null, 'F → D (down a minor third)', 'A rare downward change: James Brown simply calls the band down to D.', '3:14'],
  'Dizzy': [null, 'Key after key upward', 'Takes “hits always change key” to a comic extreme.', 'whole song (no time given by source)'],
  'Summer Soft': [null, 'Keeps moving up', 'Each repeat goes higher and never returns.', 'second half (no time given by source)'],
  'Overjoyed': [null, 'Several lifts → back home', 'Rising vocal sequences act as pickups into higher keys; the chords finally slide back down by half steps.', 'the vocal pickup before each lift (no time given by source)'],
  'Golden Lady': [null, 'Verse B → chorus A', 'The E chord is IV of B and V of A, serving as the pivot.', null],
  'Penny Lane': [null, 'B ↔ A → B', 'Verses in B major end in b minor (= ii of A); choruses in A major; the last chorus returns to B major.', 'verse–chorus boundary (no time given by source)'],
  'Something': [null, 'C → a → C → A → C', 'The intro’s F–B♭–G leads to C; the same F–B♭–G later lands on the A-major bridge, with an inner line A–B♭–B–C♯ rising; then back to C for the solo.', 'bridge (no time given by source)'],
  'Hey Jude': [null, 'F (outro F–E♭–B♭)', 'The outro’s E♭ sounds like a move to B♭, but F remains the center — an F Mixolydian mode shift rather than a modulation.', 'outro (about 3:11 on the album; this video has extra warm-up at the start)'],
  'Norwegian Wood': [null, 'E Mixolydian → E Dorian', 'Mixolydian verse, Dorian bridge; the tonic E stays, only the color changes.', 'into the bridge (no time given by source)'],
  'Bohemian Rhapsody': [null, 'B♭ ↔ E♭ … A … F', 'The first part moves between closely related B♭ and E♭; a guitar link suggests A♭ but lands on A for the opera section.', 'about 3:01'],
  'Still Crazy After All These Years': [null, 'Up a whole step in the final section', 'Quietly rises a whole step in the middle of the last section.', 'final section (no time given by source)'],
  'God Only Knows': [null, 'D/A → E/B', 'The same six-four structure moves up a whole step; the tonal center stays deliberately ambiguous.', 'first verse'],
  'While My Guitar Gently Weeps': [null, 'a minor → A major', 'The verse ends on E, the V of both keys, and the chorus turns to the parallel major.', 'verse into chorus (no time given by source)'],
  'Can’t Fight the Moonlight': [null, 'D → E♭ → E', 'Half-step changes between verse and chorus.', null],
  'When Will I Be Famous?': [null, 'Lift near the end', 'An ’80s boy-band final key change.', 'about 3:34'],
  'China Cat Sunflower → I Know You Rider': [null, 'G → D Mixolydian → D', '“China Cat Sunflower” stops on V7 (D7) without resolving; after a D Mixolydian jam, D becomes the tonic.', 'about 3:34'],
  '簡單最浪漫': [null, 'Verse C → chorus C♯ (intro, interlude, outro in F)', 'Rises a half step in the middle of a verse line into the chorus.', 'about 0:49 (original recording)'],
  '南音': [null, 'c minor ↔ C major', 'Minor verse, parallel-major chorus; the chorus ending turns back to minor early.', null],
  '愛在': [null, 'C → A → C → E♭', 'The melody’s E is mi in C major; re-harmonized, it becomes sol in A major — a classic common-tone modulation.', 'about 2:30 (original recording)'],
  '四人遊': [null, 'E♭ → G♭', 'The melody rests on notes both keys share (E♭’s 5–4–5 = G♭’s 3–2–3) while the harmony changes key; the last chorus is in G♭.', 'no time given by source'],
  '歌手與模特兒': [null, 'G → G♯ → A → B♭ → B → E → F♯', 'In the interlude a fixed accompaniment figure keeps rising by half steps, then returns to the G-major chorus.', 'about 2:30 interlude (album recording)'],
  '最愛的人': [null, 'B ↔ C♯ → E → C♯ → D', 'Three key changes inside one phrase, even splitting inseparable words between keys.', 'about 2:49 (original recording)'],
  '夠不夠': [null, 'C → C♯ → C; ending C → D → F', 'The interlude moves to C♯ and back; the chorus end rises to D, then F, and the outro turns to D.', 'about 2:15, 3:14 (album recording; the MV may differ by a few seconds)'],
  'Goodbye Melody Rose': [null, 'e♭ minor → e minor → E♭ major → c minor → e♭ minor', 'Dense major–minor changes in the interlude express grief for a lost friend.', 'about 2:16 (original recording)'],
  'Love Song': [null, 'C → D♯ → C', 'A brief move to D♯ (E♭) inside the interlude before returning to C.', 'interlude (no time given by source)'],
  '第一天': [null, 'C → E♭', 'An example of rising a minor third.', 'no time given by source'],
  '魯冰花': [null, 'A♭ major → a♭ minor', 'Major verse, parallel-minor chorus.', 'verse into chorus (no time given by source)'],
  '曾經太年輕': [null, 'Intro D → verse and chorus B', 'The intro is in a different key from the song.', 'intro D → verse B, from the start'],
  'Top Gun Anthem（《捍衛戰士》主題曲）': ['Top Gun Anthem', 'C → G♭ → C', 'C – B♭ – G♭/D♭: B♭ is borrowed ♭VII in C and V of the relative minor in G♭; the way back is G♭ – A – C.', null],
  '《悲愴》奏鳴曲 Op.13 第一樂章': ['Piano Sonata “Pathétique” Op. 13, I', 'g minor → e minor', 'g minor’s vii°⁴₃ is respelled as e minor’s vii°⁴₂ and resolves to e minor’s V7.', null],
  '第五號交響曲 第二樂章': ['Symphony No. 5, II', 'C → A♭', 'C major’s E°7 (vii°7/IV) is reread as A♭ major’s vii°⁴₂; the movement also respells V7/IV as a German sixth.', null],
  '《天鵝之歌》〈Der Atlas〉': ['Schwanengesang: “Der Atlas”', 'g minor → b minor', 'g minor’s G♯°7 is respelled as b minor’s E♯°7 (vii°⁶₅/V).', null],
  '《天鵝之歌》〈Kriegers Ahnung〉': ['Schwanengesang: “Kriegers Ahnung”', 'c minor → A♭ major', 'After a half cadence in c minor the next bar starts directly on the A♭ major tonic.', null],
  '《天鵝之歌》〈Liebesbotschaft〉': ['Schwanengesang: “Liebesbotschaft”', 'Direct modulation', 'A textbook direct modulation: no pivot, the next phrase simply begins in the new key.', null],
  '《天鵝之歌》〈Frühlingssehnsucht〉': ['Schwanengesang: “Frühlingssehnsucht”', 'd minor → a♭ minor', 'A dominant-type Neapolitan N⁶₅ acts as a♭ minor’s V⁶₅, crossing a tritone.', null],
  '《天鵝之歌》〈Abschied〉': ['Schwanengesang: “Abschied”', 'Secondary-dominant pivot', 'The pivot chord has a secondary-dominant function in both keys.', null],
  '鋼琴奏鳴曲 Op.110 第一樂章': ['Piano Sonata Op. 110, I', 'D♭ → E', 'D♭ major’s borrowed i⁶ (written as c♯ minor) = E major’s vi⁶.', null],
  '第二號交響曲 第一樂章': ['Symphony No. 2, I', 'f♯ minor → D major', 'The note C♯ links the C♯ major triad (V of f♯) with A7 (V7 of D).', null],
  '鋼琴三重奏 No.1 D.898 第一樂章': ['Piano Trio No. 1 D.898, I', 'V of d minor → F major', 'The note A links the A major and F major triads (a chromatic-mediant relation).', null],
  '鋼琴奏鳴曲 Op.2 No.1 第三樂章': ['Piano Sonata Op. 2 No. 1, III', 'Sequential modulation', 'The same idea recurs in the new key to complete the modulation by sequence.', null],
  '雙簧管協奏曲 K.314 第三樂章': ['Oboe Concerto K. 314, III', 'C → D → e → G', 'One idea repeats a step higher each time, finally reaching the dominant of G major.', null],
  '《唐喬凡尼》〈Mi tradì quell’alma ingrata〉': ['Don Giovanni: “Mi tradì quell’alma ingrata”', 'f minor → e♭ minor → E♭ major', 'The idea repeats a whole step lower and leads into the aria’s E♭ major.', null],
  '《萊茵的黃金》第三景': ['Das Rheingold, Scene 3', 'i → ♭vi', 'Minor triad to the minor triad a major third below — a chromatic-mediant progression (not a modulation, same technique).', null],
  '《弄臣》': ['Rigoletto', 'Borrowed iv as pivot', 'The old key’s borrowed iv serves as a diatonic chord of the new key (like A major → F major).', null],
  '《星際大戰：絕地大反攻》主題': ['Star Wars: Return of the Jedi – Main Title', 'i → ♭vi', 'Chromatic-mediant chords create an epic feel (not a modulation, same technique).', null],
  '〈Duel of the Fates〉': ['Duel of the Fates', 'i → ♭vi', 'The same minor chromatic-mediant progression.', null],
  'Circle of Life': [null, 'B♭ → C♯', 'Rises a minor third at the end.', null],
  '《超級瑪利歐兄弟》過關音樂': ['Super Mario Bros. – Course Clear', '♭VI–♭VII–I', 'The origin of the name “Mario cadence”.', null],
  'Have You Met Miss Jones?': [null, 'F; bridge B♭ → G♭ → D → G♭', 'The bridge changes to a center a major third away every two bars — a forerunner of Coltrane changes.', '0:48'],
  'Dream a Little Dream of Me': [null, 'C → A♭ → C → D♭ → F', 'Typical AABA practice: the B section goes to another key; this recording moves the second B to D♭ and the last A all the way to F.', '1:05, 1:31, 1:57, 2:23'],
  'So What': [null, 'D Dorian → E♭ Dorian → D Dorian', 'AABA: A sections in D Dorian, the B section shifted up a half step to E♭ Dorian.', 'B section of the head (bars 17–24, E♭ Dorian)'],
  'Impressions': [null, 'D Dorian → E♭ Dorian', 'The same AABA form and modal shift as “So What”.', null],
  'Giant Steps': [null, 'Three centers: B, G, E♭', 'Key centers a major third apart, linked by V7 or ii–V.', 'the three centers start right away'],
  'Countdown': [null, 'Coltrane version of Tune Up', 'Inserts the major-third cycle into the ii–V–Is.', 'starts at 10:37 in the full-album video'],
  'Tune Up': [null, 'D → C → B♭', 'ii–V–I down a whole step each time; each I becomes a minor seventh acting as the next key’s ii.', null],
  'How High the Moon': [null, 'G → F → E♭', 'Opens with a ii–V–I sequence descending by whole steps.', null],
  'All the Things You Are': [null, 'A♭ → C → G → E → E♭ → A♭', 'Several centers move around the circle of fifths; at the end of the bridge C+’s raised fifth G♯ becomes A♭, the third of Fm, back home.', null]
};
EN.refs = {
  puget22: 'Hutchinson, Music Theory for the 21st-Century Classroom 22.7: Modulation without pivot chords',
  puget226: 'Hutchinson, Music Theory for the 21st-Century Classroom 22.6: Chromatic pivot chords',
  puget232: 'Hutchinson, Music Theory for the 21st-Century Classroom 23.2: V7 and Ger⁺⁶ as pivots',
  puget233: 'Hutchinson, Music Theory for the 21st-Century Classroom 23.3: The diminished seventh as pivot',
  puget221: 'Hutchinson, Music Theory for the 21st-Century Classroom 22.1: Key changes in pop songs',
  hmsPivot: 'Harmony and Musicianship with Solfege: Common-chord modulation', hmsEnh: 'Harmony and Musicianship with Solfege: Enharmonic and other modulations', hmsSeq: 'Harmony and Musicianship with Solfege: Chromatic sequences',
  omtMix: 'Open Music Theory: Mixture pivots and reinterpreting augmented sixths', omtSeq: 'Open Music Theory: Diatonic sequences', omtModal: 'Open Music Theory: Modal schemas (Aeolian / Mario cadence)',
  intmus: 'Integrated Music Theory: Advanced modulatory techniques', intmus2: 'Integrated Music Theory: Phrase and common-tone modulation',
  ito: 'John Paul Ito (CMU): Notes on chromatic modulation', itoDim: 'John Paul Ito (CMU): Enharmonic reinterpretation of diminished sevenths', laitz: 'Laitz, The Complete Musician 28.5: The diminished seventh in modulation',
  classicfm: 'Classic FM: The greatest key changes in pop', harmonia: 'Harmonia vol. 17 (UNT): Names for the truck-driver modulation and Everett’s four types',
  giant: 'Piano With Jonny: Giant Steps and Coltrane changes', enh: 'Wikipedia: Enharmonic (All the Things You Are)', attya: 'Sax Teacher UK: Key centres of All The Things You Are',
  tuneup: 'teoria.com: ii–V–I analysis of Tune Up', descii: 'FaChords: Descending ii–V–I (Tune Up, How High the Moon)', mario: 'FaChords: Mario cadence (♭VI–♭VII–I)',
  omtModes: 'Open Music Theory: Church modes (white keys from D, E, F, G, A)', omtPopModes: 'Open Music Theory: Modes in popular music (Dorian’s major IV)',
  fiveable: 'Fiveable: Modal harmony study guide', impressionswiki: 'Wikipedia: Impressions (16 + 8 + 8 bars of So What)'
};

if (KB) {
  KB.concepts.forEach(c => { const e = EN.concepts[c.h]; if (e) c.i18nEn = e; });
  KB.methods.forEach(m => { const e = EN.methods[m.id]; if (e) m.i18nEn = Object.assign({ en: '' }, e); });
  KB.modes.forEach((m, i) => { m.i18nEn = EN.modes[i]; });
  KB.cheatEn = EN.cheat; KB.connectEn = EN.connect; KB.pitfallsEn = EN.pitfalls; KB.practiceEn = EN.practice; KB.scoringEn = EN.scoring;
  KB.songs.forEach(s => {
    const e = EN.songs[s.t] || [];
    s.i18nEn = { t: e[0] || s.t, c: e[1] || s.c, n: e[2] || s.n, a: EN.artist[s.a] || s.a, g: EN.genre[s.g] || s.g };
    if (s.v) s.v.i18nEn = { at: e[3] != null ? e[3] : null, src: s.v.src ? (EN.src[s.v.src] || s.v.src) : null };
  });
  KB.refsEn = EN.refs;
}
if (typeof module !== 'undefined' && module.exports) module.exports = EN; else G.KB_EN = EN;
})(typeof window !== 'undefined' ? window : globalThis);
