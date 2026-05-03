/**
 * Strip ANSI escape codes from a string.
 */
export function stripAnsi(str: string): string {
	return str.replace(/\x1B\[[0-9;]*[a-zA-Z]/g, "");
}
