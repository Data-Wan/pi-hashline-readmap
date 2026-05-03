import type { ExtensionAPI } from "@mariozechner/pi-coding-agent";
import { registerReadTool } from "./src/read.js";
import { registerEditTool } from "./src/edit.js";
import { registerGrepTool } from "./src/grep.js";
import { registerSgTool, isSgAvailable } from "./src/sg.js";
import { registerWriteTool } from "./src/write.js";
import { registerLsTool } from "./src/ls.js";
import { registerFindTool } from "./src/find.js";

export {
	HASHLINE_TOOL_PTC_POLICY,
	getHashlineToolPtcPolicy,
} from "./src/ptc-tool-policy.js";
export type {
	HashlineToolDefaultExposure,
	HashlineToolMutability,
	HashlineToolName,
	HashlineToolPtcPolicy,
	HashlineToolPtcPolicyEntry,
} from "./src/ptc-tool-policy.js";

export default function piHashlineReadmapExtension(pi: ExtensionAPI): void {
	const readTurns = new Map<string, number>();
	let currentTurn = 0;
	const noteRead = (absolutePath: string) => {
		currentTurn += 1;
		readTurns.set(absolutePath, currentTurn);
	};
	const wasReadInSession = (absolutePath: string) => readTurns.has(absolutePath);

	const readTool = registerReadTool(pi, { onSuccessfulRead: noteRead });
	const editTool = registerEditTool(pi, { wasReadInSession });
	const sgAvailable = isSgAvailable();
	const astSearchGuideline = sgAvailable
		? 'Use `ast_search` for structural code patterns (function calls, imports, JSX). Use `grep` for text matching.'
		: 'For AST-aware structural code search (function calls, imports, JSX elements), install ast-grep: `brew install ast-grep`';

	const grepTool = registerGrepTool(pi, { astSearchGuideline, onFileAnchored: noteRead });
	const sgTool = registerSgTool(pi, { onFileAnchored: noteRead });
	const writeTool = registerWriteTool(pi, { onFileAnchored: noteRead });
	const lsTool = registerLsTool(pi);
	const findTool = registerFindTool(pi);
	const toolExecutors = {
		read: readTool,
		edit: editTool,
		grep: grepTool,
		ast_search: sgTool,
		write: writeTool,
		ls: lsTool,
		find: findTool,
	};

	(globalThis as any).__hashlineToolExecutors = toolExecutors;
	pi.events.emit("hashline:tool-executors", toolExecutors);
}
