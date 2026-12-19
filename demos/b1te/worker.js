// Runs b1te (b1te.zip: the Python package, unchanged) in the browser with Pyodide.
const PYODIDE = "https://cdn.jsdelivr.net/pyodide/v0.28.3/full/";
importScripts(PYODIDE + "pyodide.js");

const CONVERT = `
from b1te.config import load
from b1te.render import render

def convert(path, name, log):
    cfg = load()
    if name.lower().endswith(".epub"):
        from b1te.epub import EpubConverter
        conv = EpubConverter(path, cfg, draft=True, log=log)
    else:
        from b1te.pdf import PdfConverter
        conv = PdfConverter(path, cfg, draft=True, log=log)
    book = conv.convert()
    if not book["title"]:
        book["title"] = name.rsplit(".", 1)[0].replace("_", " ").replace("-", " ")
    return render(book, cfg)
`;

const status = (text) => postMessage({ type: "status", text });

async function setup() {
  status("Loading Python…");
  const py = await loadPyodide({ indexURL: PYODIDE });
  status("Loading libraries…");
  await py.loadPackage(["pymupdf", "pillow", "beautifulsoup4"]);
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
    status("Converting…");
    py.FS.writeFile("/tmp/book", new Uint8Array(buffer));
    const convert = py.globals.get("convert");
    const html = convert("/tmp/book", name, (...a) => status(a.join(" ")));
    convert.destroy();
    py.FS.unlink("/tmp/book");
    postMessage({ type: "done", html });
  } catch (e) {
    // the last line of a Python traceback says what went wrong
    postMessage({ type: "error", text: String(e.message ?? e).trim().split("\n").pop() });
  }
};
