import { createEffect, onMount, onCleanup, createSignal } from "solid-js";
import { EditorView, keymap, lineNumbers, highlightActiveLine, drawSelection } from "@codemirror/view";
import { EditorState, Compartment } from "@codemirror/state";
import { defaultKeymap, history, historyKeymap } from "@codemirror/commands";
import { bracketMatching, syntaxHighlighting, defaultHighlightStyle } from "@codemirror/language";
import { javascript } from "@codemirror/lang-javascript";
import { cpp } from "@codemirror/lang-cpp";
import { theme as appTheme } from "../state";

const lightTheme = EditorView.theme({
  "&": { backgroundColor: "var(--bg-primary)", color: "var(--text-primary)", height: "100%" },
  ".cm-content": { fontFamily: '"JetBrains Mono", "Fira Code", monospace', fontSize: "0.8125rem" },
  ".cm-gutters": { backgroundColor: "var(--bg-secondary)", color: "var(--text-muted)", border: "none" },
  ".cm-activeLine": { backgroundColor: "var(--bg-tertiary)" },
  ".cm-selectionBackground": { backgroundColor: "var(--accent-light) !important" },
});

const darkTheme = EditorView.theme({
  "&": { backgroundColor: "var(--bg-primary)", color: "var(--text-primary)", height: "100%" },
  ".cm-content": { fontFamily: '"JetBrains Mono", "Fira Code", monospace', fontSize: "0.8125rem" },
  ".cm-gutters": { backgroundColor: "var(--bg-secondary)", color: "var(--text-muted)", border: "none" },
  ".cm-activeLine": { backgroundColor: "var(--bg-tertiary)" },
  ".cm-selectionBackground": { backgroundColor: "var(--accent-light) !important" },
});

export default function CodePanel(props) {
  let editorRef;
  let view;
  const themeComp = new Compartment();
  const langComp = new Compartment();
  let settingExternally = false;
  const [currentCode, setCurrentCode] = createSignal("");

  function getLangExtension() {
    return props.language === "c" ? cpp() : javascript();
  }

  onMount(() => {
    const startState = EditorState.create({
      doc: props.code || "",
      extensions: [
        lineNumbers(),
        highlightActiveLine(),
        drawSelection(),
        bracketMatching(),
        syntaxHighlighting(defaultHighlightStyle, { fallback: true }),
        history(),
        keymap.of([...defaultKeymap, ...historyKeymap]),
        langComp.of(getLangExtension()),
        themeComp.of(appTheme() === "dark" ? darkTheme : lightTheme),
        EditorView.updateListener.of((update) => {
          if (update.docChanged && !settingExternally) {
            setCurrentCode(update.state.doc.toString());
          }
        }),
        keymap.of([{
          key: "Ctrl-Enter",
          run: () => { props.onRun?.(view.state.doc.toString()); return true; },
        }]),
      ],
    });

    view = new EditorView({ state: startState, parent: editorRef });
    setCurrentCode(props.code || "");
  });

  onCleanup(() => view?.destroy());

  // Update code when tutorial changes
  createEffect(() => {
    const code = props.code;
    if (view && code !== undefined) {
      settingExternally = true;
      view.dispatch({
        changes: { from: 0, to: view.state.doc.length, insert: code },
      });
      setCurrentCode(code);
      settingExternally = false;
    }
  });

  // Update theme
  createEffect(() => {
    if (view) {
      view.dispatch({
        effects: themeComp.reconfigure(appTheme() === "dark" ? darkTheme : lightTheme),
      });
    }
  });

  // Update language
  createEffect(() => {
    const lang = props.language;
    if (view) {
      view.dispatch({ effects: langComp.reconfigure(getLangExtension()) });
    }
  });

  return (
    <>
      <div class="panel-header">
        <span>{props.language === "c" ? "C99" : "JavaScript"}</span>
        <div style={{ display: "flex", gap: "0.375rem" }}>
          <button
            class="btn btn--primary btn--small"
            onClick={() => props.onRun?.(currentCode())}
            disabled={props.running}
          >
            {props.running ? "Running..." : "Run (Ctrl+Enter)"}
          </button>
        </div>
      </div>
      <div class="code-editor-container" ref={editorRef} />
    </>
  );
}
