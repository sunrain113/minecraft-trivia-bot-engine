/* @ts-self-types="./nickValidator.d.ts" */
/**
 * Zero-False-Positive Public Leaderboard Nickname Guard
 * Powering Minellion Games (https://minelliongames.com/leaderboard)
 *
 * Strips invisible zero-width/control characters, blocks URLs/handles/profanity/slurs
 * including simple leetspeak evasion, while staying clean for authentic Minecraft handles
 * (e.g., Warden, Wither, Nether, Fossil, Blaze, Creeper, Shulker, Enderman, RedstoneBot).
 */

const LINK_OR_HANDLE_RE =
  /(https?:\/\/|www\.|discord\.gg|t\.me\/|\S+@\S+\.\S+|\b[a-z0-9-]{2,}\.(com|net|org|io|gg|xyz|co|me|tv|ru|cn|uk|de|fr|nl|info|biz|top|vip|shop|site|online|app|dev|link|click)\b)/i;

const MASKED_PROFANITY_RE =
  /(?:^|[^a-z0-9])(f\*+c*k|f\W*u\W*c\W*k|sh[*_!]+t|b[*_!]+tch|c[*_]+nt|d[*_!]+ck|a[*$]{2,})(?:$|[^a-z0-9])/i;

const EXACT_TOKEN_BAN_RE =
  /\b(ass|asshole|bastard|cock|crap|cum|cunt|cunts|dick|fag|fck|fcuk|kys|pedo|pedophile|penis|pussy|rape|raped|rapist|sex|sht|tit|tits|twat|vagina|wank|xxx)\b/;

const SUBSTRING_BAN_RE =
  /(fuck|fuk|shit|bitch|nigg|faggot|retard|whore|slut|porn|nazi|hitler|molest)/;

/**
 * Strip invisible control/zero-width characters and collapse repeated whitespace.
 *
 * @param {string} raw - Raw user text.
 * @returns {string}
 */
export function sanitizePublicInput(raw) {
  return String(raw || "")
    .replace(/[\u0000-\u001F\u007F\u200B-\u200F\u202A-\u202E\uFEFF]/g, "")
    .trim()
    .replace(/\s+/g, " ");
}

function foldLeet(text) {
  return text
    .toLowerCase()
    .replace(/0/g, "o")
    .replace(/[1!|]/g, "i")
    .replace(/3/g, "e")
    .replace(/[4@]/g, "a")
    .replace(/[5$]/g, "s")
    .replace(/7/g, "t");
}

/**
 * Validate public nickname/room title text.
 * Returns empty string ("") if valid, or a user-facing validation error string.
 *
 * @param {string} raw - Raw input string.
 * @param {number} [minLen=2] - Minimum character length.
 * @param {number} [maxLen=24] - Maximum character length.
 * @param {string} [label="nickname"] - Field name for error messages.
 * @returns {string}
 */
export function validatePublicText(raw, minLen = 2, maxLen = 24, label = "nickname") {
  const field = label || "nickname";
  const cleaned = sanitizePublicInput(raw);

  if (cleaned.length < minLen) {
    return `Error: Enter at least ${minLen} characters for your ${field}.`;
  }
  if (cleaned.length > maxLen) {
    return `Error: Keep your ${field} under ${maxLen} characters.`;
  }
  if (LINK_OR_HANDLE_RE.test(cleaned)) {
    return `Error: Links and domain names are not allowed in your ${field}.`;
  }
  if (MASKED_PROFANITY_RE.test(cleaned)) {
    return `Error: Choose a clean, family-friendly ${field}.`;
  }

  const folded = foldLeet(cleaned);
  if (
    EXACT_TOKEN_BAN_RE.test(folded.replace(/[^a-z0-9]+/g, " ").trim()) ||
    folded.split(/\s+/).some((w) => SUBSTRING_BAN_RE.test(w.replace(/[^a-z0-9]+/g, "")))
  ) {
    return `Error: Choose a clean, family-friendly ${field}.`;
  }

  return "";
}

/**
 * Return true if the nickname passes public leaderboard validation.
 *
 * @param {string} raw - Raw nickname string.
 * @returns {boolean}
 */
export function isCleanNickname(raw) {
  return validatePublicText(raw, 2, 24, "nickname") === "";
}
