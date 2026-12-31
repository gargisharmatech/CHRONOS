/**
 * Lightweight keyword-based presentation helpers.
 *
 * The backend sends plain-English alert and log strings. Nothing here changes
 * the data — it only decides which visual treatment (colour / icon) to use.
 * Classification is intentionally conservative and never invents messages.
 */

export type AlertSeverity = "critical" | "warning" | "protection" | "info";
export type LogLevel = "threat" | "warning" | "normal";

export interface ParsedLogEntry {
  /** Text inside a leading `[timestamp]`, without the brackets. */
  timestamp: string | null;
  /** The log text with the timestamp prefix removed. */
  message: string;
}

const LOG_TIMESTAMP_PATTERN = /^\[([^\]]{1,32})\]\s*([\s\S]*)$/;

/** Splits `[20:15:02] Suspicious login detected.` into its timestamp and message. */
export function parseLogEntry(raw: string): ParsedLogEntry {
  const match = LOG_TIMESTAMP_PATTERN.exec(raw);
  if (!match) return { timestamp: null, message: raw };
  const message = match[2].trim().length > 0 ? match[2] : raw;
  return { timestamp: match[1], message };
}

const CRITICAL_ALERT_PATTERN =
  /\b(ransom\w*|encrypt\w*|compromis\w*|critical|breach\w*|exfiltrat\w*|data[- ]theft|theft|malicious|destructive|wipe\w*|locker|attack\w*|intrusion|unauthori[sz]ed|tamper\w*|bulk\s+(download|access)\w*|mass\s+(download|access)\w*|data[- ]loss|exploit\w*|payload\w*|hostile)\b/i;

const PROTECTION_ALERT_PATTERN =
  /\b(restor\w*|recover\w*|backup|snapshot|freez\w*|frozen|protect\w*|prevent\w*|block\w*|contain\w*|neutrali[sz]\w*|mitigat\w*|safeguard\w*|read[- ]only|integrity\s+(verified|intact|check\w*)|successful\w*|verified|secured)\b/i;

const WARNING_ALERT_PATTERN =
  /\b(suspicious|unusual|anomal\w*|flagged|flagging|redirect\w*|trap\w*|trapped|deceiv\w*|deception|decoy|warning|watchlist|threshold|escalat\w*|probing|risk\w*|caution|failed|failure|attempts?|multiple|monitor\w*|quarantin\w*|isolat\w*)\b/i;

/** Maps a backend alert string to a severity bucket (critical → protection → warning → info). */
export function classifyAlert(alert: string): AlertSeverity {
  if (CRITICAL_ALERT_PATTERN.test(alert)) return "critical";
  if (PROTECTION_ALERT_PATTERN.test(alert)) return "protection";
  if (WARNING_ALERT_PATTERN.test(alert)) return "warning";
  return "info";
}

const THREAT_LOG_PATTERN =
  /\b(suspicious|unusual|bulk|ransom\w*|encrypt\w*|exfiltrat\w*|malicious|unauthori[sz]ed|attack\w*|attacker\w*|intrusion|tamper\w*|compromis\w*|breach\w*|violation|exceeded|bulk|payload\w*|exploit\w*|redirect\w*|trapped|probing|brute[- ]?force|hostile|deleted|wiped)\b/i;

const WARNING_LOG_PATTERN =
  /\b(warn\w*|dummy|decoy|mirror|attempt\w*|failed|fail\w*|retry\w*|freez\w*|frozen|read[- ]only|quarantin\w*|isolat\w*|escalat\w*|flagged|monitor\w*|pending|queued|starting|threshold)\b/i;

const PROTECTION_LOG_PATTERN =
  /\b(restor\w*|recover\w*|success\w*|complete\w*|verified|passed|intact|protected|secured|backup|snapshot|normal\w*|granted|allowed|accepted|established|online)\b/i;

/**
 * Maps a log message to a terminal colour bucket.
 * threat (red) takes priority, then protection/success (green), then warning (amber).
 * Normal system activity is green.
 */
export function classifyLog(message: string): LogLevel {
  if (THREAT_LOG_PATTERN.test(message)) return "threat";
  if (PROTECTION_LOG_PATTERN.test(message)) return "normal";
  if (WARNING_LOG_PATTERN.test(message)) return "warning";
  return "normal";
}
