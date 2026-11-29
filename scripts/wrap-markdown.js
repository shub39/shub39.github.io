/*
 * Reflow the prose in markdown files to a fixed line width (80 by default).
 *
 * Usage:
 *   node scripts/wrap-markdown.js [paths...] [--width=80] [--check] [--dry-run]
 *
 * Paths default to `src/content`. Directories are walked recursively and only
 * `.md` files are processed.
 *
 * The script is intentionally conservative. It only reflows plain paragraphs,
 * list items and blockquotes. Frontmatter, fenced code, indented code, HTML
 * blocks, tables, math blocks, directives, headings, horizontal rules and link
 * reference definitions are copied verbatim. Inline code, links, images, math
 * and HTML tags are treated as atomic tokens so they are never split.
 *
 * `--check` reports files that would change and exits with code 1 without
 * writing anything. `--dry-run` prints the same report but exits with 0.
 */

import fs from "node:fs";
import path from "node:path";

const DEFAULT_WIDTH = 80;
const DEFAULT_PATHS = ["src/content"];

const args = process.argv.slice(2);
let width = DEFAULT_WIDTH;
let check = false;
let dryRun = false;
const targets = [];

for (const arg of args) {
	if (arg === "--check") {
		check = true;
	} else if (arg === "--dry-run") {
		dryRun = true;
	} else if (arg.startsWith("--width=")) {
		const value = Number.parseInt(arg.slice("--width=".length), 10);
		if (!Number.isFinite(value) || value < 20) {
			console.error(`Invalid width: ${arg}`);
			process.exit(1);
		}
		width = value;
	} else if (arg.startsWith("-")) {
		console.error(`Unknown option: ${arg}`);
		process.exit(1);
	} else {
		targets.push(arg);
	}
}

if (targets.length === 0) {
	targets.push(...DEFAULT_PATHS);
}

function collectMarkdownFiles(target) {
	const stat = fs.statSync(target);
	if (stat.isFile()) {
		return target.endsWith(".md") ? [target] : [];
	}

	const files = [];
	for (const entry of fs.readdirSync(target, { withFileTypes: true })) {
		const fullPath = path.join(target, entry.name);
		if (entry.isDirectory()) {
			files.push(...collectMarkdownFiles(fullPath));
		} else if (entry.isFile() && entry.name.endsWith(".md")) {
			files.push(fullPath);
		}
	}
	return files;
}

function isBlank(line) {
	return line.trim() === "";
}

function fenceMatch(line) {
	return line.match(/^(\s*)(`{3,}|~{3,})(.*)$/);
}

function isHtmlBlockStart(line) {
	const trimmed = line.trimStart();
	if (trimmed.startsWith("<!--")) {
		return true;
	}
	// A block-level tag at the start of a line. Autolinks such as
	// `<https://example.com>` do not match because of the `:` after the name.
	return /^<\/?[a-zA-Z][a-zA-Z0-9-]*(\s|\/?>|$)/.test(trimmed);
}

function isTableLine(line) {
	return line.trimStart().startsWith("|");
}

function isDirectiveLine(line) {
	return /^\s*:::/.test(line) || /^\s*::[a-zA-Z]/.test(line);
}

function isHeadingLine(line) {
	return /^\s{0,3}#{1,6}\s/.test(line);
}

function isHorizontalRule(line) {
	return (
		/^\s{0,3}((\*\s*){3,}|(-\s*){3,}|(_\s*){3,})$/.test(line) ||
		/^\s{0,3}=+\s*$/.test(line)
	);
}

function isLinkReference(line) {
	return /^\s{0,3}\[[^\]]+\]:/.test(line);
}

function isAdmonitionMarker(line) {
	return /^\s*\[![A-Za-z]+\]\s*$/.test(line);
}

function isBlockquoteLine(line) {
	return /^\s*>/.test(line);
}

function listItemMatch(line) {
	return line.match(/^(\s*)([-*+]|\d+[.)])(\s+)(.*)$/);
}

function isSpecialLine(line) {
	return (
		isBlank(line) ||
		fenceMatch(line) !== null ||
		isHtmlBlockStart(line) ||
		isTableLine(line) ||
		line.trimStart().startsWith("$$") ||
		isDirectiveLine(line) ||
		isHeadingLine(line) ||
		isHorizontalRule(line) ||
		isLinkReference(line) ||
		isAdmonitionMarker(line) ||
		isBlockquoteLine(line) ||
		listItemMatch(line) !== null
	);
}

function matchBracket(text, start) {
	let depth = 0;
	for (let i = start; i < text.length; i++) {
		const ch = text[i];
		if (ch === "\\") {
			i++;
			continue;
		}
		if (ch === "`") {
			let run = 0;
			while (text[i + run] === "`") {
				run++;
			}
			const fence = "`".repeat(run);
			const end = text.indexOf(fence, i + run);
			if (end !== -1) {
				i = end + run - 1;
				continue;
			}
		}
		if (ch === "[") {
			depth++;
		} else if (ch === "]") {
			depth--;
			if (depth === 0) {
				return i;
			}
		}
	}
	return -1;
}

function matchParen(text, start) {
	let depth = 0;
	for (let i = start; i < text.length; i++) {
		const ch = text[i];
		if (ch === "\\") {
			i++;
			continue;
		}
		if (ch === "(") {
			depth++;
		} else if (ch === ")") {
			depth--;
			if (depth === 0) {
				return i;
			}
		}
	}
	return -1;
}

function tokenize(text) {
	const tokens = [];
	let buffer = "";

	const flush = () => {
		if (buffer !== "") {
			tokens.push(buffer);
			buffer = "";
		}
	};

	let i = 0;
	while (i < text.length) {
		const ch = text[i];

		if (/\s/.test(ch)) {
			flush();
			i++;
			continue;
		}

		// Inline code span.
		if (ch === "`") {
			let run = 0;
			while (text[i + run] === "`") {
				run++;
			}
			const fence = "`".repeat(run);
			const end = text.indexOf(fence, i + run);
			if (end !== -1) {
				buffer += text.slice(i, end + run);
				i = end + run;
				continue;
			}
		}

		// Image or link.
		if (ch === "!" && text[i + 1] === "[") {
			const bracketEnd = matchBracket(text, i + 1);
			if (bracketEnd !== -1 && text[bracketEnd + 1] === "(") {
				const parenEnd = matchParen(text, bracketEnd + 1);
				if (parenEnd !== -1) {
					buffer += text.slice(i, parenEnd + 1);
					i = parenEnd + 1;
					continue;
				}
			}
		}

		if (ch === "[") {
			const bracketEnd = matchBracket(text, i);
			if (bracketEnd !== -1 && text[bracketEnd + 1] === "(") {
				const parenEnd = matchParen(text, bracketEnd + 1);
				if (parenEnd !== -1) {
					buffer += text.slice(i, parenEnd + 1);
					i = parenEnd + 1;
					continue;
				}
			}
		}

		// Inline math. Be conservative so currency like `$25` is not treated
		// as math.
		if (ch === "$") {
			const isDouble = text[i + 1] === "$";
			const fence = isDouble ? "$$" : "$";
			const next = text[i + fence.length];
			if (next !== undefined && !/\s/.test(next)) {
				const end = text.indexOf(fence, i + fence.length);
				if (end !== -1 && !/\s/.test(text[end - 1])) {
					const after = text[end + fence.length];
					if (isDouble || after === undefined || !/\d/.test(after)) {
						buffer += text.slice(i, end + fence.length);
						i = end + fence.length;
						continue;
					}
				}
			}
		}

		// Autolink or inline HTML tag.
		if (ch === "<") {
			const end = text.indexOf(">", i + 1);
			if (end !== -1) {
				buffer += text.slice(i, end + 1);
				i = end + 1;
				continue;
			}
		}

		buffer += ch;
		i++;
	}

	flush();
	return tokens;
}

function wrapText(text, maxWidth) {
	const tokens = tokenize(text);
	const lines = [];
	let current = "";

	for (const token of tokens) {
		if (current === "") {
			current = token;
		} else if (current.length + 1 + token.length <= maxWidth) {
			current += ` ${token}`;
		} else {
			lines.push(current);
			current = token;
		}
	}

	if (current !== "") {
		lines.push(current);
	}

	return lines.length > 0 ? lines : [""];
}

function reflowParagraph(lines, maxWidth) {
	const segments = [];
	let current = [];

	for (const raw of lines) {
		const hardBreak = raw.match(/^(.*?)( {2,}|\\)$/);
		if (hardBreak) {
			current.push(hardBreak[1].trim());
			segments.push({
				text: current.join(" "),
				marker: hardBreak[2] === "\\" ? "\\" : "  ",
			});
			current = [];
		} else {
			current.push(raw.trim());
		}
	}

	if (current.length > 0) {
		segments.push({ text: current.join(" "), marker: "" });
	}

	const output = [];
	for (const segment of segments) {
		const wrapped = wrapText(segment.text.trim(), maxWidth);
		if (segment.marker !== "") {
			wrapped[wrapped.length - 1] += segment.marker;
		}
		output.push(...wrapped);
	}

	return output;
}

function reflowListItem(group, maxWidth) {
	const match = listItemMatch(group[0]);
	const indent = match[1];
	const marker = match[2];
	const spacing = match[3];
	const contentIndent = indent.length + marker.length + spacing.length;

	const text = [match[4], ...group.slice(1).map((line) => line.trim())]
		.join(" ")
		.replace(/\s+/g, " ")
		.trim();

	const available = Math.max(10, maxWidth - contentIndent);
	const wrapped = wrapText(text, available);
	const padding = " ".repeat(contentIndent);

	return wrapped.map((line, index) =>
		index === 0 ? `${indent}${marker}${spacing}${line}` : `${padding}${line}`,
	);
}

function reflowBlockquote(lines, maxWidth) {
	const inner = lines.map((line) => {
		const match = line.match(/^\s*>\s?(.*)$/);
		return match ? match[1] : line;
	});

	// Account for the `> ` prefix that is added back to every line.
	const innerWidth = Math.max(10, maxWidth - 2);

	return processLines(inner, innerWidth).map((line) =>
		line === "" ? ">" : `> ${line}`,
	);
}

function processLines(lines, maxWidth) {
	const output = [];
	let i = 0;

	while (i < lines.length) {
		const line = lines[i];

		if (isBlank(line)) {
			output.push("");
			i++;
			continue;
		}

		// Fenced code block.
		const fence = fenceMatch(line);
		if (fence) {
			const fenceChar = fence[2][0];
			const fenceLength = fence[2].length;
			output.push(line);
			i++;
			while (i < lines.length) {
				output.push(lines[i]);
				const closing = lines[i].match(/^\s*(`{3,}|~{3,})\s*$/);
				if (
					closing &&
					closing[1][0] === fenceChar &&
					closing[1].length >= fenceLength
				) {
					i++;
					break;
				}
				i++;
			}
			continue;
		}

		// HTML block: copy until the next blank line.
		if (isHtmlBlockStart(line)) {
			while (i < lines.length && !isBlank(lines[i])) {
				output.push(lines[i]);
				i++;
			}
			continue;
		}

		// Table.
		if (isTableLine(line)) {
			while (i < lines.length && isTableLine(lines[i])) {
				output.push(lines[i]);
				i++;
			}
			continue;
		}

		// Math block.
		if (line.trimStart().startsWith("$$")) {
			const opening = line.trimStart();
			output.push(line);
			i++;
			if (!opening.slice(2).includes("$$")) {
				while (i < lines.length) {
					output.push(lines[i]);
					const closed = lines[i].includes("$$");
					i++;
					if (closed) {
						break;
					}
				}
			}
			continue;
		}

		// Directives, headings, rules, link references and admonition markers.
		if (
			isDirectiveLine(line) ||
			isHeadingLine(line) ||
			isHorizontalRule(line) ||
			isLinkReference(line) ||
			isAdmonitionMarker(line)
		) {
			output.push(line);
			i++;
			continue;
		}

		// Blockquote.
		if (isBlockquoteLine(line)) {
			const group = [];
			while (i < lines.length && isBlockquoteLine(lines[i])) {
				group.push(lines[i]);
				i++;
			}
			output.push(...reflowBlockquote(group, maxWidth));
			continue;
		}

		// List item, including lazy continuation lines.
		if (listItemMatch(line)) {
			const group = [line];
			i++;
			while (i < lines.length && !isBlank(lines[i])) {
				if (isSpecialLine(lines[i])) {
					break;
				}
				group.push(lines[i]);
				i++;
			}
			output.push(...reflowListItem(group, maxWidth));
			continue;
		}

		// Plain paragraph.
		const group = [];
		while (i < lines.length && !isSpecialLine(lines[i])) {
			group.push(lines[i]);
			i++;
		}
		output.push(...reflowParagraph(group, maxWidth));
	}

	return output;
}

function processFile(content, maxWidth) {
	const eol = content.includes("\r\n") ? "\r\n" : "\n";
	const lines = content.split(/\r?\n/);
	const output = [];
	let i = 0;

	// YAML frontmatter is copied verbatim.
	if (lines[0] === "---") {
		output.push(lines[0]);
		i++;
		while (i < lines.length && lines[i] !== "---" && lines[i] !== "...") {
			output.push(lines[i]);
			i++;
		}
		if (i < lines.length) {
			output.push(lines[i]);
			i++;
		}
	}

	output.push(...processLines(lines.slice(i), maxWidth));
	return output.join(eol);
}

const files = targets.flatMap(collectMarkdownFiles);
const changed = [];

for (const file of files) {
	const original = fs.readFileSync(file, "utf8");
	const formatted = processFile(original, width);

	if (formatted !== original) {
		changed.push(file);
		if (!check && !dryRun) {
			fs.writeFileSync(file, formatted);
		}
	}
}

if (changed.length === 0) {
	console.log(
		`All ${files.length} markdown file(s) already fit ${width} columns.`,
	);
	process.exit(0);
}

const verb = check || dryRun ? "would change" : "reformatted";
console.log(`${verb} ${changed.length} of ${files.length} markdown file(s):`);
for (const file of changed) {
	console.log(`  ${file}`);
}

if (check) {
	process.exit(1);
}
