(function (root, factory) {
  const game = factory();
  if (typeof module === "object" && module.exports) module.exports = game;
  else root.FocusWordle = game;
})(typeof globalThis === "object" ? globalThis : this, function () {
  const WORDS = `
    about above actor acute adapt admit adopt adult after again agent agree ahead alarm album alert alike alive allow alone along alter among anger angle angry apart apple apply arena argue arise aside asset audio audit avoid awake award aware badly baker bases basic beach began begin being below bench birth black blame blank blind block blood board boast brain brand bread break breed brief bring broad broke brown brush build bunch buyer cabin cable camel candy carry catch cause chain chair chart chase cheap check chest chief child chose civil claim class clean clear clerk click clock close cloud coach coast count court cover craft crash cream crime cross crowd crown curve daily dance dated dealt death debut delay depth dirty doubt dozen draft drama dream dress drink drive eager early earth eight elite empty enemy enjoy enter entry equal error event every exact exist extra faith false fault favor feast fence field fifth fifty fight final first fixed flame flash fleet floor focus force frame fresh front fruit funny giant given glass globe going grace grade grand grant grass great green group guard guess guest guide habit happy heart heavy hello hence horse hotel house human ideal image index input issue joint judge known label large later laugh layer learn least leave legal lemon level light limit local logic loose lucky lunch major maker march match maybe mayor media metal might minor model money month moral motor mount mouse mouth movie music never night noise north noted novel nurse ocean offer often order other ought paint panel paper party peace phase phone photo piano piece pilot pitch place plain plane plant plate point pound power press price pride prime print prior prize proof proud prove queen quick quiet quite radio raise range rapid ratio reach react ready refer relax reply right rival river roman rough round route royal rural scale scene scope score sense serve seven shape share sharp sheet shelf shell shift shine shirt shock shoot short shown sight since skill sleep small smart smile smoke solid solve sorry sound south space speak speed spend spent split sport staff stage stair stand start state steam steel stick still stock stone store storm story strip stuck study stuff style sugar suite super sweet table taken taste teach teeth thank theme there thick thing think third those three throw tight title today topic total touch tough tower track trade train treat trend trial tried truck truly trust truth twice under union unity until upper urban usage usual valid value video visit vital voice waste watch water wheel where which while white whole woman women world worry worse worth would write wrong wrote young
  `.trim().split(/\s+/);
  const EXTRA_GUESSES = ["llama"];
  const WORD_SET = new Set([...WORDS, ...EXTRA_GUESSES]);
  const ANSWER_SET = new Set(WORDS);
  const MAX_GUESSES = 6;

  function dayKey(date = new Date()) {
    return date.toISOString().slice(0, 10);
  }

  function dailyAnswer(date = new Date()) {
    const day = Math.floor(Date.parse(`${dayKey(date)}T00:00:00Z`) / 86400000);
    return WORDS[((day % WORDS.length) + WORDS.length) % WORDS.length];
  }

  function createGame(mode = "daily", options = {}) {
    const date = options.date || new Date();
    const answer = mode === "daily"
      ? dailyAnswer(date)
      : (ANSWER_SET.has(options.answer) ? options.answer : WORDS[Math.floor((options.random || Math.random)() * WORDS.length)]);
    return {
      mode,
      date: mode === "daily" ? dayKey(date) : null,
      answer,
      guesses: [],
      current: "",
      status: "playing"
    };
  }

  function isValidGame(game, mode, date = new Date()) {
    if (!game || game.mode !== mode || !ANSWER_SET.has(game.answer)) return false;
    if (mode === "daily" && game.date !== dayKey(date)) return false;
    if (!Array.isArray(game.guesses) || game.guesses.length > MAX_GUESSES) return false;
    if (!game.guesses.every(word => typeof word === "string" && WORD_SET.has(word))) return false;
    if (typeof game.current !== "string" || !/^[a-z]{0,5}$/.test(game.current)) return false;
    if (!["playing", "won", "lost"].includes(game.status)) return false;
    if (game.status === "playing" && (game.guesses.length >= MAX_GUESSES || game.guesses.includes(game.answer))) return false;
    if (game.status === "won" && game.guesses[game.guesses.length - 1] !== game.answer) return false;
    if (game.status === "lost" && (game.guesses.length !== MAX_GUESSES || game.guesses.includes(game.answer))) return false;
    return true;
  }

  function scoreGuess(answer, guess) {
    const feedback = Array(guess.length).fill("absent");
    const remaining = answer.split("");
    for (let index = 0; index < guess.length; index++) {
      if (guess[index] === remaining[index]) {
        feedback[index] = "correct";
        remaining[index] = null;
      }
    }
    for (let index = 0; index < guess.length; index++) {
      if (feedback[index] !== "correct") {
        const found = remaining.indexOf(guess[index]);
        if (found !== -1) {
          feedback[index] = "present";
          remaining[found] = null;
        }
      }
    }
    return feedback;
  }

  function addLetter(game, letter) {
    if (game.status !== "playing" || !/^[a-z]$/i.test(letter) || game.current.length >= 5) return game;
    return { ...game, current: game.current + letter.toLowerCase() };
  }

  function removeLetter(game) {
    if (game.status !== "playing" || !game.current) return game;
    return { ...game, current: game.current.slice(0, -1) };
  }

  function submitGuess(game) {
    if (game.status !== "playing") return { ok: false, reason: "finished" };
    if (game.current.length !== 5) return { ok: false, reason: "incomplete" };
    if (!WORD_SET.has(game.current)) return { ok: false, reason: "invalid" };
    const guesses = [...game.guesses, game.current];
    const status = game.current === game.answer
      ? "won"
      : guesses.length === MAX_GUESSES ? "lost" : "playing";
    return {
      ok: true,
      game: { ...game, guesses, current: "", status }
    };
  }

  function keyboardStates(game) {
    const rank = { absent: 1, present: 2, correct: 3 };
    const states = {};
    for (const guess of game.guesses) {
      const feedback = scoreGuess(game.answer, guess);
      for (let index = 0; index < guess.length; index++) {
        const letter = guess[index];
        const state = feedback[index];
        if (!states[letter] || rank[state] > rank[states[letter]]) states[letter] = state;
      }
    }
    return states;
  }

  return Object.freeze({
    words: Object.freeze(WORDS),
    maxGuesses: MAX_GUESSES,
    dayKey,
    dailyAnswer,
    createGame,
    isValidGame,
    scoreGuess,
    addLetter,
    removeLetter,
    submitGuess,
    keyboardStates
  });
});
