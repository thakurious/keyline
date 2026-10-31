/* @ds-bundle: {"format":4,"namespace":"Keyline","components":[{"name":"Icon"},{"name":"Button"},{"name":"Badge"},{"name":"Panel"},{"name":"ProgressBar"},{"name":"ProgressRing"},{"name":"SegmentedControl"},{"name":"Switch"},{"name":"Slider"},{"name":"Select"},{"name":"StatTile"},{"name":"Sidebar"},{"name":"DeviceChip"},{"name":"Keyboard"},{"name":"NoteLane"},{"name":"PlaySurface"},{"name":"ChordReadout"},{"name":"Judgement"},{"name":"StarRating"},{"name":"MasteryBadge"},{"name":"LevelBar"},{"name":"Streak"},{"name":"AchievementCard"},{"name":"LessonNode"},{"name":"CueCard"},{"name":"MasteryHeatmap"},{"name":"Prose"},{"name":"Callout"},{"name":"TheoryTerm"},{"name":"KeyboardFigure"},{"name":"ChapterRow"},{"name":"QuizCard"},{"name":"ChapterOutline"},{"name":"ChapterPager"}]} */
(function () {
  var React = window.React;
  var h = React.createElement;
  var useState = React.useState;

  function cx() {
    var out = [];
    for (var i = 0; i < arguments.length; i++) if (arguments[i]) out.push(arguments[i]);
    return out.join(' ');
  }
  function assign(target) {
    for (var i = 1; i < arguments.length; i++) {
      var src = arguments[i];
      if (src) for (var k in src) if (Object.prototype.hasOwnProperty.call(src, k)) target[k] = src[k];
    }
    return target;
  }
  function omit(obj, keys) {
    var out = {};
    for (var k in obj) if (Object.prototype.hasOwnProperty.call(obj, k) && keys.indexOf(k) < 0) out[k] = obj[k];
    return out;
  }

  // ---------------------------------------------------------------- music helpers

  var SHARP = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
  var BLACK = { 1: 1, 3: 1, 6: 1, 8: 1, 10: 1 };
  // Black-key centre offset from the boundary of the white keys around it, in white-key widths.
  var BLACK_SHIFT = { 1: -0.08, 3: 0.08, 6: -0.1, 8: 0, 10: 0.1 };
  var ROLE_VAR = { root: '--note-root', third: '--note-third', fifth: '--note-fifth', seventh: '--note-seventh', ext: '--note-ext', melody: '--note-melody' };

  function pc(m) { return ((m % 12) + 12) % 12; }
  function isBlack(m) { return !!BLACK[pc(m)]; }
  // middleC 3 = DAW naming (MIDI 60 is C3: Ableton, Logic, Cubase). 4 = scientific (C4). 5 = FL Studio (C5).
  function noteName(m, middleC) {
    var oct = Math.floor(m / 12) - (middleC === 5 ? 0 : middleC === 4 ? 1 : 2);
    return SHARP[pc(m)] + oct;
  }
  function roleStyle(role) {
    return role && ROLE_VAR[role] ? { '--role': 'var(' + ROLE_VAR[role] + ')' } : null;
  }
  // Positions (in % of the full width) for every key from low to high. low and high should be white keys.
  function keyLayout(low, high) {
    var whites = 0, m;
    for (m = low; m <= high; m++) if (!isBlack(m)) whites++;
    var ww = 100 / whites, bw = ww * 0.6, wi = -1, keys = [];
    for (m = low; m <= high; m++) {
      if (!isBlack(m)) {
        wi++;
        keys.push({ midi: m, black: false, left: wi * ww, width: ww });
      } else {
        var centre = (wi + 1 + BLACK_SHIFT[pc(m)]) * ww;
        keys.push({ midi: m, black: true, left: centre - bw / 2, width: bw });
      }
    }
    return keys;
  }

  // ---------------------------------------------------------------- Icon

  var ICONS = {
    play: [['path', { d: 'M7 5l12 7-12 7z' }]],
    pause: [['path', { d: 'M8 5v14M16 5v14' }]],
    restart: [['path', { d: 'M4 12a8 8 0 1 0 2.4-5.7' }], ['path', { d: 'M4 4v4.5h4.5' }]],
    loop: [['path', { d: 'M17 3l3 3-3 3' }], ['path', { d: 'M4 11V9a3 3 0 0 1 3-3h13' }], ['path', { d: 'M7 21l-3-3 3-3' }], ['path', { d: 'M20 13v2a3 3 0 0 1-3 3H4' }]],
    metronome: [['path', { d: 'M6 21L9.5 3h5L18 21z' }], ['path', { d: 'M12 15l6-8' }], ['path', { d: 'M7.5 15h9' }]],
    sliders: [['path', { d: 'M4 6h9M17 6h3M4 12h3M11 12h9M4 18h11M19 18h1' }], ['circle', { cx: 15, cy: 6, r: 2 }], ['circle', { cx: 9, cy: 12, r: 2 }], ['circle', { cx: 17, cy: 18, r: 2 }]],
    lock: [['rect', { x: 5, y: 11, width: 14, height: 10, rx: 2 }], ['path', { d: 'M8 11V8a4 4 0 0 1 8 0v3' }]],
    check: [['path', { d: 'M5 12.5l4.5 4.5L19 7' }]],
    star: [['path', { d: 'M12 3.5l2.6 5.4 5.9.8-4.3 4.1 1 5.8L12 16.8l-5.2 2.8 1-5.8-4.3-4.1 5.9-.8z' }]],
    flame: [['path', { d: 'M12 3c.8 3.3 5 5.4 5 10a5 5 0 0 1-10 0c0-2.4 1.3-4 2.4-5 .3 1.5 1 2.5 2 3 .2-3 .6-5.4.6-8z' }]],
    trophy: [['path', { d: 'M8 4h8v5a4 4 0 0 1-8 0z' }], ['path', { d: 'M8 6H5a3 3 0 0 0 3 4M16 6h3a3 3 0 0 1-3 4' }], ['path', { d: 'M12 13v4M8 21h8M9.5 17h5' }]],
    piano: [['rect', { x: 3, y: 5, width: 18, height: 14, rx: 2 }], ['path', { d: 'M7.5 19v-5M12 19v-5M16.5 19v-5' }], ['path', { d: 'M6 5v9h3V5M15 5v9h3V5' }]],
    map: [['path', { d: 'M9 4L3 6v14l6-2 6 2 6-2V4l-6 2z' }], ['path', { d: 'M9 4v14M15 6v14' }]],
    target: [['circle', { cx: 12, cy: 12, r: 9 }], ['circle', { cx: 12, cy: 12, r: 5 }], ['circle', { cx: 12, cy: 12, r: 1 }]],
    chart: [['path', { d: 'M4 20V11M10 20V5M16 20v-6M3 20h18' }]],
    home: [['path', { d: 'M4 11l8-6.5 8 6.5v9H14v-6h-4v6H4z' }]],
    ear: [['path', { d: 'M7 10a5 5 0 0 1 10 0c0 3.2-3 4.2-3 7.5a3 3 0 0 1-5.5 1.6' }], ['path', { d: 'M10 10a2 2 0 0 1 4 0c0 1.2-1 1.8-1.6 2.4' }]],
    upload: [['path', { d: 'M12 15V4M7 9l5-5 5 5' }], ['path', { d: 'M5 15v4a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-4' }]],
    midi: [['circle', { cx: 12, cy: 12, r: 9 }], ['circle', { cx: 7.5, cy: 12, r: 0.6 }], ['circle', { cx: 16.5, cy: 12, r: 0.6 }], ['circle', { cx: 9, cy: 8.5, r: 0.6 }], ['circle', { cx: 15, cy: 8.5, r: 0.6 }], ['circle', { cx: 12, cy: 7.5, r: 0.6 }], ['path', { d: 'M10.5 17h3' }]],
    chevronRight: [['path', { d: 'M9 6l6 6-6 6' }]],
    chevronDown: [['path', { d: 'M6 9l6 6 6-6' }]],
    snow: [['path', { d: 'M12 3v18M4.2 7.5l15.6 9M4.2 16.5l15.6-9' }], ['path', { d: 'M9.5 4.5L12 7l2.5-2.5M9.5 19.5L12 17l2.5 2.5' }]],
    note: [['path', { d: 'M9 18V5l11-2v13' }], ['circle', { cx: 6, cy: 18, r: 3 }], ['circle', { cx: 17, cy: 16, r: 3 }]],
    clock: [['circle', { cx: 12, cy: 12, r: 9 }], ['path', { d: 'M12 7v5l3 2' }]],
    layers: [['path', { d: 'M12 3l9 5-9 5-9-5z' }], ['path', { d: 'M3 13l9 5 9-5' }]],
    sparkle: [['path', { d: 'M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5L18 18M6 18l2.5-2.5M15.5 8.5L18 6' }]],
    book: [['path', { d: 'M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z' }], ['path', { d: 'M4 19V5M8 7h7' }]],
    download: [['path', { d: 'M12 4v11M7 10l5 5 5-5' }], ['path', { d: 'M5 20h14' }]],
    volume: [['path', { d: 'M4 9v6h4l5 4V5L8 9z' }], ['path', { d: 'M16.5 9a4 4 0 0 1 0 6M19 6.5a7.5 7.5 0 0 1 0 11' }]]
  };
  var ICON_NAMES = Object.keys(ICONS);

  function Icon(props) {
    var size = props.size || 18;
    var parts = ICONS[props.name] || ICONS.note;
    return h('svg', assign({ className: cx('kl-icon', props.className), width: size, height: size, viewBox: '0 0 24 24', 'aria-hidden': props.label ? null : true, role: props.label ? 'img' : null, 'aria-label': props.label || null }, props.style ? { style: props.style } : null),
      parts.map(function (p, i) { return h(p[0], assign({ key: i }, p[1])); }));
  }

  // ---------------------------------------------------------------- Button

  function Button(props) {
    var variant = props.variant || 'secondary';
    var size = props.size || 'md';
    var iconOnly = props.icon && !props.children;
    var iconSize = size === 'sm' ? 14 : size === 'lg' ? 20 : 16;
    var rest = omit(props, ['variant', 'size', 'icon', 'iconRight', 'className', 'children', 'label']);
    return h('button', assign({ type: 'button' }, rest, {
      className: cx('kl-btn', 'kl-btn-' + variant, size !== 'md' && 'kl-btn-' + size, iconOnly && 'kl-btn-icon', props.className),
      'aria-label': iconOnly ? props.label : rest['aria-label']
    }),
      props.icon ? h(Icon, { name: props.icon, size: iconSize }) : null,
      props.children,
      props.iconRight ? h(Icon, { name: props.iconRight, size: iconSize }) : null);
  }

  // ---------------------------------------------------------------- Badge

  function Badge(props) {
    return h('span', { className: cx('kl-badge', 'kl-badge-' + (props.tone || 'neutral'), props.className) },
      props.icon ? h(Icon, { name: props.icon, size: 12 }) : null, props.children);
  }

  // ---------------------------------------------------------------- Panel

  function Panel(props) {
    var hasHead = props.title || props.eyebrow || props.actions;
    return h('section', { className: cx('kl-panel', props.tone && props.tone !== 'default' && 'kl-panel-' + props.tone, props.className), style: props.style },
      hasHead ? h('header', { className: 'kl-panel-head' },
        h('div', null,
          props.eyebrow ? h('div', { className: 'kl-panel-eyebrow' }, props.eyebrow) : null,
          props.title ? h('h3', { className: 'kl-panel-title' }, props.title) : null),
        props.actions ? h('div', { className: 'kl-panel-actions' }, props.actions) : null) : null,
      props.children);
  }

  // ---------------------------------------------------------------- Progress

  function ProgressBar(props) {
    var max = props.max || 100;
    var pct = Math.max(0, Math.min(100, ((props.value || 0) / max) * 100));
    var showHead = props.label || props.showValue;
    return h('div', { className: cx('kl-progress', props.tone && props.tone !== 'brass' && 'kl-progress-' + props.tone, props.className) },
      showHead ? h('div', { className: 'kl-progress-head' },
        h('span', null, props.label),
        props.showValue ? h('span', { className: 'kl-num' }, props.valueText || Math.round(pct) + '%') : null) : null,
      h('div', { className: 'kl-progress-track', role: 'progressbar', 'aria-valuemin': 0, 'aria-valuemax': max, 'aria-valuenow': props.value || 0, 'aria-label': props.label || null },
        h('div', { className: 'kl-progress-fill', style: { width: pct + '%' } })));
  }

  function ProgressRing(props) {
    var size = props.size || 120, stroke = props.stroke || 8;
    var r = (size - stroke) / 2, c = 2 * Math.PI * r;
    var max = props.max || 100, value = props.value || 0;
    var frac = Math.max(0, Math.min(1, value / max));
    return h('div', { className: cx('kl-ring', frac >= 1 && 'kl-ring-done', props.className), style: { width: size, height: size }, role: 'img', 'aria-label': (props.label || 'Progress') + ': ' + (props.valueText || Math.round(frac * 100) + '%') },
      h('svg', { width: size, height: size, viewBox: '0 0 ' + size + ' ' + size },
        h('circle', { className: 'kl-ring-track', cx: size / 2, cy: size / 2, r: r, strokeWidth: stroke }),
        h('circle', { className: 'kl-ring-fill', cx: size / 2, cy: size / 2, r: r, strokeWidth: stroke, strokeDasharray: c, strokeDashoffset: c * (1 - frac) })),
      h('div', { className: 'kl-ring-center' },
        h('div', { className: 'kl-ring-value' }, props.valueText || Math.round(frac * 100) + '%'),
        props.label ? h('div', { className: 'kl-ring-label' }, props.label) : null));
  }

  // ---------------------------------------------------------------- Inputs

  function useControlled(value, fallback, onChange) {
    var st = useState(fallback);
    var controlled = value !== undefined;
    return [controlled ? value : st[0], function (v) { if (!controlled) st[1](v); if (onChange) onChange(v); }];
  }

  function SegmentedControl(props) {
    var opts = (props.options || []).map(function (o) { return typeof o === 'string' ? { value: o, label: o } : o; });
    var pair = useControlled(props.value, props.defaultValue !== undefined ? props.defaultValue : (opts[0] && opts[0].value), props.onChange);
    return h('div', { className: cx('kl-seg', props.className), role: 'group', 'aria-label': props.label || null },
      opts.map(function (o) {
        return h('button', { key: o.value, type: 'button', className: 'kl-seg-btn', 'aria-pressed': pair[0] === o.value, onClick: function () { pair[1](o.value); } }, o.label);
      }));
  }

  function Switch(props) {
    var pair = useControlled(props.checked, !!props.defaultChecked, props.onChange);
    return h('button', { type: 'button', role: 'switch', id: props.id, className: cx('kl-switch', props.className), 'aria-checked': !!pair[0], onClick: function () { pair[1](!pair[0]); } },
      h('span', { className: 'kl-switch-track' }, h('span', { className: 'kl-switch-thumb' })),
      props.label ? h('span', null, props.label) : null);
  }

  function Slider(props) {
    var min = props.min != null ? props.min : 0, max = props.max != null ? props.max : 100;
    var pair = useControlled(props.value, props.defaultValue != null ? props.defaultValue : min, props.onChange);
    var pct = ((pair[0] - min) / (max - min)) * 100;
    var fmt = props.format || function (v) { return String(v); };
    return h('div', { className: cx('kl-field', props.className) },
      h('div', { className: 'kl-field-head' },
        h('label', { className: 'kl-field-label', htmlFor: props.id }, props.label),
        h('span', { className: 'kl-field-value' }, fmt(pair[0]))),
      h('input', { id: props.id, type: 'range', className: 'kl-slider', min: min, max: max, step: props.step || 1, value: pair[0], style: { '--pct': pct + '%' }, onChange: function (e) { pair[1](Number(e.target.value)); } }),
      props.ticks ? h('div', { className: 'kl-slider-ticks' }, props.ticks.map(function (t) { return h('span', { key: t }, t); })) : null);
  }

  function Select(props) {
    var opts = (props.options || []).map(function (o) { return typeof o === 'string' ? { value: o, label: o } : o; });
    var pair = useControlled(props.value, props.defaultValue !== undefined ? props.defaultValue : (opts[0] && opts[0].value), props.onChange);
    return h('div', { className: cx('kl-field', props.className) },
      props.label ? h('label', { className: 'kl-field-label', htmlFor: props.id }, props.label) : null,
      h('div', { className: 'kl-select-wrap' },
        h('select', { id: props.id, className: 'kl-select', value: pair[0], onChange: function (e) { pair[1](e.target.value); } },
          opts.map(function (o) { return h('option', { key: o.value, value: o.value }, o.label); })),
        h(Icon, { name: 'chevronDown', size: 16 })));
  }

  // ---------------------------------------------------------------- StatTile

  function Sparkline(props) {
    var d = props.data || [];
    if (d.length < 2) return null;
    var min = Math.min.apply(null, d), max = Math.max.apply(null, d), span = max - min || 1;
    var pts = d.map(function (v, i) { return [(i / (d.length - 1)) * 100, 30 - ((v - min) / span) * 26]; });
    var line = pts.map(function (p) { return p[0].toFixed(2) + ',' + p[1].toFixed(2); }).join(' ');
    return h('svg', { className: 'kl-spark', viewBox: '0 0 100 32', preserveAspectRatio: 'none', 'aria-hidden': true },
      h('polygon', { className: 'kl-spark-area', points: '0,32 ' + line + ' 100,32' }),
      h('polyline', { className: 'kl-spark-line', points: line }));
  }

  function StatTile(props) {
    var up = props.delta && String(props.delta).charAt(0) !== '-';
    return h('div', { className: cx('kl-stat', props.className) },
      h('div', { className: 'kl-stat-label' }, props.label),
      h('div', { className: 'kl-stat-row' },
        h('div', { className: 'kl-stat-value' }, props.value, props.unit ? h('span', { className: 'kl-stat-unit' }, props.unit) : null),
        props.delta ? h('span', { className: cx('kl-stat-delta', up ? 'is-up' : 'is-down') }, props.delta) : null),
      props.trend ? h(Sparkline, { data: props.trend }) : null);
  }

  // ---------------------------------------------------------------- Brand mark + Sidebar

  // The mark: two ivory keys and one ebony key standing on a brass line.
  function Mark(props) {
    var s = props.size || 26;
    return h('svg', { className: 'kl-mark', width: s, height: s, viewBox: '0 0 26 26', 'aria-hidden': true },
      h('rect', { className: 'kl-mark-ivory', x: 3, y: 3, width: 9.5, height: 17, rx: 1.5 }),
      h('rect', { className: 'kl-mark-ivory', x: 13.5, y: 3, width: 9.5, height: 17, rx: 1.5 }),
      h('rect', { className: 'kl-mark-ebony', x: 9.5, y: 3, width: 7, height: 10.5, rx: 1 }),
      h('rect', { className: 'kl-mark-brass', x: 3, y: 21.5, width: 20, height: 2, rx: 1 }));
  }

  function Sidebar(props) {
    var pair = useControlled(props.active, props.defaultActive || (props.items && props.items[0] && props.items[0].id), props.onSelect);
    var groups = [], byName = {};
    (props.items || []).forEach(function (it) {
      var g = it.group || '';
      if (!byName[g]) { byName[g] = []; groups.push(g); }
      byName[g].push(it);
    });
    return h('nav', { className: cx('kl-side', props.className), 'aria-label': 'Main' },
      h('div', { className: 'kl-side-brand' }, h(Mark, null), h('span', { className: 'kl-wordmark' }, 'Keyline')),
      h('div', { className: 'kl-side-nav' },
        groups.map(function (g) {
          return h(React.Fragment, { key: g || '_' },
            g ? h('div', { className: 'kl-side-group' }, g) : null,
            byName[g].map(function (it) {
              return h('button', { key: it.id, type: 'button', className: 'kl-nav', 'aria-current': pair[0] === it.id ? 'page' : null, onClick: function () { pair[1](it.id); } },
                h(Icon, { name: it.icon, size: 18 }),
                h('span', { className: 'kl-nav-label' }, it.label),
                it.count ? h('span', { className: 'kl-nav-count' }, it.count) : null);
            }));
        })),
      props.footer ? h('div', { className: 'kl-side-foot' }, props.footer) : null);
  }

  // ---------------------------------------------------------------- DeviceChip

  function DeviceChip(props) {
    var on = props.connected !== false;
    var meta = [];
    if (on && props.keys) meta.push(props.keys + ' keys');
    if (on && props.octave) meta.push('Oct ' + (props.octave > 0 ? '+' : '') + props.octave);
    return h('span', { className: cx('kl-device', !on && 'is-off', props.className), role: 'status' },
      h('span', { className: 'kl-device-dot', 'aria-hidden': true }),
      on ? (props.name || 'MIDI keyboard') : 'No keyboard connected',
      meta.length ? h('span', { className: 'kl-device-meta' }, meta.join(' · ')) : null);
  }

  // ---------------------------------------------------------------- Keyboard

  function Keyboard(props) {
    var low = props.low != null ? props.low : 48, high = props.high != null ? props.high : 72;
    var keys = props.keys || {}, labels = props.labels || 'c', middleC = props.middleC || 3;
    var playable = props.playable;
    var layout = keyLayout(low, high);
    return h('div', { className: cx('kl-kb', props.className), style: { height: props.height || 132 }, role: 'img', 'aria-label': props.ariaLabel || ('Keyboard ' + noteName(low, middleC) + ' to ' + noteName(high, middleC)) },
      h('div', { className: 'kl-kb-keys' },
        layout.map(function (k) {
          var st = keys[k.midi] || {};
          var showLabel = st.label != null || labels === 'all' || (labels === 'c' && pc(k.midi) === 0) || (labels === 'active' && (st.role || st.status));
          var out = playable && (k.midi < playable[0] || k.midi > playable[1]);
          return h('div', {
            key: k.midi,
            className: cx('kl-key', k.black ? 'kl-black' : 'kl-white', st.status ? 'is-' + st.status : (st.role && 'is-lit'), out && 'is-out'),
            style: assign({ left: k.left + '%', width: k.width + '%' }, roleStyle(st.role))
          },
            st.finger ? h('span', { className: 'kl-finger' }, st.finger) : null,
            showLabel ? h('span', { className: 'kl-key-label' }, st.label != null ? st.label : noteName(k.midi, middleC)) : null);
        })));
  }

  // ---------------------------------------------------------------- NoteLane

  function NoteLane(props) {
    var low = props.low != null ? props.low : 48, high = props.high != null ? props.high : 72;
    var height = props.height || 300, ppb = props.pxPerBeat || 60, at = props.at || 0;
    var beatsPerBar = props.beatsPerBar || 4;
    var layout = keyLayout(low, high), byMidi = {};
    layout.forEach(function (k) { byMidi[k.midi] = k; });
    var visible = height / ppb, lines = [];
    for (var b = Math.ceil(at); b <= at + visible; b++) {
      lines.push(h('div', { key: 'g' + b, className: cx('kl-grid', b % beatsPerBar === 0 && 'is-bar'), style: { bottom: (b - at) * ppb } },
        b % beatsPerBar === 0 && props.showBars !== false ? h('span', { className: 'kl-grid-num' }, b / beatsPerBar + 1) : null));
    }
    return h('div', { className: cx('kl-lane', props.className), style: { height: height } },
      layout.map(function (k) {
        return h('div', { key: 'c' + k.midi, className: cx('kl-lane-col', k.black ? 'is-black' : pc(k.midi) === 0 && 'is-c'), style: { left: k.left + '%', width: k.width + '%' } });
      }),
      lines,
      (props.notes || []).map(function (n, i) {
        var k = byMidi[n.midi];
        if (!k) return null;
        var bottom = (n.start - at) * ppb, hgt = n.dur * ppb;
        if (bottom > height || bottom + hgt < 0) return null;
        return h('div', {
          key: i,
          className: cx('kl-note', n.state && n.state !== 'upcoming' && 'is-' + n.state),
          style: assign({ left: 'calc(' + k.left + '% + 2px)', width: 'calc(' + k.width + '% - 4px)', bottom: bottom, height: Math.max(hgt - 2, 6) }, roleStyle(n.role))
        }, n.label != null && hgt >= 18 ? h('span', { className: 'kl-note-label' }, n.label) : null);
      }),
      props.hitLine !== false ? h('div', { className: 'kl-hitline' }) : null);
  }

  // ---------------------------------------------------------------- PlaySurface

  function PlaySurface(props) {
    return h('div', { className: cx('kl-play', props.className) },
      props.hud ? h('div', { className: 'kl-play-hud' }, props.hud) : null,
      h(NoteLane, { low: props.low, high: props.high, notes: props.notes, at: props.at, height: props.laneHeight || 320, pxPerBeat: props.pxPerBeat, beatsPerBar: props.beatsPerBar }),
      h(Keyboard, { low: props.low, high: props.high, keys: props.keys, labels: props.labels, middleC: props.middleC, height: props.keyboardHeight || 132, playable: props.playable }));
  }

  // ---------------------------------------------------------------- ChordReadout

  function ChordReadout(props) {
    return h('div', { className: cx('kl-chord', props.className) },
      h('div', { className: 'kl-chord-top' },
        h('span', { className: 'kl-chord-name' }, props.name),
        props.numeral ? h('span', { className: 'kl-chord-numeral' }, props.numeral) : null,
        props.keyName ? h('span', { className: 'kl-chord-key' }, 'in ' + props.keyName) : null),
      props.notes ? h('div', { className: 'kl-chord-notes' },
        props.notes.map(function (n, i) {
          return h('span', { key: i, className: 'kl-chip', style: roleStyle(n.role) }, h('span', { className: 'kl-chip-deg' }, n.degree), n.name);
        })) : null,
      props.mood ? h('div', { className: 'kl-chord-mood' }, props.mood) : null);
  }

  // ---------------------------------------------------------------- Judgement

  var JUDGE_WORD = { perfect: 'Perfect', good: 'Good', early: 'Early', late: 'Late', soft: 'Too soft', hard: 'Too hard', miss: 'Missed', wrong: 'Wrong note' };
  function Judgement(props) {
    var g = props.grade || 'perfect';
    return h('div', { className: cx('kl-judge', 'kl-judge-' + g, props.className), role: 'status', 'aria-live': 'polite' },
      h('span', { className: 'kl-judge-word' }, props.word || JUDGE_WORD[g]),
      props.detail ? h('span', { className: 'kl-judge-detail' }, props.detail) : null);
  }

  // ---------------------------------------------------------------- StarRating

  function StarRating(props) {
    var max = props.max || 3, n = props.stars || 0, size = props.size || 16;
    var stars = [];
    for (var i = 0; i < max; i++) {
      stars.push(h('svg', { key: i, width: size, height: size, viewBox: '0 0 24 24', 'aria-hidden': true },
        h('path', { className: cx('kl-star', i < n && 'is-on'), d: ICONS.star[0][1].d })));
    }
    return h('span', { className: cx('kl-stars', props.className), role: 'img', 'aria-label': n + ' of ' + max + ' stars' }, stars);
  }

  // ---------------------------------------------------------------- MasteryBadge

  var TIER_LABEL = { none: 'Not started', bronze: 'Bronze', silver: 'Silver', gold: 'Gold', platinum: 'Platinum' };
  function MasteryBadge(props) {
    var t = props.tier || 'none';
    return h('span', { className: cx('kl-tier', 'kl-tier-' + t, props.className) },
      h('span', { className: 'kl-tier-medal', 'aria-hidden': true }),
      props.label || TIER_LABEL[t]);
  }

  // ---------------------------------------------------------------- LevelBar

  function fmtNum(n) { return Number(n).toLocaleString('en-US'); }
  function LevelBar(props) {
    return h('div', { className: cx('kl-level', props.className) },
      h('div', { className: 'kl-level-num', 'aria-label': 'Level ' + props.level }, props.level),
      h('div', { className: 'kl-level-body' },
        h('div', { className: 'kl-level-rank' }, props.rank),
        h(ProgressBar, { value: props.xp, max: props.next, label: null }),
        h('div', { className: 'kl-level-meta' },
          h('span', null, fmtNum(props.xp) + ' / ' + fmtNum(props.next) + ' XP'),
          props.nextRank ? h('span', null, 'Next: ' + props.nextRank) : null)));
  }

  // ---------------------------------------------------------------- Streak

  var DAY_LETTERS = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];
  function Streak(props) {
    var week = props.week || [];
    return h('div', { className: cx('kl-streak', props.className) },
      h(Icon, { name: 'flame', size: 34, className: 'kl-streak-flame' }),
      h('div', null,
        h('div', { style: { display: 'flex', alignItems: 'baseline', gap: 8 } },
          h('span', { className: 'kl-streak-num' }, props.days),
          h('span', { className: 'kl-streak-label' }, (props.days === 1 ? 'day' : 'days') + ' in a row' + (props.best ? ' · best ' + props.best : ''))),
        week.length ? h('div', { className: 'kl-week' },
          week.map(function (d, i) {
            return h('div', { key: i, className: cx('kl-day', d === 'done' && 'is-done', d === 'frozen' && 'is-frozen', d === 'today' && 'is-today') },
              h('span', { className: 'kl-day-box', title: d }), DAY_LETTERS[i]);
          })) : null));
  }

  // ---------------------------------------------------------------- AchievementCard

  function AchievementCard(props) {
    var locked = !props.unlocked;
    return h('div', { className: cx('kl-ach', 'kl-ach-' + (props.tier || 'gold'), locked && 'is-locked', props.className) },
      h('div', { className: 'kl-ach-medal' }, h(Icon, { name: locked && !props.progress ? 'lock' : (props.icon || 'trophy'), size: 22 })),
      h('div', { className: 'kl-ach-body' },
        h('div', { className: 'kl-ach-title' }, props.title),
        h('div', { className: 'kl-ach-desc' }, props.description),
        locked && props.progress ? h(ProgressBar, { value: props.progress[0], max: props.progress[1], showValue: true, valueText: props.progress[0] + ' / ' + props.progress[1], tone: 'sky' }) : null),
      !locked && props.date ? h('span', { className: 'kl-badge kl-badge-neutral' }, props.date) : null);
  }

  // ---------------------------------------------------------------- LessonNode

  var LESSON_GLYPH = { locked: 'lock', hardware: 'piano', available: 'play', current: 'play', complete: 'check', mastered: 'star' };
  function LessonNode(props) {
    var state = props.state || 'available';
    var disabled = state === 'locked' || state === 'hardware';
    var kindBadge = props.kind === 'cue' ? h(Badge, { tone: 'brass', icon: 'sparkle' }, 'Cue') : props.kind === 'review' ? h(Badge, { tone: 'sky', icon: 'restart' }, 'Review') : props.kind === 'reading' ? h(Badge, { tone: 'neutral', icon: 'book' }, 'Read first') : null;
    return h('button', { type: 'button', disabled: disabled, onClick: props.onClick, className: cx('kl-lesson', 'is-' + state, props.kind === 'cue' && 'is-cue', props.className) },
      h('span', { className: 'kl-lesson-glyph', 'aria-hidden': true }, h(Icon, { name: LESSON_GLYPH[state], size: 16 })),
      h('span', { className: 'kl-lesson-body' },
        h('span', { className: 'kl-lesson-title' }, props.title),
        h('span', { className: 'kl-lesson-meta' },
          props.number ? h('span', { className: 'kl-lesson-num' }, props.number) : null,
          kindBadge,
          props.minutes ? h('span', null, props.minutes + ' min') : null,
          props.detail ? h('span', null, props.detail) : null,
          state === 'hardware' && props.requires ? h(Badge, { tone: 'warning', icon: 'piano' }, 'Needs ' + props.requires + '+ keys') : null,
          state === 'locked' && props.requires ? h('span', null, 'Unlocks after ' + props.requires) : null)),
      h('span', { className: 'kl-lesson-side' },
        state === 'complete' || state === 'mastered' ? h(StarRating, { stars: props.stars || 0 }) : null,
        state === 'current' ? h(Badge, { tone: 'sky' }, 'Up next') : null,
        !disabled ? h(Icon, { name: 'chevronRight', size: 16, style: { color: 'var(--ink-faint)' } }) : null));
  }

  // ---------------------------------------------------------------- CueCard

  function CueCard(props) {
    var strips = props.strips || [['root', 70], ['third', 110], ['fifth', 54], ['melody', 140], ['seventh', 88]];
    return h('article', { className: cx('kl-cue', props.className) },
      h('div', { className: 'kl-cue-scene' },
        h('div', { className: 'kl-cue-strips', 'aria-hidden': true },
          strips.map(function (s, i) { return h('span', { key: i, className: 'kl-cue-strip', style: assign({ height: s[1], background: 'var(--role)', marginBottom: (i % 2) * 18 }, roleStyle(s[0])) }); })),
        h('div', { className: 'kl-cue-eyebrow' }, props.eyebrow || 'Cue'),
        h('h3', { className: 'kl-cue-title' }, props.title),
        props.scene ? h('p', { className: 'kl-cue-desc', style: { margin: 0 } }, props.scene) : null,
        h('div', { className: 'kl-cue-meta' }, (props.tags || []).map(function (t, i) { return h(Badge, { key: i, tone: 'neutral' }, t); }))),
      h('div', { className: 'kl-cue-body' },
        h('div', null,
          (props.passes || []).map(function (p, i) {
            return h('div', { key: i, className: cx('kl-pass', p.status && 'is-' + p.status) },
              h('span', { className: 'kl-pass-n' }, p.status === 'done' ? h(Icon, { name: 'check', size: 14 }) : i + 1),
              h('div', null, h('div', { className: 'kl-pass-name' }, p.name), p.instrument ? h('div', { className: 'kl-pass-inst' }, p.instrument) : null),
              p.status === 'done' && p.stars != null ? h(StarRating, { stars: p.stars, size: 14 }) : p.status === 'current' ? h(Badge, { tone: 'sky' }, 'Now') : null);
          })),
        h('div', { className: 'kl-cue-foot' },
          props.reward ? h('div', { className: 'kl-cue-reward' }, h(Icon, { name: 'trophy', size: 16 }), h('span', null, h('strong', null, props.reward))) : h('span'),
          h(Button, { variant: 'primary', icon: 'play', onClick: props.onStart }, props.action || 'Score this cue'))));
  }

  // ---------------------------------------------------------------- MasteryHeatmap

  function tierOf(v) { return v == null || v <= 0 ? 'none' : v < 0.5 ? 'bronze' : v < 0.8 ? 'silver' : v < 1 ? 'gold' : 'platinum'; }
  function MasteryHeatmap(props) {
    var rows = props.rows || [], cols = props.cols || [], values = props.values || [];
    var cells = [h('span', { key: 'corner' })];
    cols.forEach(function (c) { cells.push(h('span', { key: 'h' + c, className: 'kl-heat-col' }, c)); });
    rows.forEach(function (r, ri) {
      cells.push(h('span', { key: 'r' + r, className: 'kl-heat-row' }, r));
      cols.forEach(function (c, ci) {
        var v = values[ri] ? values[ri][ci] : 0, t = tierOf(v);
        var mix = Math.round(18 + Math.min(1, v || 0) * 82);
        cells.push(h('span', { key: r + c, className: cx('kl-heat-cell', 'is-' + t), title: r + ' ' + c + ': ' + TIER_LABEL[t], style: t === 'none' ? null : { background: 'color-mix(in oklab, var(--brass) ' + mix + '%, var(--stage-200))' } }));
      });
    });
    var legend = ['none', 'bronze', 'silver', 'gold', 'platinum'];
    var legendMix = { bronze: 40, silver: 70, gold: 92, platinum: 100 };
    return h('div', { className: props.className },
      h('div', { className: 'kl-heat', style: { gridTemplateColumns: 'auto repeat(' + cols.length + ', minmax(22px, 1fr))' } }, cells),
      props.legend !== false ? h('div', { className: 'kl-heat-legend' },
        legend.map(function (t) {
          return h(React.Fragment, { key: t },
            h('span', { className: cx('kl-heat-cell', 'is-' + t), style: t === 'none' ? null : { background: 'color-mix(in oklab, var(--brass) ' + legendMix[t] + '%, var(--stage-200))' } }),
            h('span', { style: { marginRight: 8 } }, TIER_LABEL[t]));
        })) : null);
  }

  // ---------------------------------------------------------------- Theory reading: Prose

  function Prose(props) {
    return h('article', { className: cx('kl-prose', props.className) }, props.children);
  }

  // ---------------------------------------------------------------- Callout

  // Maps the vault's callouts: abstract = summary, tip "At the keyboard" = keys, info "In the score" = orchestra,
  // info- "Builds on" = prereq, warning- "Mentions things that come later" = later.
  var CALLOUT = {
    summary: { icon: 'sparkle', title: 'Where we\'re going' },
    keys: { icon: 'piano', title: 'At the keyboard' },
    orchestra: { icon: 'layers', title: 'In the orchestra' },
    warning: { icon: 'lock', title: 'Watch out' },
    example: { icon: 'note', title: 'Example' },
    prereq: { icon: 'book', title: 'Builds on', collapsible: true },
    later: { icon: 'chevronRight', title: 'Mentions things that come later', collapsible: true }
  };
  function Callout(props) {
    var kind = props.kind || 'summary', def = CALLOUT[kind] || CALLOUT.summary;
    var collapsible = props.collapsible != null ? props.collapsible : !!def.collapsible;
    var st = useState(props.defaultOpen != null ? props.defaultOpen : !collapsible);
    var open = !collapsible || st[0];
    return h('aside', { className: cx('kl-callout', 'kl-callout-' + kind, collapsible && 'is-collapsible', open && 'is-open', props.className) },
      h(collapsible ? 'button' : 'div', { className: 'kl-callout-head', type: collapsible ? 'button' : undefined, 'aria-expanded': collapsible ? open : undefined, onClick: collapsible ? function () { st[1](!open); } : undefined },
        h(Icon, { name: def.icon, size: 16 }),
        h('span', { className: 'kl-callout-title' }, props.title || def.title),
        collapsible ? h(Icon, { name: 'chevronDown', size: 16, className: 'kl-callout-caret' }) : null),
      open ? h('div', { className: 'kl-callout-body' }, props.children) : null);
  }

  // ---------------------------------------------------------------- TheoryTerm

  // An inline symbol (Dm7, ii7, vii°, sus4) that explains itself on hover or focus, anywhere in the app.
  function TheoryTerm(props) {
    var st = useState(!!props.defaultOpen);
    var open = st[0];
    return h('span', { className: cx('kl-term', open && 'is-open', props.className), onMouseEnter: function () { st[1](true); }, onMouseLeave: function () { st[1](!!props.defaultOpen); } },
      h('button', { type: 'button', className: 'kl-term-token', 'aria-expanded': open, onFocus: function () { st[1](true); }, onBlur: function () { st[1](!!props.defaultOpen); } }, props.children || props.term),
      open ? h('span', { className: 'kl-term-pop', role: 'tooltip' },
        h('span', { className: 'kl-term-head' },
          h('span', { className: 'kl-term-name' }, props.term),
          props.reads ? h('span', { className: 'kl-term-reads' }, '“' + props.reads + '”') : null),
        h('span', { className: 'kl-term-def' }, props.definition),
        props.keys ? h(Keyboard, { low: props.low != null ? props.low : 60, high: props.high != null ? props.high : 76, keys: props.keys, labels: 'active', height: 64 }) : null,
        props.chapter ? h('span', { className: 'kl-term-link' }, h(Icon, { name: 'book', size: 14 }), props.chapter) : null) : null);
  }

  // ---------------------------------------------------------------- KeyboardFigure

  // A live diagram that replaces the vault's static keyboard images: it can be heard and played along with.
  function KeyboardFigure(props) {
    return h('figure', { className: cx('kl-figure', props.className) },
      props.title || props.numeral ? h('div', { className: 'kl-figure-head' },
        h('div', null,
          props.title ? h('div', { className: 'kl-figure-title' }, props.title) : null,
          props.numeral ? h('div', { className: 'kl-chord-numeral' }, props.numeral) : null),
        h('div', { className: 'kl-figure-actions' },
          props.listening ? h(Badge, { tone: 'sky', icon: 'piano' }, 'Play it on your keyboard') : null,
          h(Button, { size: 'sm', variant: 'secondary', icon: 'volume' }, 'Hear it'))) : null,
      h(Keyboard, { low: props.low, high: props.high, keys: props.keys, labels: props.labels || 'active', height: props.height || 110, middleC: props.middleC }),
      props.caption ? h('figcaption', { className: 'kl-figure-cap' }, props.caption) : null);
  }

  // ---------------------------------------------------------------- ChapterRow

  var CHAPTER_GLYPH = { unread: 'book', reading: 'book', read: 'check', passed: 'star', locked: 'lock' };
  function ChapterRow(props) {
    var state = props.state || 'unread';
    return h('button', { type: 'button', disabled: state === 'locked', onClick: props.onClick, className: cx('kl-chapter', 'is-' + state, props.className) },
      h('span', { className: 'kl-chapter-num' }, props.number),
      h('span', { className: 'kl-lesson-body' },
        h('span', { className: 'kl-lesson-title' }, props.title),
        props.summary ? h('span', { className: 'kl-chapter-sum' }, props.summary) : null,
        h('span', { className: 'kl-lesson-meta' },
          props.minutes ? h('span', null, h(Icon, { name: 'clock', size: 12 }), ' ' + props.minutes + ' min read') : null,
          props.quiz ? h('span', null, props.quiz + ' check questions') : null,
          props.unlocks ? h(Badge, { tone: 'brass' }, 'Unlocks ' + props.unlocks) : null)),
      h('span', { className: 'kl-lesson-side' },
        state === 'reading' && props.progress != null ? h('span', { style: { width: 72 } }, h(ProgressBar, { value: props.progress, tone: 'sky' })) : null,
        h('span', { className: 'kl-chapter-glyph', 'aria-label': state }, h(Icon, { name: CHAPTER_GLYPH[state], size: 16 }))));
  }

  // ---------------------------------------------------------------- QuizCard

  function QuizCard(props) {
    var st = useState(props.selected != null ? props.selected : null);
    var sel = st[0], answered = sel != null;
    return h('div', { className: cx('kl-quiz', props.className) },
      h('div', { className: 'kl-quiz-head' },
        h('span', { className: 'kl-panel-eyebrow' }, props.eyebrow || 'Check'),
        props.count ? h('span', { className: 'kl-num', style: { fontSize: 12, color: 'var(--ink-muted)' } }, props.count) : null),
      h('div', { className: 'kl-quiz-q' }, props.question),
      props.mode === 'play' ? h('div', { className: 'kl-quiz-play' }, h(Icon, { name: 'piano', size: 18 }), h('span', null, props.playPrompt || 'Play your answer on the keyboard')) :
      h('div', { className: 'kl-quiz-opts', role: 'radiogroup' },
        (props.options || []).map(function (o, i) {
          var isSel = sel === i, isRight = i === props.answer;
          var state = answered ? (isRight ? 'is-right' : isSel ? 'is-wrong' : 'is-dim') : '';
          return h('button', { key: i, type: 'button', role: 'radio', 'aria-checked': isSel, disabled: answered, className: cx('kl-quiz-opt', state), onClick: function () { st[1](i); } },
            h('span', { className: 'kl-quiz-key' }, String.fromCharCode(65 + i)), h('span', null, o),
            answered && isRight ? h(Icon, { name: 'check', size: 16 }) : null);
        })),
      answered && props.explanation ? h('div', { className: cx('kl-quiz-exp', sel === props.answer ? 'is-right' : 'is-wrong') },
        h('strong', null, sel === props.answer ? 'Correct. ' : 'Not quite. '), props.explanation) : null);
  }

  // ---------------------------------------------------------------- ChapterOutline + ChapterPager

  function ChapterOutline(props) {
    return h('nav', { className: cx('kl-outline', props.className), 'aria-label': 'On this page' },
      h('div', { className: 'kl-panel-eyebrow' }, props.title || 'On this page'),
      (props.sections || []).map(function (s, i) {
        return h('a', { key: i, href: '#' + (s.id || i), className: cx('kl-outline-item', props.current === i && 'is-current', s.done && 'is-done') }, s.label);
      }),
      props.progress != null ? h(ProgressBar, { value: props.progress, tone: 'sky', label: 'Read', showValue: true }) : null);
  }

  function ChapterPager(props) {
    return h('div', { className: cx('kl-pager', props.className) },
      props.prev ? h('button', { type: 'button', className: 'kl-pager-btn', onClick: props.onPrev },
        h('span', { className: 'kl-panel-eyebrow' }, 'Previous'), h('span', { className: 'kl-pager-title' }, props.prev)) : h('span'),
      props.next ? h('button', { type: 'button', className: 'kl-pager-btn is-next', onClick: props.onNext },
        h('span', { className: 'kl-panel-eyebrow' }, 'Next'), h('span', { className: 'kl-pager-title' }, props.next)) : null);
  }

  var api = {
    Icon: Icon, Button: Button, Badge: Badge, Panel: Panel, ProgressBar: ProgressBar, ProgressRing: ProgressRing,
    SegmentedControl: SegmentedControl, Switch: Switch, Slider: Slider, Select: Select, StatTile: StatTile,
    Sidebar: Sidebar, DeviceChip: DeviceChip, Keyboard: Keyboard, NoteLane: NoteLane, PlaySurface: PlaySurface,
    ChordReadout: ChordReadout, Judgement: Judgement, StarRating: StarRating, MasteryBadge: MasteryBadge,
    LevelBar: LevelBar, Streak: Streak, AchievementCard: AchievementCard, LessonNode: LessonNode, CueCard: CueCard,
    MasteryHeatmap: MasteryHeatmap, Mark: Mark,
    Prose: Prose, Callout: Callout, TheoryTerm: TheoryTerm, KeyboardFigure: KeyboardFigure, ChapterRow: ChapterRow,
    QuizCard: QuizCard, ChapterOutline: ChapterOutline, ChapterPager: ChapterPager,
    util: { noteName: noteName, isBlack: isBlack, keyLayout: keyLayout, ICON_NAMES: ICON_NAMES }
  };
  window.Keyline = assign(window.Keyline || {}, api);
})();
