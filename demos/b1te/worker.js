// Runs b1te (b1te.zip: the Python package, unchanged) in the browser with Pyodide.
const PYODIDE = "https://cdn.jsdelivr.net/pyodide/v0.28.3/full/";
importScripts(PYODIDE + "pyodide.js");

const CONVERT = `
from b1te.config import load
from b1te.render import render

def counted(fn, total, progress):
    # calls progress(percent) after each page / document: 25 -> 92
    done = 0
    def run(*a, **k):
        nonlocal done
        out = fn(*a, **k)
        done += 1
        progress(25 + 67 * min(done / max(total, 1), 1))
        return out
    return run

def convert(path, name, log, progress):
    cfg = load()
    if name.lower().endswith(".epub"):
        from b1te.epub import EpubConverter
        conv = EpubConverter(path, cfg, draft=True, log=log)
        conv.clean = counted(conv.clean, len(conv.spine), progress)  # once per document
    else:
        from b1te.pdf import PdfConverter
        conv = PdfConverter(path, cfg, draft=True, log=log)
        conv.do_page = counted(conv.do_page, len(conv.selected), progress)
    progress(25)
    book = conv.convert()
    progress(95)
    if not book["title"]:
        book["title"] = name.rsplit(".", 1)[0].replace("_", " ").replace("-", " ")
    return render(book, cfg)
`;

const status = (text) => postMessage({ type: "status", text });
const progress = (value) => postMessage({ type: "progress", value });

async function setup() {
  status("Loading Python…");
  const py = await loadPyodide({ indexURL: PYODIDE });
  progress(8);
  status("Loading libraries…");
  await py.loadPackage(["pymupdf", "pillow", "beautifulsoup4"]);
  progress(18);
  const zip = await fetch("b1te.zip");
  if (!zip.ok) throw new Error("could not load b1te.zip");
  py.unpackArchive(await zip.arrayBuffer(), "zip");
  py.runPython(CONVERT);
  return py;
}

let ready;

onmessage = async ({ data: { name, buffer } }) => {
  try {
    const py = await (ready ??= setup());
    progress(20);
    status("Converting…");
    py.FS.writeFile("/tmp/book", new Uint8Array(buffer));
    const convert = py.globals.get("convert");
    const html = convert("/tmp/book", name, (...a) => status(a.join(" ")), progress);
    convert.destroy();
    py.FS.unlink("/tmp/book");
    postMessage({ type: "done", html });
  } catch (e) {
    // the last line of a Python traceback says what went wrong
    postMessage({ type: "error", text: String(e.message ?? e).trim().split("\n").pop() });
  }
};
