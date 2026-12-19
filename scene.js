(() => {
  "use strict";

  const TAU = Math.PI * 2;
  const SHOW_LENGTH = 5.95;
  const TREE_COLORS = ["#8bc1ef", "#d9f0ff", "#ffe0a0", "#aac6ef", "#fff8e7"];
  const clamp = (value, low, high) => Math.max(low, Math.min(high, value));
  const ease = (value) => {
    const t = clamp(value, 0, 1);
    return t * t * (3 - 2 * t);
  };

  function randomFrom(seed) {
    let state = seed >>> 0;
    return () => {
      state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
      return state / 4294967296;
    };
  }

  function glow(ctx, x, y, rx, ry, stops) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(rx, ry);
    const gradient = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
    for (const [offset, color] of stops) {
      gradient.addColorStop(offset, color);
    }
    ctx.fillStyle = gradient;
    ctx.fillRect(-1, -1, 2, 2);
    ctx.restore();
  }

  const iceHaze = [[0, "#527fa95d"], [.34, "#49749a39"], [1, "#31537a00"]];
  const groundHaze = [[0, "#84b4df58"], [.33, "#537fa738"], [1, "#314d6f00"]];

  function makeSprite(stops) {
    const sprite = document.createElement("canvas");
    sprite.width = 64;
    sprite.height = 64;
    glow(sprite.getContext("2d"), 32, 32, 32, 32, stops);
    return sprite;
  }

  function spriteAt(ctx, sprite, x, y, radius, opacity) {
    ctx.globalAlpha = opacity;
    ctx.drawImage(sprite, x - radius, y - radius, 2 * radius, 2 * radius);
    ctx.globalAlpha = 1;
  }

  function drawFir(ctx, x, foot, size, wide, random, tint, frosted) {
    const count = 13;
    const left = [];
    const right = [];
    const crown = foot - size;
    const lean = (random() - .5) * wide * .22;
    for (let tier = 1; tier <= count; tier++) {
      const t = tier / (count + 1);
      const width = Math.pow(t, .80) * wide * (.69 + random() * .32);
      const branchY = crown + size * t;
      const axis = x + lean * (1 - t);
      left.push([axis - width * (.73 + random() * .31), branchY + size * (random() * .026 + .016)]);
      right.push([axis + width * (.70 + random() * .36), branchY + size * (random() * .027 + .016)]);
    }

    ctx.beginPath();
    ctx.moveTo(x + lean, crown);
    for (let tier = 0; tier < count; tier++) {
      const [branchX, branchY] = left[tier];
      ctx.lineTo(branchX, branchY);
      ctx.lineTo(branchX * .33 + x * .67, branchY - size * .02);
    }
    ctx.lineTo(x - wide * .09, foot);
    ctx.lineTo(x + wide * .11, foot);
    for (let tier = count - 1; tier >= 0; tier--) {
      const [branchX, branchY] = right[tier];
      ctx.lineTo(branchX * .34 + x * .66, branchY - size * .022);
      ctx.lineTo(branchX, branchY);
    }
    ctx.closePath();
    ctx.fillStyle = tint;
    ctx.fill();

    if (frosted) {
      ctx.beginPath();
      for (let tier = 3; tier < count; tier += 2) {
        const [lx, ly] = left[tier];
        const [rx, ry] = right[tier];
        ctx.moveTo(lx * .85 + x * .15, ly - 1);
        ctx.quadraticCurveTo((lx + x) / 2, ly - size * .027, x - wide * .07, ly - size * .043);
        ctx.moveTo(x + wide * .06, ry - size * .041);
        ctx.quadraticCurveTo((rx + x) / 2, ry - size * .023, rx * .82 + x * .18, ry - 1);
      }
      ctx.strokeStyle = "#48739827";
      ctx.lineWidth = Math.max(.75, size * .008);
      ctx.stroke();
    }
  }

  function drawLandscape(ctx, view) {
    const { width, height, baseY, unit } = view;
    const random = randomFrom(14251);
    ctx.clearRect(0, 0, width, height);

    const sky = ctx.createLinearGradient(0, 0, 0, height);
    sky.addColorStop(0, "#060e1b");
    sky.addColorStop(.32, "#0d1b31");
    sky.addColorStop(.64, "#1a3652");
    sky.addColorStop(.80, "#142a43");
    sky.addColorStop(1, "#070f1e");
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, width, height);

    glow(ctx, width * .51, baseY - unit * .21, Math.max(unit * 1.05, width * .36), height * .49, iceHaze);
    glow(ctx, width * .17, height * .34, width * .53, height * .26, [[0, "#285a7131"], [1, "#0d1c3000"]]);

    for (let i = 0; i < 190; i++) {
      const x = random() * width;
      const y = random() * (baseY - unit * .09);
      const intensity = .1 + random() ** 3 * .59;
      ctx.globalAlpha = intensity;
      ctx.fillStyle = i % 11 === 0 ? "#fff4d5" : "#accbe6";
      const size = .40 + random() ** 3 * 1.25;
      ctx.fillRect(x, y, size, size);
    }
    ctx.globalAlpha = 1;

    const horizon = baseY - unit * .19;
    for (let ridge = 0; ridge < 2; ridge++) {
      ctx.beginPath();
      ctx.moveTo(0, baseY);
      for (let segment = 0; segment <= 45; segment++) {
        const t = segment / 45;
        const x = width * t;
        const side = Math.min(1, Math.abs(t - .5) * 2.1);
        const rise = (Math.sin(t * 18 + ridge * 2.4) * .21 + Math.sin(t * 43 + ridge) * .115 + random() * .08 + .52);
        ctx.lineTo(x, horizon + ridge * unit * .05 - unit * .27 * rise * side);
      }
      ctx.lineTo(width, baseY);
      ctx.closePath();
      ctx.fillStyle = ridge === 0 ? "#16304b" : "#102943";
      ctx.fill();
    }

    const forest = [
      { count: 33, bottom: baseY + unit * .01, min: .08, size: .18, color: "#17314b", spread: .94 },
      { count: 26, bottom: baseY + unit * .02, min: .12, size: .29, color: "#0c2238", spread: .23 },
      { count: 18, bottom: baseY + unit * .05, min: .20, size: .43, color: "#091a2d", spread: .11 }
    ];
    forest.forEach((layer, rank) => {
      for (let i = 0; i < layer.count; i++) {
        const t = (i + random() * .74) / (layer.count - .45);
        const displacement = Math.abs(t - .5) * 2;
        if (displacement < .36 && random() > layer.spread) {
          continue;
        }
        const edge = displacement ** 1.7;
        const size = unit * (layer.min + random() * layer.size) * (.49 + edge * .62);
        const foot = layer.bottom + (random() - .45) * unit * .045;
        drawFir(ctx, width * t, foot, size, size * (.14 + random() * .09), random, layer.color, rank === 2);
      }
    });

    const groundY = baseY + unit * .038;
    const snow = ctx.createLinearGradient(0, groundY - unit * .065, 0, height);
    snow.addColorStop(0, "#1a375000");
    snow.addColorStop(.14, "#203951");
    snow.addColorStop(.44, "#142d46");
    snow.addColorStop(1, "#070f1c");
    ctx.fillStyle = snow;
    ctx.fillRect(0, groundY - unit * .065, width, height - groundY + unit * .065);

    glow(ctx, width * .5, groundY + unit * .016, Math.min(width * .60, unit * .92), unit * .118, groundHaze);
    glow(ctx, width * .5, groundY + unit * .047, Math.min(width * .37, unit * .59), unit * .086,
      [[0, "#82b5e63b"], [.58, "#417cab14"], [1, "#193c6300"]]);

    const drifts = [
      [.04, .01, .62, -.064, 1.05, .021, "#729fbd0f"],
      [-.04, .112, .45, .030, 1.04, .092, "#9ebbd413"],
      [-.07, .155, .40, .067, .83, .148, "#759abf0d"]
    ];
    for (const [x1, y1, x2, y2, x3, y3, color] of drifts) {
      ctx.beginPath();
      ctx.moveTo(x1 * width, groundY + y1 * unit);
      ctx.quadraticCurveTo(x2 * width, groundY + y2 * unit, x3 * width, groundY + y3 * unit);
      ctx.strokeStyle = color;
      ctx.lineWidth = 1;
      ctx.stroke();
    }

    for (let i = 0; i < 720; i++) {
      const x = random() * width;
      const y = groundY + random() ** 1.7 * (height - groundY);
      const center = 1 - Math.min(1, Math.abs(x - width * .5) / (unit * .82));
      ctx.globalAlpha = (.08 + center * .33) * random() * Math.max(.01, 1 - (y - groundY) / (unit * .39));
      ctx.fillStyle = i % 9 === 0 ? "#e6e0ce" : "#a7c5de";
      ctx.fillRect(x, y, .45 + random() * 1.4, .42 + random() * .5);
    }
    ctx.globalAlpha = 1;

    const edges = ctx.createRadialGradient(width * .50, baseY * .78, unit * .25,
      width * .50, baseY * .78, Math.max(width * .70, height * .59));
    edges.addColorStop(0, "#02071000");
    edges.addColorStop(.63, "#02071016");
    edges.addColorStop(1, "#020610b3");
    ctx.fillStyle = edges;
    ctx.fillRect(0, 0, width, height);
  }

  function makeFrostTree() {
    const random = randomFrom(12986);
    const data = [];
    const branches = [];
    const point = (x, y, z, size, intensity, kind) => {
      data.push(x, y, z, size, random() * TAU, intensity, kind, random());
    };
    const twig = (start, end, intensity, kind) => {
      const phase = Math.sin(start[0] * 773 + start[1] * 562) * Math.PI;
      branches.push(...start, 1, phase, intensity, kind, .5);
      branches.push(...end, 1, phase, intensity * .56, kind, .5);
    };

    for (let tier = 0; tier < 32; tier++) {
      const level = (tier + .42) / 32.4;
      const radius = .43 * (1 - level) ** 1.01 + .006;
      const branchCount = tier < 15 ? 8 : 6;
      const twist = random() * TAU;

      for (let branch = 0; branch < branchCount; branch++) {
        const angle = twist + branch * TAU / branchCount + (random() - .5) * .26;
        const dx = Math.cos(angle);
        const dz = Math.sin(angle);
        const reach = radius * (.67 + random() * .34);
        const sag = radius * (.10 + random() * .13);
        let stem = [0, level, 0];

        for (let spur = 1; spur <= 9; spur++) {
          const t = spur / 9.1;
          const radial = reach * t;
          const twigBase = level - sag * Math.sin(t * 2.46) + radius * .075 * t ** 3;
          const nextStem = [dx * radial, twigBase, dz * radial];
          twig(stem, nextStem, .33 + t * .12, 1);
          stem = nextStem;
          point(...stem, 1.4 + random() * .98, .31 + random() * .32, 0);
          const span = reach * (.36 - .18 * t) * (.75 + random() * .32);

          for (let side = -1; side <= 1; side += 2) {
            for (let fiber = 0; fiber < 4; fiber++) {
              const u = (fiber + random()) / 4;
              const reachAlong = radial + span * u * .47;
              const spread = side * (span * u + (random() - .5) * .009);
              const y = twigBase + (u * .041 + (random() - .52) * .022) * (1 - .56 * level);
              const kind = random() < .38 + t * .33 ? 1 : 0;
              const needle = [dx * reachAlong - dz * spread, y, dz * reachAlong + dx * spread];
              point(...needle, 1.25 + random() ** 1.6 * 2.04, .22 + random() * .60, kind);
              if (fiber === 3 && spur >= 4 && spur % 2 === 0) {
                twig(stem, needle, .21 + t * .17, kind);
              }
            }
          }
        }
      }
    }

    for (let i = 0; i < 920; i++) {
      const level = random() ** .94;
      const radius = (.019 + .35 * (1 - level)) * random() ** 1.3;
      const azimuth = random() * TAU;
      point(radius * Math.cos(azimuth), level, radius * Math.sin(azimuth),
        1.2 + random() * 1.44, .17 + random() * .38, i % 3 === 0 ? 1 : 0);
    }

    for (let i = 0; i < 107; i++) {
      const level = .035 + random() ** 1.45 * .87;
      const radius = (.022 + .407 * (1 - level)) * (.73 + random() * .24);
      const azimuth = random() * TAU;
      const ornament = i < 56;
      const kind = ornament ? (random() > .23 ? 2 : 3) : 4;
      point(radius * Math.cos(azimuth), level, radius * Math.sin(azimuth),
        ornament ? 5.8 + (1 - level) * 3.4 + random() * 2.9 : 3.3 + random() * 4.3,
        ornament ? .9 : .66, kind);
    }
    return { needles: new Float32Array(data), branches: new Float32Array(branches) };
  }

  const vertex = [
    "attribute vec4 a_position; attribute vec4 a_light;",
    "uniform vec4 u_view; uniform vec4 u_animation; uniform vec2 u_scale;",
    "varying vec3 v_color; varying float v_opacity; varying float v_kind;",
    "void main() {",
    "  float phase = a_light.x; float kind = a_light.z;",
    "  float show = smoothstep(0., .155, u_animation.z - a_position.y * .84 - a_light.w * .08 + .012);",
    "  float fade = (1. - show) * (1. - step(2., kind));",
    "  vec3 p = a_position.xyz;",
    "  p.x += fade * sin(phase + p.y * 22. + u_animation.y * 2.8) * .086;",
    "  p.y -= fade * (.08 + p.y * .085);",
    "  p.z += fade * cos(phase + p.y * 17. + u_animation.y * 2.2) * .059;",
    "  float c = cos(u_animation.x); float s = sin(u_animation.x);",
    "  float x = p.x * c + p.z * s; float z = p.z * c - p.x * s;",
    "  float perspective = 1. / (1. + z * .29);",
    "  vec2 position = vec2(u_view.z + x * u_animation.w * u_scale.y * perspective,",
    "    u_view.w - (p.y + z * .235) * u_animation.w * perspective);",
    "  gl_Position = vec4(position.x / u_view.x * 2. - 1., 1. - position.y / u_view.y * 2., 0., 1.);",
    "  gl_PointSize = a_position.w * u_scale.x * (.67 + .33 * u_animation.w / 410.) * perspective;",
    "  if (kind < .5) { v_color = vec3(.53, .75, .96); }",
    "  else if (kind < 1.5) { v_color = vec3(.86, .94, 1.); }",
    "  else if (kind < 2.5) { v_color = vec3(1., .73, .33); }",
    "  else if (kind < 3.5) { v_color = vec3(.64, .81, .99); }",
    "  else { v_color = vec3(1., .96, .82); }",
    "  float shimmer = .80 + .20 * cos(u_animation.y * (1.35 + a_light.w * 2.8) + phase);",
    "  v_opacity = a_light.y * show * (1. - .44 * z) * mix(shimmer, 1., step(2., kind) * .7);",
    "  v_kind = kind;",
    "}"
  ].join("\n");

  const fragment = [
    "precision mediump float;",
    "uniform bool u_lines;",
    "varying vec3 v_color; varying float v_opacity; varying float v_kind;",
    "void main() {",
    "  if (u_lines) { gl_FragColor = vec4(v_color * v_opacity, v_opacity); return; }",
    "  vec2 p = (gl_PointCoord - .5) * 2.; float d = length(p);",
    "  if (d > 1. || v_opacity < .009) discard;",
    "  vec3 color = v_color;",
    "  float a = 1. - smoothstep(.11, .96, d);",
    "  if (v_kind >= 2. && v_kind <= 3.) {",
    "    float body = 1. - smoothstep(.54, .72, d);",
    "    float shade = clamp(.82 - .41 * (p.x + p.y), .39, 1.);",
    "    float glare = 1. - smoothstep(.01, .28, length(p - vec2(-.22, -.24)));",
    "    color = mix(color * shade, vec3(1., .97, .85), glare * .88);",
    "    a = max(body * .99, a * .22);",
    "  } else if (v_kind > 3.) {",
    "    a = pow(a, 1.8) + .37 * exp(-34. * min(abs(p.x), abs(p.y))) * (1. - d);",
    "  }",
    "  float opacity = min(1., a * v_opacity);",
    "  gl_FragColor = vec4(color * opacity, opacity);",
    "}"
  ].join("\n");

  function createGpuTree(canvas, model) {
    const gl = canvas.getContext("webgl", {
      alpha: true,
      antialias: false,
      depth: false,
      stencil: false,
      premultipliedAlpha: true
    });
    if (!gl) {
      return null;
    }

    const compile = (type, source) => {
      const shader = gl.createShader(type);
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
        throw new Error(gl.getShaderInfoLog(shader));
      }
      return shader;
    };
    const program = gl.createProgram();
    gl.attachShader(program, compile(gl.VERTEX_SHADER, vertex));
    gl.attachShader(program, compile(gl.FRAGMENT_SHADER, fragment));
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      throw new Error(gl.getProgramInfoLog(program));
    }
    gl.useProgram(program);
    const position = gl.getAttribLocation(program, "a_position");
    const light = gl.getAttribLocation(program, "a_light");
    gl.enableVertexAttribArray(position);
    gl.enableVertexAttribArray(light);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.clearColor(0, 0, 0, 0);

    const upload = (data) => {
      const buffer = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
      gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
      return { buffer, count: data.length / 8 };
    };
    const needles = upload(model.needles);
    const branches = upload(model.branches);
    const viewport = gl.getUniformLocation(program, "u_view");
    const animation = gl.getUniformLocation(program, "u_animation");
    const scale = gl.getUniformLocation(program, "u_scale");
    const uniformLines = gl.getUniformLocation(program, "u_lines");
    const draw = (geometry, primitive, lines) => {
      gl.bindBuffer(gl.ARRAY_BUFFER, geometry.buffer);
      gl.vertexAttribPointer(position, 4, gl.FLOAT, false, 32, 0);
      gl.vertexAttribPointer(light, 4, gl.FLOAT, false, 32, 16);
      gl.uniform1i(uniformLines, lines);
      gl.drawArrays(primitive, 0, geometry.count);
    };
    return {
      canvas,
      resize(view) {
        gl.viewport(0, 0, canvas.width, canvas.height);
        gl.uniform4f(viewport, view.width, view.height, view.center, view.baseY);
        gl.uniform2f(scale, view.ratio, view.spread);
      },
      draw(view, angle, time, growth) {
        gl.clear(gl.COLOR_BUFFER_BIT);
        gl.uniform4f(animation, angle, time, growth, view.unit);
        draw(branches, gl.LINES, 1);
        draw(needles, gl.POINTS, 0);
      }
    };
  }

  function project(view, x, y, z) {
    const perspective = 1 / (1 + z * .29);
    return [
      view.center + x * view.unit * view.spread * perspective,
      view.baseY - (y + z * .235) * view.unit * perspective,
      perspective
    ];
  }

  function createCanvasTree(canvas, data) {
    let ctx = canvas.getContext("2d");
    if (!ctx) {
      const replacement = canvas.cloneNode();
      canvas.replaceWith(replacement);
      canvas = replacement;
      ctx = canvas.getContext("2d");
    }
    return {
      canvas,
      resize(view) {
        ctx.setTransform(view.ratio, 0, 0, view.ratio, 0, 0);
      },
      draw(view, angle, time, growth) {
        ctx.clearRect(0, 0, view.width, view.height);
        const cos = Math.cos(angle);
        const sin = Math.sin(angle);
        for (let i = 0; i < data.length; i += 8) {
          const kind = data[i + 6];
          if (kind < 2 && (i / 8) % 3 === 1) {
            continue;
          }
          const a = ease((growth - data[i + 1] * .84 - data[i + 7] * .08 + .012) / .155);
          if (a < .03) {
            continue;
          }
          const px = data[i] + (1 - a) * Math.sin(data[i + 4] + time * 2.4) * .06;
          const py = data[i + 1] - (1 - a) * .11;
          const pz = data[i + 2];
          const [x, y, perspective] = project(view, px * cos + pz * sin, py, pz * cos - px * sin);
          const diameter = data[i + 3] * (.63 + .35 * view.unit / 410) * perspective;
          ctx.globalAlpha = .84 * a * data[i + 5];
          ctx.fillStyle = TREE_COLORS[kind];
          if (kind >= 2) {
            ctx.beginPath();
            ctx.arc(x, y, diameter * .35, 0, TAU);
            ctx.fill();
          } else {
            ctx.fillRect(x - diameter * .3, y - diameter * .3, diameter * .6, diameter * .6);
          }
        }
        ctx.globalAlpha = 1;
      }
    };
  }

  function starPath(ctx, x, y, radius, depth = .44) {
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const angle = -Math.PI / 2 + i * Math.PI / 5;
      const length = i % 2 ? radius * depth : radius;
      const px = x + Math.cos(angle) * length;
      const py = y + Math.sin(angle) * length;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
  }

  function drawStar(ctx, view, time, activation, goldFlare) {
    if (activation <= 0) {
      return;
    }
    const [x, y] = project(view, 0, 1.016, 0);
    const radius = view.unit * .032 * (.94 + .06 * Math.cos(time * 2));
    spriteAt(ctx, goldFlare, x, y, radius * 5.1, .82 * activation);
    spriteAt(ctx, goldFlare, x, y, radius * 2.6, .86 * activation);

    const ray = ctx.createLinearGradient(x - radius * 4, y, x + radius * 4, y);
    ray.addColorStop(0, "#ffe4ac00");
    ray.addColorStop(.5, "#fff1cfba");
    ray.addColorStop(1, "#ffe4ac00");
    ctx.globalAlpha = activation;
    ctx.beginPath();
    ctx.moveTo(x - radius * 4, y + 1);
    ctx.lineTo(x + radius * 4, y + 1);
    ctx.strokeStyle = ray;
    ctx.lineWidth = 1;
    ctx.stroke();

    starPath(ctx, x, y, radius * (.73 + .27 * activation));
    const gold = ctx.createLinearGradient(x - radius * .45, y - radius, x + radius * .54, y + radius);
    gold.addColorStop(0, "#fffdf1");
    gold.addColorStop(.43, "#fff0bb");
    gold.addColorStop(1, "#d69438");
    ctx.fillStyle = gold;
    ctx.fill();
    ctx.lineWidth = .7;
    ctx.strokeStyle = "#fff7d6";
    ctx.stroke();
    ctx.globalAlpha = 1;
  }

  function makeSpiral(lift, angle, offset = 0) {
    const theta = lift * TAU * 4.72 + angle * .70 + .77 + offset;
    const radius = .457 * (1 - lift) ** 1.02 + .039;
    return [Math.cos(theta) * radius, .012 + .944 * lift, Math.sin(theta) * radius];
  }

  function drawRibbon(ctx, view, angle, progress, goldFlare, iceFlare) {
    if (progress <= 0) {
      return;
    }
    const parts = [new Path2D(), new Path2D(), new Path2D(), new Path2D()];
    const length = Math.ceil(196 * progress);
    let previous;
    let previousBand = -1;
    for (let i = 0; i <= length; i++) {
      const t = progress * i / length;
      const [x, y, z] = makeSpiral(t, angle);
      const xy = project(view, x, y, z);
      if (previous) {
        const index = z > .066 ? 0 : z > -.045 ? 1 : z > -.18 ? 2 : 3;
        if (index !== previousBand) parts[index].moveTo(previous[0], previous[1]);
        parts[index].lineTo(xy[0], xy[1]);
        previousBand = index;
      }
      previous = xy;
    }

    const strokes = [
      ["#b5d5ff13", "#caf1ff47"],
      ["#bedaff29", "#e3f4ff92"],
      ["#81baff39", "#e5f5ffd9"],
      ["#b5d7ff50", "#f3fbffee"]
    ];
    ctx.lineCap = "round";
    parts.forEach((path, index) => {
      ctx.strokeStyle = strokes[index][0];
      ctx.lineWidth = (2.8 + index * .73) * view.unit / 363;
      ctx.stroke(path);
      ctx.strokeStyle = strokes[index][1];
      ctx.lineWidth = (.66 + index * .22) * view.unit / 378;
      ctx.stroke(path);
    });

    ctx.beginPath();
    for (let i = 0; i <= length; i++) {
      const [x, y, z] = makeSpiral(progress * i / length, angle, -.24);
      const [px, py] = project(view, x * .97, y + .010, z * .97);
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.strokeStyle = "#ffda9c58";
    ctx.lineWidth = .68;
    ctx.stroke();

    if (previous && progress < .998) {
      const [x, y] = previous;
      spriteAt(ctx, iceFlare, x, y, view.unit * .058, .8);
      spriteAt(ctx, goldFlare, x, y, view.unit * .027, .89);
      ctx.fillStyle = "#fff9e6";
      ctx.beginPath();
      ctx.arc(x, y, Math.max(1, view.unit * .004), 0, TAU);
      ctx.fill();
    }
  }

  const gifts = [
    { x: -.31, z: .009, w: .106, d: .089, h: .089, a: -.39, shades: ["#567795", "#2b4665", "#3b5b7d"] },
    { x: .295, z: -.015, w: .112, d: .09, h: .076, a: .27, shades: ["#b4bbc5", "#616f87", "#8a97ac"] },
    { x: -.234, z: -.121, w: .106, d: .107, h: .116, a: .22, shades: ["#d9ccaf", "#827a71", "#b3a895"] },
    { x: .208, z: -.153, w: .103, d: .091, h: .123, a: -.27, shades: ["#597c9a", "#253953", "#426082"] },
    { x: -.096, z: -.246, w: .102, d: .072, h: .063, a: -.25, shades: ["#8094aa", "#4b576b", "#647895"] },
    { x: .065, z: -.294, w: .154, d: .116, h: .108, a: .32, shades: ["#c3905d", "#755031", "#a56d41"], opens: true }
  ];

  const giftPoint = (view, gift, x, y, z) => project(view,
    gift.x + x * Math.cos(gift.a) - z * Math.sin(gift.a), y,
    gift.z + x * Math.sin(gift.a) + z * Math.cos(gift.a));

  function shape(ctx, coordinates, fill) {
    ctx.beginPath();
    ctx.moveTo(coordinates[0][0], coordinates[0][1]);
    for (let i = 1; i < coordinates.length; i++) {
      ctx.lineTo(coordinates[i][0], coordinates[i][1]);
    }
    ctx.closePath();
    ctx.fillStyle = fill;
    ctx.fill();
  }

  function strip(ctx, a, b, c, d, size, fill) {
    const l = .5 - size;
    const h = .5 + size;
    const mix = (u, v, t) => [u[0] + (v[0] - u[0]) * t, u[1] + (v[1] - u[1]) * t];
    shape(ctx, [mix(a, b, l), mix(a, b, h), mix(d, c, h), mix(d, c, l)], fill);
  }

  function drawGiftBox(ctx, view, gift, glowAmount, goldFlare) {
    const px = gift.w / 2;
    const pz = gift.d / 2;
    const floor = giftPoint(view, gift, 0, 0, 0);
    glow(ctx, floor[0] + view.unit * .012, floor[1] + view.unit * .011,
      view.unit * gift.w * .89 * view.spread, view.unit * gift.d * .32,
      [[0, "#0208129d"], [1, "#02081200"]]);

    const br = giftPoint(view, gift, px, 0, -pz);
    const bl = giftPoint(view, gift, -px, 0, -pz);
    const sr = giftPoint(view, gift, px, 0, pz);
    const sl = giftPoint(view, gift, -px, 0, pz);
    const h = gift.h - .012;
    const tl = giftPoint(view, gift, -px, h, -pz);
    const tr = giftPoint(view, gift, px, h, -pz);
    const fr = giftPoint(view, gift, px, h, pz);
    const fl = giftPoint(view, gift, -px, h, pz);
    const front = ctx.createLinearGradient(tl[0], tl[1], br[0], br[1]);
    front.addColorStop(0, gift.shades[2]);
    front.addColorStop(1, gift.shades[1]);

    const goldShade = gift.opens ? "#e1ae72" : "#d5b385";
    const ribbon = "#f1d3a1";
    if (gift.a > 0) {
      shape(ctx, [bl, sl, fl, tl], gift.shades[1]);
      strip(ctx, bl, sl, fl, tl, .072, "#b49877");
    } else {
      shape(ctx, [br, sr, fr, tr], gift.shades[1]);
      strip(ctx, br, sr, fr, tr, .072, "#b49877");
    }
    shape(ctx, [bl, br, tr, tl], front);
    strip(ctx, bl, br, tr, tl, .071, goldShade);

    const lift = gift.opens ? .035 * glowAmount : 0;
    const over = .0035;
    const lid = gift.h + lift;
    const a = giftPoint(view, gift, -px - over, lid, -pz - over);
    const b = giftPoint(view, gift, px + over, lid, -pz - over);
    const c = giftPoint(view, gift, px + over, lid, pz + over);
    const d = giftPoint(view, gift, -px - over, lid, pz + over);
    const lip1 = giftPoint(view, gift, -px - over, lid - .014, -pz - over);
    const lip2 = giftPoint(view, gift, px + over, lid - .014, -pz - over);
    if (lift > .008) {
      shape(ctx, [tl, tr, fr, fl], "#ffe6a1");
    }
    shape(ctx, [lip1, lip2, b, a], gift.shades[2]);
    strip(ctx, lip1, lip2, b, a, .071, goldShade);
    shape(ctx, [a, b, c, d], gift.shades[0]);
    strip(ctx, a, b, c, d, .07, ribbon);
    strip(ctx, b, c, d, a, .07, "#f8deb0");
    ctx.beginPath();
    ctx.moveTo(a[0], a[1]);
    ctx.lineTo(b[0], b[1]);
    ctx.strokeStyle = "#ffedcd67";
    ctx.lineWidth = .75;
    ctx.stroke();

    const [bx, by] = giftPoint(view, gift, 0, lid, 0);
    const bow = view.unit * gift.w * .19;
    ctx.beginPath();
    ctx.moveTo(bx, by);
    ctx.bezierCurveTo(bx - bow * 1.58, by - bow * .26, bx - bow * 1.01, by - bow * 1.16, bx - bow * .69, by - bow * .68);
    ctx.quadraticCurveTo(bx - bow * .29, by - bow * .47, bx, by);
    ctx.bezierCurveTo(bx + bow * .72, by - bow * 1.12, bx + bow * 1.69, by - bow * .70, bx + bow * 1.13, by - bow * .34);
    ctx.quadraticCurveTo(bx + bow * .68, by - bow * .03, bx, by);
    ctx.strokeStyle = "#ffdfaa";
    ctx.lineWidth = Math.max(1, bow * .23);
    ctx.stroke();

    if (gift.opens) {
      spriteAt(ctx, goldFlare, bx, by + bow * .36, bow * (3.1 + glowAmount * 3.4), .11 + glowAmount * .8);
    }
  }

  function cacheGifts(view, goldFlare) {
    const width = Math.min(view.width, Math.ceil(view.unit * view.spread * .99));
    const height = Math.ceil(view.unit * .33);
    const x = (view.width - width) / 2;
    const y = view.baseY - view.unit * .20;
    const canvas = document.createElement("canvas");
    canvas.width = Math.ceil(width * view.ratio);
    canvas.height = Math.ceil(height * view.ratio);
    const ctx = canvas.getContext("2d");
    ctx.setTransform(view.ratio, 0, 0, view.ratio, -x * view.ratio, -y * view.ratio);
    for (const gift of gifts) drawGiftBox(ctx, view, gift, 0, goldFlare);
    return { canvas, x, y, width, height };
  }

  function createFlakes() {
    const random = randomFrom(729315);
    return Array.from({ length: 132 }, () => ({
      x: random(),
      y: random(),
      depth: random() ** 1.8,
      phase: random() * TAU,
      softness: random(),
      drift: (random() - .38) * 9
    }));
  }

  function drawSnow(ctx, view, motion, flakes, flakeSprite) {
    const count = view.width > 680 ? flakes.length : 98;
    const w = view.width + 32;
    const h = view.height + 24;
    for (let i = 0; i < count; i++) {
      const flake = flakes[i];
      const x = (w * flake.x + motion * flake.drift + Math.sin(flake.phase + motion * .46) * (5 + flake.depth * 16) + w * 1000) % w - 16;
      const y = (h * flake.y + motion * (12 + flake.depth * 33)) % h - 12;
      const size = .45 + flake.depth * (flake.softness > .89 ? 6 : 2.6);
      const opacity = (.24 + flake.depth * .38) * (.74 + Math.cos(motion + flake.phase) * .26);
      if (size > 1.5) {
        spriteAt(ctx, flakeSprite, x, y, size * 1.85, opacity);
      } else {
        ctx.globalAlpha = opacity;
        ctx.fillStyle = "#d7eaff";
        ctx.beginPath();
        ctx.arc(x, y, size * .72, 0, TAU);
        ctx.fill();
      }
    }
    ctx.globalAlpha = 1;
  }

  function makeSparks() {
    const random = randomFrom(4766);
    return Array.from({ length: 54 }, () => ({
      side: (random() - .5) * .93,
      rise: .14 + random() * .54,
      life: .55 + random() * .57,
      size: .62 + random() * 2.45,
      warm: random() > .31
    }));
  }

  function drawSparks(ctx, view, origin, sparks, t) {
    for (const spark of sparks) {
      const phase = t / spark.life;
      if (phase >= 1) continue;
      const reach = 1 - (1 - phase) ** 2;
      const x = origin[0] + view.unit * spark.side * reach;
      const y = origin[1] - view.unit * (spark.rise * reach - phase * phase * .19);
      ctx.globalAlpha = (1 - phase) * .89;
      ctx.fillStyle = spark.warm ? "#ffe5ad" : "#d3eeff";
      ctx.beginPath();
      ctx.arc(x, y, spark.size * (.83 + phase * .16), 0, TAU);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  class WinterScene {
    constructor(stage, greeting, giftButton) {
      this.stage = stage;
      this.greeting = greeting;
      this.giftButton = giftButton;
      this.sky = stage.querySelector("#winter-sky");
      this.lights = stage.querySelector("#winter-lights");
      this.skyCtx = this.sky.getContext("2d");
      this.lightsCtx = this.lights.getContext("2d");
      this.treeData = makeFrostTree();
      const treeCanvas = stage.querySelector("#snow-tree");
      try {
        this.tree = createGpuTree(treeCanvas, this.treeData);
      } catch {
        this.tree = null;
      }
      if (!this.tree) {
        this.tree = createCanvasTree(treeCanvas, this.treeData.needles);
      }
      treeCanvas.addEventListener("webglcontextlost", (event) => {
        event.preventDefault();
        this.tree = createCanvasTree(treeCanvas, this.treeData.needles);
        this.resize();
      }, { once: true });

      this.flakes = createFlakes();
      this.sparks = makeSparks();
      this.goldFlare = makeSprite([[0, "#fce7aef4"], [.12, "#ffe3a9b6"], [.30, "#ffca5e60"], [.59, "#daa14e2b"], [1, "#d8a34d00"]]);
      this.iceFlare = makeSprite([[0, "#f2f8ffe8"], [.25, "#b0dbfc84"], [.51, "#8fc1f239"], [1, "#75afff00"]]);
      this.flakeSprite = makeSprite([[0, "#e6f6ffe9"], [.34, "#cbdff6a7"], [.64, "#d9ecff50"], [1, "#b6dafd00"]]);
      this.preference = matchMedia("(prefers-reduced-motion: reduce)");
      this.reduced = this.preference.matches;
      this.snowing = !this.reduced;
      this.time = 0;
      this.playhead = this.reduced ? SHOW_LENGTH : .08;
      this.burstTime = Infinity;
      this.pointer = 0;
      this.lean = 0;
      this.frame = this.frame.bind(this);
      this.frameId = 0;
      this.lastTime = 0;

      this.stage.addEventListener("pointermove", (event) => {
        if (event.pointerType === "mouse" && !this.reduced && this.view) {
          this.pointer = (event.clientX / this.view.width - .5) * .46;
        }
      }, { passive: true });
      this.stage.addEventListener("pointerleave", () => { this.pointer = 0; });
      window.addEventListener("resize", () => this.resize(), { passive: true });
      if (document.fonts) document.fonts.ready.then(() => this.resize());
      document.addEventListener("visibilitychange", () => {
        this.lastTime = 0;
        if (!document.hidden) this.requestFrame();
      });
      const setMotion = (event) => {
        this.reduced = event.matches;
        if (this.reduced) this.playhead = SHOW_LENGTH;
        this.stage.dataset.stage = this.playhead >= SHOW_LENGTH ? "lit" : "lighting";
        this.requestFrame();
      };
      if (this.preference.addEventListener) this.preference.addEventListener("change", setMotion);
      else if (this.preference.addListener) this.preference.addListener(setMotion);
      this.resize();
    }

    resize() {
      const { width, height, top } = this.stage.getBoundingClientRect();
      if (!width || !height) return;
      const nativeRatio = window.devicePixelRatio || 1;
      const ratio = Math.min(nativeRatio, 2, Math.sqrt(1480000 / (width * height)));
      const skyRatio = Math.min(nativeRatio, 2.5, Math.sqrt(3450000 / (width * height)));
      const limit = this.greeting.getBoundingClientRect().top - top;
      const baseY = Math.min(height * .735, limit - Math.max(43, height * .053));
      const unit = Math.max(115, Math.min(height * .534, baseY - 82, 555));
      const spread = Math.min(1, width * .94 / unit);
      this.view = { width, height, ratio, baseY, unit, center: width / 2, spread };

      this.sky.width = Math.round(width * skyRatio);
      this.sky.height = Math.round(height * skyRatio);
      this.lights.width = Math.round(width * ratio);
      this.lights.height = Math.round(height * ratio);
      this.skyCtx.setTransform(skyRatio, 0, 0, skyRatio, 0, 0);
      this.lightsCtx.setTransform(ratio, 0, 0, ratio, 0, 0);
      drawLandscape(this.skyCtx, this.view);
      this.giftLayer = cacheGifts(this.view, this.goldFlare);

      // 粒子画布只覆盖树的位置，避免每帧合成无内容的像素。
      const treeWidth = Math.min(width, Math.ceil(unit * spread * 1.15));
      const treeHeight = Math.min(height, Math.ceil(unit * 1.23));
      const treeTop = Math.max(0, baseY - unit * 1.075);
      const treeRatio = Math.min(nativeRatio, 2.25);
      this.treeView = {
        width: treeWidth, height: treeHeight, center: treeWidth / 2,
        baseY: baseY - treeTop, ratio: treeRatio, unit, spread
      };
      const treeCanvas = this.tree.canvas;
      treeCanvas.style.left = ((width - treeWidth) / 2) + "px";
      treeCanvas.style.top = treeTop + "px";
      treeCanvas.style.width = treeWidth + "px";
      treeCanvas.style.height = treeHeight + "px";
      treeCanvas.width = Math.round(treeWidth * treeRatio);
      treeCanvas.height = Math.round(treeHeight * treeRatio);
      this.tree.resize(this.treeView);

      const gift = gifts[gifts.length - 1];
      const [gx, gy] = giftPoint(this.view, gift, 0, gift.h * .59, 0);
      const diameter = Math.max(48, unit * .167);
      this.giftButton.style.left = gx + "px";
      this.giftButton.style.top = gy + "px";
      this.giftButton.style.width = diameter + "px";
      this.giftButton.style.height = Math.max(48, unit * .135) + "px";
      this.giftButton.classList.add("is-placed");
      this.requestFrame();
    }

    setSnow(value) {
      this.snowing = value;
      this.requestFrame();
    }

    replay() {
      if (this.reduced) return;
      this.playhead = .04;
      this.burstTime = Infinity;
      this.stage.dataset.stage = "lighting";
      this.requestFrame();
    }

    giftBurst() {
      this.burstTime = this.reduced ? Infinity : 0;
      this.requestFrame();
    }

    requestFrame() {
      if (!this.frameId && !document.hidden) {
        this.frameId = requestAnimationFrame(this.frame);
      }
    }

    frame(now) {
      this.frameId = 0;
      if (document.hidden || !this.view) return;
      const elapsed = this.lastTime ? Math.min((now - this.lastTime) / 1000, .07) : 0;
      this.lastTime = now;
      this.time += elapsed;
      this.playhead = Math.min(SHOW_LENGTH, this.playhead + elapsed);
      this.burstTime += elapsed;
      this.lean += (this.pointer - this.lean) * Math.min(1, elapsed * 3.4);

      const motion = this.reduced ? 0 : this.time;
      const angle = .52 + motion * .119 + this.lean;
      const growth = Math.min(1.08, .033 + this.playhead / 4.36);
      const ribbon = 1 - (1 - clamp((this.playhead - 1.22) / 4.18, 0, 1)) ** 1.4;
      const star = ease((this.playhead - 4.90) / .72);
      const stage = this.playhead >= SHOW_LENGTH ? "lit" : "lighting";
      if (this.stage.dataset.stage !== stage) this.stage.dataset.stage = stage;
      this.tree.draw(this.treeView, angle, motion, growth);

      const ctx = this.lightsCtx;
      const view = this.view;
      ctx.clearRect(0, 0, view.width, view.height);
      drawRibbon(ctx, view, angle, ribbon, this.goldFlare, this.iceFlare);
      drawStar(ctx, view, motion, star, this.goldFlare);
      const burst = this.burstTime < 1.12 ? Math.sin(Math.PI * clamp(this.burstTime / 1.12, 0, 1)) : 0;
      if (burst > 0) {
        for (const gift of gifts) drawGiftBox(ctx, view, gift, gift.opens ? burst : 0, this.goldFlare);
      } else {
        const { canvas, x, y, width, height } = this.giftLayer;
        ctx.drawImage(canvas, x, y, width, height);
      }
      if (this.burstTime < 1.12) {
        const gift = gifts[gifts.length - 1];
        const origin = giftPoint(view, gift, 0, gift.h + .012, 0);
        drawSparks(ctx, view, origin, this.sparks, this.burstTime);
      }
      if (this.snowing) drawSnow(ctx, view, this.reduced ? 0 : this.time, this.flakes, this.flakeSprite);

      if (!this.reduced || this.burstTime < 1.12) this.requestFrame();
    }
  }

  window.WinterScene = WinterScene;
})();
