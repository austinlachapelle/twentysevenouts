import React, { useState, useEffect, useRef } from "react";
import {
  Flame, Zap, Target, Crosshair, Brain, Wind, Eye,
  Lock, Check, X, ChevronRight, ChevronLeft, Star, Award,
  TrendingUp, Sparkles,
} from "lucide-react";

/* ================================================================== */
/*  THEME — "Twilight Turf"                                            */
/* ================================================================== */
const C = {
  ink: "#071611", panel: "#0B241A", panel2: "#0F2E22", line: "#1C4736",
  grass: "#11432F", grass2: "#0E3A29", dirt: "#8A5230", dirtHi: "#A4663F",
  chalk: "#F1EEE2", text: "#E8F0EA", muted: "#86A395",
  turf: "#4CE08C", turfDim: "#27935F", clay: "#EA8348", red: "#E5533D", gold: "#F2C14E", sky: "#5FB7FF",
};

/* ================================================================== */
/*  PROGRESSION — round the bases to reach The Show                    */
/* ================================================================== */
const LEVELS = [
  { name: "Youth",       short: "YTH", base: "Home",   min: 0,    theme: "Throw strikes. Swing at strikes. Make the out." },
  { name: "High School", short: "HS",  base: "First",  min: 100,  theme: "Getting ahead, force plays, hitter's counts." },
  { name: "Collegiate",  short: "COL", base: "Second", min: 280,  theme: "Reads, two-strike battles, the sure out." },
  { name: "Rookie Ball", short: "RK",  base: "Third",  min: 520,  theme: "Leverage, situational hitting, game awareness." },
  { name: "The Show",    short: "MLB", base: "Score",  min: 820,  theme: "Tunneling, pitch recognition, the mental game." },
];
const levelFor = (xp) => { let i = 0; for (let k = 0; k < LEVELS.length; k++) if (xp >= LEVELS[k].min) i = k; return i; };
const tierUnlocked = (tier, level) => tier <= level + 1;
const tierName = (tier) => LEVELS[tier - 1].name;
const trackLevel = (player, id) => levelFor(player.reps?.[id] ?? 0);
const totalReps = (player) => Object.values(player.reps || {}).reduce((a, b) => a + b, 0);
const overallLevelFor = (total) => { let i = 0; for (let k = 0; k < LEVELS.length; k++) if (total >= LEVELS[k].min * 5) i = k; return i; };
const maxTrackLevel = (player) => Math.max(0, ...Object.values(player.reps || {}).map((x) => levelFor(x)));
const SESSION_LEN = 10;
const ADVANCE_MS = 2600;             // auto-advance delay after answering
const RATE_CAP = 20;                 // max questions answered...
const RATE_WINDOW_MS = 30 * 60 * 1000; // ...within this rolling window (30 min)
const recentCount = (times = [], now = Date.now()) => times.filter((t) => now - t < RATE_WINDOW_MS).length;
const nextSlotMs = (times = [], now = Date.now()) => {
  const inWin = times.filter((t) => now - t < RATE_WINDOW_MS).sort((a, b) => a - b);
  if (inWin.length < RATE_CAP) return 0;
  return Math.max(0, inWin[0] + RATE_WINDOW_MS - now);
};
// time until enough reps expire to allow another full session (used must drop to <= CAP-SESSION_LEN)
const sessionFreeMs = (times = [], now = Date.now()) => {
  const inWin = times.filter((t) => now - t < RATE_WINDOW_MS).sort((a, b) => a - b);
  const need = inWin.length - (RATE_CAP - SESSION_LEN);
  if (need <= 0) return 0;
  return Math.max(0, inWin[need - 1] + RATE_WINDOW_MS - now);
};
function shuffle(a){const x=[...a];for(let i=x.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[x[i],x[j]]=[x[j],x[i]];}return x;}

/* ================================================================== */
/*  CONTENT — youth fundamentals climbing to elite concepts            */
/* ================================================================== */
const TRACKS = [
  {
    id: "pitching", name: "Pitching IQ", Icon: Target, color: C.turf,
    blurb: "From filling up the zone to tunneling pitches by the count.",
    scenarios: [
      { tier: 1, title: "Fill up the zone", q: "You're just starting out as a pitcher. What's the #1 job on every pitch?", opts: ["Throw as hard as you possibly can", "Throw a strike \u2014 fill up the zone, down around the knees", "Strike everyone out with your curveball", "Aim for the very corner every time"], a: 1, why: "At the youth level, strikes win games. Your fielders turn balls in play into outs, but walks hand out free baserunners. Attack the zone down low and trust your defense." },
      { tier: 1, title: "Work down", q: "Where in the strike zone is usually toughest for hitters to drive?", opts: ["High and inside", "Down at the knees", "Right down the middle", "Letter-high"], a: 1, why: "Pitches down at the knees are hard to lift and tend to produce ground balls and weak contact." },
      { tier: 1, title: "Reset after walks", q: "You just walked two hitters in a row. What should you focus on now?", opts: ["Throw even harder", "Slow down, breathe, and just throw a strike", "Try a brand-new pitch", "Aim for the corners"], a: 1, why: "Walks snowball when you speed up and aim. Reset, simplify, and get the ball over the plate." },
      { tier: 1, title: "Trust the defense", q: "Why do coaches say 'throw strikes and let them hit it'?", opts: ["Strikeouts don't matter", "Because your defense turns most balls in play into outs", "Because hitting is easy", "Only to save your arm"], a: 1, why: "At most levels, the majority of balls in play become outs. Pounding the zone beats trying to strike everyone out." },
      { tier: 1, title: "Strikes over velo", q: "What's more important for a young pitcher \u2014 throwing hard or throwing strikes?", opts: ["Throwing as hard as possible", "Throwing strikes consistently", "Throwing curveballs", "Alternating fast and slow"], a: 1, why: "Velocity means nothing if you can't find the zone. Command of strikes is the skill that lets everything else work." },
      { tier: 1, title: "Hit the glove", q: "Your catcher sets a target. Where should you focus?", opts: ["Wherever you want", "On the glove / target", "On the batter", "On the umpire"], a: 1, why: "Pitching is about hitting your target. Focusing on the glove, not the hitter, builds command." },
      { tier: 1, title: "Know what fades", q: "You're tired late in a game. What usually slips first?", opts: ["Your control and mechanics", "Your jersey", "Your shoes", "Nothing"], a: 0, why: "As you tire, mechanics and command fade before velocity does. Recognizing it lets you simplify and repeat your delivery." },
      { tier: 1, title: "Quick outs", q: "Two outs, nobody on, weak hitter up. Best plan?", opts: ["Nibble the corners", "Attack the zone and get a quick out", "Walk him", "Throw all offspeed"], a: 1, why: "With two outs and a weak hitter, pounding the zone gets a quick out and saves pitches." },
      { tier: 1, title: "Arm care", q: "Why warm up fully before pitching?", opts: ["To look good", "To loosen the arm and prevent injury", "To waste time", "No reason"], a: 1, why: "A proper warm-up protects your arm and syncs your mechanics so your first pitch is a good one." },
      { tier: 1, title: "Own your tempo", q: "A hitter steps out to disrupt your rhythm. You should\u2026", opts: ["Rush your next pitch angrily", "Stay calm, reset, keep your routine", "Throw at him", "Quit"], a: 1, why: "Don't let a hitter dictate your tempo. Staying in your routine keeps you composed and in control." },
      { tier: 2, title: "Get ahead", q: "First pitch of an at-bat, nobody on. Smartest goal?", opts: ["Throw your trickiest pitch to fool him", "Strike one \u2014 get ahead with the pitch you trust most", "Throw a ball outside to read his timing", "Pitch around him"], a: 1, why: "Getting to 0-1 instead of 1-0 flips the at-bat. With nobody on, get ahead with your most-trusted pitch." },
      { tier: 2, title: "The 1-1 pitch", q: "The count is 1-1. Why is the next pitch so important?", opts: ["It isn't important", "1-2 vs 2-1 swings the at-bat heavily one way", "You should always waste it", "Throw your worst pitch"], a: 1, why: "1-1 is a pivot count. 1-2 puts the hitter on the defensive; 2-1 hands him a hitter's count." },
      { tier: 2, title: "Don't groove it", q: "You're ahead 0-2. The common mistake young pitchers make here is\u2026", opts: ["Throwing a get-me-over strike right down the middle", "Wasting four straight pitches", "Expanding just off the zone", "Changing speeds"], a: 0, why: "With two strikes to spare, grooving a fastball is a gift. Expand just off the plate and make him chase." },
      { tier: 2, title: "Beat a lunger", q: "A hitter is way out on his front foot, lunging at everything. Best counter?", opts: ["Throw harder fastballs", "Use offspeed to let him get even more out front", "Pitch inside only", "Walk him"], a: 1, why: "A lunging, early hitter is vulnerable to anything slow. Offspeed lets his timing beat him." },
      { tier: 2, title: "Climb back", q: "Behind 2-0, what's the priority?", opts: ["Throw a perfect corner pitch", "Get back in the count with a strike you command", "Walk him intentionally", "Throw your slowest pitch"], a: 1, why: "Down 2-0 you can't afford 3-0. Throw a strike with the pitch you trust \u2014 don't aim for the corner and risk the walk." },
      { tier: 2, title: "Strike one value", q: "Why is a first-pitch strike so valuable?", opts: ["It isn't", "Hitter production drops sharply after 0-1", "It ends the at-bat", "It saves your arm"], a: 1, why: "Average and power fall off once a hitter is behind. Stealing strike one is high-value." },
      { tier: 2, title: "Hold the runner", q: "Runner on first and you struggle holding runners. Smart focus?", opts: ["Ignore the runner", "Vary your timing and be quick to the plate", "Throw over 12 times", "Balk on purpose"], a: 1, why: "You don't need a great move \u2014 just an unpredictable, quick delivery to make the steal harder." },
      { tier: 2, title: "Don't repeat it", q: "A hitter crushed your fastball foul down the line. Next pitch idea?", opts: ["Same fastball, same spot", "Change speed or location \u2014 he's on that pitch", "Throw it harder there", "Groove another"], a: 1, why: "A long, hard foul means he timed it. Repeating the exact pitch is dangerous." },
      { tier: 2, title: "Challenge the pitcher", q: "0-0 to the opposing pitcher (a weak hitter). Plan?", opts: ["Trick him with offspeed", "Throw strikes and challenge \u2014 get the easy out", "Walk him", "Pitch around"], a: 1, why: "Against a weak-hitting pitcher, challenge him. Walking him just creates traffic for the top of the order." },
      { tier: 2, title: "Show-me pitch", q: "Why mix in a 'show-me' pitch you don't command well?", opts: ["Never throw it", "To plant doubt so the hitter can't sit on your main pitches", "To walk hitters", "To waste time"], a: 1, why: "Even a pitch the hitter knows exists keeps him honest and off your best stuff." },
      { tier: 3, title: "Read the foul ball", q: "The hitter fouls your fastball STRAIGHT BACK on a hard, early swing. That tells you\u2026", opts: ["He was way out in front \u2014 slow him down", "He was right on it, just under it \u2014 be careful repeating it", "He's guessing offspeed", "Nothing useful"], a: 1, why: "A ball fouled straight back usually means the hitter was on the pitch and a hair under it." },
      { tier: 3, title: "Late, weak foul", q: "A hitter fouls your fastball weakly the other way and late. That suggests\u2026", opts: ["He's well ahead of it", "He's a touch late \u2014 a fastball in might tie him up", "He's sitting curveball", "Nothing"], a: 1, why: "A late, weak opposite-field foul means he can't quite catch up. Bust him inside." },
      { tier: 3, title: "Sequencing", q: "Why throw a fastball in before a slider away?", opts: ["No reason", "Moving his eyes and feet inside makes the away pitch play bigger", "To hit him", "Sliders are always first"], a: 1, why: "Establishing inside changes his coverage so the away pitch looks even farther away." },
      { tier: 3, title: "Break the timing", q: "A hitter has fouled off three good two-strike pitches. Smart adjustment?", opts: ["Throw the same pitch a fourth time", "Change his eye level or speed to break his timing", "Give up and walk him", "Throw it down the middle"], a: 1, why: "If he keeps fighting off the same look, change it \u2014 up after down, slow after hard." },
      { tier: 3, title: "He's catching up", q: "Three straight fastball strikes, fouled later each time. Now?", opts: ["Fourth fastball, same spot", "Offspeed or a different look \u2014 he's catching up", "Throw harder", "Pitch out"], a: 1, why: "He's adjusting to your timing each pitch. Give him something off it before he squares it." },
      { tier: 3, title: "Eye level", q: "Why throw up in the zone after a low breaking ball?", opts: ["No reason", "Changing eye level makes the high fastball harder to track", "To waste a pitch", "To hit the batter"], a: 1, why: "Working a hitter's eyes up after going down disrupts his vertical timing." },
      { tier: 3, title: "Don't give in", q: "Power hitter, runners on, you're ahead 0-2. Approach?", opts: ["Give in with a strike", "Expand off the plate \u2014 don't let him beat you on a mistake", "Throw it down the middle", "Walk him on purpose"], a: 1, why: "Against a dangerous hitter with two strikes, the chase pitch is your friend. A mistake in the zone is damage." },
      { tier: 3, title: "Disrupt the plane", q: "What's the value of changing a hitter's eye level within an at-bat?", opts: ["None", "It disrupts his timing plane and keeps him from squaring up", "It tires him out", "It only matters for walks"], a: 1, why: "Hitters set their swing plane to a level. Moving up and down forces constant adjustment." },
      { tier: 3, title: "Exploit the flaw", q: "A hitter's front foot opens early \u2014 he pulls off the ball. Exploit it how?", opts: ["Pound him inside", "Work away \u2014 he can't cover the outer half", "Throw only fastballs", "Walk him"], a: 1, why: "A hitter pulling off struggles to reach away. Live out there and let his mechanics get him out." },
      { tier: 3, title: "Steady tempo", q: "Why keep the same tempo whether ahead or behind?", opts: ["Tempo doesn't matter", "A consistent tempo hides your situation and keeps you composed", "To speed up the game", "To tire the hitter"], a: 1, why: "Rushing when rattled tips hitters off. A steady tempo conceals pressure and keeps mechanics repeatable." },
      { tier: 4, title: "The putaway pitch", q: "1-2 count. You've blown two fastballs past a free-swinger who fouled both off LATE. Best pitch?", opts: ["Same fastball, same spot \u2014 challenge him", "Climb the ladder, then bury a breaker below it", "Hang a get-me-over curve in the zone", "Pitch out to be safe"], a: 1, why: "He's timed your velo twice \u2014 change his eye level and speed: show him a high one, then expand below." },
      { tier: 4, title: "Bases loaded, full count", q: "Bases loaded, 3-2, your best pitch is a slider you sometimes bounce. Pitch?", opts: ["Slider in the dirt and hope", "Your most-commanded strike \u2014 a walk forces in a run", "Pitch out", "Intentional ball"], a: 1, why: "A walk forces in a run, so the worst outcome is a non-competitive ball. Command a strike and make him earn it." },
      { tier: 4, title: "Establish the fastball", q: "Why do pitchers 'establish the fastball' early?", opts: ["Tradition", "To set up timing so offspeed plays off it later", "Fastballs are easiest to hit", "To waste pitches"], a: 1, why: "Hitters gear to fastball speed; showing it early makes offspeed more deceptive." },
      { tier: 4, title: "No free passes", q: "Leadoff hitter, you're up 1-2, bases empty. Pitching philosophy?", opts: ["Nibble and risk a walk", "Attack \u2014 expand the zone, no free passes to start an inning", "Throw four balls", "Pitch around him"], a: 1, why: "Leadoff walks score at a high rate. With two strikes and bases empty, attack the edges." },
      { tier: 4, title: "Pitch backward", q: "Why does pitching backward (offspeed in fastball counts) work on advanced hitters?", opts: ["It doesn't", "Good hitters sit fastball there, so offspeed catches them", "It's random", "Only to save the arm"], a: 1, why: "Disciplined hitters anticipate fastballs in hitter's counts. A located offspeed exploits exactly that." },
      { tier: 4, title: "Around the slugger", q: "Heart of the order, base open, two outs. Pitch to the slugger or around him?", opts: ["Always challenge", "Consider pitching around him to the weaker on-deck hitter", "Always walk him", "Throw down the middle"], a: 1, why: "With a base open and a weaker hitter on deck, not giving the slugger anything to hit is sound." },
      { tier: 4, title: "Attack weakness", q: "Why do advanced pitchers attack a hitter's weakness, not their own strength?", opts: ["They don't", "Pitching to the hole in his swing produces more outs", "To show off", "To waste pitches"], a: 1, why: "Even your best pitch in his happy zone gets hit. Game-planning to cold spots turns scouting into outs." },
      { tier: 4, title: "Avoid the grounder", q: "Runner on third, less than two outs, contact play likely. Pitch selection?", opts: ["Anything in the dirt", "Up in the zone / hard to hit on the ground", "Slowest pitch you have", "Groove it"], a: 1, why: "To avoid the run-scoring grounder, elevate or use a pitch that gets a miss or pop-up, not an easy grounder." },
      { tier: 4, title: "Save a look", q: "Why hold back a pitch or sequence early vs a lineup you'll see three times?", opts: ["No reason", "Showing everything early lets hitters adjust late", "To bore them", "To walk fewer"], a: 1, why: "The third time through, hitters have seen your patterns. Holding a look keeps an answer for late at-bats." },
      { tier: 4, title: "Make him earn it", q: "Tying run on second, two outs, 3-2 on a contact hitter. Best pitch?", opts: ["Your nastiest chase pitch in the dirt", "A competitive strike you command \u2014 a walk extends the inning", "Pitch out", "Intentional ball"], a: 1, why: "A walk just brings up the next hitter with two on. Command a strike and make the contact hitter earn it." },
      { tier: 5, title: "Tunneling", q: "Your fastball and slider leave on the same plane. To make them indistinguishable, you should\u2026", opts: ["Throw them from different arm slots", "Release both from the SAME slot so they look identical early", "Always lead with the slider", "Slow your arm on the slider"], a: 1, why: "Tunneling means two pitches share one early flight path and separate only after the hitter commits." },
      { tier: 5, title: "Selling the change", q: "What makes a changeup effective at the highest level?", opts: ["It's much slower and looks different", "Same arm speed and slot as the fastball, just slower", "It's thrown harder than the fastball", "You aim it at the dirt every time"], a: 1, why: "Deception, not speed, sells the changeup. Identical arm action makes the hitter commit to fastball timing." },
      { tier: 5, title: "Late separation", q: "Two pitches that 'tunnel' well should\u2026", opts: ["Look different out of the hand", "Share the same release and early path, then diverge late", "Always be the same speed", "Be thrown to obviously different spots"], a: 1, why: "The hitter can't tell them apart until it's too late. They must share an early path and split after his decision point." },
      { tier: 5, title: "Break the pattern", q: "Why might an elite pitcher throw his 3rd-best pitch in a key spot?", opts: ["By accident", "To show a look the hitter isn't geared for", "Never \u2014 only the best pitch", "To rest his arm"], a: 1, why: "Predictability gets punished. Flashing an unexpected pitch breaks the hitter's anticipation." },
      { tier: 5, title: "Vary the timing", q: "Why do elite pitchers vary release timing \u2014 quick pitch, longer hold?", opts: ["To balk", "To disrupt elite hitters' internal timing clocks", "No reason", "To rest"], a: 1, why: "The best hitters time your delivery. Varying tempo and holds scrambles that clock without tipping pitches." },
      { tier: 5, title: "Use his guess", q: "An elite hitter is sitting on your slider at 1-1 based on your patterns. Counter?", opts: ["Throw the slider anyway", "A fastball in the slider's tunnel beats his guess", "Walk him", "Throw it down the middle"], a: 1, why: "If he's geared to your slider, a fastball sharing that tunnel beats his commitment." },
      { tier: 5, title: "Effective velocity", q: "Why is 'effective velocity' (location changing perceived speed) a real edge?", opts: ["It's a myth", "Up-and-in plays faster, away-and-down plays slower \u2014 distorting timing", "Only matters for radar guns", "It tires the hitter"], a: 1, why: "Location changes perceived speed. Pairing up-and-in heat with soft away exaggerates the speed gap." },
      { tier: 5, title: "Third time through", q: "Facing a lineup the third time, your fastball's getting squared. Adjustment?", opts: ["Keep throwing it the same", "Change shape and location or lean on held-back secondaries", "Throw harder", "Give up"], a: 1, why: "Familiarity is the enemy late. Changing the fastball's look or featuring a saved pitch resets their read." },
      { tier: 5, title: "Think in pairs", q: "Why might an elite pitcher intentionally fall behind to set up a chase?", opts: ["Never on purpose", "A non-competitive ball can bait aggression on the next pitch", "To walk hitters", "It's an accident"], a: 1, why: "Showing a ball can make a hitter expand on the follow-up. The best think in pitch pairs, not single pitches." },
      { tier: 5, title: "Pitch to contact", q: "What does 'pitching to contact' mean for a command artist?", opts: ["Letting them hit homers", "Inducing weak early contact to save pitches and go deep", "Throwing only middle strikes", "Walking nobody by grooving it"], a: 1, why: "Elite command pitchers get quick, weak outs early in counts, conserving pitches and turning lineups over deep." },
    ],
  },
  {
    id: "hitting", name: "Hitting IQ", Icon: Crosshair, color: C.clay,
    blurb: "From swinging at strikes to reading spin out of the hand.",
    scenarios: [
      { tier: 1, title: "Swing at strikes", q: "Young hitter \u2014 what's the best habit at the plate?", opts: ["Swing at the first pitch every time", "Only swing at strikes you can hit hard", "Take every pitch until two strikes", "Swing as hard as you can no matter what"], a: 1, why: "Plate discipline is the foundation. Swinging at balls makes weak contact; swinging at good strikes lets you do damage." },
      { tier: 1, title: "Solid contact first", q: "What's the most important thing a young hitter learns first?", opts: ["Hitting home runs", "Hitting the ball hard with solid contact", "Bunting", "Switch-hitting"], a: 1, why: "Solid, consistent contact is the foundation. A good swing on strikes beats trying to pull everything for power." },
      { tier: 1, title: "Two-strike survival", q: "You have two strikes on you. What should change?", opts: ["Swing harder", "Choke up a little, shorten the swing, protect the plate", "Take and hope for a walk", "Bunt"], a: 1, why: "With two strikes, contact matters more than power. Shortening up and widening your zone keeps you alive." },
      { tier: 1, title: "Make him prove it", q: "The pitcher just threw two balls in the dirt. Smart approach next pitch?", opts: ["Swing no matter what", "Lay off low pitches \u2014 make him prove he can throw a strike", "Bunt", "Close your eyes and swing"], a: 1, why: "A pitcher who's bouncing pitches will likely keep doing it. Don't chase \u2014 earn a walk or a better pitch." },
      { tier: 1, title: "Balanced base", q: "What does a good hitting stance give you?", opts: ["A cool look", "Balance and a quiet base to see and react", "More power automatically", "Nothing"], a: 1, why: "A balanced, comfortable stance lets you see the ball and react without falling off-line." },
      { tier: 1, title: "Track from release", q: "Where should your eyes be as the pitcher delivers?", opts: ["On the crowd", "On the release point \u2014 the ball out of the hand", "Closed", "On the catcher"], a: 1, why: "Picking the ball up early out of the hand gives you the most time to recognize and react." },
      { tier: 1, title: "Lay off the high one", q: "You keep chasing high pitches out of the zone. Fix?", opts: ["Swing harder", "Lay off the high ball \u2014 track it down to your zone", "Choke up", "Change bats"], a: 1, why: "High pitches above the zone are tough to drive and easy to chase. Letting them go gets you better pitches." },
      { tier: 1, title: "Use the tee", q: "Why hit off a tee even at higher levels?", opts: ["It's for beginners only", "It grooves a repeatable, balanced swing", "To waste time", "No reason"], a: 1, why: "The tee removes timing so you can perfect swing path and contact point. Even pros use it." },
      { tier: 1, title: "Good at-bat", q: "Two outs, nobody on, you're up. Approach?", opts: ["Try to hit a homer", "Have a good at-bat \u2014 get on base any way", "Take all the way", "Bunt"], a: 1, why: "Getting on base keeps the inning alive. A quality at-bat beats swinging for the fences." },
      { tier: 1, title: "Make the wild guy throw it", q: "The pitcher is wild and walked the bases loaded. Your approach?", opts: ["Swing at the first thing", "Be patient \u2014 make him throw a strike before you swing", "Bunt", "Swing for a grand slam"], a: 1, why: "A pitcher who can't find the zone will likely keep missing. Forcing a strike often hands you a run for free." },
      { tier: 2, title: "Hitter's counts", q: "The count is 2-0. What does that mean for you as a hitter?", opts: ["Take no matter what \u2014 try to walk", "It's a hitter's count \u2014 look for one pitch to drive, don't expand", "Square to bunt", "Swing at anything close"], a: 1, why: "2-0, 3-1 and 2-1 are hitter's counts \u2014 the pitcher must throw a strike, so narrow to one zone and drive it." },
      { tier: 2, title: "The 3-1 green light", q: "Why is 3-1 such a dangerous count for hitters?", opts: ["It isn't", "The pitcher must throw a strike, so you can sit on one zone", "You have to take", "You should always bunt"], a: 1, why: "On 3-1 the pitcher can't afford a walk, so a strike is coming. Narrow to a single zone and unload." },
      { tier: 2, title: "Score the runner", q: "Runner on third, fewer than two outs, you're up. Productive approach?", opts: ["Swing for the fences", "Drive the ball / get it in the air to score the run", "Bunt every time", "Take all the way"], a: 1, why: "A medium-deep fly or hard grounder scores a run from third. 'Drive the ball' beats swinging for a homer." },
      { tier: 2, title: "First-pitch cookie", q: "First pitch fastball right down the middle, 0-0. Should you swing?", opts: ["Never swing 0-0", "Yes if it's a pitch you can drive \u2014 it may be the best one you see", "Always bunt", "Only with two strikes"], a: 1, why: "That cookie may be the best pitch of the at-bat. A ready hitter ambushes it instead of taking automatically." },
      { tier: 2, title: "Ambush strike one", q: "Why is swinging at the first good strike often smart?", opts: ["It never is", "The first hittable strike may be the best pitch you get", "To look aggressive", "To end at-bats fast"], a: 1, why: "Pitchers pour in a get-me-over first strike. Ambushing a hittable one beats falling behind." },
      { tier: 2, title: "0-2 goal", q: "Down 0-2, what's a realistic goal?", opts: ["Hit a homer", "Battle \u2014 protect the zone, work the count back, put it in play", "Strike out swinging hard", "Take and hope"], a: 1, why: "0-2 is a survival count. Shortening up and fighting back to even gives you a chance the at-bat doesn't deserve." },
      { tier: 2, title: "Hit behind the runner", q: "Runner on second, no outs, you're up. Team-first approach?", opts: ["Pull for power", "Hit behind the runner to move him to third", "Bunt foul", "Take all the way"], a: 1, why: "Grounding to the right side moves the runner to third with one out \u2014 a productive out that sets up a run." },
      { tier: 2, title: "Run up the count", q: "Why work the count against a starter early in a game?", opts: ["No reason", "Driving up his pitch count gets him out sooner and tires him", "To bore the crowd", "To strike out"], a: 1, why: "Long at-bats raise a starter's pitch count and fatigue, getting you into the weaker bullpen earlier." },
      { tier: 2, title: "Use your speed", q: "You're a fast runner with two strikes. Smart contact goal?", opts: ["Swing for the fences", "Put the ball on the ground / in play and use your speed", "Take", "Bunt foul"], a: 1, why: "With wheels and two strikes, contact beats power. Putting it in play pressures the defense and creates outs and errors." },
      { tier: 2, title: "Read the tell", q: "The pitcher tips his curveball by slowing his arm. Use it how?", opts: ["Ignore it", "Recognize the tell and sit on the curve when you see it", "Tell the umpire", "Swing at everything"], a: 1, why: "A pitch tell is free information. If his arm slows on the curve, anticipate it and ambush a pitch you'd otherwise just react to." },
      { tier: 3, title: "Two-strike approach", q: "0-2 against a pitcher with a nasty slider. What changes about your approach?", opts: ["Nothing \u2014 same swing and zone", "Shorten up, widen the zone, look soft-and-away, fight off close pitches", "Sit dead-red fastball", "Swing for the fences"], a: 1, why: "Two-strike hitting is competing and surviving: shorten the swing, protect the plate, anticipate his out-pitch, and battle." },
      { tier: 3, title: "Read the pattern", q: "This pitcher has thrown first-pitch curves to lefties all game. You're a lefty up 0-0. Approach?", opts: ["Sit dead-red fastball", "Anticipate the curve from the pattern, but stay on time", "Take no matter what", "Bunt"], a: 1, why: "Recognizing a pitcher's pattern lets you anticipate \u2014 while staying balanced enough to adjust." },
      { tier: 3, title: "Track the break", q: "His slider keeps starting at your hip and breaking to the outside corner. Adjustment?", opts: ["Keep swinging at the start point", "Trust it'll break \u2014 track it to the outer half or lay off", "Bail out of the box", "Close your stance hard"], a: 1, why: "If you react to where the pitch starts, you'll chase. Recognizing the shape lets you stop swinging at balls." },
      { tier: 3, title: "Hunting a pitch", q: "Why do good hitters 'hunt' a specific pitch in certain counts?", opts: ["To guess randomly", "Narrowing focus to one pitch and zone improves timing and contact", "To take more pitches", "It doesn't help"], a: 1, why: "You can't be ready for everything. Committing to one pitch and zone sharpens timing so you do real damage." },
      { tier: 3, title: "Beat the sinker", q: "A sinkerballer keeps getting you to roll over to short. Adjustment?", opts: ["Keep pulling", "Stay back and try to drive it up the middle or the other way", "Swing harder", "Take everything"], a: 1, why: "Sinkers eat up pull-happy hitters. Staying back and going middle/away keeps you on top of the ball." },
      { tier: 3, title: "Middle-away default", q: "Why look 'middle-away' as a default approach?", opts: ["No reason", "It lets you adjust in to fastballs and covers more of the plate", "To pull more", "To bunt"], a: 1, why: "Starting middle-away lets you react in on the hard stuff while covering the outer half \u2014 easier to speed up than slow down." },
      { tier: 3, title: "Anticipate the out-pitch", q: "Two strikes, his best pitch is a slider low-away. Plan?", opts: ["Look fastball middle", "Look slider away, adjust to the fastball", "Sit dead-red", "Take it"], a: 1, why: "With two strikes, anticipate his out-pitch and trust you can adjust to the fastball. Geared the other way, his bread-and-butter beats you." },
      { tier: 3, title: "Get your pitch", q: "You worked it to 3-1. The pitch is a strike but at the edge. Swing?", opts: ["Always swing 3-1", "Only if it's in your pre-set drive zone", "Always take", "Bunt"], a: 1, why: "3-1 is a 'get your pitch' count. If it isn't in the zone you sat on, take it and trade up to 3-2." },
      { tier: 3, title: "Use the whole field", q: "How do you 'use the whole field'?", opts: ["Pull everything", "Take the outer pitch the other way, pull the inner pitch", "Bunt to all fields", "Swing up always"], a: 1, why: "Letting location dictate direction \u2014 oppo on away pitches, pull on inside ones \u2014 produces hard contact." },
      { tier: 3, title: "Scout the arm", q: "Why study a pitcher's tendencies before facing him?", opts: ["It doesn't help", "Knowing his out-pitch and patterns sharpens your anticipation", "To waste time", "To copy him"], a: 1, why: "Scouting tells you what he likes in which counts. That anticipation turns reaction into a plan." },
      { tier: 4, title: "Situational hitting", q: "2-0 count, runner on 2nd, no outs, you're the 3-hitter. Approach?", opts: ["Take all the way to work a walk", "Hunt a pitch middle/middle-in you can drive \u2014 be on time", "Slap it the other way no matter the pitch", "Bunt the runner to third"], a: 1, why: "2-0 is one of the best counts. Driving the ball advances the runner anyway \u2014 don't hand the count back." },
      { tier: 4, title: "Move the runner", q: "No outs, runner on 2nd, you're a contact hitter. How do you move him?", opts: ["Pull everything", "Hit the ball to the right side / behind the runner", "Swing for power", "Bunt it foul on purpose"], a: 1, why: "A ground ball to the right side moves the runner to third with one out, setting up a sac fly." },
      { tier: 4, title: "Remember the at-bat", q: "A backdoor breaking ball got you last at-bat. This time you're 0-1. Adjustment?", opts: ["Forget it happened", "Remember the look \u2014 be ready for the breaker on the outer edge", "Sit fastball only", "Crowd the plate blindly"], a: 1, why: "At-bats build on each other. Anticipating the repeat is how advanced hitters make in-game adjustments." },
      { tier: 4, title: "Trust your eyes", q: "Why might a hitter take a close 2-2 pitch he reads as a ball?", opts: ["He's lazy", "Trusting his trained eye and zone discipline even with two strikes", "To strike out", "You should never take with two strikes"], a: 1, why: "Elite discipline trusts the read even under pressure. Expanding just because the count is deep produces weak chases." },
      { tier: 4, title: "Infield in", q: "Infield is in, runner on third, less than two outs. Approach?", opts: ["Ground ball anywhere", "Look to elevate / hit it past the drawn-in infield", "Bunt", "Take"], a: 1, why: "With the infield in, a routine grounder is an out at home. Driving the ball in the air or past them scores the run." },
      { tier: 4, title: "Time the velo", q: "Why might a hitter take a fastball strike early just to 'see' velocity?", opts: ["Laziness", "Timing up live velocity sharpens later swings", "To walk", "Never"], a: 1, why: "A look at live speed calibrates your timing. Spending a pitch to gauge velocity can pay off the rest of the at-bat." },
      { tier: 4, title: "Third look", q: "Late innings, you've seen the reliever's slider twice. Third time. Edge?", opts: ["No memory of it", "Use the prior looks to recognize and time the slider", "Sit fastball only", "Guess"], a: 1, why: "Each look is data. By the third slider you should recognize its shape and timing and be ready to do damage." },
      { tier: 4, title: "Stay back on spin", q: "Why is 'staying on the breaking ball' hard, and how do good hitters do it?", opts: ["You can't", "Keep weight back and let the ball travel, trusting recognition", "Lunge early", "Pull off"], a: 1, why: "Breaking balls beat hitters who commit early. Staying back lets recognition catch up so you don't lunge at spin." },
      { tier: 4, title: "Sacrifice when needed", q: "Runner on first, no outs, team needs one run late. Option?", opts: ["Always swing away", "A sacrifice bunt to move him into scoring position can be right", "Strike out", "Take all the way"], a: 1, why: "In a one-run, late-game spot, trading an out to advance the runner is a legitimate, high-IQ team play." },
      { tier: 4, title: "Plan but adjust", q: "Why do advanced hitters have a plan but stay adjustable?", opts: ["Plans don't matter", "A plan focuses you; adjustability handles what you didn't expect", "To overthink", "To take more"], a: 1, why: "A clear plan sharpens timing, but rigid hitters get exposed. Commit to an approach while staying loose enough to react." },
      { tier: 5, title: "Reading spin", q: "How do elite hitters pick up a breaking ball early?", opts: ["They wait to see where it ends up", "They read spin and shape in the first few feet out of the hand", "They guess before every pitch", "They watch the catcher's glove"], a: 1, why: "Elite recognition happens in the first ~15 feet \u2014 reading release and spin, identifying the pitch before it breaks." },
      { tier: 5, title: "Handling velocity", q: "How do the best hitters handle high velocity?", opts: ["Swing earlier at everything", "Simplify their load and timing, hunt a tight zone", "Choke up and slap", "Guess location every pitch"], a: 1, why: "There's no time to gear up mid-pitch. Hitters quiet their movement, start on time, and hunt a small zone." },
      { tier: 5, title: "Beating the tunnel", q: "A pitcher's fastball and changeup tunnel perfectly. Your counter as an elite hitter?", opts: ["Guess every pitch", "Use count and scouting tendencies to commit to a plan", "Always sit changeup", "Stop swinging"], a: 1, why: "If two pitches look identical out of the hand, pure recognition won't save you \u2014 anticipation will." },
      { tier: 5, title: "Stay inside the ball", q: "What does 'staying inside the ball' let an elite hitter do?", opts: ["Only pull the ball", "Drive pitches to all fields and handle the outer half", "Bunt better", "Swing harder"], a: 1, why: "Keeping the hands inside the ball lets you cover the outer half and drive the ball the other way." },
      { tier: 5, title: "Hunt a zone", q: "Why do elite hitters 'hunt' a small zone vs top velocity?", opts: ["To guess", "Reaction time is too short \u2014 committing to a small zone is the only way", "No reason", "To take pitches"], a: 1, why: "At high velocity there's no time to cover everything. Narrowing to a small damage zone is how you catch up." },
      { tier: 5, title: "Counter the splitter", q: "An elite reliever throws 99 with a 91 splitter that tunnels. Best counter?", opts: ["React to each pitch", "Anticipate by count and scouting, commit to a side", "Sit splitter always", "Stop swinging"], a: 1, why: "Perfect tunneling defeats pure reaction. Use counts and scouting to commit to a likely pitch." },
      { tier: 5, title: "Coverage vs spin", q: "Why is covering spin a function of where you start your eyes?", opts: ["It isn't", "Starting away lets you cover the slider and adjust in", "To pull", "To bunt"], a: 1, why: "Spin away is the toughest cover. Starting out there lets you handle the breaker while reacting in on velocity." },
      { tier: 5, title: "Exploit a tip", q: "How does an elite hitter exploit a pitcher who tips pitches?", opts: ["He doesn't notice", "Picks up the tell and sits on the pitch with certainty", "Tells everyone loudly", "Swings randomly"], a: 1, why: "A tipped pitch removes the guesswork. The best read the tell and ambush the pitch they know is coming." },
      { tier: 5, title: "Trust the deep take", q: "Why might an elite hitter purposely take a borderline 2-2 pitch?", opts: ["He's passive", "Trusting his elite zone read avoids weak two-strike chases", "To strike out", "Never"], a: 1, why: "Elite discipline trusts the trained eye even with two strikes. Chasing a ball just because it's deep produces weak outs." },
      { tier: 5, title: "Own the zone", q: "What's 'controlling the strike zone' at the highest level?", opts: ["Swinging a lot", "Swinging only at pitches you can damage and laying off the rest", "Taking everything", "Bunting"], a: 1, why: "The best dominate the zone \u2014 punish strikes they can drive, refuse to expand, and force pitchers into their hitting areas." },
    ],
  },
  {
    id: "situational", name: "Situational IQ", Icon: Eye, color: C.sky,
    blurb: "From making the simple out to reading game state late.",
    scenarios: [
      { tier: 1, title: "Make the out", q: "Nobody on base. A ground ball is hit right to you. Simplest right play?", opts: ["Throw to first base for the out", "Run around with the ball", "Throw it home", "Hold onto it and wait"], a: 0, why: "Field it cleanly, then make a strong, accurate throw to first. The simple, sure play is almost always right." },
      { tier: 1, title: "Finish the play", q: "Fly ball hit to you in the outfield, nobody on. After the catch, your job is\u2026", opts: ["Hold the ball and celebrate", "Catch it and get it back to the infield quickly", "Throw it into the stands", "Run it to the dugout"], a: 1, why: "The play isn't over at the catch. Getting the ball back in quickly keeps runners from advancing." },
      { tier: 1, title: "Look first", q: "Where should you look first after fielding a grounder with a runner on base?", opts: ["At the dugout", "Glance the runner, know the situation, then make the right throw", "Always throw home", "Never look"], a: 1, why: "Knowing where the runners are before you throw prevents giving away bases." },
      { tier: 1, title: "Pre-pitch prep", q: "Before every pitch, smart fielders ask themselves\u2026", opts: ["What's for dinner", "How many outs there are and what to do if the ball comes to them", "Nothing", "Who's watching"], a: 1, why: "Pre-pitch, the best fielders rehearse the play: outs, runners, and 'where do I go?' That prep turns hesitation into action." },
      { tier: 1, title: "Call the ball", q: "Pop fly between you and another fielder. What prevents a collision?", opts: ["Both go for it", "Call for it loudly \u2014 communicate", "Both stop", "Close your eyes"], a: 1, why: "Calling the ball loudly tells teammates who has it, preventing collisions and dropped balls." },
      { tier: 1, title: "Set your feet", q: "Ball hit to you with no runners and you have time. Throw how?", opts: ["As fast and wild as possible", "Set your feet and make an accurate throw", "Underhand it casually", "Throw it away"], a: 1, why: "With time, accuracy beats speed. Setting your feet turns a routine play into a sure out." },
      { tier: 1, title: "Back it up", q: "There's a play at second base and the ball isn't hit to you in the outfield. What should you do?", opts: ["Stand still and watch", "Move behind the play to back up a possible overthrow", "Run to the dugout", "Cover home plate"], a: 1, why: "Outfielders hustle behind infield plays so an errant throw doesn't become extra bases. Backing up the play is real IQ even when the ball isn't hit to you." },
      { tier: 1, title: "Easy out at first", q: "Runner on first, ground ball to you at first base. Simple play?", opts: ["Throw home", "Step on first, or tag the runner \u2014 easy out", "Throw to the outfield", "Hold it"], a: 1, why: "At first base you can simply tag the bag or the runner. Take the simplest sure out available." },
      { tier: 1, title: "Hustle saves runs", q: "Why hustle to back up a base even when the ball isn't near you?", opts: ["No reason", "An overthrow turns into extra bases without a backup", "To get tired", "To look busy"], a: 1, why: "Errant throws happen. A fielder backing up the base limits the damage \u2014 quiet hustle plays save runs." },
      { tier: 1, title: "Decide early", q: "Before the pitch with a runner on, you should know\u2026", opts: ["The snack bar menu", "Where you'll throw if the ball comes to you", "Nothing", "The score only"], a: 1, why: "Deciding your play before the pitch means no hesitation when the ball is hit." },
      { tier: 2, title: "Force outs", q: "Runner on 1st, ground ball to you at shortstop. Where's the easiest out?", opts: ["Tag the runner yourself", "Step on 2nd or flip to the 2B \u2014 it's a force play", "Throw home", "Always go to first"], a: 1, why: "He's forced to second \u2014 just beat him to the bag. Recognizing forces is the first step to turning two." },
      { tier: 2, title: "Is it a force?", q: "Runner on 1st only. Is there a force play at third base?", opts: ["Yes, always", "No \u2014 the runner isn't forced to third", "Only with two outs", "Only in extra innings"], a: 1, why: "A force exists only when a runner behind forces the lead runner. A runner reaching third must be tagged, not forced." },
      { tier: 2, title: "Lead force", q: "Runners on 1st and 2nd, ground ball to third. Easiest sure out?", opts: ["Step on third for the force", "Throw home", "Tag the runner", "No play"], a: 0, why: "With runners forced, the third baseman steps on the bag \u2014 the closest, surest out, and it removes the lead runner." },
      { tier: 2, title: "DP depth", q: "Why do infielders play 'double-play depth' with a runner on first?", opts: ["No reason", "Being closer to the bag buys time to turn two", "To rest", "To hit better"], a: 1, why: "Playing in and toward the bag shortens the feed to second, buying the split-seconds to turn a double play." },
      { tier: 2, title: "All forced", q: "Runners on 1st and 2nd, ground ball to short. Where are the force outs?", opts: ["Only at first", "At third, second, or first \u2014 all forced", "Only at home", "No force"], a: 1, why: "With runners on first and second, the lead runners are forced, so third, second, and first are all force plays." },
      { tier: 2, title: "Bases loaded DP", q: "Bases loaded, ground ball to you at second base. Easiest double play?", opts: ["Tag everyone", "Step on second, then throw to first", "Throw home only", "Hold it"], a: 1, why: "Touch second for the force, then fire to first. The middle-infield turn is the cleanest DP with the bases loaded." },
      { tier: 2, title: "Hold him on", q: "Why does the first baseman hold a runner on?", opts: ["To chat", "To shorten the runner's lead and prevent an easy steal", "No reason", "To rest"], a: 1, why: "Holding the runner keeps his lead short, making it harder to steal second." },
      { tier: 2, title: "Depth and the run", q: "Runner on third, normal depth, grounder to short, 1 out, tie game. Play?", opts: ["Always home", "Take the out at first if you can't get the runner", "Throw to the stands", "Tag short"], a: 1, why: "At normal depth the runner often scores anyway; take the sure out at first unless you're playing in to stop the run." },
      { tier: 2, title: "Same page", q: "Why communicate 'how many outs' between pitches?", opts: ["It's pointless", "So everyone makes the same correct decision on a ball in play", "To stall", "For fun"], a: 1, why: "Defenses fail when fielders disagree on the out count. Constant communication keeps everyone on the same play." },
      { tier: 2, title: "Unforced at third", q: "Ground ball to third, runner on second (not forced) breaks for third. Play?", opts: ["Throw to first for the out", "Always chase the runner", "Throw to the outfield", "Hold it"], a: 0, why: "The runner isn't forced \u2014 take the sure out at first. Don't risk an errant throw chasing an unforced runner." },
      { tier: 3, title: "The sure out", q: "Runner on 2nd, 1 out. Sharp grounder right at you at SS. The runner FREEZES. Play?", opts: ["Look the runner back, then take the sure out at first", "Fire behind the runner to second", "Run at the runner", "Charge home"], a: 0, why: "He froze \u2014 there's no play on him. Check him, then bank the out you're sure of. Trading a sure out for a gamble extends innings." },
      { tier: 3, title: "Unforced runner", q: "Runner on 2nd, 1 out, ground ball to short. Runner breaks for third. Best play?", opts: ["Throw across to first (he's not forced)", "Always chase the runner", "Throw it into the outfield", "Hold it forever"], a: 0, why: "The runner isn't forced \u2014 take the sure out at first and concede third. Chasing risks throwing it away." },
      { tier: 3, title: "Hit the cutoff", q: "Single to right, runner rounding second. Who's the cutoff and what's the goal?", opts: ["No cutoff needed", "Hit the cutoff to relay accurately and stop the trail runner", "Throw to the stands", "Throw home always"], a: 1, why: "The cutoff lets you relay strongly and adjust. Even without the lead runner, it stops the batter from taking second." },
      { tier: 3, title: "Defend the bunt", q: "Sac bunt with a runner on first, no outs. Default smart play?", opts: ["Always throw to third", "Get the sure out at first unless the lead force is clearly there", "Let it roll and hope it's foul", "Tag the bunter"], a: 1, why: "The offense is gifting an out \u2014 take the certain one at first unless the force at second is clearly there." },
      { tier: 3, title: "Cut to third", q: "Single to left, runner going first-to-third. Cutoff alignment?", opts: ["No cutoff", "The SS/3B lines up the relay to third", "Throw to the stands", "Everyone runs"], a: 1, why: "The cut man aligns the throw to third and can redirect it, keeping the batter from advancing behind the play." },
      { tier: 3, title: "Right field relay", q: "Runner on first, base hit to right, you're the right fielder. Throw where?", opts: ["Straight to third over everyone", "To the cutoff man to read the play", "To the stands", "Hold it forever"], a: 1, why: "Hitting the cutoff lets the infield decide the best play and prevents the batter taking second on a wild throw." },
      { tier: 3, title: "Turn two", q: "First and third, one out, ground ball to short. Best double-play feed if the run isn't critical?", opts: ["Always home", "Turn two \u2014 second to first", "Throw to third", "Hold it"], a: 1, why: "With a non-critical run, the 6-4-3 ends the inning and is worth conceding the run from third in many game states." },
      { tier: 3, title: "No play home", q: "Runner on second, single to center, you're the cutoff and there's no play at home. Job?", opts: ["Let it go", "Cut it and check the batter advancing to second", "Throw to the stands", "Sit down"], a: 1, why: "If the lead runner scores easily, cut the throw and keep the batter at first \u2014 don't give a base on a throw that won't get an out." },
      { tier: 3, title: "Concede a base", q: "Why does a defense 'concede' a base sometimes?", opts: ["Laziness", "Taking the sure out while conceding a meaningless base prevents bigger damage", "No reason", "To lose"], a: 1, why: "Chasing every runner invites errors. Conceding a base that doesn't hurt you while securing an out is winning defense." },
      { tier: 3, title: "Pitcher fielding bunt", q: "Bunt down, runner on first, you're the pitcher fielding it. Default?", opts: ["Always force at second", "Get the sure out at first unless the lead force is clean", "Throw home", "Eat it"], a: 1, why: "On a sac bunt, take the certain out at first unless the force at second is clearly there. Don't gamble the sure out away." },
      { tier: 4, title: "Know the situation", q: "Runners on 1st and 2nd, 1 out, slow chopper to third. Smartest play?", opts: ["Always go for the double play at 2nd", "Take the out you can actually get \u2014 the lead force or first", "Throw home", "Tag the runner going by"], a: 1, why: "On a slow-hit ball the DP often isn't there. Take the out you can get rather than rush a turn and end up with nobody out." },
      { tier: 4, title: "Protect the lead", q: "Up 3 runs, bottom 9, runner on 1st, 0 outs. Defensive priority?", opts: ["Get the lead runner at all costs", "Just get outs \u2014 the run on first doesn't beat you", "Throw home", "Walk everyone"], a: 1, why: "With a three-run lead, the runner on first is meaningless. Record outs safely \u2014 never risk an error chasing him." },
      { tier: 4, title: "Concede the run?", q: "Runner on 3rd, 1 out, grounder to a drawn-in infield, mid-game, you lead by 2. Play?", opts: ["Always home", "It depends \u2014 taking the sure out and conceding one run can be right", "Throw to the stands", "Tag your own teammate"], a: 1, why: "Game state drives it. With a lead, taking the out and conceding one run is often smarter than risking everything." },
      { tier: 4, title: "Why cutoffs matter", q: "Why hit the cutoff instead of always throwing home?", opts: ["It's slower for no reason", "The cutoff redirects the throw and stops trail runners advancing", "To show off", "You never should"], a: 1, why: "A long airmailed throw lets other runners advance and can sail. The cutoff keeps it accurate and limits extra bases." },
      { tier: 4, title: "One-run-lead read", q: "Up 1, bottom 9, runner on 2nd, 1 out, single to center. Cut man's read?", opts: ["Always throw home", "If no clean play at the plate, hold the batter at first", "Throw to the stands", "Let everyone advance"], a: 1, why: "Prevent the tying run only if the play is there; otherwise secure outs and keep the batter out of scoring position." },
      { tier: 4, title: "When to play in", q: "Why play the infield 'in' only in specific situations?", opts: ["Always play in", "It stops a run but turns routine grounders into hits \u2014 only when the run is critical", "Never play in", "For comfort"], a: 1, why: "Drawn-in infield trades range for run prevention. You accept those extra hits only when stopping one run matters." },
      { tier: 4, title: "Two-out gapper", q: "Two outs, runner on first, ball in the gap. Outfielder's priority?", opts: ["Hold the runner at second", "Hit the cutoff to keep the batter off second", "Throw home", "Throw to the stands"], a: 1, why: "With two outs you concede a run on a gapper; the priority is preventing the batter reaching scoring position." },
      { tier: 4, title: "Score changes the out", q: "Why does the game score change which out you take?", opts: ["It doesn't", "A big lead means take any out; a tie means prevent the key run", "Score is irrelevant", "Only late"], a: 1, why: "Run value changes with the score. Protecting a lead means outs over heroics; a tight game may require conceding outs." },
      { tier: 4, title: "Pre-decide the play", q: "Runner on third, contact play likely, ground ball to you. Pre-decided action?", opts: ["Decide after fielding", "Know your play (home or first) before the pitch based on game state", "Always home", "Always first"], a: 1, why: "Contact plays happen fast. Deciding before the pitch removes the hesitation that lets the run score." },
      { tier: 4, title: "Play 27 outs", q: "Why do good defenses avoid the 'big inning'?", opts: ["No reason", "Limiting damage and not giving extra outs prevents crooked numbers", "To slow play", "For style"], a: 1, why: "Errors and risky plays gift outs back and fuel big innings. Taking the sure out every time keeps innings small." },
      { tier: 5, title: "Game state", q: "Tie game, bottom 9, winning run on 3rd, 1 out, infield in. Ground ball to short. Where's the play?", opts: ["Turn two", "Throw home \u2014 keep the winning run from scoring", "Take the out at first", "Run at the runner"], a: 1, why: "With the winning run 90 feet away in a tie game, nothing else matters. The infield is in for exactly this \u2014 go home." },
      { tier: 5, title: "Look him back", q: "Tie game, bottom 10, winner on 2nd, 1 out, ball to short. Elite read?", opts: ["Routine out at first", "Check the runner so he can't reach third, then take the sure out", "Throw home", "Turn two"], a: 1, why: "You can't let the winning run reach third where a fly scores him. Look him back, then take the out." },
      { tier: 5, title: "Positioning", q: "Why do elite defenses position based on hitter spray charts?", opts: ["For show", "To stand where the ball is most likely hit, turning hits into outs", "To confuse umpires", "It's against the rules"], a: 1, why: "Positioning is information turned into outs. Knowing where a hitter hits lets you stand in the right spot pre-pitch." },
      { tier: 5, title: "Control the run game", q: "Late, close game, fast runner on 1st. The battery's high-IQ consideration?", opts: ["Ignore him", "Vary holds and be quick to the plate to limit the steal", "Throw over 10 times", "Pitch from a full windup"], a: 1, why: "Controlling the running game is run prevention. Quick times, varied holds, and slide steps take away the steal." },
      { tier: 5, title: "Shift by count", q: "Why do elite teams position by count as well as hitter?", opts: ["For show", "Spray tendencies change by count, so positioning adjusts pitch to pitch", "It's banned", "No reason"], a: 1, why: "A hitter's likely contact changes with the count and pitch called. Elite defenses move accordingly." },
      { tier: 5, title: "Deny the tag", q: "Winning run on 3rd, 1 out, fly to medium right. Right fielder's job?", opts: ["Catch and relax", "Catch and throw a strong, accurate ball home to deny the tag", "Throw to the stands", "Let it drop"], a: 1, why: "The runner will tag and try to score. A quick catch and accurate throw home gives a shot to deny the run." },
      { tier: 5, title: "Align pre-pitch", q: "Why do battery and infield discuss situations pre-pitch in big spots?", opts: ["To waste time", "Aligning on the plan (steal, bunt, contact) ensures the right reaction", "To confuse", "No reason"], a: 1, why: "In leverage spots there's no time to think. A pre-pitch meeting aligns everyone so the play executes instantly." },
      { tier: 5, title: "Stop the run", q: "Bases loaded, 1 out, tie game late, sharp grounder to short. To prevent the run AND get outs?", opts: ["6-4-3 around the horn (run scores)", "Home for the force, then to first if possible", "Just one out at first", "Tag the runner going by"], a: 1, why: "With the run critical, throwing home forces the lead runner (no run) and the catcher can complete a DP at first." },
      { tier: 5, title: "Rehearse the read", q: "Why do elite defenders 'pre-pitch' a worst-case and best-case play?", opts: ["Overthinking", "Rehearsing reads makes the reaction instant in high-leverage moments", "No reason", "To stall"], a: 1, why: "Visualizing the play before the pitch turns a split-second decision into a rehearsed reaction." },
      { tier: 5, title: "Team run prevention", q: "Late, one-run lead, fast runner on first. Beyond the pitcher, who manages the run game?", opts: ["Nobody", "The catcher (pop time, calls) and middle infielders (holds, pickoffs)", "Only the umpire", "The outfield"], a: 1, why: "Controlling the run game is a team effort: the catcher's pop time and the middle infielders' holds all combine to deny the steal." },
    ],
  },
  {
    id: "mental", name: "Mental Game", Icon: Brain, color: C.red,
    blurb: "From shaking off an error to resetting after real damage.",
    scenarios: [
      { tier: 1, title: "Shake it off", q: "You boot a ground ball for an error. Best mindset?", opts: ["Get angry and replay it", "Shake it off \u2014 everyone makes errors, lock into the next play", "Hope the ball isn't hit to you again", "Blame the field"], a: 1, why: "Errors are part of baseball \u2014 even pros make them. Players who bounce back let it go fast. A short memory is a skill." },
      { tier: 1, title: "After a strikeout", q: "You struck out badly. Walking back to the dugout, the best move is\u2026", opts: ["Throw your helmet", "Let it go and think about what you'll do next at-bat", "Sulk on the bench", "Blame the umpire"], a: 1, why: "Frustration is normal, but sulking carries failure forward. Channel it into a plan for next time." },
      { tier: 1, title: "Down big", q: "Your team is losing badly. How does a good teammate act?", opts: ["Give up", "Keep competing and encourage teammates", "Argue with the coach", "Stop trying"], a: 1, why: "Effort and attitude are always in your control. Staying engaged and lifting teammates is what coaches notice most." },
      { tier: 1, title: "Nerves are normal", q: "You're nervous before a big game. That feeling means\u2026", opts: ["You're going to fail", "It's normal \u2014 nerves mean you care; turn them into focus", "You should quit", "Something is wrong with you"], a: 1, why: "Nerves are just energy and a sign the game matters. The best players channel them into focus." },
      { tier: 1, title: "Take coaching", q: "Your coach corrects you in front of teammates. Best response?", opts: ["Argue back", "Listen, apply it, and move on", "Sulk", "Ignore it"], a: 1, why: "Coaching is help, not an attack. Taking instruction without ego is how you get better and earn trust." },
      { tier: 1, title: "Pick up a teammate", q: "A teammate makes an error behind you. You should\u2026", opts: ["Glare at him", "Pick him up \u2014 say 'next one'", "Blame him to the coach", "Pout"], a: 1, why: "Everyone makes errors. Supporting a teammate keeps the team loose and is the attitude others want around." },
      { tier: 1, title: "Stay ready", q: "You struck out and your team needed a hit. Walking back, you\u2026", opts: ["Throw your helmet", "Hold your head up and stay ready to help on defense", "Quit trying", "Cry in the dugout"], a: 1, why: "Failure is part of the game. Bouncing back with effort and staying engaged for your team is the mature response." },
      { tier: 1, title: "Have fun", q: "Why is having fun important even when competing hard?", opts: ["It isn't", "Loose, enjoying players perform better than tight, fearful ones", "To distract you", "Fun is bad"], a: 1, why: "Playing tight and afraid hurts performance. Competing hard while enjoying the game keeps you at your best." },
      { tier: 1, title: "A simple breath", q: "Before stepping in to hit, a quick deep breath helps because\u2026", opts: ["It wastes time", "It calms your body and focuses your mind", "It tires you", "It does nothing"], a: 1, why: "A simple breath lowers tension and centers your focus on the pitch. Small routines build composure." },
      { tier: 1, title: "On the bench", q: "You're not in the starting lineup today. Good mindset?", opts: ["Sulk on the bench", "Stay ready, cheer your team, be ready when called", "Ask to go home", "Argue"], a: 1, why: "Your attitude when you're not playing says everything. Staying ready and supportive earns playing time and respect." },
      { tier: 2, title: "Bad call", q: "Best way to handle a bad call from the umpire?", opts: ["Argue every pitch", "Accept it and refocus \u2014 you can't control the ump", "Give up the at-bat", "Throw your bat"], a: 1, why: "Umpires miss calls; arguing rattles you. Letting it go and locking back in is the controllable response." },
      { tier: 2, title: "Control the controllables", q: "What does 'control the controllables' mean?", opts: ["Control everything", "Focus on your effort, attitude, and prep \u2014 not what you can't change", "Control the other team", "Control the weather"], a: 1, why: "You can't control umpires, the field, or luck \u2014 only your effort, attitude, focus, and prep." },
      { tier: 2, title: "Don't carry it", q: "You made an error last inning. Coming up to bat, you should\u2026", opts: ["Carry the error to the plate", "Separate defense from offense \u2014 fresh focus for this at-bat", "Make up for it with a home run", "Ask to sit"], a: 1, why: "Letting one phase bleed into another compounds mistakes. Treat each at-bat as a fresh start." },
      { tier: 2, title: "Why a routine", q: "Why do players develop a consistent pre-pitch routine?", opts: ["Superstition only", "It creates focus and consistency under pressure", "To waste time", "Coaches require it"], a: 1, why: "A repeatable routine gives your mind an anchor so big moments feel familiar." },
      { tier: 2, title: "Still in it", q: "You gave up a couple runs but it's still a close game. Mindset?", opts: ["It's over, I'm done", "One pitch at a time \u2014 keep competing", "Blame the defense", "Give in"], a: 1, why: "A few runs isn't the end. Resetting and competing for the next out keeps you and your team in the game." },
      { tier: 2, title: "Effort over scoreboard", q: "Why focus on your effort rather than the scoreboard?", opts: ["Scoreboard is everything", "Effort is in your control; obsessing over the score adds pressure", "No reason", "To ignore the game"], a: 1, why: "You can't control the score directly, but you control how hard and smart you play." },
      { tier: 2, title: "Don't press", q: "You're pressing at the plate trying to end a slump. Better approach?", opts: ["Try even harder", "Relax, simplify, focus on a good at-bat not a hit", "Change your swing", "Give up"], a: 1, why: "Pressing tightens you up and deepens slumps. Relaxing and aiming for a quality at-bat lets results come." },
      { tier: 2, title: "Visualize", q: "Why visualize success before a game or at-bat?", opts: ["It's silly", "Mental reps build confidence and prime good execution", "To waste time", "It doesn't work"], a: 1, why: "Picturing yourself executing primes your body and builds belief. Visualization is a real, trainable skill." },
      { tier: 2, title: "Steady a teammate", q: "A teammate is hot-headed after a call. As a leader you\u2026", opts: ["Join him yelling", "Calm him and refocus the team", "Ignore it", "Report him"], a: 1, why: "Composure is contagious. Steadying a frustrated teammate keeps the whole team focused on the next play." },
      { tier: 2, title: "Body language", q: "Why keep the same body language whether winning or losing?", opts: ["No reason", "Steady body language hides weakness and steadies teammates", "To look cool", "To trick the umpire"], a: 1, why: "Opponents read slumped shoulders. Strong, consistent body language conceals frustration and keeps your team confident." },
      { tier: 3, title: "Have a routine", q: "What helps you stay calm and focused in a big moment?", opts: ["Thinking about the score and the crowd", "A consistent pre-pitch routine you run every time", "Trying not to think at all", "Changing your approach when nervous"], a: 1, why: "A routine \u2014 same breath, same steps, same focus point \u2014 gives your mind something to lock onto." },
      { tier: 3, title: "0-for-3", q: "You're 0-for-3 with a strikeout, up in a close game. Mindset?", opts: ["I always fail", "This is a new at-bat \u2014 trust my approach and compete", "Just don't strike out", "Swing at everything"], a: 1, why: "Past at-bats don't determine this one. Trusting your prep and competing pitch-to-pitch breaks tough days." },
      { tier: 3, title: "Trying too hard", q: "What's the danger of 'trying too hard' in a big moment?", opts: ["No danger", "Tension and over-effort hurt timing and mechanics", "It always helps", "You can't try too hard"], a: 1, why: "Squeezing the bat or overthrowing wrecks rhythm. Controlled aggression produces your best, most repeatable performance." },
      { tier: 3, title: "Pick him up", q: "A teammate is struggling and frustrated. High-IQ leadership move?", opts: ["Pile on", "Pick him up and refocus him on the next play", "Ignore him", "Tell the coach to bench him"], a: 1, why: "Belief and composure are contagious. Picking up a struggling teammate steadies the whole team." },
      { tier: 3, title: "Stop the bleed", q: "You walked the leadoff man in a tight inning. Self-talk?", opts: ["Here we go again, I'm losing it", "One pitch \u2014 get this next guy", "I should come out", "It's the ump's fault"], a: 1, why: "Spiraling after a walk invites more. A present-focused cue on the next hitter stops the bleed." },
      { tier: 3, title: "Repeatable state", q: "Why do good players have a consistent pre-performance routine?", opts: ["Superstition", "It creates a repeatable mental state and reduces big-moment nerves", "To waste time", "Coaches force it"], a: 1, why: "A routine triggers the same focused state every time, so pressure situations feel familiar rather than overwhelming." },
      { tier: 3, title: "Own the mistake", q: "You make a mental mistake on the bases. Between innings you should\u2026", opts: ["Dwell on it all game", "Acknowledge it, learn it, and reset for the next chance", "Hide it", "Blame a teammate"], a: 1, why: "Own it briefly, take the lesson, and move on. Dwelling drags it forward; ignoring it repeats it." },
      { tier: 3, title: "Don't compare", q: "Why is comparing yourself to other players usually harmful?", opts: ["It motivates", "It pulls focus from your own controllable process", "It always helps", "No reason"], a: 1, why: "You can only control your own game. Comparison breeds pressure; focusing on your process is where growth happens." },
      { tier: 3, title: "Tune out the noise", q: "A loud crowd is rattling you on the mound. Refocus tool?", opts: ["Yell back", "Narrow focus to the catcher's glove and your breath", "Cover your ears", "Rush pitches"], a: 1, why: "Shrinking your world to the target and your breathing tunes out the noise and keeps you executing one pitch." },
      { tier: 3, title: "Practice like a game", q: "Why treat practice with game-like focus?", opts: ["No reason", "You play how you practice \u2014 focused reps build clutch habits", "To tire out", "To impress coaches only"], a: 1, why: "Pressure habits are built in practice. Treating reps seriously trains the focus you'll rely on in games." },
      { tier: 4, title: "In a slump", q: "You're in a 2-week slump. Most productive response?", opts: ["Overhaul everything in a panic", "Trust your work, simplify, and focus on quality at-bats", "Stop practicing", "Change your swing daily"], a: 1, why: "Panic and constant tinkering deepens slumps. Trusting your foundation and judging the process gets you out faster." },
      { tier: 4, title: "Process over results", q: "Why do advanced players focus on 'process over results'?", opts: ["Results don't matter at all", "You control your process; results have luck baked in", "To make excuses", "Coaches say so"], a: 1, why: "You can hit it hard and line out, or get jammed for a hit. Judging your decisions and swings keeps you stable." },
      { tier: 4, title: "Self-talk", q: "Closing out a tight game on the mound. Best self-talk?", opts: ["Don't walk him, don't hang it, don't lose", "Simple positive cues: 'hit the glove,' 'this pitch'", "Think about failing", "Replay your last bad outing"], a: 1, why: "Negative, outcome-based thoughts create tension. Short, positive cues keep your focus on the next pitch." },
      { tier: 4, title: "Judge the contact", q: "You're 0-for-your-last-15 but hitting it hard. How to judge yourself?", opts: ["By the hits (poorly)", "By the quality of contact and at-bats", "Quit", "Overhaul everything"], a: 1, why: "Hard contact with no luck is a process win. Judging quality at-bats, not the box score, keeps confidence intact." },
      { tier: 4, title: "Separate identity", q: "Why do advanced players separate identity from performance?", opts: ["They don't", "A bad game doesn't make you a bad player \u2014 it protects confidence", "To make excuses", "No reason"], a: 1, why: "Tying self-worth to results makes slumps devastating. Separating the two lets you fail, learn, and compete freely." },
      { tier: 4, title: "Compartmentalize", q: "You let a bad inning carry into your at-bat and press. Lesson?", opts: ["It's fine", "Compartmentalize \u2014 each phase of the game gets a fresh mind", "Stay angry", "Quit"], a: 1, why: "Carrying defense into offense compounds failure. Wall off each phase and start every at-bat fresh." },
      { tier: 4, title: "Controlled aggression", q: "Why is controlled aggression better than max effort in clutch moments?", opts: ["It isn't", "Over-effort wrecks timing; controlled aggression stays repeatable", "Max effort always wins", "No reason"], a: 1, why: "Trying to do too much tightens you up. Aggressive but controlled keeps your mechanics intact when it matters." },
      { tier: 4, title: "Model composure", q: "You're a veteran on a young team. Highest-leverage mental contribution?", opts: ["Outhit everyone", "Model composure and steady the group under pressure", "Stay quiet", "Take over"], a: 1, why: "Leadership shows in big moments. Modeling calm, focused competition sets the standard for teammates who feed off it." },
      { tier: 4, title: "Reset cues", q: "Why build 'reset' cues \u2014 a breath, a step-off, touching the cap?", opts: ["Superstition", "Physical triggers reliably flush a bad result and refocus you", "To stall", "No reason"], a: 1, why: "A physical reset cue gives your mind a switch to let go and lock back in \u2014 turning composure into a habit." },
      { tier: 4, title: "Handle a hot streak", q: "How should you handle success \u2014 a hot streak?", opts: ["Coast and assume it continues", "Stay grounded in the same process that created it", "Change everything", "Get cocky"], a: 1, why: "Streaks tempt you to abandon your routine. Staying with the process that built the success is how you sustain it." },
      { tier: 5, title: "Reset after damage", q: "You just gave up a 3-run homer. The next hitter steps in. The highest-level move is\u2026", opts: ["Replay the pitch and diagnose it now", "Run your reset routine, flush it, lock onto THIS pitch", "Overthrow the next fastball", "Ask to come out"], a: 1, why: "Elite competitors carry a short memory and a reset routine. The only pitch you control is the next one." },
      { tier: 5, title: "What separates them", q: "What separates elite competitors mentally?", opts: ["They never feel pressure", "They feel it but stay present, focused on the next pitch", "They avoid big moments", "They rely on luck"], a: 1, why: "Elite players aren't fearless \u2014 they're disciplined. They narrow focus to the immediate, controllable task." },
      { tier: 5, title: "0-for-20", q: "How does an elite hitter treat a 0-for-20 stretch?", opts: ["As proof he's washed up", "As variance \u2014 sticks to his process, trusts the hits will come", "By changing his identity", "By quitting"], a: 1, why: "Even great hitters endure droughts. Treating it as variance, not identity, and staying with a sound process carries them through." },
      { tier: 5, title: "Trainable skill", q: "Why is a short memory a skill, not just a personality trait?", opts: ["It can't be trained", "It's built through routines and deliberate refocusing", "It's just luck", "It only matters for pitchers"], a: 1, why: "Letting go of failure is trainable \u2014 through reset routines, breathing, and rehearsed cues." },
      { tier: 5, title: "Championship at-bat", q: "Highest-level mental approach to a championship at-bat?", opts: ["Think about winning it all", "Slow your heart rate, trust the work, compete one pitch at a time", "Swing as hard as possible", "Hope the pitcher misses"], a: 1, why: "The moment shrinks when you shrink your focus. Competing pitch-by-pitch is how players perform when it matters." },
      { tier: 5, title: "Pressure is a privilege", q: "Why do elite players say pressure is a privilege?", opts: ["To sound tough", "Reframing pressure as opportunity reduces fear and sharpens focus", "It's meaningless", "No reason"], a: 1, why: "The story you tell about pressure shapes your response. Seeing it as a privilege turns dread into focused excitement." },
      { tier: 5, title: "One pitch", q: "Bases loaded, full count, title on the line, on the mound. Elite focus?", opts: ["The consequences", "This pitch, this target \u2014 nothing else exists", "The crowd", "Your last failure"], a: 1, why: "The moment shrinks to a single pitch for elite competitors. Focus only on the target and execution." },
      { tier: 5, title: "Next day", q: "How do the best handle a blown save or huge failure the next day?", opts: ["Carry it for weeks", "Process it, learn, and return to the same process with confidence", "Quit", "Change identity"], a: 1, why: "Elite resilience isn't avoiding failure \u2014 it's metabolizing it quickly, taking the lesson, and trusting the process again." },
      { tier: 5, title: "Breath control", q: "Why is breathing / heart-rate control a real elite skill, not a clich\u00e9?", opts: ["It's a clich\u00e9", "Lowering arousal restores fine motor control and decision-making under stress", "It doesn't work", "Only for yoga"], a: 1, why: "Stress spikes heart rate and degrades timing and judgment. Trained breathing restores the control elite performance needs." },
      { tier: 5, title: "Slow it down", q: "What mindset lets elite players 'slow the game down'?", opts: ["Thinking faster", "Calm presence and narrow focus make chaos feel manageable", "Panic", "Speeding up"], a: 1, why: "'Slowing the game down' is a byproduct of composure \u2014 when you're calm and locked on one task, everything feels less frantic." },
    ],
  },
  {
    id: "baserunning", name: "Baserunning IQ", Icon: Wind, color: "#C77DFF",
    blurb: "From running on contact to secondary leads that steal runs.",
    scenarios: [
      { tier: 1, title: "Run on contact", q: "You're on 1st base. The batter hits a ground ball to an infielder. What do you do?", opts: ["Stay at first base", "Run hard to second \u2014 you're forced to go", "Run back to the dugout", "Wait to see if it's caught"], a: 1, why: "A ground ball forces you to second. Run hard immediately \u2014 hesitating can turn a force into a double play." },
      { tier: 1, title: "Run it out", q: "You hit a ground ball to the infield. How should you run to first?", opts: ["Jog it out", "Run hard through the base every time", "Stop halfway", "Watch the ball"], a: 1, why: "Running hard through first turns bobbles into hits. Hustle creates outs you didn't expect." },
      { tier: 1, title: "Round the bag", q: "You're running to first on a base hit. After the bag, you should\u2026", opts: ["Stop and admire it", "Round the base and look to see if you can take second", "Run to the dugout", "Sit down"], a: 1, why: "A good runner rounds first aggressively and reads the outfielder. A bobble turns a single into a double." },
      { tier: 1, title: "When to slide", q: "When is it smart to slide?", opts: ["Never", "To avoid a tag or stop your momentum at a base", "Every single time", "Only at first base"], a: 1, why: "Sliding helps you stop on a base and get under a tag. (You generally run through first.) Knowing when keeps you safe." },
      { tier: 1, title: "Find the ball", q: "Where do you look as you round first to take second?", opts: ["At the dugout", "Find the ball / read the outfielder", "At the crowd", "Close your eyes"], a: 1, why: "Picking up the ball and the outfielder tells you whether to take the extra base." },
      { tier: 1, title: "Pop-up freeze", q: "You're on first, the batter pops up to the infield. What do you do?", opts: ["Run hard to second", "Freeze near the base \u2014 it may be caught", "Run home", "Slide into second"], a: 1, why: "On an infield pop, hold close in case it's caught, so you aren't doubled off. Read it before committing." },
      { tier: 1, title: "Hustle forces errors", q: "Why run hard out of the box every time?", opts: ["To show off", "Hustle turns bobbles and errors into bases", "To tire out", "No reason"], a: 1, why: "You never know when the defense will misplay it. Running hard forces mistakes and takes the bases they give." },
      { tier: 1, title: "Trust the coach", q: "Coach gives you the stop sign rounding third. You should\u2026", opts: ["Ignore it and score", "Stop / hold at third as directed", "Run home anyway", "Argue"], a: 1, why: "The coach sees the whole field. Trusting the stop sign prevents running into an easy out at the plate." },
      { tier: 1, title: "Know the outs", q: "Why know how many outs there are before you run?", opts: ["No reason", "Outs decide whether you tag up, run on contact, or freeze", "To slow down", "For trivia"], a: 1, why: "With two outs you run on contact; with fewer you must read fly balls. The out count tells you how to react." },
      { tier: 1, title: "Don't run into the out", q: "On second, ground ball to the third baseman right in front of you. Smart?", opts: ["Always run to third", "Hold \u2014 he's right there and can tag you easily", "Run home", "Slide back to first"], a: 1, why: "Running into a fielder right in front of you is an easy out. Hold unless the ball takes him away from the bag." },
      { tier: 2, title: "Read the fly", q: "Runner on first, deep fly to the outfield, fewer than 2 outs. What do you do?", opts: ["Run full speed immediately", "Read it \u2014 go partway, ready to tag if caught or advance if it drops", "Stay on the base", "Run to third"], a: 1, why: "On a deep but catchable fly, go far enough to advance if it drops but be ready to tag if caught. Don't get doubled off." },
      { tier: 2, title: "Why take a lead", q: "Why does a runner take a lead off the base?", opts: ["To get picked off", "To get a head start on advancing or scoring", "For no reason", "To distract the batter"], a: 1, why: "A safe, controlled lead shortens the distance to the next base, improving your chance to advance on a hit or steal." },
      { tier: 2, title: "Read where it's hit", q: "Ground ball to the shortstop with you on second, 1 out. Smart read?", opts: ["Always run", "Advance to third only if the ball is hit to your right / behind you", "Stay no matter what", "Run home"], a: 1, why: "On a ball to the left side, advancing is risky \u2014 the fielder is right there. Read where it's hit before committing." },
      { tier: 2, title: "Know the outs", q: "Why do coaches preach 'know the outs' on the bases?", opts: ["It doesn't matter", "The number of outs changes whether you tag, run on contact, or freeze", "To slow the game", "For trivia"], a: 1, why: "With two outs you run on almost anything; with fewer you read fly balls and tag. The out count drives your reaction." },
      { tier: 2, title: "Two-out jump", q: "Two outs, you're on first, ground ball in the hole. As the runner you\u2026", opts: ["Wait to see if it's a hit", "Run hard on contact \u2014 two outs means go", "Stop at second always", "Return to first"], a: 1, why: "With two outs you run on anything hit. Getting a jump can mean the difference in scoring on a hit." },
      { tier: 2, title: "Balanced lead", q: "Why is a good primary lead a balance, not just 'as far as possible'?", opts: ["Bigger is always better", "Too big gets you picked; too small loses a jump", "Leads don't matter", "To distract the pitcher"], a: 1, why: "The right lead maximizes your jump while staying able to dive back. Too greedy and you're picked; too timid and you can't advance." },
      { tier: 2, title: "Score from second?", q: "Runner on second, single to left field. Should you score?", opts: ["Always", "Read the coach and the outfielder's arm and angle", "Never", "Ask the umpire"], a: 1, why: "Scoring from second on a single depends on where it's hit and the arm. Read the play and the coach, not blindly." },
      { tier: 2, title: "Wild pitch", q: "A ball gets past the catcher with you on first. Reaction?", opts: ["Stay put", "Read it and advance to second if it's far enough", "Run home", "Slide back"], a: 1, why: "A ball that gets away is a free base if it's far enough. Heads-up runners read the distance and take second." },
      { tier: 2, title: "Secondary shuffle", q: "Why do runners take a 'secondary' shuffle as the pitch is delivered?", opts: ["To get picked", "To gain momentum toward the next base for a quick reaction", "No reason", "To trip"], a: 1, why: "Timed shuffles as the ball reaches the plate have you moving, so you advance instantly on a hit or ball in the dirt." },
      { tier: 2, title: "Break up the DP", q: "You're forced at second on a grounder. Why does hustle still matter?", opts: ["It doesn't", "A hard, legal slide can break up or beat the double play", "Stop trying", "Slide late and dirty"], a: 1, why: "A hard, clean slide or quick jump can beat the back end of a double play. Effort on the bases saves outs for your team." },
      { tier: 3, title: "Tag-up reads", q: "You're on 2nd, fewer than 2 outs. Catchable fly to medium-deep RIGHT-center. Best read?", opts: ["Take off immediately on contact", "Tag up and read the catch \u2014 be ready to advance to 3rd", "Go exactly halfway every time", "Retreat and hold"], a: 1, why: "On a catchable fly with a runner on 2nd, tagging is usually right \u2014 right field is the longest throw to third." },
      { tier: 3, title: "First-to-third", q: "Runner on first, base hit to the outfield. What determines if you go first-to-third?", opts: ["Always go", "Read the outfielder's depth, arm, and the ball \u2014 and pick up the coach", "Never go", "Ask the umpire"], a: 1, why: "First-to-third depends on where and how the ball is fielded. Read the outfielder and use the coach." },
      { tier: 3, title: "Secondary lead", q: "Why is the secondary lead important?", opts: ["It isn't", "It gains momentum as the pitch crosses so you can react fast", "To get picked", "To annoy the pitcher"], a: 1, why: "A secondary lead has you moving and closer to the next base, so you advance instantly on a hit or ball in the dirt." },
      { tier: 3, title: "Contact play", q: "Runner on third, ground ball to the infield, contact play is on. You should\u2026", opts: ["Wait to see if it's through", "Break for home on contact as instructed", "Stay at third", "Run only on a hit"], a: 1, why: "On a contact play the runner breaks for home the moment the ball is hit on the ground, pressuring the defense." },
      { tier: 3, title: "Time the tag", q: "Fly ball to deep left, you're tagging from third. When do you go?", opts: ["On contact", "The instant the ball touches the glove", "When it lands", "When the coach yells"], a: 1, why: "On a tag-up you leave the moment the catch is made \u2014 not before (you'd be out) and not after (you lose a step)." },
      { tier: 3, title: "Throw pulls away", q: "Runner on first, ground ball to the right side. Why might you reach third?", opts: ["You can't", "The throw goes to first, away from third \u2014 you can take an extra base", "No reason", "Always stop at second"], a: 1, why: "When the play pulls the defense to first, an aggressive runner reading it can advance while their backs are turned." },
      { tier: 3, title: "Find the coach", q: "Why pick up the third-base coach as you round second?", opts: ["No reason", "He sees the whole field and signals send or hold", "To wave", "To slow down"], a: 1, why: "You can't see the developing play behind you; the coach can. Find him early to commit without hesitating." },
      { tier: 3, title: "Tag on the medium fly", q: "First and third, fly to medium center, 1 out. As the runner on third\u2026", opts: ["Never tag", "Tag and read the arm \u2014 score if you can beat the throw", "Run on contact", "Stay put always"], a: 1, why: "On a catchable medium fly, tag and read the outfielder's arm. Scoring on the tag pressures the defense for a perfect throw." },
      { tier: 3, title: "Study the arms", q: "Why do good baserunners study outfielders' arms before the game?", opts: ["No reason", "Knowing weak/strong arms tells you when to take the extra base", "To gossip", "For fun"], a: 1, why: "A weak or off-line arm is an invitation. Knowing it in advance lets you be aggressive with confidence." },
      { tier: 3, title: "Read the dirt", q: "Ball in the dirt, you're on second with a big secondary lead. Reaction?", opts: ["Freeze", "Read it down and advance to third if it gets away", "Return to second always", "Run home blindly"], a: 1, why: "A pitch in the dirt with a good secondary lead is a chance to take third. Read the bounce and the block to advance safely." },
      { tier: 4, title: "Smart-aggressive", q: "Down 2, late, you're on first, 1 out. How aggressive on the bases?", opts: ["Reckless \u2014 go on everything", "Smart-aggressive \u2014 take bases you can get, don't run into outs", "Station to station only", "Never advance"], a: 1, why: "You need runs, but outs are precious when trailing. Take the extra base when the read is there, but don't gift an out." },
      { tier: 4, title: "The third-out rule", q: "Why is 'don't make the third out at third base' so important late?", opts: ["It's arbitrary", "From second you score on a hit anyway \u2014 getting thrown out at third wastes an out", "Third is unlucky", "To slow down"], a: 1, why: "With two outs you can already score from second on a hit. Getting thrown out advancing to third for little gain ends the threat." },
      { tier: 4, title: "Long throw home", q: "Runner on second, sharp single to right. You're rounding third \u2014 read?", opts: ["Always score", "Pick up the coach and the right fielder's arm and charge", "Stop at third always", "Walk home"], a: 1, why: "Right field is a long, tough throw home, so you're often sent \u2014 but still read the charge and the coach to avoid an out." },
      { tier: 4, title: "Know the defense", q: "Why do good runners 'know the defense' before reaching base?", opts: ["No reason", "Outfield arms, positioning, and the pitcher's move all inform your aggressiveness", "To gossip", "To stall"], a: 1, why: "Pre-pitch knowledge lets you make instant, correct decisions on the bases." },
      { tier: 4, title: "First-and-third pressure", q: "First and third, fewer than two outs. How can the trail runner help?", opts: ["Do nothing", "A delayed steal or aggressive jump can draw a throw and score the run from third", "Run home", "Stand still"], a: 1, why: "Moving the runner on first can bait a throw, letting the runner on third score \u2014 turning baserunning into pressure." },
      { tier: 4, title: "Time the delivery", q: "Why time the pitcher's delivery before attempting a steal?", opts: ["No reason", "His time to the plate and pickoff tells decide if the steal is on", "To waste time", "To distract him"], a: 1, why: "Steals are won pre-pitch. Knowing his delivery time and reading his first move gets the jump that beats the throw." },
      { tier: 4, title: "Don't run into the out", q: "Runner on second, 1 out, ground ball hit to your left, down by 1 late. Go to third?", opts: ["Always go", "Hold \u2014 the fielder's in front of you; don't risk the out", "Run home", "Slide back"], a: 1, why: "On a ball hit toward you with the fielder right there, advancing is high-risk. Late and trailing, don't make a needless out." },
      { tier: 4, title: "Read, don't just watch", q: "Why do good runners watch the ball, not just the coach, in the outfield?", opts: ["They shouldn't", "To read bobbles, arm strength, and angles and make aggressive reads", "To ignore the coach", "For fun"], a: 1, why: "The coach can't see everything in real time. A runner reading the outfielder can take an extra base the instant it appears." },
      { tier: 4, title: "Getting a jump", q: "Stealing a base: what's the most important factor in a good jump?", opts: ["Pure speed", "Reading the pitcher's move and timing his delivery", "Guessing", "Yelling"], a: 1, why: "Great base-stealers beat the throw with timing, not just speed \u2014 they read the move and time the delivery." },
      { tier: 4, title: "Pressure the defense", q: "Down a run late on second, single to shallow center. Mindset?", opts: ["Always stop at third", "Read the charge and arm \u2014 if there's a chance, pressure them to make a perfect throw", "Never go", "Walk it in"], a: 1, why: "Reading the shallow charge and arm tells you whether to test them. Smart aggression forces a perfect throw to get you." },
      { tier: 5, title: "Secondary leads", q: "Runner on 2nd, base hit through to the outfield. What separates an elite baserunner?", opts: ["A bigger primary lead", "A strong secondary lead and read off the bat that lets him score from 2nd", "Watching the coach the whole time", "Running with his head down"], a: 1, why: "Elite runners gain ground with a secondary lead and read the ball off the bat instantly, scoring from second on a single." },
      { tier: 5, title: "Study the pitcher", q: "Why do elite runners study a pitcher's pickoff and delivery patterns?", opts: ["Trivia", "To find tells and time jumps, turning reads into steals and extra bases", "To waste time", "They don't"], a: 1, why: "At the highest level the running game is won pre-pitch. Knowing tells and timing gives a jump pure speed can't." },
      { tier: 5, title: "First-and-third pressure", q: "First and third, late game. Pressure an elite offense can apply on the bases?", opts: ["Nothing", "Use the runner on first to provoke a throw and score the run or advance", "Just stand there", "Bunt"], a: 1, why: "Smart teams use the trail runner to bait a throw, scoring the runner from third \u2014 turning baserunning into a weapon." },
      { tier: 5, title: "Why the rule exists", q: "Why is 'don't make the first or third out at third base' a guiding rule?", opts: ["It's arbitrary", "From second you already score on a hit, so the risk isn't worth it", "Third base is unlucky", "To slow the game"], a: 1, why: "From second you can already score on most hits. Getting thrown out at third for little gain costs an out at the worst time." },
      { tier: 5, title: "Read the dirt", q: "Ball in the dirt, you're on second, 2 outs, full count to the batter. Elite read?", opts: ["Freeze", "On 3-2 with 2 outs you go on the pitch \u2014 read the ball and take third", "Return to second", "Run only on a hit"], a: 1, why: "With two outs and a full count, runners often go on the pitch. A heads-up runner reads a ball in the dirt and takes third." },
      { tier: 5, title: "Leave on first move", q: "What's the highest-level skill in stealing bases?", opts: ["Pure speed", "Reading the pitcher's tells and timing to leave on first movement", "Guessing", "Big leads only"], a: 1, why: "Elite base-stealers beat throws with timing \u2014 reading subtle tells to leave the instant he commits home." },
      { tier: 5, title: "Gain ground always", q: "Why do elite runners 'gain ground' even when not stealing?", opts: ["They don't", "Aggressive secondary leads and reads steal extra bases on hits and outs", "To get picked", "No reason"], a: 1, why: "Even without a steal, a great secondary lead and instant read turn singles into first-to-third and score runners from second." },
      { tier: 5, title: "Press the edge", q: "Tie game, bottom 9, you're the winning run on first, 1 out. Mindset on the bases?", opts: ["Score at all costs recklessly", "Be aggressive but avoid the inning-ending out \u2014 reach scoring position smartly", "Station to station", "Stay put"], a: 1, why: "You want scoring position, but a careless out ends the chance to win. Press the edge without crossing into a needless out." },
      { tier: 5, title: "Read the whole battery", q: "Why study a catcher's pop time and a pitcher's move together?", opts: ["No reason", "The combined time to the bag decides if a steal beats the throw", "To gossip", "To stall"], a: 1, why: "It's the combined clock that matters \u2014 a slow delivery or high pop time opens the steal. Elite runners read the whole battery." },
      { tier: 5, title: "Speed plus IQ", q: "What turns a fast player into an elite baserunner?", opts: ["Just speed", "Reads, anticipation, and decisions that use the speed at the right times", "Big leads", "Sliding headfirst"], a: 1, why: "Speed is raw material; baseball IQ converts it to runs. The elite runner's reads and timing decide when to unleash it." },
    ],
  },
];

const BADGES = [
  { id: "first",   name: "First Rep",    Icon: Zap,        need: (s) => s.totalAnswered >= 1 },
  { id: "streak3", name: "Locked In",    Icon: Flame,      need: (s) => s.bestStreak >= 3 },
  { id: "college", name: "Round Second", Icon: Star,       need: (s) => s.level >= 2 },
  { id: "show",    name: "The Call-Up",  Icon: TrendingUp, need: (s) => s.level >= 4 },
];

/* ================================================================== */
/*  ROOT                                                               */
/* ================================================================== */
export default function TwentySevenOuts() {
  const [view, setView] = useState("home");
  const [trackId, setTrackId] = useState(null);
  const [lead, setLead] = useState(null);
  const [player, setPlayer] = useState({ name: "Your Player", reps: { pitching: 0, hitting: 0, situational: 0, mental: 0, baserunning: 0 }, streak: 1, bestStreak: 0, totalAnswered: 0, answerTimes: [], completed: {} });
  const [levelUp, setLevelUp] = useState(null);

  const level = overallLevelFor(totalReps(player));
  const track = TRACKS.find((t) => t.id === trackId);
  const tLevel = track ? trackLevel(player, track.id) : 0;

  const award = (trackId, amount, meta = {}) => {
    setPlayer((p) => {
      const before = levelFor(p.reps[trackId]);
      const cur = p.reps[trackId] + amount;
      if (levelFor(cur) > before) setLevelUp({ level: LEVELS[levelFor(cur)], trackName: TRACKS.find((t) => t.id === trackId)?.name });
      const isAnswer = !meta.bonus;
      return {
        ...p,
        reps: { ...p.reps, [trackId]: cur },
        totalAnswered: p.totalAnswered + (isAnswer ? 1 : 0),
        answerTimes: isAnswer ? [...p.answerTimes, Date.now()] : p.answerTimes,
        bestStreak: Math.max(p.bestStreak, meta.streak ?? p.bestStreak),
      };
    });
  };
  const recordCompletion = (tid, correct) =>
    setPlayer((p) => ({ ...p, completed: { ...p.completed, [tid]: Math.max(p.completed[tid] || 0, correct) } }));

  const resetProgress = () => setPlayer({ name: "Your Player", reps: { pitching: 0, hitting: 0, situational: 0, mental: 0, baserunning: 0 }, streak: 1, bestStreak: 0, totalAnswered: 0, answerTimes: [], completed: {} });

  const open = (id) => { setTrackId(id); setView("track"); };

  // rate-limit budget (session-based: 10 per session, 20 per 30 min = 2 sessions)
  const used = recentCount(player.answerTimes);
  const remaining = Math.max(0, RATE_CAP - used);
  const canSession = used <= RATE_CAP - SESSION_LEN; // room for a full 10-question session
  const startSession = (s) => {
    if (!canSession) return;
    setLead(s || null);   // s = a tapped concept to lead the session, or null for a random mix
    setView("scenario");
  };

  return (
    <div style={{ background: C.ink, color: C.text, minHeight: "100vh", fontFamily: "'Archivo', sans-serif", position: "relative" }} className="w-full overflow-hidden">
      <Fonts />
      <Backdrop />
      <Header player={player} level={level} onHome={() => { setView("home"); setTrackId(null); }} />
      <div className="max-w-5xl mx-auto px-5 pb-24 relative" style={{ zIndex: 1 }}>
        {view === "home" && <Home player={player} level={level} onOpenTrack={open} onReset={resetProgress} />}
        {view === "track" && track && <TrackView track={track} level={tLevel} remaining={remaining} canSession={canSession} answerTimes={player.answerTimes} onBack={() => setView("home")} onStart={startSession} />}
        {view === "scenario" && track && (
          <ScenarioPlayer track={track} level={tLevel} lead={lead} onAward={award}
            onExit={() => { setLead(null); setView("track"); }}
            onFinish={(correct) => { recordCompletion(track.id, correct); setLead(null); setView("home"); setTrackId(null); }} />
        )}
      </div>
      {levelUp && <LevelUpBanner level={levelUp.level} trackName={levelUp.trackName} onClose={() => setLevelUp(null)} />}
    </div>
  );
}

/* ================================================================== */
/*  HEADER                                                             */
/* ================================================================== */
function Header({ player, level, onHome }) {
  const lvl = LEVELS[level], next = LEVELS[level + 1];
  const total = totalReps(player);
  const floor = lvl.min * 5, ceil = next ? next.min * 5 : lvl.min * 5;
  const pct = next ? Math.min(100, ((total - floor) / (ceil - floor)) * 100) : 100;
  return (
    <div style={{ borderBottom: `1px solid ${C.line}`, background: "rgba(7,22,17,0.72)", backdropFilter: "blur(10px)", zIndex: 30 }} className="sticky top-0">
      <div className="max-w-5xl mx-auto px-5 h-16 flex items-center justify-between gap-4">
        <button onClick={onHome} className="flex items-center gap-2.5 shrink-0">
          <Mark />
          <span style={{ fontFamily: "'Anton', sans-serif", letterSpacing: "0.04em" }} className="text-xl">
            27<span style={{ color: C.turf }}>OUTS</span>
          </span>
        </button>
        <div className="flex items-center gap-3 flex-1 max-w-[260px]">
          <div style={{ background: C.panel, border: `1px solid ${C.line}` }} className="flex items-center gap-1.5 px-2.5 py-1 rounded-full shrink-0">
            <Flame size={14} style={{ color: C.clay }} />
            <span style={{ fontFamily: "'JetBrains Mono', monospace" }} className="text-sm font-semibold">{player.streak}</span>
          </div>
          <div className="flex-1">
            <div className="flex justify-between text-[10px] mb-1" style={{ color: C.muted, fontFamily: "'JetBrains Mono', monospace" }}>
              <span>{lvl.name.toUpperCase()}</span>
              <span>{next ? `${total}/${ceil}` : "THE SHOW"}</span>
            </div>
            <div style={{ background: C.panel2 }} className="h-2 rounded-full overflow-hidden">
              <div style={{ width: `${pct}%`, background: `linear-gradient(90deg, ${C.turfDim}, ${C.turf})`, transition: "width .6s cubic-bezier(.2,.8,.2,1)" }} className="h-full rounded-full" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function Mark() {
  return (
    <svg width="30" height="30" viewBox="0 0 30 30" fill="none">
      <rect x="6.5" y="6.5" width="17" height="17" rx="2" transform="rotate(45 15 15)" stroke={C.turf} strokeWidth="2" />
      <circle cx="15" cy="15" r="3.4" fill={C.gold} />
    </svg>
  );
}

/* ================================================================== */
/*  HOME                                                               */
/* ================================================================== */
function Home({ player, level, onOpenTrack, onReset }) {
  const lvl = LEVELS[level];
  const [confirmReset, setConfirmReset] = useState(false);
  return (
    <div style={{ animation: "fadeUp .5s ease both" }}>
      <div className="grid md:grid-cols-2 gap-6 items-center pt-9 pb-8">
        <div>
          <div style={{ color: C.turf, fontFamily: "'JetBrains Mono', monospace" }} className="text-[11px] tracking-[0.2em] mb-3">
            SEE THE GAME · ROUND THE BASES
          </div>
          <h1 style={{ fontFamily: "'Anton', sans-serif", lineHeight: 0.92, letterSpacing: "0.01em" }} className="text-5xl sm:text-6xl mb-4">
            90%<br /><span style={{ color: C.turf }}>MENTAL.</span><br />10% PHYSICAL.
          </h1>
          <p style={{ color: C.muted }} className="max-w-md text-sm leading-relaxed mb-6">
            Start at the plate with the fundamentals. Earn reps, round the bases,
            and unlock the highest-level reads in the game — all the way to The Show.
          </p>
          <div className="flex flex-wrap gap-2.5">
            <Stat label="LEVEL" value={lvl.short} sub={`${lvl.name} (overall)`} color={C.turf} />
            <Stat label="REPS" value={totalReps(player)} sub="earned" color={C.gold} />
            <Stat label="MAXED" value={`${Object.values(player.reps).filter((x) => levelFor(x) >= 4).length}/5`} sub="at The Show" color={C.sky} />
            <Stat label="STREAK" value={`${player.streak}d`} sub={`best ${player.bestStreak}`} color={C.clay} />
          </div>
        </div>
        <FieldCard level={level} />
      </div>

      <SectionLabel>IQ TRACKS</SectionLabel>
      <div className="grid sm:grid-cols-2 gap-3 mb-8">
        {TRACKS.map((t, i) => {
          const tl = trackLevel(player, t.id);
          const unlocked = t.scenarios.filter((s) => tierUnlocked(s.tier, tl)).length;
          const done = player.completed[t.id] || 0;
          return (
            <button key={t.id} onClick={() => onOpenTrack(t.id)}
              style={{ background: C.panel, border: `1px solid ${C.line}`, animation: "fadeUp .5s ease both", animationDelay: `${i * 55}ms` }}
              className="text-left p-4 rounded-2xl group relative overflow-hidden hover:-translate-y-0.5 transition-transform">
              <div style={{ background: t.color, opacity: 0.14 }} className="absolute -right-10 -top-10 w-32 h-32 rounded-full blur-2xl group-hover:opacity-30 transition-opacity" />
              <div className="flex items-start justify-between mb-3">
                <div style={{ background: C.panel2, color: t.color, border: `1px solid ${C.line}` }} className="w-11 h-11 rounded-xl flex items-center justify-center">
                  <t.Icon size={21} />
                </div>
                <span style={{ background: C.panel2, color: t.color, border: `1px solid ${C.line}`, fontFamily: "'JetBrains Mono', monospace" }} className="text-[10px] px-2 py-1 rounded-full">{LEVELS[tl].short}</span>
              </div>
              <div style={{ fontFamily: "'Anton', sans-serif", letterSpacing: "0.02em" }} className="text-lg mb-1">{t.name.toUpperCase()}</div>
              <p style={{ color: C.muted }} className="text-xs leading-relaxed pr-3">{t.blurb}</p>
              <div className="flex items-center justify-between mt-3">
                <span className="flex items-center gap-1 text-xs font-bold" style={{ color: t.color }}>
                  {done > 0 ? `${done} MASTERED · TRAIN` : "TRAIN"} <ChevronRight size={14} />
                </span>
                <span style={{ color: C.muted, fontFamily: "'JetBrains Mono', monospace" }} className="text-[10px]">{unlocked}/{t.scenarios.length} OPEN</span>
              </div>
            </button>
          );
        })}
      </div>

      <SectionLabel>BADGES</SectionLabel>
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {BADGES.map((b) => {
          const earned = b.need({ ...player, level: maxTrackLevel(player) });
          return (
            <div key={b.id} style={{ background: earned ? C.panel : "transparent", border: `1px solid ${earned ? C.turf : C.line}`, opacity: earned ? 1 : 0.5 }} className="flex flex-col items-center text-center gap-2 p-4 rounded-2xl">
              <b.Icon size={22} style={{ color: earned ? C.gold : C.muted }} />
              <span className="text-xs font-semibold">{b.name}</span>
            </div>
          );
        })}
      </div>

      <div className="flex justify-center mt-10">
        {confirmReset ? (
          <div className="flex items-center gap-2">
            <span style={{ color: C.muted }} className="text-xs">Reset all progress?</span>
            <button onClick={() => { onReset(); setConfirmReset(false); }} style={{ background: C.red, color: C.ink }} className="text-xs font-bold px-3 py-1.5 rounded-full">Yes, reset</button>
            <button onClick={() => setConfirmReset(false)} style={{ border: `1px solid ${C.line}`, color: C.muted }} className="text-xs px-3 py-1.5 rounded-full">Cancel</button>
          </div>
        ) : (
          <button onClick={() => setConfirmReset(true)} style={{ border: `1px solid ${C.line}`, color: C.muted }} className="text-xs px-4 py-1.5 rounded-full hover:text-white transition">
            Reset progress
          </button>
        )}
      </div>
    </div>
  );
}

function Stat({ label, value, sub, color }) {
  return (
    <div style={{ background: C.panel, border: `1px solid ${C.line}` }} className="px-4 py-3 rounded-2xl flex-1 min-w-[110px]">
      <div style={{ color: C.muted, fontFamily: "'JetBrains Mono', monospace" }} className="text-[10px] tracking-wider mb-1">{label}</div>
      <div style={{ color, fontFamily: "'Anton', sans-serif", letterSpacing: "0.02em" }} className="text-3xl leading-none">{value}</div>
      <div style={{ color: C.muted }} className="text-[10px] mt-1">{sub}</div>
    </div>
  );
}
function SectionLabel({ children }) {
  return (
    <div style={{ color: C.muted, fontFamily: "'JetBrains Mono', monospace" }} className="text-xs tracking-[0.2em] mb-3 flex items-center gap-2">
      <span style={{ background: C.turf }} className="w-6 h-px inline-block" />{children}
    </div>
  );
}

/* ================================================================== */
/*  FIELD CARD — 8-bit arcade screen                                   */
/* ================================================================== */
const PIX = {
  sky: "#0d1b3a", wall: "#214a78", wallDk: "#173658", crowd1: "#3a5a86", crowd2: "#56789e", crowd3: "#9fb6d4",
  grass: "#4aa83f", grassDk: "#3c8c34", grassLt: "#5cc24d", dirt: "#cf8a4e", dirtDk: "#b06d39", dirtLt: "#e0a96a",
  base: "#fdf6e3", baseOn: "#5cff9d", baseGlow: "#2bd07a", marker: "#ffd23f", chalk: "#f4ebd9",
  cap: "#e5413a", jersey: "#e94b3c", skin: "#f2c79a", pants: "#f4ebd9", dark: "#16182b", dust: "#e8d6a8",
};

// base centers on the 64x58 pixel grid, indexed by level (0=home,1=first,2=second,3=third,4=home/score)
const BASES = [[32, 46], [47, 31], [32, 17], [17, 31], [32, 46]];

function FieldCard({ level }) {
  const remaining = 4 - level;
  return (
    <div style={{ background: "#05101c", border: "4px solid #0a1f30", borderRadius: 14, padding: 10, position: "relative", overflow: "hidden", boxShadow: "0 22px 60px -22px rgba(0,0,0,.75), inset 0 0 0 2px #14304a" }}>
      <div className="flex items-center justify-between mb-2 px-1">
        <span style={{ fontFamily: "'Press Start 2P', monospace", color: PIX.baseOn, fontSize: 8 }}>{"\u25CF"} P1</span>
        <span style={{ fontFamily: "'Press Start 2P', monospace", color: PIX.marker, fontSize: 8, animation: "blink8 1s steps(2) infinite" }}>
          {level >= 4 ? "HOME RUN!" : `${remaining} BASE${remaining === 1 ? "" : "S"} TO GO`}
        </span>
      </div>
      <div style={{ position: "relative" }}>
        <PixelField level={level} />
        <div style={{ position: "absolute", inset: 0, pointerEvents: "none", background: "repeating-linear-gradient(0deg, rgba(0,0,0,0.20) 0, rgba(0,0,0,0.20) 1px, transparent 2px, transparent 3px)", mixBlendMode: "multiply", borderRadius: 8 }} />
        <div style={{ position: "absolute", inset: 0, pointerEvents: "none", boxShadow: "inset 0 0 46px rgba(0,0,0,0.6)", borderRadius: 8 }} />
      </div>
      <div className="flex items-center justify-between mt-2 px-1">
        {LEVELS.map((L, i) => {
          const reached = i <= level, current = i === level;
          return (
            <div key={i} className="flex flex-col items-center gap-1 flex-1">
              <div style={{ width: 8, height: 8, background: current ? PIX.marker : reached ? PIX.baseOn : "#14304a", animation: current ? "blink8 .8s steps(2) infinite" : "none" }} />
              <span style={{ color: current ? PIX.marker : reached ? PIX.baseOn : "#34526e", fontFamily: "'Press Start 2P', monospace", fontSize: 6 }}>{L.short}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// stair-stepped pixel line between two grid cells
function pixelLine(a, b) {
  const cells = [];
  let [x0, y0] = a; const [x1, y1] = b;
  const dx = Math.abs(x1 - x0), dy = Math.abs(y1 - y0);
  const sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
  let err = dx - dy;
  for (;;) {
    cells.push([x0, y0]);
    if (x0 === x1 && y0 === y1) break;
    const e2 = 2 * err;
    if (e2 > -dy) { err -= dy; x0 += sx; }
    if (e2 < dx) { err += dx; y0 += sy; }
  }
  return cells;
}

// build the multi-base route for the runner to travel level a -> level b
function buildRoute(a, b) {
  let route = [];
  for (let k = a; k < b; k++) {
    const seg = pixelLine(BASES[k], BASES[k + 1]);
    route = route.concat(k === a ? seg : seg.slice(1));
  }
  return route.length ? route : [BASES[a]];
}

function usePixelFrame(ms) {
  const [f, setF] = useState(0);
  useEffect(() => { const id = setInterval(() => setF((x) => x + 1), ms); return () => clearInterval(id); }, [ms]);
  return f;
}

// remembers the last level the field showed, so a fresh mount can replay the trot
let LAST_FIELD_LEVEL = 0;

function PixelField({ level }) {
  const frame = usePixelFrame(130);
  const [travel, setTravel] = useState(null); // { route, i }

  useEffect(() => {
    if (level > LAST_FIELD_LEVEL) {
      const route = buildRoute(LAST_FIELD_LEVEL, level);
      let i = 0;
      setTravel({ route, i });
      const id = setInterval(() => {
        i += 1;
        if (i >= route.length) { clearInterval(id); LAST_FIELD_LEVEL = level; setTravel(null); }
        else setTravel({ route, i });
      }, 75);
      return () => clearInterval(id);
    }
    LAST_FIELD_LEVEL = level;
  }, [level]);

  const running = !!travel;
  const cell = running ? travel.route[travel.i] : BASES[level];
  const hop = running ? (travel.i % 2 === 0 ? -2 : -3) : 0;
  const W = 64, H = 58;

  const rects = [];
  const add = (x, y, w, h, fill, key) => rects.push(<rect key={key} x={x} y={y} width={w} height={h} fill={fill} shapeRendering="crispEdges" />);

  // --- sky + outfield wall + crowd ---
  add(0, 0, W, 7, PIX.sky, "sky");
  for (let c = 0; c < W; c++) {
    const v = (c * 7 + 3) % 5;
    add(c, 5, 1, 2, v === 0 ? PIX.wallDk : PIX.wall, `wall${c}`);
    if (c % 2 === 0) add(c, 2, 1, 1, [PIX.crowd1, PIX.crowd2, PIX.crowd3][(c * 3) % 3], `cr${c}`);
    if (c % 3 === 0) add(c, 3, 1, 1, [PIX.crowd2, PIX.crowd3, PIX.crowd1][(c * 5) % 3], `cb${c}`);
  }
  // scoreboard
  add(25, 1, 14, 5, "#0a1422", "sbbg");
  add(26, 2, 12, 3, "#15314f", "sbin");
  add(28, 3, 1, 1, PIX.marker, "sd1"); add(30, 3, 1, 1, PIX.marker, "sd2");
  add(34, 3, 1, 1, PIX.baseOn, "sd3"); add(36, 3, 1, 1, PIX.baseOn, "sd4");

  // --- grass with vertical mow bands + dither ---
  for (let c = 0; c < W; c++) {
    const band = Math.floor(c / 6) % 2;
    add(c, 7, 1, H - 7, band ? PIX.grass : PIX.grassDk, `gr${c}`);
  }
  // grass dither speckle (deterministic)
  for (let r = 8; r < H; r += 2) for (let c = (r % 4); c < W; c += 4) {
    if ((c * 5 + r * 3) % 7 === 0) add(c, r, 1, 1, PIX.grassLt, `gd${c}-${r}`);
  }

  // --- dirt diamond (per-row rects => crisp stair-stepped edges) ---
  const cx = 32, cyTop = 16, cyBot = 47, cyMid = 31, maxHW = 18;
  for (let r = cyTop; r <= cyBot; r++) {
    const d = Math.abs(r - cyMid) / (cyBot - cyMid);
    const hw = Math.round(maxHW * (1 - d));
    if (hw <= 0) continue;
    add(cx - hw, r, hw * 2, 1, PIX.dirt, `dirt${r}`);
    // dither + edge shading
    if ((r % 2) === 0) { add(cx - hw, r, 1, 1, PIX.dirtDk, `del${r}`); add(cx + hw - 1, r, 1, 1, PIX.dirtDk, `der${r}`); }
    if ((r % 3) === 0) add(cx - 1, r, 2, 1, PIX.dirtLt, `dlt${r}`);
  }
  // infield grass center (so dirt reads as a basepath ring)
  for (let r = cyTop + 5; r <= cyBot - 6; r++) {
    const d = Math.abs(r - cyMid) / (cyBot - cyMid - 5.5);
    const hw = Math.round((maxHW - 6) * (1 - d));
    if (hw <= 0) continue;
    add(cx - hw, r, hw * 2, 1, (r % 2) ? PIX.grass : PIX.grassDk, `ig${r}`);
  }

  // --- foul lines (chalk) ---
  pixelLine(BASES[0], [60, 12]).forEach(([c, r], k) => add(c, r, 1, 1, PIX.chalk, `flr${k}`));
  pixelLine(BASES[0], [4, 12]).forEach(([c, r], k) => add(c, r, 1, 1, PIX.chalk, `fll${k}`));

  // --- base paths (light up green when reached) ---
  const segs = [[0, 1], [1, 2], [2, 3], [3, 4]];
  segs.forEach(([from, to], si) => {
    const lit = level >= to;
    pixelLine(BASES[from], BASES[to]).forEach(([c, r], k) => {
      add(c, r, 1, 1, lit ? PIX.baseOn : PIX.dirtLt, `bp${si}-${k}`);
      if (lit && (k % 2 === 0)) add(c, r - 1, 1, 1, PIX.baseGlow, `bpg${si}-${k}`);
    });
  });

  // --- pitcher's mound ---
  add(30, 30, 4, 3, PIX.dirtLt, "mound");
  add(31, 31, 2, 1, PIX.chalk, "rubber");

  // --- bases ---
  [[1, 1], [2, 2], [3, 3]].forEach(([bi, need]) => {
    const [bx, by] = BASES[bi];
    const reached = level >= need;
    add(bx - 1, by - 1, 3, 3, reached ? PIX.baseOn : PIX.base, `base${bi}`);
    if (reached) add(bx - 1, by - 1, 3, 1, PIX.baseGlow, `baseg${bi}`);
    if (level === need && !running) add(bx, by - 3, 1, 2, PIX.marker, `bm${bi}`); // marker handled by blink via CSS class below
  });
  // home plate (diamond-ish: 3 wide)
  add(BASES[0][0] - 1, BASES[0][1] - 1, 3, 2, level >= 4 ? PIX.marker : PIX.base, "home1");
  add(BASES[0][0], BASES[0][1] + 1, 1, 1, level >= 4 ? PIX.marker : PIX.base, "home2");

  return (
    <svg viewBox={`0 0 ${W} ${H}`} style={{ width: "100%", display: "block", borderRadius: 8, background: PIX.sky, imageRendering: "pixelated" }}>
      {rects}
      {/* blinking current-base marker (separate so it can animate) */}
      {!running && level < 4 && (
        <rect x={BASES[level][0]} y={BASES[level][1] - 3} width="1" height="2" fill={PIX.marker} shapeRendering="crispEdges" style={{ animation: "blink8 .7s steps(2) infinite" }} />
      )}
      {/* dust while running */}
      {running && (
        <g style={{ opacity: 0.85 }}>
          <rect x={cell[0] - 3} y={cell[1] + 2} width="1" height="1" fill={PIX.dust} shapeRendering="crispEdges" style={{ opacity: frame % 2 ? 0.9 : 0.3 }} />
          <rect x={cell[0] + 3} y={cell[1] + 2} width="1" height="1" fill={PIX.dust} shapeRendering="crispEdges" style={{ opacity: frame % 2 ? 0.3 : 0.9 }} />
        </g>
      )}
      <PixelRunner cx={cell[0]} cy={cell[1] + hop} frame={frame} running={running} scored={level >= 4 && !running} />
    </svg>
  );
}

/* ---- pixel sprite renderer with auto 1px outline ---- */
function PixelSprite({ matrix, palette, ox, oy }) {
  const opaque = (c, r) => {
    if (r < 0 || r >= matrix.length) return false;
    const row = matrix[r];
    if (c < 0 || c >= row.length) return false;
    return row[c] !== " ";
  };
  const cells = [];
  // outline pass
  for (let r = 0; r < matrix.length; r++) for (let c = 0; c < matrix[r].length; c++) {
    if (!opaque(c, r)) {
      if (opaque(c - 1, r) || opaque(c + 1, r) || opaque(c, r - 1) || opaque(c, r + 1))
        cells.push(<rect key={`o${c}-${r}`} x={ox + c} y={oy + r} width="1" height="1" fill={PIX.dark} shapeRendering="crispEdges" />);
    }
  }
  // fill pass
  for (let r = 0; r < matrix.length; r++) for (let c = 0; c < matrix[r].length; c++) {
    const ch = matrix[r][c];
    if (ch !== " ") cells.push(<rect key={`f${c}-${r}`} x={ox + c} y={oy + r} width="1" height="1" fill={palette[ch]} shapeRendering="crispEdges" />);
  }
  return <g>{cells}</g>;
}

// run-cycle frames (8 wide). c=cap f=face e=eye j=jersey a=arm p=pants s=shoe
const RUNNER_PAL = { c: PIX.cap, f: PIX.skin, e: PIX.dark, j: PIX.jersey, a: PIX.skin, p: PIX.pants, s: PIX.dark, m: PIX.marker };
const F_IDLE = [
  "  cccc  ",
  " cccccc ",
  "  ffff  ",
  "  fefe  ",
  "  ffff  ",
  " ajjjja ",
  " ajjjja ",
  "  jjjj  ",
  "  pppp  ",
  "  p  p  ",
  "  p  p  ",
  "  s  s  ",
];
const F_RUN1 = [
  "  cccc  ",
  " cccccc ",
  "  ffff  ",
  "  fefe  ",
  "  ffff  ",
  "a jjjj  ",
  "a jjjja ",
  "  jjjj a",
  "  pppp  ",
  " pp  p  ",
  " p   pp ",
  "s     s ",
];
const F_RUN2 = [
  "  cccc  ",
  " cccccc ",
  "  ffff  ",
  "  fefe  ",
  "  ffff  ",
  " ajjjja ",
  " ajjjja ",
  "  jjjj  ",
  "  pppp  ",
  "  pppp  ",
  "  p  p  ",
  "  s  s  ",
];
const F_RUN3 = [
  "  cccc  ",
  " cccccc ",
  "  ffff  ",
  "  fefe  ",
  "  ffff  ",
  "  jjjj a",
  " ajjjja ",
  "a jjjj  ",
  "  pppp  ",
  "  p  pp ",
  " pp   p ",
  " s     s",
];
const RUN_CYCLE = [F_RUN1, F_RUN2, F_RUN3, F_RUN2];
const F_CHEER = [
  "a cccc a",
  "a cccc a",
  "  ffff  ",
  "  ffff  ",
  "  ffff  ",
  "  mmmm  ",
  " mmmmmm ",
  "  mmmm  ",
  "  pppp  ",
  "  p  p  ",
  "  p  p  ",
  "  s  s  ",
];

function PixelRunner({ cx, cy, frame, running, scored }) {
  const matrix = scored ? F_CHEER : running ? RUN_CYCLE[frame % RUN_CYCLE.length] : F_IDLE;
  // sprite is 8x12; anchor feet at base center
  const ox = cx - 4;
  const oy = cy - 11;
  const bob = !running && !scored ? (frame % 2 ? 0 : -1) : 0;
  return (
    <g style={{ transition: "transform .08s linear" }}>
      <PixelSprite matrix={matrix} palette={RUNNER_PAL} ox={ox} oy={oy + bob} />
    </g>
  );
}

/* ================================================================== */
/*  TRACK VIEW                                                         */
/* ================================================================== */
function useNow(active) {
  const [, setT] = useState(0);
  useEffect(() => {
    if (!active) return;
    const id = setInterval(() => setT((x) => x + 1), 1000);
    return () => clearInterval(id);
  }, [active]);
  return Date.now();
}

function TrackView({ track, level, remaining, canSession, answerTimes, onBack, onStart }) {
  const sorted = [...track.scenarios].sort((a, b) => a.tier - b.tier);
  const unlocked = sorted.filter((s) => tierUnlocked(s.tier, level));
  const locked = sorted.length - unlocked.length;
  const soloOk = canSession;
  const blocked = !canSession;          // can't start a full 10-question session
  const now = useNow(blocked);
  const waitMin = Math.max(1, Math.ceil(sessionFreeMs(answerTimes, now) / 60000));
  const sessionN = Math.min(SESSION_LEN, unlocked.length);
  const rowEnabled = (open) => open && soloOk;
  return (
    <div style={{ animation: "fadeUp .4s ease both" }} className="pt-6">
      <Back onClick={onBack} label="All tracks" />
      <div className="flex items-center gap-4 mt-4 mb-6">
        <div style={{ background: C.panel2, color: track.color, border: `1px solid ${C.line}` }} className="w-16 h-16 rounded-2xl flex items-center justify-center">
          <track.Icon size={30} />
        </div>
        <div>
          <h2 style={{ fontFamily: "'Anton', sans-serif", letterSpacing: "0.02em" }} className="text-3xl">{track.name.toUpperCase()}</h2>
          <p style={{ color: C.muted }} className="text-sm">{track.blurb}</p>
        </div>
        <span style={{ background: C.panel2, color: track.color, border: `1px solid ${C.line}`, fontFamily: "'JetBrains Mono', monospace" }} className="ml-auto text-[11px] px-3 py-1.5 rounded-full shrink-0">{LEVELS[level].name.toUpperCase()}</span>
      </div>

      {blocked && (
        <div style={{ background: "rgba(229,83,61,0.12)", border: `1px solid ${C.red}` }} className="rounded-2xl px-4 py-3 mb-4 flex items-center gap-3">
          <Flame size={18} style={{ color: C.red }} />
          <div className="flex-1">
            <div className="text-sm font-semibold" style={{ color: C.chalk }}>Take a breather</div>
            <div style={{ color: C.muted }} className="text-xs">You've hit your reps for now. Train again in about {waitMin} min.</div>
          </div>
        </div>
      )}

      <SectionLabel>CONCEPT PATH · {soloOk ? "TAP ANY TO TRAIN IT" : "ON COOLDOWN"}</SectionLabel>
      <div style={{ background: C.panel, border: `1px solid ${C.line}` }} className="rounded-2xl overflow-hidden mb-6">
        {sorted.map((s, i) => {
          const open = tierUnlocked(s.tier, level);
          const en = rowEnabled(open);
          return (
            <button key={i} onClick={() => en && onStart(s)} disabled={!en}
              className="w-full text-left flex items-center gap-3 px-4 py-3.5 transition"
              style={{ borderTop: i ? `1px solid ${C.line}` : "none", opacity: open ? (soloOk ? 1 : 0.6) : 0.5, cursor: en ? "pointer" : "default", background: "transparent" }}
              onMouseEnter={(e) => { if (en) e.currentTarget.style.background = C.panel2; }}
              onMouseLeave={(e) => { e.currentTarget.style.background = "transparent"; }}>
              <span style={{ background: C.panel2, color: open ? track.color : C.muted, border: `1px solid ${C.line}`, fontFamily: "'JetBrains Mono', monospace" }} className="w-8 h-8 rounded-lg flex items-center justify-center text-xs shrink-0">
                {open ? s.tier : <Lock size={13} />}
              </span>
              <div className="flex-1 min-w-0">
                <div className="text-sm font-semibold">{s.title}</div>
                <div style={{ color: C.muted, fontFamily: "'JetBrains Mono', monospace" }} className="text-[10px] tracking-wide">
                  {tierName(s.tier).toUpperCase()} LEVEL{!open && " · LOCKED"}
                </div>
              </div>
              {en && <ChevronRight size={16} style={{ color: C.muted }} />}
            </button>
          );
        })}
      </div>

      <button onClick={() => onStart()} disabled={unlocked.length === 0 || blocked} style={{ background: blocked ? C.panel2 : track.color, color: blocked ? C.muted : C.ink, cursor: blocked ? "default" : "pointer" }}
        className="w-full py-4 rounded-2xl font-bold flex items-center justify-center gap-2 transition" >
        {blocked ? <><Flame size={18} /> COOLDOWN · ~{waitMin} MIN</> : <><Sparkles size={18} /> TRAIN A MIX · {sessionN} QUESTION{sessionN === 1 ? "" : "S"}</>}
      </button>
      <p style={{ color: C.muted }} className="text-center text-xs mt-3">
        {blocked ? "Limit: 20 reps per 30 minutes (two sessions)." : `${remaining} of ${RATE_CAP} reps left this 30 min` + (locked > 0 ? ` · ${locked} ${locked === 1 ? "concept locked" : "concepts locked"}` : "")}
      </p>
    </div>
  );
}

/* ================================================================== */
/*  SCENARIO PLAYER                                                    */
/* ================================================================== */
function ScenarioPlayer({ track, level, lead, onAward, onExit, onFinish }) {
  const [list] = useState(() => {
    const pool = shuffle(track.scenarios.filter((s) => tierUnlocked(s.tier, level)));
    let picks = pool.slice(0, SESSION_LEN);
    if (lead && !picks.includes(lead)) picks = [lead, ...pool.filter((x) => x !== lead)].slice(0, SESSION_LEN);
    picks.sort((a, b) => a.tier - b.tier);
    if (lead) picks = [lead, ...picks.filter((x) => x !== lead)]; // tapped concept goes first
    return picks;
  });
  const [idx, setIdx] = useState(0);
  const [picked, setPicked] = useState(null);
  const [streak, setStreak] = useState(0);
  const [correct, setCorrect] = useState(0);
  const [earned, setEarned] = useState(0);
  const [done, setDone] = useState(false);
  const sc = list[idx];
  const isLast = idx === list.length - 1;
  const answered = picked !== null;
  const right = answered && picked === sc.a;

  const pick = (i) => {
    if (answered) return;
    setPicked(i);
    const ok = i === sc.a;
    const ns = ok ? streak + 1 : 0;
    setStreak(ns);
    if (ok) setCorrect((c) => c + 1);
    const gain = ok ? 10 + Math.min(ns, 5) : 3;
    setEarned((e) => e + gain);
    onAward(track.id, gain, { streak: ns });
  };
  const next = () => {
    if (isLast) {
      if (correct === list.length && list.length > 1) { setEarned((e) => e + 20); onAward(track.id, 20, { bonus: true }); }
      setDone(true);
      return;
    }
    setIdx(idx + 1); setPicked(null);
  };
  const nextRef = useRef(next);
  nextRef.current = next;

  // auto-advance once answered (no click needed); tapping the bar skips ahead immediately
  useEffect(() => {
    if (picked === null || done) return;
    const id = setTimeout(() => nextRef.current(), ADVANCE_MS);
    return () => clearTimeout(id);
  }, [picked, idx, done]);

  if (done) return <SessionComplete correct={correct} total={list.length} earned={earned} color={track.color} onContinue={() => onFinish(correct)} />;

  return (
    <div style={{ animation: "fadeUp .35s ease both" }} className="pt-6">
      <div className="flex items-center justify-between mb-4">
        <Back onClick={onExit} label="Exit session" />
        <span style={{ color: C.muted, fontFamily: "'JetBrains Mono', monospace" }} className="text-xs">{idx + 1} / {list.length}</span>
      </div>
      {/* scoreboard strip */}
      <div style={{ background: C.panel, border: `1px solid ${C.line}` }} className="rounded-xl px-4 py-2.5 mb-4 flex items-center justify-between">
        <span style={{ color: track.color, fontFamily: "'JetBrains Mono', monospace" }} className="text-[11px] tracking-widest flex items-center gap-2">
          <track.Icon size={14} /> {tierName(sc.tier).toUpperCase()} LEVEL
        </span>
        <div className="flex items-center gap-1.5">
          {list.map((_, i) => (
            <span key={i} style={{ background: i < idx ? track.color : i === idx ? C.chalk : C.panel2, width: i === idx ? 18 : 7, height: 7, borderRadius: 99, transition: "all .3s" }} />
          ))}
        </div>
      </div>

      <div style={{ background: C.panel2, border: `1px solid ${C.line}` }} className="p-5 rounded-2xl mb-4">
        <p className="text-xl leading-snug" style={{ color: C.chalk, fontWeight: 500 }}>{sc.q}</p>
      </div>

      <div className="space-y-2.5">
        {sc.opts.map((o, i) => {
          let bg = C.panel, bd = C.line, ic = null;
          if (answered) {
            if (i === sc.a) { bg = "rgba(76,224,140,0.14)"; bd = C.turf; ic = <Check size={18} style={{ color: C.turf }} />; }
            else if (i === picked) { bg = "rgba(229,83,61,0.14)"; bd = C.red; ic = <X size={18} style={{ color: C.red }} />; }
          }
          return (
            <button key={i} onClick={() => pick(i)} disabled={answered} style={{ background: bg, border: `1px solid ${bd}` }}
              className={`w-full text-left px-4 py-3.5 rounded-xl flex items-center gap-3 transition ${!answered ? "hover:brightness-125" : ""}`}>
              <span style={{ background: C.panel2, color: C.muted, fontFamily: "'JetBrains Mono', monospace" }} className="w-7 h-7 rounded-md flex items-center justify-center text-xs shrink-0">{String.fromCharCode(65 + i)}</span>
              <span className="text-sm flex-1" style={{ color: C.text }}>{o}</span>
              {ic}
            </button>
          );
        })}
      </div>

      {answered && (
        <div style={{ background: C.panel, border: `1px solid ${right ? C.turf : C.red}`, animation: "fadeUp .3s ease both" }} className="mt-4 p-4 rounded-2xl">
          <div className="flex items-center justify-between mb-2">
            <span style={{ color: right ? C.turf : C.red, fontFamily: "'Anton', sans-serif", letterSpacing: "0.03em" }} className="text-base">{right ? "ON THE BLACK" : "MISSED SPOT"}</span>
            <span style={{ background: C.panel2, color: C.gold, fontFamily: "'JetBrains Mono', monospace" }} className="text-xs px-2 py-1 rounded-md flex items-center gap-1"><Zap size={12} /> +{right ? 10 + Math.min(streak, 5) : 3}</span>
          </div>
          <p style={{ color: C.muted }} className="text-sm leading-relaxed"><span style={{ color: C.chalk, fontWeight: 700 }}>Coach: </span>{sc.why}</p>
          {right && streak > 1 && <div style={{ color: C.clay }} className="text-xs flex items-center gap-1 mt-2"><Flame size={12} /> {streak} in a row — streak bonus</div>}
        </div>
      )}

      {answered && (
        <button onClick={next} style={{ background: C.panel, border: `1px solid ${C.line}`, color: C.muted }} className="w-full mt-4 rounded-2xl overflow-hidden relative">
          <div className="flex items-center justify-between px-4 py-3">
            <span className="text-xs">{isLast ? "Banking your reps…" : "Tap to continue"}</span>
            <span style={{ color: track.color, fontFamily: "'JetBrains Mono', monospace" }} className="text-xs font-bold flex items-center gap-1">{isLast ? "FINISH" : "NEXT"} <ChevronRight size={14} /></span>
          </div>
          <div key={idx} style={{ position: "absolute", bottom: 0, left: 0, height: 3, background: track.color, animation: `barshrink ${ADVANCE_MS}ms linear forwards` }} />
        </button>
      )}
    </div>
  );
}

/* ================================================================== */
/*  LEVEL-UP + SHARED                                                  */
/* ================================================================== */
// Procedural 8-bit baseball: static ball, stitched seams that roll vertically (fastball backspin)
const BALL_D = 18, BALL_R = 8.7, BALL_C = 8.5;
const ballInside = (x, y) => { const dx = x - BALL_C, dy = y - BALL_C; return dx * dx + dy * dy <= BALL_R * BALL_R; };

function buildBaseball() {
  const white = [], outline = [];
  for (let y = 0; y < BALL_D; y++) for (let x = 0; x < BALL_D; x++) {
    if (ballInside(x, y)) white.push([x, y]);
    else if (ballInside(x - 1, y) || ballInside(x + 1, y) || ballInside(x, y - 1) || ballInside(x, y + 1)) outline.push([x, y]);
  }
  // one tile of seams (height BALL_D); two curved stitched seams, opposite curвature
  const seam = [], stitch = [];
  const addSeam = (baseY, dir) => {
    for (let x = 2; x <= BALL_D - 3; x++) {
      const arc = baseY + dir * Math.round(0.045 * (x - BALL_C) * (x - BALL_C));
      seam.push([x, arc]);
      if (x % 3 === 0) { stitch.push([x, arc - 1]); stitch.push([x, arc + 1]); } // perpendicular stitch ticks
    }
  };
  addSeam(4, 1);   // lower-bulging arc
  addSeam(13, -1); // upper-bulging arc
  // stack two tiles so the vertical scroll wraps seamlessly
  const tile = (arr, off) => arr.map(([x, y]) => [x, y + off]);
  return {
    white, outline,
    seam: [...tile(seam, 0), ...tile(seam, BALL_D)],
    stitch: [...tile(stitch, 0), ...tile(stitch, BALL_D)],
  };
}
const BB = buildBaseball();

function PixelBaseball({ size = 116 }) {
  return (
    <svg viewBox={`0 0 ${BALL_D} ${BALL_D}`} width={size} height={size} style={{ imageRendering: "pixelated", display: "block" }}>
      <defs>
        <clipPath id="fv-ballclip">{BB.white.map(([x, y], i) => <rect key={i} x={x} y={y} width="1" height="1" />)}</clipPath>
      </defs>
      {BB.outline.map(([x, y], i) => <rect key={`o${i}`} x={x} y={y} width="1" height="1" fill="#16182b" shapeRendering="crispEdges" />)}
      {BB.white.map(([x, y], i) => <rect key={`w${i}`} x={x} y={y} width="1" height="1" fill="#FDF6E3" shapeRendering="crispEdges" />)}
      <g clipPath="url(#fv-ballclip)">
        <g style={{ animation: "roll8 1.1s steps(9) infinite" }}>
          {BB.stitch.map(([x, y], i) => <rect key={`t${i}`} x={x} y={y} width="1" height="1" fill="#c9352f" shapeRendering="crispEdges" />)}
          {BB.seam.map(([x, y], i) => <rect key={`s${i}`} x={x} y={y} width="1" height="1" fill="#E5413a" shapeRendering="crispEdges" />)}
        </g>
      </g>
      {/* soft shading on the ball edge for roundness */}
      <rect x="1" y="1" width="5" height="5" fill="#ffffff" opacity="0.12" shapeRendering="crispEdges" clipPath="url(#fv-ballclip)" />
    </svg>
  );
}

function SessionComplete({ correct, total, earned, color, onContinue }) {
  const perfect = correct === total;
  return (
    <div onClick={onContinue} style={{ position: "fixed", inset: 0, zIndex: 60, background: "rgba(5,16,28,0.92)", backdropFilter: "blur(4px)", display: "flex", alignItems: "center", justifyContent: "center", padding: 24 }}>
      <div onClick={(e) => e.stopPropagation()} style={{ position: "relative", overflow: "hidden", background: `linear-gradient(160deg, ${C.panel2}, ${C.panel})`, border: `3px solid ${perfect ? C.gold : color}`, borderRadius: 18, padding: "26px 24px", textAlign: "center", maxWidth: 300, width: "100%", animation: "pop .5s cubic-bezier(.2,1.2,.3,1) both" }}>
        <div style={{ position: "absolute", inset: 0, pointerEvents: "none", background: "repeating-linear-gradient(0deg, rgba(0,0,0,0.16) 0, rgba(0,0,0,0.16) 1px, transparent 2px, transparent 4px)" }} />
        <div style={{ fontFamily: "'Press Start 2P', monospace", fontSize: 13, color: perfect ? C.gold : color, marginBottom: 16, letterSpacing: "0.04em" }}>{perfect ? "PERFECT!" : "STAGE CLEAR"}</div>
        <div className="flex justify-center mb-4" style={{ animation: "bob8 .6s steps(2) infinite" }}><PixelBaseball size={116} /></div>
        <div style={{ fontFamily: "'Anton', sans-serif", fontSize: 38, color: C.chalk, lineHeight: 1 }}>{correct}/{total}</div>
        <div style={{ color: C.muted, fontFamily: "'JetBrains Mono', monospace", fontSize: 10, letterSpacing: "0.15em", marginBottom: 12 }}>QUESTIONS CORRECT</div>
        <div style={{ display: "inline-flex", alignItems: "center", gap: 6, background: C.panel2, border: `1px solid ${C.line}`, borderRadius: 999, padding: "6px 14px", color: C.gold, fontFamily: "'JetBrains Mono', monospace", fontSize: 13 }}><Zap size={14} /> +{earned} REPS</div>
        <button onClick={onContinue} style={{ marginTop: 18, width: "100%", padding: "13px", borderRadius: 12, background: perfect ? C.gold : color, color: C.ink, fontWeight: 800, fontFamily: "'Archivo', sans-serif", border: "none", cursor: "pointer" }}>CONTINUE</button>
      </div>
    </div>
  );
}

function LevelUpBanner({ level, trackName, onClose }) {
  useEffect(() => { const t = setTimeout(onClose, 3400); return () => clearTimeout(t); }, [onClose]);
  const scored = level.short === "MLB";
  return (
    <div onClick={onClose} style={{ background: "rgba(7,22,17,0.78)", backdropFilter: "blur(5px)", zIndex: 50 }} className="fixed inset-0 flex items-center justify-center px-6">
      <div style={{ background: `linear-gradient(160deg, ${C.panel2}, ${C.panel})`, border: `1px solid ${scored ? C.gold : C.turf}`, animation: "pop .5s cubic-bezier(.2,1.2,.3,1) both" }} className="rounded-3xl p-8 text-center max-w-xs">
        <div style={{ color: scored ? C.gold : C.turf }} className="flex justify-center mb-3">{scored ? <Star size={42} /> : <TrendingUp size={42} />}</div>
        <div style={{ color: C.muted, fontFamily: "'JetBrains Mono', monospace" }} className="text-xs tracking-[0.2em] mb-1">{trackName ? trackName.toUpperCase() : ""} · {scored ? "REACHED" : "CALLED UP TO"}</div>
        <div style={{ fontFamily: "'Anton', sans-serif", color: scored ? C.gold : C.turf, letterSpacing: "0.02em" }} className="text-4xl mb-2">{level.name.toUpperCase()}</div>
        <p style={{ color: C.muted }} className="text-sm">Now unlocking: <span style={{ color: C.chalk }}>{level.theme}</span></p>
      </div>
    </div>
  );
}
function Back({ onClick, label }) {  return <button onClick={onClick} style={{ color: C.muted }} className="flex items-center gap-1 text-sm hover:text-white transition"><ChevronLeft size={16} /> {label}</button>;
}
function Backdrop() {
  return <div style={{ position: "absolute", inset: 0, background: `radial-gradient(900px 500px at 75% -5%, ${C.panel2} 0%, transparent 60%)`, zIndex: 0, pointerEvents: "none" }} />;
}
function Fonts() {
  return (
    <style>{`
      @import url('https://fonts.googleapis.com/css2?family=Anton&family=Archivo:wght@400;500;600;700;800&family=JetBrains+Mono:wght@400;500;600&family=Press+Start+2P&display=swap');
      @keyframes fadeUp { from { opacity:0; transform: translateY(12px);} to {opacity:1; transform:none;} }
      @keyframes pop { from { opacity:0; transform: scale(.85);} to {opacity:1; transform:scale(1);} }
      @keyframes pulse { 0%,100% { opacity:.12; transform:scale(1);} 50% { opacity:.32; transform:scale(1.15);} }
      @keyframes blink8 { 0%,50% { opacity:1; } 50.01%,100% { opacity:0.15; } }
      @keyframes bob8 { 0%,100% { transform: translateY(0); } 50% { transform: translateY(-2px); } }
      @keyframes basepop { 0% { transform: scale(0.2); } 100% { transform: scale(1); } }
      @keyframes legA { 0% { transform: translateY(0); } 50% { transform: translateY(-3px); } 100% { transform: translateY(0); } }
      @keyframes legB { 0% { transform: translateY(-3px); } 50% { transform: translateY(0); } 100% { transform: translateY(-3px); } }
      @keyframes barshrink { from { width:100%; } to { width:0%; } }
      @keyframes roll8 { from { transform: translateY(-18px); } to { transform: translateY(0px); } }
      html, body { margin: 0; background: ${C.ink}; }
      * { -webkit-tap-highlight-color: transparent; }
    `}</style>
  );
}
