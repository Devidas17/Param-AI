// Live conversation triggers for Param (Marathi, Hindi, English).
export const LIVE_WAIT = 12;
export const LIVE_IDLE = 60_000;

const clean = (t) => String(t ?? '').toLowerCase().replace(/[’']/g, "'").replace(/[^\p{L}\p{M}\p{N}' ]+/gu, ' ').replace(/\s+/g, ' ').trim();

const START = /^(?:(?:hey|ok|okay|so|param|परम)\s+)?(?:let's (?:talk|chat|have a (?:chat|conversation))|live (?:mode|conversation|chat)|(?:(?:start|begin) (?:a |the )?)?gemini live|(?:start|begin) (?:a |the )?(?:gemini )?(?:live )?(?:conversation|chat)|talk to me|can we (?:talk|chat)|बोलूया|लाईव्ह सुरू कर|लाइव शुरू कर|बात करते हैं)(?=$|\s)/u;
export const wantsLive = (text) => START.test(clean(text));

const END = /^(?:(?:ok|okay|alright|right|thanks|thank you|cool|great|perfect|awesome|nice|that's it|yeah|yes|no|nope)\s+)*(?:bye|goodbye|good bye|bye bye|see you|see ya|see you later|talk later|talk to you later|later|that's all|that's all for now|that's it for now|that's everything|i'm done|we're done|done for now|end (?:the )?(?:conversation|chat|live mode)|stop (?:talking|listening|live mode)|exit live mode|good night|goodnight|cheers|बाय|थांब|बंद कर|अलविदा|रुक जाओ)(?:\s+(?:for now|then|now|thanks|thank you|bye|buddy|jarvis|param|परम|सर|mate))*$/u;
export const saysGoodbye = (text) => END.test(clean(text));
