"use strict";

const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");
const Wordle = require("../www/wordle.js");

assert(Wordle.words.length > 200, "The game should have a useful set of words.");
assert(Wordle.words.every(word => /^[a-z]{5}$/.test(word)), "Every word must have five lowercase letters.");
assert.equal(new Set(Wordle.words).size, Wordle.words.length, "The word list should not contain duplicates.");

const date = new Date("2026-12-16T12:00:00Z");
assert.equal(Wordle.dailyAnswer(date), Wordle.dailyAnswer(new Date("2026-12-16T23:59:59Z")));
assert.notEqual(Wordle.dailyAnswer(date), Wordle.dailyAnswer(new Date("2026-12-17T12:00:00Z")));
assert(Wordle.isValidGame(Wordle.createGame("daily", { date }), "daily", date));
assert(!Wordle.isValidGame(Wordle.createGame("daily", { date }), "daily", new Date("2026-12-17T12:00:00Z")));

assert.deepEqual(
  Wordle.scoreGuess("apple", "llama"),
  ["present", "absent", "present", "absent", "absent"],
  "Duplicate guess letters must not receive more matches than the answer contains."
);

let game = Wordle.createGame("practice", { answer: "apple" });
assert.equal(Wordle.submitGuess(game).reason, "incomplete");
for (const letter of "llama") game = Wordle.addLetter(game, letter);
game = Wordle.addLetter(game, "z");
assert.equal(game.current, "llama", "Input must stop at five letters.");
let result = Wordle.submitGuess(game);
assert(result.ok);
game = result.game;
assert.equal(game.guesses[0], "llama");
assert.equal(game.current, "");
assert.equal(Wordle.keyboardStates(game).l, "present", "Keyboard color must preserve the best result for repeated letters.");
assert.equal(Wordle.submitGuess(Wordle.addLetter(game, "z")).reason, "incomplete");

game = Wordle.createGame("practice", { answer: "apple" });
game = Wordle.addLetter(game, "z");
assert.equal(Wordle.submitGuess(game).reason, "incomplete");
for (const letter of "zzzzz") game = Wordle.addLetter(game, letter);
assert.equal(Wordle.submitGuess(game).reason, "invalid");
game = Wordle.removeLetter(game);
assert.equal(game.current, "zzzz");

game = Wordle.createGame("practice", { answer: "apple" });
for (const letter of "apple") game = Wordle.addLetter(game, letter);
result = Wordle.submitGuess(game);
assert.equal(result.game.status, "won");
assert.equal(Wordle.submitGuess(result.game).reason, "finished");

game = Wordle.createGame("practice", { answer: "apple" });
for (const guess of ["about", "above", "actor", "acute", "adapt", "admit"]) {
  for (const letter of guess) game = Wordle.addLetter(game, letter);
  result = Wordle.submitGuess(game);
  assert(result.ok, `${guess} should be an accepted word.`);
  game = result.game;
}
assert.equal(game.status, "lost");
assert(Wordle.isValidGame(game, "practice"));

const html = fs.readFileSync(require.resolve("../www/index.html"), "utf8");
const inlineScript = html.match(/<script>([\s\S]*?)<\/script>/);
assert(inlineScript, "The main app script should be present.");
new vm.Script(inlineScript[1], { filename: "www/index.html inline script" });
assert.match(html, /<script src="wordle\.js"><\/script>/);

console.log("Wordle logic and app script checks passed.");
