import { LINES } from "../architecture-renderer/lines.js";
import { curve } from "../architecture-renderer/shapes.js";
import { readColors } from "../design-system/colors.js";
import { TOKEN_COLORS, tokenizeLine } from "../lib/highlight";
import { drawFilm } from "./tvFilm";
import { profile } from "../data/profile";
import { t as say } from "../i18n/language";

// Canvas "programs" for the room's screens. Each exposes draw(ctx, w, h, time, dt) and is redrawn
// into a CanvasTexture by <ScreenMesh>.

const MONO = '"Iosevka", Consolas, monospace';
const SANS = '"Archivo Variable", system-ui, sans-serif';
// The screens stay as bright in the evening: these do not follow the theme
const INK = "#3b1a1c";
const GROUND = "#fff1e2";
const WASH = "#f5d3b6";
const SOFT = "#7d4a3e";
const RULE = "#e3b593";
const MARK = "#ffc845";
const VEIL = "rgba(255,241,226,0.95)"; // over a message that has been sent
/** The colours of a project's board (design-system/tokens.css), under its own light. */
const boardOf = (light) => readColors(["sheet", "zone", "part", "chalk", "pencil-chalk", ...new Set(Object.values(LINES).map(({ color }) => `line-${color}`))], { light });

const roundRect = (ctx, x, y, w, h, r) => {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
};

// ---------------------------------------------------------------------------------------------
// PC monitor: an editor where code gets typed like a person would, the drawing of a project, or the
// message a visitor is writing.

const FILES = [
  {
    name: "Evaluation.java",
    path: "candidature-service/entity",
    lang: "java",
    code: `public void calculateWeightedScore() {
    if (criteriaScores == null || criteriaScores.isEmpty()) return;

    // sum(score * weight) / sum(weight)
    double weightedSum = 0;
    double totalWeight = 0;
    for (CriteriaScore cs : criteriaScores) {
        weightedSum += cs.getScore() * cs.getWeight();
        totalWeight += cs.getWeight();
    }
    this.weightedScore = totalWeight > 0
        ? weightedSum / totalWeight
        : null;
}`,
  },
  {
    name: "app.py",
    path: "pitch-media-service",
    lang: "python",
    code: `def get_whisper():
    global _whisper_model
    if _whisper_model is None:
        from faster_whisper import WhisperModel
        _whisper_model = WhisperModel(
            WHISPER_MODEL,
            device=WHISPER_DEVICE,
            compute_type=WHISPER_COMPUTE,
            download_root="/models",
        )
    return _whisper_model`,
  },
];

const TREE = [
  [0, "medianet-incubator", true],
  [1, "backend", true],
  [2, "api-gateway"],
  [2, "auth-service"],
  [2, "candidature-service", true],
  [2, "pitch-media-service", true],
  [2, "programme-service"],
  [1, "frontend", true],
  [2, "nextjs-backoffice"],
  [2, "nextjs-frontoffice"],
  [1, "docker-compose.yml"],
];

export const createPcScreen = () => {
  const state = {
    file: 0,
    typed: 0,
    wait: 0.6,
    hold: 0,
    typo: null, // { at, wrong, removed }
    project: null, // { title, slug, light, thumb, technologies, colors, since }
    previous: null,
  };

  // Typing with human rhythm: uneven speed, pauses at line ends, the odd typo fixed with backspace.
  const advance = (dt) => {
    const file = FILES[state.file];
    if (state.wait > 0) {
      state.wait -= dt;
      return;
    }
    if (state.typed >= file.code.length) {
      state.hold += dt;
      if (state.hold > 3.5) {
        state.file = (state.file + 1) % FILES.length;
        state.typed = 0;
        state.hold = 0;
        state.wait = 0.8;
      }
      return;
    }
    if (state.typo) {
      state.typo.removed += dt;
      if (state.typo.removed > 0.35) state.typo = null;
      return;
    }
    const next = file.code[Math.floor(state.typed)];
    if (next !== " " && next !== "\n" && Math.random() < 0.004) {
      state.typo = { removed: 0 };
      return;
    }
    state.typed += dt * (14 + Math.random() * 26);
    if (next === "\n") state.wait = 0.15 + Math.random() * 0.35;
  };

  const drawEditor = (ctx, w, h, time) => {
    const file = FILES[state.file];
    ctx.fillStyle = "#2c1a20";
    ctx.fillRect(0, 0, w, h);

    // Activity bar + explorer
    ctx.fillStyle = "#23131a";
    ctx.fillRect(0, 0, 52, h);
    ctx.fillStyle = "#28161d";
    ctx.fillRect(52, 0, 250, h);
    ["#f3e0cf", "#6d4d50", "#6d4d50", "#6d4d50"].forEach((c, i) => {
      ctx.fillStyle = c;
      roundRect(ctx, 16, 22 + i * 52, 20, 20, 4);
      ctx.fill();
    });
    ctx.font = `600 14px ${SANS}`;
    ctx.fillStyle = "#b3938a";
    ctx.fillText("EXPLORER", 72, 34);
    ctx.font = `500 16px ${SANS}`;
    TREE.forEach(([depth, name, open], i) => {
      const y = 70 + i * 30;
      const active = (state.file === 0 && name === "candidature-service") || (state.file === 1 && name === "pitch-media-service");
      if (active) {
        ctx.fillStyle = "#46282e";
        ctx.fillRect(52, y - 20, 250, 28);
      }
      ctx.fillStyle = active ? "#fff1e0" : "#cbaea2";
      ctx.fillText(`${open ? "▾" : name.includes(".") ? " " : "▸"} ${name}`, 70 + depth * 16, y);
    });

    // Tabs
    ctx.fillStyle = "#23131a";
    ctx.fillRect(302, 0, w - 302, 48);
    FILES.forEach((f, i) => {
      const x = 302 + i * 200;
      ctx.fillStyle = i === state.file ? "#2c1a20" : "#23131a";
      ctx.fillRect(x, 0, 198, 48);
      if (i === state.file) {
        ctx.fillStyle = MARK;
        ctx.fillRect(x, 0, 198, 3);
      }
      ctx.font = `500 15px ${SANS}`;
      ctx.fillStyle = i === state.file ? "#fff1e0" : "#a08077";
      ctx.fillText(f.name, x + 22, 30);
    });
    ctx.font = `400 13px ${SANS}`;
    ctx.fillStyle = "#a08077";
    ctx.fillText(`${file.path} › ${file.name}`, 322, 72);

    // Code
    const shown = file.code.slice(0, Math.floor(state.typed)) + (state.typo ? "e" : "");
    const lines = shown.split("\n");
    const lineH = 31;
    ctx.font = `400 23px ${MONO}`;
    lines.forEach((line, i) => {
      const y = 112 + i * lineH;
      ctx.fillStyle = i === lines.length - 1 ? "#cbaea2" : "#6d4d50";
      ctx.textAlign = "right";
      ctx.fillText(String(i + 1), 350, y);
      ctx.textAlign = "left";
      if (i === lines.length - 1) {
        ctx.fillStyle = "rgba(255,255,255,0.04)";
        ctx.fillRect(302, y - 22, w - 302, lineH);
      }
      let x = 372;
      for (const token of tokenizeLine(line, file.lang)) {
        ctx.fillStyle = TOKEN_COLORS[token.type];
        ctx.fillText(token.text, x, y);
        x += ctx.measureText(token.text).width;
      }
      if (i === lines.length - 1 && Math.floor(time * 2) % 2 === 0) {
        ctx.fillStyle = "#fff1e0";
        ctx.fillRect(x + 1, y - 18, 2, 24);
      }
    });

    // Minimap (relative to the current alpha, which may be mid cross-fade)
    const alpha = ctx.globalAlpha;
    ctx.globalAlpha = alpha * 0.35;
    file.code.split("\n").forEach((line, i) => {
      ctx.fillStyle = i < lines.length ? "#cbaea2" : "#573a40";
      ctx.fillRect(w - 110 + line.search(/\S|$/) * 1.5, 70 + i * 6, Math.min(line.trim().length * 1.5, 90), 3);
    });
    ctx.globalAlpha = alpha;

    // Status bar
    ctx.fillStyle = "#8f3a1c";
    ctx.fillRect(0, h - 30, w, 30);
    ctx.fillStyle = "#fff1e0";
    ctx.font = `600 14px ${SANS}`;
    ctx.fillText("⎇ main", 16, h - 10);
    ctx.fillText("✓ 0 problems", 110, h - 10);
    ctx.textAlign = "right";
    ctx.fillText(`Ln ${lines.length}, Col ${lines[lines.length - 1].length + 1}   ${file.lang.toUpperCase()}`, w - 16, h - 10);
    ctx.textAlign = "left";
  };

  // The drawing of a project, the same one as on its page. It is drawn part by part when the
  // project is chosen: each line waits for the two parts it joins.
  const DRAWING_TIME = 1.5; // seconds
  const drawSheet = (ctx, w, h, project) => {
    const { thumb, colors: c } = project;
    const t = Math.min(1, (now() - project.since) / DRAWING_TIME);
    const alpha = ctx.globalAlpha;
    ctx.fillStyle = c.sheet;
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = c.chalk;
    ctx.font = `620 44px ${SANS}`;
    ctx.fillText(project.title, 48, 74);
    if (!thumb) return;
    const scale = Math.min((w - 72) / thumb.width, (h - 130) / thumb.height, 1.15);
    ctx.save();
    ctx.translate((w - thumb.width * scale) / 2, 104 + (h - 124 - thumb.height * scale) / 2);
    ctx.scale(scale, scale);
    ctx.fillStyle = c.zone;
    for (const [x, y, zw, zh] of thumb.zones) {
      roundRect(ctx, x, y, zw, zh, 10);
      ctx.fill();
    }
    // Which part is reached at a point of its outline
    const count = thumb.parts.length;
    const shown = (i) => Math.max(0, Math.min(1, t * (count + 5) - i));
    const near = ([x, y]) => thumb.parts.findIndex(([px, py, pw, ph]) => x >= px - 1 && x <= px + pw + 1 && y >= py - 1 && y <= py + ph + 1);
    for (const [type, main, pieces, dots] of thumb.lines) {
      ctx.strokeStyle = ctx.fillStyle = c[`line-${LINES[type].color}`];
      ctx.lineWidth = main ? 4.5 : 2.8;
      ctx.setLineDash(LINES[type].dash?.map((v) => v * 1.6) ?? []);
      for (const points of pieces) {
        const ends = [near(points[0]), near(points[points.length - 1])].filter((i) => i >= 0);
        ctx.globalAlpha = alpha * (ends.length ? Math.min(...ends.map(shown)) : t);
        ctx.stroke(new Path2D(curve(points, 10)));
      }
      ctx.globalAlpha = alpha * t;
      for (const [x, y] of dots) {
        ctx.beginPath();
        ctx.arc(x, y, 6, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    thumb.parts.forEach(([x, y, pw, ph, tile, hollow], i) => {
      ctx.globalAlpha = alpha * shown(i);
      roundRect(ctx, x, y, pw, ph, 8);
      ctx.fillStyle = hollow ? c.zone : c.part;
      ctx.fill();
      if (hollow) {
        ctx.strokeStyle = hollow === 2 ? c["pencil-chalk"] : c.chalk;
        ctx.lineWidth = 4;
        ctx.setLineDash(hollow === 3 ? [] : [13, 9]);
        ctx.stroke();
        return;
      }
      ctx.save();
      ctx.clip();
      ctx.fillStyle = tile;
      ctx.fillRect(x + pw - 70, y, 70, ph);
      ctx.restore();
    });
    ctx.restore();
    ctx.globalAlpha = alpha;
  };

  // Wrap text into lines that fit `maxWidth` (canvas font must already be set).
  const wrap = (ctx, text, maxWidth) => {
    const lines = [];
    for (const paragraph of text.split("\n")) {
      let line = "";
      for (const word of paragraph.split(" ")) {
        const test = line ? `${line} ${word}` : word;
        if (ctx.measureText(test).width > maxWidth && line) {
          lines.push(line);
          line = word;
        } else line = test;
      }
      lines.push(line);
    }
    return lines;
  };

  // A mail being written to me, mirroring the contact form as the visitor types.
  const drawMail = (ctx, w, h, mail, time) => {
    ctx.fillStyle = GROUND;
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = WASH;
    ctx.fillRect(0, 0, w, 64);
    ["#ff5f57", "#febc2e", "#28c840"].forEach((c, i) => {
      ctx.fillStyle = c;
      ctx.beginPath();
      ctx.arc(28 + i * 24, 32, 7, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.fillStyle = INK;
    ctx.font = `600 18px ${SANS}`;
    ctx.textAlign = "center";
    ctx.fillText(say("New message"), w / 2, 39);
    ctx.textAlign = "left";

    const rows = [
      [say("To"), profile.email],
      [say("From"), mail.name ? `${mail.name}${mail.email ? `  <${mail.email}>` : ""}` : mail.email || ""],
      [say("Subject"), say("Hello from your portfolio")],
    ];
    rows.forEach(([label, value], i) => {
      const y = 112 + i * 52;
      ctx.fillStyle = SOFT;
      ctx.font = `500 19px ${SANS}`;
      ctx.fillText(label, 48, y);
      ctx.fillStyle = INK;
      ctx.font = `500 20px ${SANS}`;
      ctx.fillText(value || " ", 150, y);
      ctx.fillStyle = RULE;
      ctx.fillRect(48, y + 18, w - 96, 1.5);
    });

    ctx.font = `400 24px ${SANS}`;
    const body = mail.message || "";
    const lines = body ? wrap(ctx, body, w - 120).slice(-11) : [];
    const caretOn = Math.floor(time * 2) % 2 === 0;
    if (!body) {
      ctx.fillStyle = SOFT;
      ctx.fillText(say("Your message appears here as you type it…"), 48, 300);
    }
    let lastX = 48;
    let lastY = 300;
    lines.forEach((line, i) => {
      lastY = 300 + i * 36;
      ctx.fillStyle = INK;
      ctx.fillText(line, 48, lastY);
      lastX = 48 + ctx.measureText(line).width;
    });
    if (caretOn) {
      ctx.fillStyle = INK;
      ctx.fillRect(body ? lastX + 3 : 48, lastY - 22, 2.5, 30);
    }

    ctx.fillStyle = body ? INK : RULE;
    roundRect(ctx, w - 190, h - 82, 142, 50, 5);
    ctx.fill();
    ctx.fillStyle = "#fff";
    ctx.font = `600 20px ${SANS}`;
    ctx.textAlign = "center";
    ctx.fillText(say("Send"), w - 119, h - 50);
    ctx.textAlign = "left";

    // Once the form is sent: a quiet confirmation over the mail
    if (mail.sent) {
      ctx.fillStyle = VEIL;
      ctx.fillRect(0, 64, w, h - 64);
      ctx.strokeStyle = "#47765a";
      ctx.lineWidth = 8;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.arc(w / 2, h / 2 - 30, 54, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(w / 2 - 24, h / 2 - 30);
      ctx.lineTo(w / 2 - 6, h / 2 - 12);
      ctx.lineTo(w / 2 + 26, h / 2 - 48);
      ctx.stroke();
      ctx.fillStyle = INK;
      ctx.font = `600 34px ${SANS}`;
      ctx.textAlign = "center";
      ctx.fillText(say("Message sent"), w / 2, h / 2 + 70);
      ctx.fillStyle = SOFT;
      ctx.font = `400 22px ${SANS}`;
      ctx.fillText(say("Thank you. I'll get back to you soon."), w / 2, h / 2 + 108);
      ctx.textAlign = "left";
    } else if (mail.failed) {
      // It didn't go through: say so, and where to write instead
      ctx.fillStyle = VEIL;
      ctx.fillRect(0, 64, w, h - 64);
      ctx.strokeStyle = "#a3102b";
      ctx.lineWidth = 8;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.arc(w / 2, h / 2 - 30, 54, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(w / 2 - 20, h / 2 - 50);
      ctx.lineTo(w / 2 + 20, h / 2 - 10);
      ctx.moveTo(w / 2 + 20, h / 2 - 50);
      ctx.lineTo(w / 2 - 20, h / 2 - 10);
      ctx.stroke();
      ctx.fillStyle = INK;
      ctx.font = `600 34px ${SANS}`;
      ctx.textAlign = "center";
      ctx.fillText(say("Not sent"), w / 2, h / 2 + 70);
      ctx.fillStyle = SOFT;
      ctx.font = `400 22px ${SANS}`;
      ctx.fillText(say("Write to {address} instead", { address: profile.email }), w / 2, h / 2 + 108);
      ctx.textAlign = "left";
    }
  };

  const now = () => performance.now() / 1000;
  const view = { key: "editor", previous: null, previousKey: null, switchedAt: 0 };
  const drawView = (ctx, w, h, key, data, time) => {
    if (key === "editor") drawEditor(ctx, w, h, time);
    else if (key === "mail") drawMail(ctx, w, h, data, time);
    else drawSheet(ctx, w, h, data);
  };

  return {
    width: 1280,
    height: 720,
    // What the monitor shows: { project } in the work section, { mail } in contact, else the editor.
    setContent({ project, mail }) {
      const key = project ? `project:${project.title}` : mail ? "mail" : "editor";
      if (key !== view.key) {
        view.previousKey = view.key;
        view.previous = view.data;
        view.key = key;
        view.switchedAt = now();
        if (project) state.project = { ...project, colors: boardOf(project.light), since: now() };
      }
      view.data = project ? state.project : mail;
    },
    draw(ctx, w, h, time, dt) {
      advance(dt);
      const fade = Math.min(1, (now() - view.switchedAt) / 0.45);
      if (fade < 1 && view.previousKey) {
        drawView(ctx, w, h, view.previousKey, view.previous, time);
        ctx.globalAlpha = fade;
      }
      drawView(ctx, w, h, view.key, view.data, time);
      ctx.globalAlpha = 1;
    },
  };
};

// ---------------------------------------------------------------------------------------------
// MacBook: a terminal running the platform's build and deploy, line by line.

const SESSION = [
  ["$", "git pull --rebase"],
  ["", "Already up to date."],
  ["$", "docker compose up -d"],
  ["ok", "Container postgres-auth        Started"],
  ["ok", "Container medianet-rabbitmq    Started"],
  ["ok", "Container medianet-minio       Started"],
  ["ok", "Container eureka-server        Healthy"],
  ["ok", "Container auth-service         Started"],
  ["ok", "Container programme-service    Started"],
  ["ok", "Container candidature-service  Started"],
  ["ok", "Container pitch-media-service  Started"],
  ["ok", "Container api-gateway          Started"],
  ["$", "npm run build --prefix frontend/nextjs-frontoffice"],
  ["", "  ▲ Next.js 14.2.5"],
  ["", "  Creating an optimized production build ..."],
  ["ok", "Compiled successfully"],
  ["$", "git push origin main"],
  ["", "Everything up-to-date"],
];

export const createMacScreen = () => {
  const state = { line: 0, chars: 0, wait: 0.5, done: false };
  // While a project is on the monitor, the laptop lists what it's made of
  const shown = { project: null, since: 0 };
  const drawStack = (ctx, w, h, time) => {
    const { slug, technologies } = shown.project;
    const t = performance.now() / 1000 - shown.since;
    const command = `ls ${slug}/stack`;
    ctx.font = `400 28px ${MONO}`;
    ctx.fillStyle = MARK;
    ctx.fillText("❯", 28, 96);
    ctx.fillStyle = "#fff1e0";
    const typed = command.slice(0, Math.floor(t * 34));
    ctx.fillText(typed, 60, 96);
    if (Math.floor(time * 2) % 2 === 0 && typed.length < command.length) ctx.fillRect(62 + ctx.measureText(typed).width, 76, 13, 26);
    const rows = Math.max(5, Math.ceil(technologies.length / 2));
    const step = Math.min(64, (h - 150) / rows);
    ctx.font = `400 ${Math.min(31, step * 0.62)}px ${MONO}`;
    technologies.forEach(({ label }, i) => {
      const at = t - command.length / 34 - 0.15 - i * 0.07;
      if (at < 0) return;
      const x = 34 + Math.floor(i / rows) * (w / 2);
      const y = 158 + (i % rows) * step;
      ctx.fillStyle = at < 0.25 ? MARK : "#ecd7c6";
      ctx.fillText(label, x, y);
    });
  };
  return {
    width: 1024,
    height: 640,
    setProject(project) {
      if (project?.slug === shown.project?.slug) return;
      shown.project = project ?? null;
      shown.since = performance.now() / 1000;
    },
    draw(ctx, w, h, time, dt) {
      if (shown.project) {
        // the session waits while the project's stack is up
      } else if (state.wait > 0) {
        state.wait -= dt;
      } else if (state.done) {
        // Hold the finished session for a moment, then start over
        Object.assign(state, { line: 0, chars: 0, wait: 0.6, done: false });
      } else {
        const current = SESSION[state.line];
        if (current[0] === "$" && state.chars < current[1].length) {
          state.chars += dt * 22;
        } else if (state.line < SESSION.length - 1) {
          state.line += 1;
          state.chars = 0;
          state.wait = SESSION[state.line][0] === "$" ? 1.1 : 0.12 + Math.random() * 0.25;
        } else {
          state.done = true;
          state.wait = 4;
        }
      }

      ctx.fillStyle = "#23131a";
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = "#3a232b";
      ctx.fillRect(0, 0, w, 44);
      ["#ff5f57", "#febc2e", "#28c840"].forEach((c, i) => {
        ctx.fillStyle = c;
        ctx.beginPath();
        ctx.arc(24 + i * 22, 22, 7, 0, Math.PI * 2);
        ctx.fill();
      });
      ctx.fillStyle = "#cbaea2";
      ctx.font = `500 16px ${SANS}`;
      ctx.textAlign = "center";
      ctx.fillText(shown.project ? "yassine@studio: ~/projects" : "yassine@studio: ~/medianet", w / 2, 28);
      ctx.textAlign = "left";
      if (shown.project) return drawStack(ctx, w, h, time);

      ctx.font = `400 23px ${MONO}`;
      const visible = SESSION.slice(0, state.line + 1);
      const lineH = 30;
      const maxLines = Math.floor((h - 70) / lineH);
      const start = Math.max(0, visible.length - maxLines);
      visible.slice(start).forEach(([kind, text], i) => {
        const y = 78 + i * lineH;
        const isCurrent = start + i === state.line;
        const typed = kind === "$" && isCurrent ? text.slice(0, Math.floor(state.chars)) : text;
        if (kind === "$") {
          ctx.fillStyle = MARK;
          ctx.fillText("❯", 20, y);
          ctx.fillStyle = "#fff1e0";
          ctx.fillText(typed, 46, y);
          if (isCurrent && Math.floor(time * 2) % 2 === 0) {
            ctx.fillRect(46 + ctx.measureText(typed).width + 2, y - 17, 11, 22);
          }
        } else if (kind === "ok") {
          ctx.fillStyle = "#b9cf74";
          ctx.fillText("✔", 20, y);
          ctx.fillStyle = "#ecd7c6";
          ctx.fillText(text, 46, y);
        } else {
          ctx.fillStyle = "#cbaea2";
          ctx.fillText(text, 20, y);
        }
      });
    },
  };
};

// ---------------------------------------------------------------------------------------------
// TV: a DVD-style bouncing logo that changes colour on every wall, and celebrates corners.


export const createTvScreen = () => {
  // Power: switching off squeezes the picture into a bright line, then a dot, like an old tube;
  // switching on opens it back up
  const power = { on: true, at: -10 };
  const OFF = 0.55;
  const ON = 0.45;
  let buffer = null;
  const tv = {
    width: 1024,
    height: 576,
    setPower(on, time) {
      if (power.on === on) return;
      power.on = on;
      power.at = time;
    },
    get on() {
      return power.on;
    },
    // Redraw rate: smooth while switching, nothing at all once it's dark
    fps(time) {
      const since = time - power.at;
      if (power.on) return since < ON ? 60 : 24; // the film runs at cinema rate
      return since < OFF + 0.35 ? 60 : 0;
    },
    draw(ctx, w, h, time, dt) {
      const since = time - power.at;
      if (power.on && since >= ON) return drawFilm(ctx, w, h, time);
      ctx.fillStyle = "#050506";
      ctx.fillRect(0, 0, w, h);
      if (!power.on && since >= OFF) {
        // the last speck of light fading on the glass
        const fade = 1 - (since - OFF) / 0.35;
        if (fade > 0) {
          ctx.fillStyle = `rgba(235,240,255,${fade * 0.8})`;
          ctx.beginPath();
          ctx.arc(w / 2, h / 2, 6 * fade, 0, Math.PI * 2);
          ctx.fill();
        }
        return;
      }
      if (!buffer) {
        buffer = document.createElement("canvas");
        buffer.width = ctx.canvas.width;
        buffer.height = ctx.canvas.height;
        buffer.getContext("2d").setTransform(ctx.getTransform());
      }
      drawFilm(buffer.getContext("2d"), w, h, time);
      // p: 0 = the full picture, 1 = gone
      const p = power.on ? 1 - since / ON : since / OFF;
      const squeeze = p < 0.6 ? 1 - (p / 0.6) ** 2 * 0.985 : 0.015;
      const narrow = p < 0.6 ? 1 : Math.max(0.006, 1 - ((p - 0.6) / 0.4) ** 1.6);
      const dw = w * narrow;
      const dh = h * squeeze;
      ctx.drawImage(buffer, 0, 0, buffer.width, buffer.height, (w - dw) / 2, (h - dh) / 2, dw, dh);
      ctx.fillStyle = `rgba(235,240,255,${Math.min(1, p * 1.5)})`;
      ctx.fillRect((w - dw) / 2, (h - dh) / 2, dw, dh);
    },
  };
  return tv;
};
