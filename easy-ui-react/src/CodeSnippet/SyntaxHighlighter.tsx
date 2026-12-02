import { PrismLight } from "react-syntax-highlighter";

import csharp from "react-syntax-highlighter/dist/esm/languages/prism/csharp";
import go from "react-syntax-highlighter/dist/esm/languages/prism/go";
import java from "react-syntax-highlighter/dist/esm/languages/prism/java";
import javascript from "react-syntax-highlighter/dist/esm/languages/prism/javascript";
import json from "react-syntax-highlighter/dist/esm/languages/prism/json";
import php from "react-syntax-highlighter/dist/esm/languages/prism/php";
import python from "react-syntax-highlighter/dist/esm/languages/prism/python";
import ruby from "react-syntax-highlighter/dist/esm/languages/prism/ruby";
import shell from "react-syntax-highlighter/dist/esm/languages/prism/shell-session";

export type SnippetLanguage =
  | "csharp"
  | "go"
  | "java"
  | "javascript"
  | "json"
  | "php"
  | "python"
  | "ruby"
  | "shell"
  | "text";

const SnippetLanguages: Record<string, SnippetLanguage> = {
  CSHARP: "csharp",
  GO: "go",
  JAVA: "java",
  JAVASCRIPT: "javascript",
  JSON: "json",
  PHP: "php",
  PYTHON: "python",
  RUBY: "ruby",
  SHELL: "shell",
  TEXT: "text",
};

const friendlySnippetLanguageNames = {
  [SnippetLanguages.CSHARP]: "C#/.NET",
  [SnippetLanguages.GO]: "Go",
  [SnippetLanguages.JAVA]: "Java",
  [SnippetLanguages.JAVASCRIPT]: "Node.js",
  [SnippetLanguages.JSON]: "JSON",
  [SnippetLanguages.PHP]: "PHP",
  [SnippetLanguages.PYTHON]: "Python",
  [SnippetLanguages.RUBY]: "Ruby",
  [SnippetLanguages.SHELL]: "cURL",
  [SnippetLanguages.TEXT]: "Plain text",
};

// Registration happens in the initializer of the exported highlighter, not as
// bare top-level calls. The package declares JS free of side effects, so the
// bundler would otherwise move bare calls to whichever entry uses the rest of
// this module (CodeBlock), and CodeSnippet on its own would render plain text.
const SyntaxHighlighter = registerSnippetLanguages(PrismLight);

function registerSnippetLanguages(highlighter: typeof PrismLight) {
  highlighter.registerLanguage(SnippetLanguages.CSHARP, csharp);
  highlighter.registerLanguage(SnippetLanguages.GO, go);
  highlighter.registerLanguage(SnippetLanguages.JAVA, java);
  highlighter.registerLanguage(SnippetLanguages.JAVASCRIPT, javascript);
  highlighter.registerLanguage(SnippetLanguages.JSON, json);
  highlighter.registerLanguage(SnippetLanguages.PHP, php);
  highlighter.registerLanguage(SnippetLanguages.PYTHON, python);
  highlighter.registerLanguage(SnippetLanguages.RUBY, ruby);
  highlighter.registerLanguage(SnippetLanguages.SHELL, shell);
  return highlighter;
}

export { SyntaxHighlighter, SnippetLanguages, friendlySnippetLanguageNames };
