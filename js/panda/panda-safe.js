// The red panda's safety rules. The page uses them before anything is sent to the AI, and the server (worker/) uses them again.

// Things a child should never type here. These messages stay on the page.
const PRIVATE = [
  /\b(my (full |real |last )?name|i ?a?m called|i live (at|in|on|near)|my (home )?address|my (phone|number|e ?mail|school|teacher|password|birthday|mum|mom|dad|street)|password)\b/i,
  /\bi(['’]m| am) (only |almost )?\d{1,2}\b(?! ?(km|kg|cm|m)\b)/i, // "I am 8"
  /[\w.+-]+@[\w-]+\.\w+/, // an email address
  /(?:\d[\s().-]*){7,}/, // a phone number
];
export const isPrivate = text => PRIVATE.some(r => r.test(text));

// Someone who needs a person, not a panda.
const UPSET = /\b(suicide|(kill|hurt|cut|hate) (me|myself)|(want|wanna|going) (to )?die|(hits?|hitting|hurts?|hurting|touch(es|ed)?|touching|bull(y|ies|ied)|bullying) me|i(['’]m| am| feel) (so |very |really |being )?(sad|lonely|depressed|bullied|abused|unsafe|scared (at home|of my)))\b/i;
export const isUpset = text => UPSET.test(text) && !/\bcan (a|an|the)\b/i.test(text); // "can a lion hurt me?" is about lions

// Words and links that never belong in an answer for children.
const NEVER = /https?:|www\.|\b[\w-]+\.(com|net|org|io|xyz)\b|[<>{}]|@|\b(sex\w*|porn\w*|nude|naked|fuck\w*|shit\w*|bitch\w*|bastard|cocaine|heroin|suicide|rape\w*|nazi\w*)\b/i;
export const isClean = text => !NEVER.test(text) && !isPrivateAsk(text);
// The panda must not ask a child who they are or where they live.
const isPrivateAsk = text => /\b(your (full |real )?name|how old are you|where (do|are) you (live|from)|your (address|school|phone|e ?mail|password|age))\b/i.test(text);
