// Run: node tests/blog-clipboard.test.cjs
// Synthetic files and a mocked admin/storage boundary; no production account,
// database or credentials are used.
const assert = require("node:assert/strict");
const { readFileSync } = require("node:fs");
const { resolve } = require("node:path");
const ts = require("typescript");

function loadTs(path, mocks = {}) {
  const code = ts.transpileModule(readFileSync(resolve(path), "utf8"), {
    compilerOptions: {
      target: ts.ScriptTarget.ES2020,
      module: ts.ModuleKind.CommonJS,
      esModuleInterop: true,
      jsx: ts.JsxEmit.ReactJSX
    },
    fileName: path,
  }).outputText;
  const module = { exports: {} };
  const requireMock = name => Object.hasOwn(mocks, name) ? mocks[name] : require(name);
  new Function("require", "module", "exports", code)(requireMock, module, module.exports);
  return module.exports;
}

const media = loadTs("src/lib/blog-image-data.ts");
const blogMedia = loadTs("src/lib/blog-media.ts");
const { imageMime, matchesImageMime, imageUploadError, clipboardImage, MAX_BLOG_IMAGE_BYTES } = media;
// One-frame, 1x1 GIF fixture, shared between the client and HTTP route tests.
const gif89 = Buffer.from("R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7", "base64");
const gif87 = Buffer.from(gif89);
gif87.write("GIF87a", 0, 6, "ascii");
const png = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10, 0, 0, 0, 0]);
const jpeg = Buffer.from([255, 216, 255, 0, 0, 0, 0, 0, 0, 0, 0, 0]);
const webp = Buffer.from("RIFF0000WEBP", "ascii");
const gifFile = new File([gif89], "pasted.gif", { type: "image/gif" });
const pngFile = new File([png], "pasted.png", { type: "image/png" });

assert.equal(imageMime(gif89), "image/gif");
assert.equal(imageMime(gif87), "image/gif");
assert.equal(imageMime(gif89.subarray(0, 12)), null);
assert.equal(imageMime(Buffer.from("GIF00a0123456")), null);
assert.equal(imageMime(Buffer.from("GIF89a\x00\x00\x00\x00\x00\x00\x00", "binary")), null);
assert.equal(imageMime(png), "image/png");
assert.equal(imageMime(jpeg), "image/jpeg");
assert.equal(imageMime(webp), "image/webp");
assert.equal(imageMime(Buffer.alloc(MAX_BLOG_IMAGE_BYTES + 1)), null);
assert.equal(matchesImageMime(gif89, "image/png"), null);
assert.equal(matchesImageMime(gif89, "image/gif"), "image/gif");
assert.equal(matchesImageMime(gif89, ""), "image/gif");
assert.equal(matchesImageMime(gif89, "application/octet-stream"), "image/gif");
assert.equal(matchesImageMime(gif89, "text/html"), null);
assert.equal(imageUploadError(gifFile), null);
assert.ok(imageUploadError(new File([], "empty.gif", {type:"image/gif"})));
assert.ok(imageUploadError(new File([Buffer.alloc(MAX_BLOG_IMAGE_BYTES + 1)], "big.gif", {type:"image/gif"})));
assert.ok(imageUploadError(new File(["<svg/>"], "unsafe.svg", {type:"image/svg+xml"})));
assert.equal(clipboardImage({files: [], items: [{kind:"string", getAsFile: () => null}, {kind:"file", getAsFile: () => gifFile}]}), gifFile);
assert.equal(clipboardImage({files: [pngFile], items: []}), pngFile);
assert.equal(clipboardImage({files: [], items: [{kind:"string", getAsFile: () => null}]}), undefined);

async function routeChecks() {
  let authorized = true;
  const rows = new Map();
  const supabase = {
    from(table) {
      assert.equal(table, "site_content");
      return {
        async insert(row) {
          rows.set(row.key, row.body);
          return {error:null};
        },
        select() {
          return {eq(_column,key) {return {async maybeSingle() {return {data:rows.has(key) ? {body:rows.get(key)} : null,error:null};}};}};
        }
      };
    }
  };
  const { POST } = loadTs("src/app/api/admin/blog-media/route.ts", {
    "next/server": {NextResponse: {json: Response.json.bind(Response)}},
    "@/lib/auth": {requireAdmin: async () => ({ok:authorized})},
    "@/lib/supabase/server": {createClient:async () => supabase},
    "@/lib/blog-image-data": media,
  });
  const { GET } = loadTs("src/app/blog/media/[id]/route.ts", {
    "@/lib/supabase/anonymous": {supabase},
    "@/lib/blog-image-data":media,
  });
  const endpoint = "https://voidos.test/api/admin/blog-media";
  function request(file, origin = "https://voidos.test", extraHeaders = {}) {
    const data = new FormData();
    if (file) data.set("image", file);
    return new Request(endpoint, {method:"POST", headers:{origin,...extraHeaders}, body:data});
  }
  let response = await POST(request(gifFile, "https://other.test"));
  assert.equal(response.status,403);
  authorized = false;
  response = await POST(request(gifFile));
  assert.equal(response.status,403);
  assert.equal(rows.size,0);
  authorized = true;
  assert.equal((await POST(request())).status,400);
  assert.equal((await POST(request(gifFile, "https://voidos.test", {"content-length": String(MAX_BLOG_IMAGE_BYTES + 10001)}))).status,413);
  assert.equal((await POST(request(new File([gif89], "mismatch.png", {type:"image/png"})))).status,400);
  assert.equal((await POST(request(new File(["<svg>unsafe</svg>"], "bad.gif", {type:"image/gif"})))).status,400);
  assert.equal((await POST(request(new File([Buffer.alloc(MAX_BLOG_IMAGE_BYTES + 1)], "big.gif", {type:"image/gif"})))).status,400);
  assert.equal(rows.size,0);
  for (const sample of [gifFile, pngFile, new File([gif87], "older.gif", {type:"image/gif"}), new File([webp], "sample.webp", {type:"image/webp"}), new File([jpeg], "sample.jpeg", {type:"image/jpeg"})]) {
    response = await POST(request(sample));
    assert.equal(response.status,200);
    const {url} = await response.json();
    assert.match(url,/^\/blog\/media\/[0-9a-f-]{36}$/);
    const id = url.split("/").at(-1);
    const publicResponse = await GET(new Request("https://voidos.test"+url),{params:{id}});
    assert.equal(publicResponse.status,200);
    assert.equal(publicResponse.headers.get("content-type"),sample.type);
    assert.equal(publicResponse.headers.get("x-content-type-options"),"nosniff");
    assert.deepEqual(Buffer.from(await publicResponse.arrayBuffer()), Buffer.from(await sample.arrayBuffer()));
    const key = media.mediaKey(id);
    const old = rows.get(key);
    rows.set(key,JSON.stringify({...JSON.parse(old), mime:"image/svg+xml"}));
    assert.equal((await GET(new Request("https://voidos.test"+url),{params:{id}})).status,404);
    rows.set(key,old);
  }
  console.log("Authenticated upload and public GIF/PNG/JPEG/WebP route checks passed.");
}

async function editorChecks() {
  // Invoke the real React component's synthetic event handlers using an
  // in-memory JSX tree with stable React state and refs. No browser account.
  let cursor = 0;
  const state = [];
  const mockReact = {
    useState(init) {
      const i = cursor++;
      if (!(i in state)) state[i] = init;
      return [state[i], next => {state[i] = typeof next === "function" ? next(state[i]) : next;}];
    },
    useRef(init) {
      const i = cursor++;
      if (!(i in state)) state[i] = {current:init};
      return state[i];
    }
  };
  const jsx = (type,props) => ({type,props:props||{}});
  const icons = Object.fromEntries(["ArrowLeft","Plus","Save","Trash2","Eye","EyeOff","FileText"].map(name=>[name,name]));
  const {BlogAdmin} = loadTs("src/components/BlogAdmin.tsx", {
    react:mockReact,
    "react/jsx-runtime":{jsx,jsxs:jsx,Fragment:"fragment"},
    "next/link":"Link",
    "next/navigation":{useRouter:()=>({refresh(){}})},
    "lucide-react":icons,
    "@/lib/blog-media":blogMedia,
    "@/lib/blog-image-data":media,
    "@/app/admin/blog/actions": {},
  });
  function render() {cursor=0;return BlogAdmin({posts:[],scheduleAvailable:true});}
  function all(node,predicate) {
    if (Array.isArray(node)) return node.flatMap(child=>all(child,predicate));
    if (!node || typeof node !== "object") return [];
    return [...(predicate(node)?[node]:[]),...all(node.props?.children,predicate)];
  }
  const get = predicate => {
    const result = all(render(),predicate);
    assert.equal(result.length,1);
    return result[0];
  };
  const pasteTarget = featured => get(n=>n.type==="textarea"&&n.props["aria-describedby"]===(featured?"featured-paste-help":"inline-paste-help")&&n.props.rows===2);
  const body = () => get(n=>n.type==="textarea"&&n.props.rows===12);
  const labelInput = text => {
    const l = get(n=>n.type==="label"&&Array.isArray(n.props.children)&&n.props.children[0]===text);
    return all(l,n=>n.type==="input")[0];
  };
  const requests = [];
  const originalFetch = global.fetch;
  global.fetch = async (url,opts) => {
    requests.push({url,file:opts.body.get("image")});
    return {ok:true,json:async()=>({url:"/blog/media/test-"+requests.length})};
  };
  function paste(file) {
    let prevented = false;
    return {event:{clipboardData:{files:file?[file]:[],items:[]},preventDefault(){prevented=true;}},prevented:()=>prevented};
  }
  const flush = () => new Promise(resolve=>setImmediate(resolve));
  try {
    let p = paste(gifFile);
    pasteTarget(true).props.onPaste(p.event);
    assert.equal(p.prevented(),true);
    await flush();
    assert.equal(requests[0].url,"/api/admin/blog-media");
    assert.equal(requests[0].file.type,"image/gif");
    assert.ok(all(render(),n=>n.type==="img").some(n=>n.props.src==="/blog/media/test-1"));
    p = paste(pngFile);
    pasteTarget(false).props.onPaste(p.event);
    await flush();
    assert.equal(p.prevented(),true);
    assert.equal(requests[1].file.type,"image/png");
    assert.ok(all(render(),n=>n.type==="img").some(n=>n.props.src==="/blog/media/test-2"));
    body().props.onChange({target:{value:"before\nafter"}});
    let textPaste = paste();
    body().props.onPaste(textPaste.event);
    assert.equal(textPaste.prevented(),false);
    assert.equal(requests.length,2);
    let bodyPaste = paste(gifFile);
    body().props.onPaste(bodyPaste.event);
    await flush();
    assert.equal(bodyPaste.prevented(),true);
    assert.equal(requests[2].file.type,"image/gif");
    assert.ok(all(render(),n=>n.type==="img").some(n=>n.props.src==="/blog/media/test-3"));
    labelInput("Image description").props.onChange({target:{value:"A silent GIF"}});
    get(n=>n.type==="button"&&n.props.children==="Insert image at cursor").props.onClick();
    assert.ok(body().props.value.includes("![A silent GIF](/blog/media/test-3)"));
    const noImage = paste();
    pasteTarget(true).props.onPaste(noImage.event);
    assert.equal(noImage.prevented(),true);
    assert.ok(all(render(),n=>n.props?.role==="alert").length);
    const bad = paste(new File(["text"],"x.txt",{type:"text/plain"}));
    pasteTarget(true).props.onPaste(bad.event);
    await flush();
    assert.equal(requests.length,3);
    const upload = get(n=>n.type==="input"&&n.props["aria-label"]==="Upload featured image");
    assert.ok(upload.props.accept.includes("image/gif"));
    upload.props.onChange({target:{files:[gifFile],value:"pasted.gif"}});
    await flush();
    assert.equal(requests.length,4);
    assert.equal(requests[3].file.type,"image/gif");
    assert.ok(all(render(),n=>n.type==="img").some(n=>n.props.src==="/blog/media/test-4"));
  } finally { global.fetch = originalFetch; }
  console.log("BlogAdmin paste targets, direct Markdown paste, inline insertion, and file-picker regression checks passed.");
}

(async () => {await routeChecks(); await editorChecks();})().catch(error=>{console.error(error);process.exitCode=1;});
