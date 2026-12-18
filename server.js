const http = require("node:http"),
  fs = require("node:fs"),
  path = require("node:path"),
  { randomUUID } = require("node:crypto");

const publicDir = path.join(__dirname, "public");

const contentTypes = {
  ".html": "text/html",
  ".js": "text/javascript",
  ".css": "text/css",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
};

const pages = new Set(
  fs
    .readdirSync(publicDir, { recursive: true })
    .map((file) => file.split(path.sep).join("/"))
    .filter((file) => Object.hasOwn(contentTypes, path.extname(file))),
);

const visits = new Map();

function validateInquiry({ fields, docs }) {
  const sizes = {
    plan: 20,
    name: 100,
    email: 254,
    phone: 30,
    business: 120,
    request: 5000,
  };

  if (
    !fields ||
    Object.keys(fields).length !== 6 ||
    Object.entries(sizes).some(
      ([k, n]) =>
        typeof fields[k] !== "string" ||
        !fields[k].trim() ||
        fields[k].length > n,
    )
  )
    throw Error();

  if (
    !["Starter", "Business", "Premium", "Help me choose"].includes(
      fields.plan,
    ) ||
    !/^\S+@[^@\s]+\.[^@\s]+$/.test(fields.email) ||
    !/^[-+(). 0-9]+$/.test(fields.phone) ||
    fields.phone.replace(/\D/g, "").length < 7
  )
    throw Error();

  if (!Array.isArray(docs) || docs.length > 5) throw Error();

  let size = 0;

  return docs.map(({ name, data }, i) => {
    if (
      typeof name !== "string" ||
      name.length > 200 ||
      !/\.(pdf|docx|png|jpe?g|webp|txt)$/i.test(name) ||
      typeof data !== "string"
    )
      throw Error();

    const bytes = Buffer.from(data, "base64");
    size += bytes.length;

    if (
      !bytes.length ||
      size > 10485760 ||
      bytes.toString("base64") !== data
    )
      throw Error();

    return {
      name: i + 1 + "-" + name.replace(/[^a-z0-9_.-]/gi, "_"),
      bytes,
    };
  });
}

async function handler(req, res) {
  function end(code, body = "", type = "text/plain") {
    res.writeHead(code, {
      "Content-Type": type + "; charset=utf-8",
      "X-Content-Type-Options": "nosniff",
      "Cache-Control": "no-store",
      "X-Frame-Options": "DENY",
    });

    res.end(body);
  }

  const url = req.url.split("?")[0];
  const file = url === "/" ? "index.html" : url.slice(1);

  // Serve website files
  if (req.method === "GET" && pages.has(file)) {
    const type = contentTypes[path.extname(file)];
    const filename = path.join(publicDir, file);

    if (type.startsWith("image/")) {
      res.writeHead(200, {
        "Content-Type": type,
        "Cache-Control": "no-cache",
      });

      return res.end(fs.readFileSync(filename));
    }

    let source = fs.readFileSync(filename, "utf8");

    if (file === "index.html" && process.env.RESEND_API_KEY) {
      source = source.replace(
        "<title>",
        '<meta name="receiver" content="local"><title>',
      );
    }

    return end(200, source, type);
  }

  // Contact form endpoint
  if (url !== "/inquiries" || req.method !== "POST") {
    return end(404);
  }

  if (
    req.headers["content-type"] !== "application/json" ||
    req.headers["sec-fetch-site"] === "cross-site"
  ) {
    return end(403);
  }

  // Rate limiting
  const ip = req.socket.remoteAddress;
  const now = Date.now();

  for (const [key, v] of visits) {
    if (now - v.start > 600000) visits.delete(key);
  }

  if (!visits.has(ip)) {
    visits.set(ip, { start: now, count: 0 });
  }

  if (++visits.get(ip).count > 15) {
    return end(429);
  }

  let data, files;

  try {
    let size = 0;
    const chunks = [];

    for await (const chunk of req) {
      size += chunk.length;

      if (size > 14100000) return end(413);

      chunks.push(chunk);
    }

    data = JSON.parse(Buffer.concat(chunks).toString());
    files = validateInquiry(data);
  } catch {
    return end(400);
  }

  const id = randomUUID();

  try {
    if (!process.env.RESEND_API_KEY) {
      return end(503);
    }

    const f = data.fields;

    if (/[\r\n]/.test(f.email)) return end(400);

    // Email configuration
    const payload = {
      from: "Local Pixel Works <inquiries@localpixelworks.com>",
      to: ["brandonmiller@localpixelworks.com"],
      reply_to: f.email,
      subject:
        "New website inquiry - " + f.plan + " - " + id.slice(0, 8),

      text: [
        "Package: " + f.plan,
        "Name: " + f.name,
        "Business: " + f.business,
        "Email: " + f.email,
        "Phone: " + f.phone,
        "",
        "Detailed request:",
        f.request,
        "",
        "Reference: " + id,
      ].join("\n"),

      attachments: files.map((file) => ({
        filename: file.name,
        content: file.bytes.toString("base64"),
      })),
    };

    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: "Bearer " + process.env.RESEND_API_KEY,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(20000),
    });

    if (!response.ok || !(await response.json()).id) {
      return end(502);
    }
  } catch {
    return end(502);
  }

  end(201, JSON.stringify({ id }), "application/json");
}

// Vercel-compatible export
module.exports = handler;
module.exports.handler = handler;
module.exports.validateInquiry = validateInquiry;

// Local development server
if (require.main === module) {
  const host = process.env.HOST || "127.0.0.1";
  const port = Number(process.env.PORT || 8792);

  http.createServer(handler).listen(port, host, () => {
    console.log("http://" + host + ":" + port);
  });
}