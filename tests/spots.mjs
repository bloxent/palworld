// The map of players: round lines, everybody on it, and no name on top of another one. node tests/spots.mjs
import { area, names, step } from '../src/spots.ts';

let asked = 0;
let wrong = 0;
const is = (what, right) => {
    asked++;
    if (!right) {
        wrong++;
        console.log(`WRONG ${what}`);
    }
};
// Always the same numbers, so that a fault can be found again.
let seed = 7;
const random = () => (seed = (seed * 48271) % 2147483647) / 2147483647;

is('round steps', step(400) === 100 && step(1300) === 500 && step(1) > 0);
const alone = area([[-120, -310]]);
is('one player stands in the middle, never closer than 400', alone.size === 400 && alone.west === -320 && alone.north === -110);
const two = names([[0, 0], [10, -5]], -200, 200, 400);
is('two close together: one name on each side or height', two[0] && two[1] && (two[0].left !== two[1].left || Math.abs(two[0].lower - two[1].lower) > 3));
is('near the right edge the name stands to the left', names([[190, 0]], -200, 200, 400)[0].left);
is('nobody near: at the height of the dot, on the right', names([[0, 0]], -200, 200, 400).map((one) => `${one.left} ${one.lower}`)[0] === 'false 0');

is('a short name near the edge still fits on the right', names([[130, 0]], -200, 200, 400, [4])[0].left === false);

let over = 0;
let hidden = 0;
let outside = 0;
let far = 0;
let without = 0;
let all = 0;
for (let round = 0; round < 2000; round++) {
    const spots = Array.from({ length: 1 + Math.floor(random() * 16) }, () => [random() * 2000 - 1000, random() * 2000 - 1000]);
    const { west, north, size } = area(spots);
    const said = names(spots, west, north, size, spots.map(() => 24));
    const dots = spots.map(([x, y]) => [((x - west) / size) * 100, ((north - y) / size) * 100]);
    const at = said.map((one, n) => one && [dots[n][0] - (one.left ? 30 : 0), dots[n][1] + one.lower]);
    outside += spots.filter(([x, y]) => x <= west || x >= west + size || y >= north || y <= north - size).length;
    all += said.length;
    without += said.filter((one) => !one).length;
    far += said.filter((one) => one && Math.abs(one.lower) > 12).length;
    at.forEach((one, n) => {
        hidden += dots.filter(([x, y], i) => i !== n && one && x > one[0] && x < one[0] + 30 && Math.abs(y - one[1]) < 4.49).length;
        over += at.slice(0, n).filter((two) => one && two && Math.abs(one[0] - two[0]) < 30 && Math.abs(one[1] - two[1]) < 6.49).length;
    });
}
is('no name on another one', over === 0);
is('no name on somebody else\'s dot', hidden === 0);
is('everybody is on the map', outside === 0);
is('a name stays close to its dot', far === 0);
is(`few go without a name (${without} of ${all})`, without < all * 0.1);
console.log(`${asked} asked, ${wrong} wrong`);
process.exit(wrong ? 1 : 0);
