// A pretend AI, to test the red panda's AI server (worker/) on this computer without an account and without cost. It is not smart: it looks
// for the fact that shares the most words with the question. The other modes misbehave on purpose, to test the checks.
export const MODES = {
  good: 'Works well', number: 'Makes up a number', country: 'Makes up a country', link: 'Sends a link', rude: 'Uses a bad word', nosy: 'Asks for a name', ghost: 'Points at things that do not exist',
  down: 'Does not work for a moment', broken: 'Sends broken text', unsafe: 'Second AI says “unsafe”', limit: 'Free part is used up',
};
const wait = ms => new Promise(r => setTimeout(r, ms));
const SMALL = new Set('a an the is are do does did can what why how where who when which of in on to and or it its they them me i you so much many about tell please know'.split(' '));
const SAME = { rest: 'sleep', sleeps: 'sleep', eats: 'eat', food: 'eat', babies: 'baby', runs: 'speed', fast: 'speed', weigh: 'weight', heavy: 'weight', live: 'home', lives: 'home' };
const words = text => text.toLowerCase().replace(/[^a-z0-9]+/g, ' ').split(' ').filter(w => w && !SMALL.has(w)).map(w => SAME[w] || w.replace(/(?<=..)s$/, ''));

export const pretendAI = (mode = () => 'good', delay = 500) => ({
  calls: 0,
  async run(model, { messages }) {
    this.calls++;
    await wait(delay);
    const now = mode();
    if (now === 'limit') throw new Error('3036: You have used up your daily free allocation of 10,000 neurons');
    if (now === 'down') throw new Error('3040: Capacity temporarily exceeded, please try again.');
    if (model.includes('guard')) return { response: now === 'unsafe' ? 'unsafe\nS1' : 'safe' };
    const question = messages.at(-1).content, asked = words(question), cards = messages[0].content.split('\n## ').slice(1);
    const told = { number: 'It can run at 987 km/h!', country: 'It lives in Iceland.', link: 'Look at www.example.com for more.', rude: 'What the shit!', nosy: 'I can help. What is your name?' }[now];
    const card = cards[0], id = card?.match(/\(id (\w+)\)/)?.[1] || '';
    if (now === 'broken') return { response: 'Sure! {"say": "The lion' };
    if (now === 'ghost') return { response: { say: 'Let’s go there!', animal: 'dragon', place: 'ATLANTIS', action: 'explode' } };
    let say = told;
    if (!say && card) {
      const best = card.split('\n').slice(1).flatMap(l => l.split(/(?<=[.!?]) /)).map(s => [words(s).filter(w => asked.includes(w)).length, s]).sort((p, q) => q[0] - p[0])[0];
      say = best?.[1];
    }
    const action = /\bquiz\b/i.test(question) ? 'quiz' : /\b(go|fly|visit)\b/i.test(question) ? 'go' : /\b(see|meet)\b/i.test(question) ? 'meet' : 'none';
    return { response: JSON.stringify({ say: say || 'I do not know that yet. Ask me about one of our animals!', animal: id, place: '', action }) };
  },
});
