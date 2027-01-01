/* ============================================================
   chris@munn — PowerShell portfolio shell, theme, effects.
   Vanilla JS. No dependencies, no network calls at runtime.
   ============================================================ */
(function () {
  'use strict';

  var root = document.documentElement;
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  var srStatus = document.getElementById('sr-status');

  function announce(message) {
    if (srStatus) srStatus.textContent = message;
  }

  /* ---------- theme ---------- */

  var themeBtn = document.getElementById('theme-toggle');

  function paintTheme() {
    var dark = root.dataset.theme === 'dark';
    var label = document.getElementById('theme-label');
    var hint = document.getElementById('theme-hint');
    var action = dark ? 'switch to light theme' : 'switch to dark theme';
    if (label) label.textContent = 'theme: ' + root.dataset.theme;
    if (hint) hint.textContent = '\u2014 ' + action;
    if (themeBtn) themeBtn.title = dark ? 'Switch to light theme' : 'Switch to dark theme';
    var meta = document.getElementById('theme-color');
    if (meta) meta.setAttribute('content', dark ? '#070a0f' : '#f5f5ee');
  }

  function setTheme(next) {
    root.dataset.theme = next;
    try { localStorage.setItem('theme', next); } catch (e) { /* private mode */ }
    paintTheme();
  }

  if (themeBtn) {
    themeBtn.addEventListener('click', function () {
      setTheme(root.dataset.theme === 'dark' ? 'light' : 'dark');
    });
    paintTheme();
  }

  /* ---------- portfolio data (from the CV) ---------- */

  var EXAM_MIN = {
    'AZ-900': 45, 'AB-900': 60, 'SC-900': 45, 'AI-901': 45,
    'AZ-104': 100, 'AZ-802': 120, 'SC-200': 100, 'SC-300': 100,
    'MD-102': 100, 'AZ-305': 120, 'DP-900': 45, 'AI-200': 120,
    'SC-500': 120, 'DP-700': 100, 'AB-650': 100, 'DP-600': 100,
    'SC-100': 120, 'AZ-401': null
  };

  var BUILDING = [
    { Code: 'DP-900', Exam: 'Microsoft Azure Data Fundamentals', Level: 'Fundamentals' },
    { Code: 'AI-200', Exam: 'Developing AI Cloud Solutions on Azure', Level: 'Associate' },
    { Code: 'SC-500', Exam: 'Implementing End-to-End Security Controls for Cloud and AI Workloads', Level: 'Associate' },
    { Code: 'DP-700', Exam: 'Implementing Data Engineering Solutions Using Microsoft Fabric', Level: 'Associate' },
    { Code: 'AB-650', Exam: 'Administering Microsoft 365 and AI Services', Level: 'Associate' },
    { Code: 'DP-600', Exam: 'Implementing Analytics Solutions Using Microsoft Fabric', Level: 'Associate' },
    { Code: 'SC-100', Exam: 'Microsoft Cybersecurity Architect', Level: 'Expert' },
    { Code: 'AZ-401', Exam: 'Designing and Implementing Microsoft Agentic DevOps Solutions', Level: 'Expert' }
  ];

  function levelFromNode(node) {
    if (!node) return '';
    if (node.classList.contains('exp')) return 'Expert';
    if (node.classList.contains('assoc')) return 'Associate';
    return 'Fundamentals';
  }

  /* The live exam list in index.html is the single source of truth for code,
     name, level and link; the terminal reads it instead of duplicating it. */
  function liveExamsFromDocument() {
    var rows = [];
    Array.prototype.forEach.call(document.querySelectorAll('.exam-list a'), function (link) {
      var code = link.querySelector('.code');
      var name = link.querySelector('.name');
      if (!code || !name) return;
      var id = code.textContent.trim();
      rows.push({
        Code: id,
        Exam: name.textContent.replace(/\s+/g, ' ').trim(),
        Level: levelFromNode(link.querySelector('.lvl')),
        Min: EXAM_MIN[id] == null ? null : EXAM_MIN[id],
        Status: 'Live',
        Url: link.href
      });
    });
    return rows;
  }

  var EXAMS = liveExamsFromDocument().concat(BUILDING.map(function (exam) {
    return {
      Code: exam.Code,
      Exam: exam.Exam,
      Level: exam.Level,
      Min: EXAM_MIN[exam.Code] == null ? null : EXAM_MIN[exam.Code],
      Status: 'Building',
      Url: ''
    };
  }));

  var LIVE_EXAMS = EXAMS.filter(function (exam) { return exam.Status === 'Live'; });

  function syncExamCopy() {
    var total = document.getElementById('exam-total');
    var live = document.getElementById('exam-live');
    var build = document.getElementById('exam-build');
    var projectTotal = document.getElementById('project-exam-count');
    var projectLive = document.getElementById('project-exam-live');
    if (total) total.textContent = EXAMS.length;
    if (live) live.textContent = LIVE_EXAMS.length;
    if (build) build.textContent = BUILDING.map(function (exam) { return exam.Code; }).join(' \u00b7 ');
    if (projectTotal) projectTotal.textContent = EXAMS.length;
    if (projectLive) projectLive.textContent = LIVE_EXAMS.length;
  }

  syncExamCopy();

  var CERTS = [
    { Code: 'SC-300', Name: 'Identity and Access Administrator Associate', Date: '2026-12', Status: 'Active' },
    { Code: 'AZ-104', Name: 'Azure Administrator Associate', Date: '2025-09', Status: 'Renewed' },
    { Code: 'AZ-900', Name: 'Azure Fundamentals', Date: '2024-08', Status: 'Active' },
    { Code: 'SC-900', Name: 'Security, Compliance & Identity Fundamentals', Date: '2024-07', Status: 'Active' },
    { Code: 'MS-900', Name: 'Microsoft 365 Fundamentals', Date: '2024-07', Status: 'Active' },
    { Code: 'SY0-601', Name: 'CompTIA Security+', Date: '', Status: 'Certified' },
    { Code: 'N10-008', Name: 'CompTIA Network+', Date: '', Status: 'Certified' },
    { Code: '220-1101', Name: 'CompTIA A+', Date: '', Status: 'Certified' },
    { Code: 'MCSE', Name: 'Microsoft Certified Systems Engineer', Date: '', Status: 'Legacy' }
  ];

  var APPLIED = [
    { Name: 'Administer Active Directory Domain Services', Id: 'E29A532F978FB5D5', Status: 'Verified' },
    { Name: 'Get started with identities and access using Microsoft Entra', Id: 'C88BDBCED0F82630', Status: 'Verified' }
  ];

  var JOBS = [
    { Period: '2024-05 \u2192 Present', Role: 'Cloud & Identity Upskilling (current)', Org: 'Independent / lab', Location: 'London, UK' },
    { Period: '2026-05 \u2192 2026-07', Role: 'Cloud Engineer (contract)', Org: 'Unizen Ltd.', Location: 'London, UK' },
    { Period: '2014-11 \u2192 2024-05', Role: 'Senior Systems Administrator', Org: 'UGLE', Location: 'London, UK' },
    { Period: '2010-04 \u2192 2013-08', Role: 'IT Systems Administrator', Org: 'prIME Oncology', Location: 'Atlanta, GA' }
  ];

  var PROJECTS = [
    { Name: 'Tenant Config Report', Stack: 'PowerShell \u00b7 Graph \u00b7 M365', Category: 'infra' },
    { Name: 'M365 License FinOps', Stack: 'PowerShell \u00b7 Graph \u00b7 FinOps', Category: 'infra' },
    { Name: 'Conditional Access Analyzer', Stack: 'PowerShell \u00b7 WPF \u00b7 Entra ID', Category: 'infra' },
    { Name: 'M365 User Onboarding', Stack: 'PowerShell \u00b7 WPF \u00b7 M365', Category: 'infra' },
    { Name: 'M365 User Deprovisioning', Stack: 'PowerShell \u00b7 WPF \u00b7 M365', Category: 'infra' },
    { Name: 'Event Log Viewer v2.0', Stack: 'PowerShell \u00b7 WPF \u00b7 DFIR', Category: 'infra' },
    { Name: 'AD Health Monitor', Stack: 'Active Directory \u00b7 monitoring', Category: 'infra' },
    { Name: 'Windows 11 + M365 Lab Kit', Stack: 'Intune \u00b7 Entra ID \u00b7 lab', Category: 'infra' },
    { Name: 'Remote Profile Manager', Stack: 'WinRM \u00b7 WMI \u00b7 automation', Category: 'infra' },
    { Name: 'WinGet App Manager', Stack: 'PowerShell \u00b7 WPF \u00b7 endpoint', Category: 'infra' },
    { Name: 'AD Flag Scanner', Stack: 'security \u00b7 audit', Category: 'infra' },
    { Name: 'ClearLogs', Stack: 'Windows \u00b7 compliance', Category: 'infra' },
    { Name: 'GetAdapter', Stack: 'networking \u00b7 diagnostics', Category: 'infra' },
    { Name: 'Microsoft Practice Exams', Stack: 'live site \u00b7 education', Category: 'apps' },
    { Name: 'Pulseboard', Stack: 'TypeScript \u00b7 in progress', Category: 'apps' },
    { Name: 'Hyperdrop', Stack: 'game \u00b7 canvas', Category: 'games' },
    { Name: 'Jobvania', Stack: 'game \u00b7 satire', Category: 'games' },
    { Name: 'Sudoku', Stack: 'game \u00b7 puzzle', Category: 'games' },
    { Name: 'Nebula Strike', Stack: 'game \u00b7 arcade', Category: 'games' },
    { Name: 'Netherforge', Stack: 'game \u00b7 pinball', Category: 'games' }
  ];

  var SKILLS = [
    { Area: 'identity', Stack: 'Entra ID \u00b7 IAM \u00b7 RBAC \u00b7 Conditional Access \u00b7 MFA' },
    { Area: 'directory', Stack: 'Active Directory \u00b7 Group Policy \u00b7 hybrid identity \u00b7 JML' },
    { Area: 'cloud', Stack: 'Azure \u00b7 Microsoft 365 \u00b7 Exchange Online \u00b7 Intune' },
    { Area: 'automation', Stack: 'PowerShell \u00b7 WinRM \u00b7 WMI \u00b7 scheduled tasks \u00b7 CI' },
    { Area: 'platforms', Stack: 'Windows Server \u00b7 VMware vSphere \u00b7 Hyper-V \u00b7 Veeam' },
    { Area: 'security', Stack: 'Zero Trust \u00b7 Palo Alto XDR \u00b7 Datto EDR \u00b7 RocketCyber' },
    { Area: 'leadership', Stack: 'technical leadership \u00b7 mentorship \u00b7 escalation' }
  ];

  var IMPACT = [
    { Metric: '500+', Result: 'users migrated to Exchange 2019 with zero unplanned downtime' },
    { Metric: '30%', Result: 'more VM density, with 20% fewer host failures' },
    { Metric: '4h', Result: 'tested recovery window, with a 15-minute RPO' },
    { Metric: '40%', Result: 'fewer malware and phishing incidents after XDR rollout' },
    { Metric: '25%', Result: 'improvement in first-call resolution through mentoring' }
  ];

  var CONTACT = [
    { Field: 'Email', Value: 'chris.munn@outlook.com' },
    { Field: 'Phone', Value: '0771 596 1218' },
    { Field: 'LinkedIn', Value: 'linkedin.com/in/chrismunn' },
    { Field: 'GitHub', Value: 'github.com/ChrisMunnPS' },
    { Field: 'Location', Value: 'London W11, United Kingdom' },
    { Field: 'Right to work', Value: 'Full UK right to work' }
  ];

  var HELP_DETAILS = {
    'get-help': {
      usage: 'Get-Help [<cmdlet>]',
      examples: ['Get-Help', 'Get-Help Get-Exam', 'help get-project']
    },
    'get-exam': {
      usage: 'Get-Exam [-Live | -Building] [-Code <code>] [-Level <level>] [-Status <status>] [<code>]',
      examples: ['Get-Exam', 'Get-Exam -Live', 'Get-Exam az-104', 'Get-Exam -Level expert | Select-Object -First 2']
    },
    'start-exam': {
      usage: 'Start-Exam [<code>]',
      examples: ['Start-Exam', 'Start-Exam az-104', 'start-exam sc-300']
    },
    'get-certification': {
      usage: 'Get-Certification',
      examples: ['Get-Certification', 'Get-Certification | Sort-Object Date -Descending']
    },
    'get-project': {
      usage: 'Get-Project [-Category <infra|apps|games>] [<name>]',
      examples: ['Get-Project', 'Get-Project apps', 'Get-Project games', 'Get-Project pulseboard | Format-List']
    },
    'get-content': {
      usage: 'Get-Content <focus.txt|about.txt|contact.txt>',
      examples: ['Get-Content .\\focus.txt', 'Get-Content .\\contact.txt']
    },
    'set-location': {
      usage: 'Set-Location <section>',
      examples: ['Set-Location exams', 'cd portfolio', 'cd ..']
    },
    'set-theme': {
      usage: 'Set-Theme [-Light | -Dark]',
      examples: ['Set-Theme light', 'Set-Theme dark']
    },
    'get-cv': {
      usage: 'Get-CV',
      examples: ['Get-CV']
    },
    'invoke-konami': {
      usage: 'Invoke-Konami',
      examples: ['Invoke-Konami']
    }
  };

  /* ---------- terminal engine ---------- */

  var out = document.getElementById('term-out');
  var input = document.getElementById('term-input');
  var term = document.getElementById('term');
  var HOME = 'C:\\Users\\chris';
  var ROOT = HOME + '\\portfolio';
  var cwd = HOME;
  var termPrompt = document.querySelector('.term-prompt');
  var SECTIONS = ['exams', 'impact', 'skills', 'projects', 'experience', 'certs', 'github', 'contact'];

  function promptText() {
    return 'PS ' + cwd + '>';
  }

  function paintPrompt() {
    if (termPrompt) termPrompt.textContent = promptText();
  }

  function scrollBottom() {
    if (out) out.scrollTop = out.scrollHeight;
  }

  /* Output is captured while a command runs, then played back so it reads
     like a real console: the command is typed, the result prints line by line. */
  var capture = null;
  var playback = null;

  function emit(node) {
    if (!out) return;
    if (capture) {
      capture.push(node);
      return;
    }
    out.appendChild(node);
  }

  function line(text, cls) {
    var el = document.createElement('div');
    el.className = 'ln' + (cls ? ' ' + cls : '');
    el.textContent = text;
    return el;
  }

  function say(text, cls) {
    if (!out) return;
    emit(line(text, cls));
  }

  function blank() {
    if (!out) return;
    emit(line('', 't-blank'));
  }

  function makeEcho(cmd) {
    var el = document.createElement('div');
    el.className = 'ln';

    var p = document.createElement('span');
    p.className = 't-prompt';
    p.textContent = promptText();

    var c = document.createElement('span');
    c.className = 't-cmd';
    c.textContent = cmd;

    el.appendChild(p);
    el.appendChild(document.createTextNode(' '));
    el.appendChild(c);
    return { el: el, cmd: c };
  }

  function humanCharDelay(ch) {
    var delay = 38 + Math.random() * 62;
    if (ch === ' ') delay += 18 + Math.random() * 55;
    if (ch === '-' || ch === '.' || ch === '\\' || ch === '|') delay += 8 + Math.random() * 24;
    if (Math.random() < 0.05) delay += 80 + Math.random() * 140;
    return delay;
  }

  function humanDelays(text, maxTotal) {
    var delays = [];
    var total = 0;
    for (var i = 0; i < text.length; i++) {
      var delay = humanCharDelay(text.charAt(i));
      delays.push(delay);
      total += delay;
    }
    var cap = maxTotal || 1800;
    if (total > cap && total > 0) {
      var scale = cap / total;
      delays = delays.map(function (value) {
        return Math.max(16, value * scale);
      });
    }
    return delays;
  }

  function playCommand(cmd, nodes) {
    if (!out) return;

    var echo = makeEcho(cmd);
    var reduced = reduceMotion.matches;
    var done = false;
    var timers = [];
    var index = 0;

    if (term) term.dataset.busy = '1';

    function clearTimers() {
      timers.forEach(function (id) { clearTimeout(id); });
      timers = [];
    }

    function schedule(fn, ms) {
      var id = setTimeout(function () {
        var at = timers.indexOf(id);
        if (at !== -1) timers.splice(at, 1);
        if (!done) fn();
      }, ms);
      timers.push(id);
    }

    function reveal(fraction) {
      if (fraction >= 1) {
        echo.cmd.style.clipPath = '';
        echo.cmd.classList.remove('t-typing');
      } else {
        echo.cmd.style.clipPath = 'inset(0 ' + ((1 - fraction) * 100).toFixed(2) + '% 0 0)';
      }
    }

    function appendRest() {
      while (index < nodes.length) {
        var node = nodes[index++];
        if (node && node.clear) out.replaceChildren();
        else out.appendChild(node);
      }
      scrollBottom();
    }

    function finish() {
      if (done) return;
      done = true;
      clearTimers();
      reveal(1);
      playback = null;
      if (term) delete term.dataset.busy;
    }

    function flush() {
      if (done) return;
      done = true;
      clearTimers();
      reveal(1);
      appendRest();
      playback = null;
      if (term) delete term.dataset.busy;
    }

    function appendNext() {
      if (done) return;
      if (index >= nodes.length) {
        finish();
        return;
      }
      var node = nodes[index++];
      if (node && node.clear) out.replaceChildren();
      else out.appendChild(node);
      scrollBottom();
      if (index >= nodes.length) {
        finish();
        return;
      }
      schedule(appendNext, 14 + Math.random() * 16);
    }

    playback = { flush: flush };

    if (reduced) {
      out.appendChild(echo.el);
      reveal(1);
      appendRest();
      done = true;
      playback = null;
      if (term) delete term.dataset.busy;
      return;
    }

    echo.cmd.classList.add('t-typing');
    echo.cmd.style.clipPath = 'inset(0 100% 0 0)';
    out.appendChild(echo.el);
    scrollBottom();

    var typed = 0;
    var length = cmd.length;
    var delays = humanDelays(cmd, 1500);

    function typeStep() {
      if (done) return;
      typed++;
      reveal(typed / length);
      scrollBottom();
      if (typed >= length) {
        schedule(appendNext, 120 + Math.random() * 120);
        return;
      }
      schedule(typeStep, delays[typed - 1]);
    }

    if (!length) {
      reveal(1);
      schedule(appendNext, 60);
    } else {
      schedule(typeStep, 90);
    }
  }

  /* First paint: retype the hero transcript so the window wakes up like a PC. */
  var bootState = null;

  function finishBoot() {
    if (!bootState) return;
    var state = bootState;
    bootState = null;
    state.done = true;
    if (state.timer) clearTimeout(state.timer);
    if (state.cmd) {
      state.cmd.style.clipPath = '';
      state.cmd.classList.remove('t-typing');
    }
    while (state.index < state.lines.length) {
      out.appendChild(state.lines[state.index++]);
    }
    out.setAttribute('aria-live', 'polite');
    scrollBottom();
  }

  function bootTerminal() {
    if (!out || reduceMotion.matches) return;

    var lines = Array.prototype.slice.call(out.children);
    if (!lines.length) return;

    out.setAttribute('aria-live', 'off');
    out.replaceChildren();

    var state = {
      lines: lines,
      index: 0,
      done: false,
      timer: null,
      cmd: null
    };
    bootState = state;

    function step() {
      if (bootState !== state || state.done) return;
      state.timer = null;
      if (state.index >= state.lines.length) {
        finishBoot();
        return;
      }

      var el = state.lines[state.index++];
      out.appendChild(el);
      scrollBottom();

      var cmd = el.querySelector('.t-cmd');
      if (cmd && cmd.textContent.trim()) {
        state.cmd = cmd;
        var text = cmd.textContent;
        var typed = 0;
        var delays = humanDelays(text, 700);
        cmd.classList.add('t-typing');
        cmd.style.clipPath = 'inset(0 100% 0 0)';

        function typeStep() {
          if (bootState !== state || state.done) return;
          typed++;
          if (typed >= text.length) {
            cmd.style.clipPath = '';
            cmd.classList.remove('t-typing');
            state.cmd = null;
            scrollBottom();
            state.timer = setTimeout(step, 90 + Math.random() * 60);
          } else {
            cmd.style.clipPath = 'inset(0 ' + ((1 - typed / text.length) * 100).toFixed(2) + '% 0 0)';
            scrollBottom();
            state.timer = setTimeout(typeStep, delays[typed - 1]);
          }
        }

        state.timer = setTimeout(typeStep, 90);
        return;
      }

      state.timer = setTimeout(step, el.classList.contains('t-blank') ? 26 : 14);
    }

    state.timer = setTimeout(step, 150);
  }

  function go(id) {
    var el = document.getElementById(id);
    if (!el) return;
    el.scrollIntoView({ behavior: reduceMotion.matches ? 'auto' : 'smooth', block: 'start' });
  }

  function table(columns, rows, extras) {
    return Object.assign({ kind: 'table', columns: columns, rows: rows }, extras || {});
  }

  function lines(items) {
    return { kind: 'lines', lines: items };
  }

  function padEnd(text, width) {
    text = String(text);
    return text.length >= width ? text : text + new Array(width - text.length + 1).join(' ');
  }

  function padStart(text, width) {
    text = String(text);
    return text.length >= width ? text : new Array(width - text.length + 1).join(' ') + text;
  }

  function truncate(text, width) {
    text = String(text);
    if (text.length <= width) return text;
    if (width <= 1) return text.slice(0, width);
    return text.slice(0, width - 1) + '\u2026';
  }

  var charCache = { key: '', width: 7.6 };
  var measureCanvas = null;
  var measureCtx = null;

  function charWidth() {
    if (!out) return charCache.width;
    if (!measureCanvas) {
      measureCanvas = document.createElement('canvas');
      measureCtx = measureCanvas.getContext('2d');
    }
    if (!measureCtx) return charCache.width;
    var cs = window.getComputedStyle(out);
    var key = cs.fontStyle + ' ' + cs.fontWeight + ' ' + cs.fontSize + ' ' + cs.fontFamily;
    if (key !== charCache.key) {
      measureCtx.font = key;
      var measured = measureCtx.measureText('0123456789').width / 10;
      if (measured > 0) {
        charCache.key = key;
        charCache.width = measured;
      }
    }
    return charCache.width;
  }

  function availableChars() {
    if (!out) return 72;
    var cs = window.getComputedStyle(out);
    var padding = parseFloat(cs.paddingLeft) + parseFloat(cs.paddingRight);
    var usable = out.clientWidth - padding - 10;
    return Math.max(24, Math.floor(usable / charWidth()));
  }

  function layout(table, avail) {
    var columns = table.columns.map(function (col) {
      var width = String(col.label).length;
      table.rows.forEach(function (row) {
        var value = col.format ? col.format(row[col.key], row) : row[col.key];
        width = Math.max(width, String(value == null ? '' : value).length);
      });
      return Object.assign({}, col, {
        width: Math.min(col.max || 80, Math.max(col.min || 1, width))
      });
    });

    function total() {
      var n = 0;
      columns.forEach(function (col) { n += col.width; });
      return n + Math.max(0, columns.length - 1) * 2;
    }

    function dropOne() {
      var optional = columns.filter(function (col) { return !col.required; });
      if (!optional.length) return false;
      optional.sort(function (a, b) { return (b.priority || 1) - (a.priority || 1); });
      var victim = optional[0];
      columns = columns.filter(function (col) { return col !== victim; });
      return true;
    }

    while (total() > avail) {
      if (!dropOne()) break;
    }

    var flex = null;
    columns.forEach(function (col) { if (col.flex) flex = col; });

    if (flex && total() > avail) {
      var withoutFlex = total() - flex.width;
      var room = avail - withoutFlex;
      flex.width = Math.max(flex.min || 6, Math.min(flex.width, room));
    }

    if (total() > avail && !columns.some(function (col) { return col.flex; })) {
      while (columns.length > 1 && total() > avail) {
        if (!dropOne()) break;
      }
    }

    return columns;
  }

  function cellClass(col, row) {
    if (typeof col.colorFor === 'function') return col.colorFor(row[col.key], row) || '';
    return col.color || '';
  }

  function appendCells(target, table, columns, values, header) {
    columns.forEach(function (col, index) {
      if (index) target.appendChild(document.createTextNode('  '));
      var span = document.createElement('span');
      span.className = 't-cell ' + (header ? 't-th' : cellClass(col, table.rows[values.__index] || {}));
      var value = values[col.key];
      var text = col.format ? col.format(value, values) : value;
      text = text == null ? '' : String(text);
      text = truncate(text, col.width);
      span.textContent = col.align === 'right' ? padStart(text, col.width) : padEnd(text, col.width);
      target.appendChild(span);
    });
  }

  function wrapWords(text, width) {
    text = String(text);
    if (width < 4) return [text];
    var words = text.split(/\s+/);
    var outLines = [];
    var current = '';

    words.forEach(function (word) {
      while (word.length > width) {
        if (current) { outLines.push(current); current = ''; }
        outLines.push(word.slice(0, width));
        word = word.slice(width);
      }
      if (!current) current = word;
      else if ((current + ' ' + word).length <= width) current += ' ' + word;
      else { outLines.push(current); current = word; }
    });

    if (current) outLines.push(current);
    return outLines.length ? outLines : [''];
  }

  function renderCompact(table, columns, avail) {
    var nameKey = table.compact;
    var meta = columns.filter(function (col) { return col.key !== nameKey; });
    var nameCol = columns.filter(function (col) { return col.key === nameKey; })[0] || { label: 'Name' };

    blank();

    var head = document.createElement('div');
    head.className = 'ln t-table';
    meta.forEach(function (col, index) {
      if (index) head.appendChild(document.createTextNode('  '));
      var span = document.createElement('span');
      span.className = 't-cell t-th';
      span.textContent = padEnd(col.label, col.width);
      head.appendChild(span);
    });
    emit(head);

    var rule = document.createElement('div');
    rule.className = 'ln t-table t-rule';
    meta.forEach(function (col, index) {
      if (index) rule.appendChild(document.createTextNode('  '));
      var span = document.createElement('span');
      span.className = 't-cell';
      span.textContent = new Array(col.width + 1).join('-');
      rule.appendChild(span);
    });
    emit(rule);

    var indentWidth = meta.reduce(function (sum, col) { return sum + col.width; }, 0) +
      Math.max(0, meta.length - 1) * 2;
    var nameWidth = Math.max(12, avail - indentWidth);

    table.rows.forEach(function (row) {
      var first = document.createElement('div');
      first.className = 'ln t-table';
      meta.forEach(function (col, index) {
        if (index) first.appendChild(document.createTextNode('  '));
        var span = document.createElement('span');
        span.className = 't-cell ' + cellClass(col, row);
        var value = col.format ? col.format(row[col.key], row) : row[col.key];
        var text = value == null ? '' : String(value);
        span.textContent = padEnd(truncate(text, col.width), col.width);
        first.appendChild(span);
      });
      emit(first);

      var nameValue = row[nameKey] == null ? '' : String(row[nameKey]);
      wrapWords(nameValue, nameWidth).forEach(function (piece) {
        var cont = document.createElement('div');
        cont.className = 'ln t-table';
        var indent = document.createElement('span');
        indent.className = 't-cell';
        indent.textContent = new Array(indentWidth + 1).join(' ');
        var text = document.createElement('span');
        text.className = 't-cell ' + (nameCol.color || '');
        text.textContent = piece;
        cont.appendChild(indent);
        cont.appendChild(text);
        emit(cont);
      });
    });

    if (table.footer && table.footer.length) {
      blank();
      table.footer.forEach(function (item) {
        say(item.text, item.cls || 't-dim');
      });
    }
  }

  function renderTable(table) {
    if (!table.rows.length) {
      say('(no results)', 't-dim');
      return;
    }

    var avail = availableChars();
    var columns = layout(table, avail);

    if (table.compact && avail < (table.compactBelow || 54)) {
      renderCompact(table, columns, avail);
      return;
    }

    if (table.list) {
      table.rows.forEach(function (row, rowIndex) {
        columns.forEach(function (col) {
          var value = col.format ? col.format(row[col.key], row) : row[col.key];
          if (value == null || value === '') return;
          var el = document.createElement('div');
          el.className = 'ln t-list-row';
          var label = document.createElement('span');
          label.className = 't-th';
          label.textContent = padEnd(col.label, 16);
          var content = document.createElement('span');
          content.className = 't-cell ' + cellClass(col, row);
          content.textContent = value;
          el.appendChild(label);
          el.appendChild(content);
          emit(el);
        });
        if (rowIndex < table.rows.length - 1) blank();
      });
      return;
    }

    blank();

    var head = document.createElement('div');
    head.className = 'ln t-table';
    columns.forEach(function (col, index) {
      if (index) head.appendChild(document.createTextNode('  '));
      var span = document.createElement('span');
      span.className = 't-cell t-th';
      span.textContent = col.align === 'right' ? padStart(col.label, col.width) : padEnd(col.label, col.width);
      head.appendChild(span);
    });
    emit(head);

    var rule = document.createElement('div');
    rule.className = 'ln t-table t-rule';
    columns.forEach(function (col, index) {
      if (index) rule.appendChild(document.createTextNode('  '));
      var span = document.createElement('span');
      span.className = 't-cell';
      span.textContent = new Array(col.width + 1).join('-');
      rule.appendChild(span);
    });
    emit(rule);

    table.rows.forEach(function (row, rowIndex) {
      var el = document.createElement('div');
      el.className = 'ln t-table';
      row.__index = rowIndex;
      columns.forEach(function (col, index) {
        if (index) el.appendChild(document.createTextNode('  '));
        var span = document.createElement('span');
        span.className = 't-cell ' + cellClass(col, row);
        var value = col.format ? col.format(row[col.key], row) : row[col.key];
        var text = value == null ? '' : String(value);
        text = truncate(text, col.width);
        span.textContent = col.align === 'right' ? padStart(text, col.width) : padEnd(text, col.width);
        el.appendChild(span);
      });
      emit(el);
      delete row.__index;
    });

    if (table.footer && table.footer.length) {
      blank();
      table.footer.forEach(function (item) {
        say(item.text, item.cls || 't-dim');
      });
    }
  }

  function render(result) {
    if (!result) return;
    if (result.kind === 'lines') {
      result.lines.forEach(function (item) {
        if (typeof item === 'string') say(item);
        else say(item.text, item.cls);
      });
      return;
    }
    if (result.kind === 'table') renderTable(result);
  }

  /* ---------- pipeline helpers ---------- */

  function parseArgs(tokens) {
    var positional = [];
    var flags = {};
    var params = {};

    for (var i = 0; i < tokens.length; i++) {
      var token = tokens[i];
      if (token.charAt(0) === '-' && token.length > 1) {
        var key = token.slice(1).toLowerCase();
        var next = tokens[i + 1];
        if (next && next.charAt(0) !== '-') {
          params[key] = next;
          i++;
        } else {
          flags[key] = true;
        }
      } else {
        positional.push(token);
      }
    }
    return { positional: positional, flags: flags, params: params };
  }

  function dateValue(value) {
    return value ? String(value) : '';
  }

  function byDateDesc(a, b) {
    var av = dateValue(a.Date);
    var bv = dateValue(b.Date);
    if (av === bv) return 0;
    if (!av) return 1;
    if (!bv) return -1;
    return av < bv ? 1 : -1;
  }

  function statusClass(value) {
    var v = String(value || '').toLowerCase();
    if (v === 'live' || v === 'active' || v === 'verified' || v === 'renewed') return 't-ok';
    if (v === 'building' || v === 'soon') return 't-warn';
    return 't-dim';
  }

  /* ---------- cmdlets ---------- */

  var commands = {

    'get-help': {
      display: 'Get-Help',
      synopsis: 'Show cmdlets, aliases and pipeline examples',
      run: function (args) {
        var parsed = parseArgs(args);
        var target = parsed.positional[0] || parsed.params.name;
        if (target) return commandHelp(target);

        var rows = Object.keys(commands).map(function (key) {
          var cmd = commands[key];
          return { Name: cmd.display, Synopsis: cmd.synopsis };
        });
        rows.sort(function (a, b) { return a.Name.localeCompare(b.Name); });
        return table([
          { key: 'Name', label: 'Name', required: true, color: 't-green', max: 22 },
          { key: 'Synopsis', label: 'Synopsis', required: true, flex: true, min: 18 }
        ], rows, {
          footer: [
            { text: 'EXAMPLES', cls: 't-th' },
            { text: '  Get-Help Get-Exam' },
            { text: '  Get-Exam az-104' },
            { text: '  Get-Exam -Live | Select-Object -First 3' },
            { text: '  Get-Certification | Sort-Object Date -Descending' },
            { text: '  Start-Exam AZ-104' },
            { text: '  Get-Skill | Where-Object Area -eq identity' },
            { text: '  Get-Project | Format-List' }
          ]
        });
      }
    },

    'get-command': {
      display: 'Get-Command',
      synopsis: 'List every cmdlet in this session',
      run: function () {
        var rows = Object.keys(commands).map(function (key) {
          var cmd = commands[key];
          return { Name: cmd.display, Type: 'Cmdlet', Synopsis: cmd.synopsis };
        });
        rows.sort(function (a, b) { return a.Name.localeCompare(b.Name); });
        return table([
          { key: 'Name', label: 'Name', required: true, color: 't-green', max: 22 },
          { key: 'Type', label: 'Type', priority: 3 },
          { key: 'Synopsis', label: 'Synopsis', required: true, flex: true, min: 18 }
        ], rows);
      }
    },

    'get-identity': {
      display: 'Get-Identity',
      synopsis: 'Who this shell belongs to',
      run: function () {
        return lines([
          { text: 'christopher munn', cls: 't-out' },
          { text: 'microsoft infrastructure & identity administrator', cls: 't-dim' },
          { text: 'london, uk \u00b7 open to work \u00b7 full uk right to work', cls: 't-dim' },
          { text: 'automation \u00b7 security \u00b7 hybrid cloud', cls: 't-dim' }
        ]);
      }
    },

    'get-summary': {
      display: 'Get-Summary',
      synopsis: 'The CV summary, in one screen',
      run: function () {
        return lines([
          { text: 'Systems administrator with sixteen years across Microsoft', cls: 't-out' },
          { text: 'infrastructure, Active Directory, Exchange, virtualisation and', cls: 't-out' },
          { text: 'enterprise support.', cls: 't-out' },
          '',
          { text: 'Recent focus: Entra ID, Azure, Intune and PowerShell automation.', cls: 't-dim' },
          { text: 'Production operations plus measurable infrastructure improvement.', cls: 't-dim' },
          { text: 'Side effect: open-source tooling and ' + EXAMS.length + ' exam simulators.', cls: 't-dim' }
        ]);
      }
    },

    'get-exam': {
      display: 'Get-Exam',
      synopsis: 'Microsoft practice exams, live and in build',
      run: function (args) {
        var p = parseArgs(args);
        var rows = EXAMS.slice();

        if (p.flags.live) rows = rows.filter(function (r) { return r.Status === 'Live'; });
        if (p.flags.building || p.flags.soon) rows = rows.filter(function (r) { return r.Status === 'Building'; });
        if (p.params.code) rows = rows.filter(function (r) { return r.Code.toLowerCase() === p.params.code.toLowerCase(); });
        if (p.params.level) rows = rows.filter(function (r) { return r.Level.toLowerCase().indexOf(p.params.level.toLowerCase()) === 0; });
        if (p.params.status) rows = rows.filter(function (r) { return r.Status.toLowerCase() === p.params.status.toLowerCase(); });

        if (p.positional.length) {
          var query = p.positional.join(' ').toLowerCase();
          rows = rows.filter(function (r) {
            return r.Code.toLowerCase() === query ||
              r.Exam.toLowerCase().indexOf(query) > -1 ||
              r.Level.toLowerCase().indexOf(query) === 0;
          });
        }

        rows.sort(function (a, b) { return a.Code.localeCompare(b.Code); });

        return table([
          { key: 'Code', label: 'Code', required: true, color: 't-green' },
          { key: 'Exam', label: 'Exam', required: true, flex: true, min: 16, max: 48 },
          { key: 'Level', label: 'Level', priority: 3 },
          { key: 'Min', label: 'Min', priority: 4, align: 'right', format: function (v) { return v ? v + 'm' : '-'; } },
          { key: 'Status', label: 'Status', required: true, colorFor: statusClass }
        ], rows, {
          footer: [
            { text: EXAMS.length + ' exams \u00b7 ' + LIVE_EXAMS.length + ' live \u00b7 0 sign-ups \u00b7 chrismunnps.github.io/exam-sim', cls: 't-dim' },
            { text: 'Start-Exam <code> opens a live simulator in a new tab.', cls: 't-dim' }
          ]
        });
      }
    },

    'start-exam': {
      display: 'Start-Exam',
      synopsis: 'Open a live practice exam in a new tab',
      run: function (args) {
        var p = parseArgs(args);
        var wanted = (p.params.code || p.positional[0] || '').trim().toLowerCase();
        var base = 'https://chrismunnps.github.io/exam-sim/';

        if (!wanted) {
          window.open(base, '_blank', 'noopener');
          return lines([
            { text: 'Opening ' + base, cls: 't-out' },
            { text: 'Add a code to jump straight to one: Start-Exam AZ-104', cls: 't-dim' }
          ]);
        }

        var match = null;
        LIVE_EXAMS.some(function (exam) {
          if (exam.Code.toLowerCase() === wanted || exam.Exam.toLowerCase().indexOf(wanted) > -1) {
            match = exam;
            return true;
          }
          return false;
        });

        if (!match) {
          var building = EXAMS.filter(function (exam) {
            return exam.Status === 'Building' && exam.Code.toLowerCase() === wanted;
          })[0];
          if (building) {
            return lines([
              { text: building.Code + ' is still in build.', cls: 't-warn' },
              { text: 'Live: ' + LIVE_EXAMS.map(function (exam) { return exam.Code; }).join(' \u00b7 '), cls: 't-dim' }
            ]);
          }
          return lines([
            { text: 'Start-Exam : No live exam matches \'' + (p.params.code || p.positional[0]) + '\'.', cls: 't-err' },
            { text: 'Run Start-Exam with no arguments to open the exam-sim index.', cls: 't-dim' }
          ]);
        }

        window.open(match.Url, '_blank', 'noopener');
        return lines([
          { text: 'Opening ' + match.Code + ' \u2014 ' + match.Exam, cls: 't-out' },
          { text: match.Url, cls: 't-dim' }
        ]);
      }
    },

    'get-certification': {
      display: 'Get-Certification',
      synopsis: 'Certifications, newest first, with issue dates',
      run: function () {
        var rows = CERTS.slice().sort(byDateDesc);
        return table([
          { key: 'Code', label: 'Code', required: true, color: 't-green' },
          { key: 'Name', label: 'Certification', required: true, flex: true, min: 18, max: 48 },
          { key: 'Date', label: 'Issued', required: true, format: function (v) { return v || '-'; } },
          { key: 'Status', label: 'Status', priority: 2, colorFor: statusClass }
        ], rows, {
          compact: 'Name',
          compactBelow: 56,
          footer: [
            { text: 'Microsoft role-based certs renew annually; AZ-104 is renewed.', cls: 't-dim' },
            { text: 'Microsoft Applied Skills: Get-Credential', cls: 't-dim' },
            { text: 'Education: University of Maine, Orono \u2014 Finance', cls: 't-dim' }
          ]
        });
      }
    },

    'get-credential': {
      display: 'Get-Credential',
      synopsis: 'Microsoft Applied Skills credentials',
      run: function () {
        return table([
          { key: 'Name', label: 'Applied Skill', required: true, flex: true, min: 20 },
          { key: 'Id', label: 'Credential ID', priority: 2, color: 't-dim' },
          { key: 'Status', label: 'Status', priority: 3, colorFor: statusClass }
        ], APPLIED);
      }
    },

    'get-experience': {
      display: 'Get-Experience',
      synopsis: 'Work history, newest first',
      run: function () {
        return table([
          { key: 'Period', label: 'Period', required: true, color: 't-dim' },
          { key: 'Role', label: 'Role', required: true, flex: true, min: 16, max: 34 },
          { key: 'Org', label: 'Organisation', priority: 2 },
          { key: 'Location', label: 'Location', priority: 3 }
        ], JOBS);
      }
    },

    'get-project': {
      display: 'Get-Project',
      synopsis: 'Open-source and side-project index',
      run: function (args) {
        var p = parseArgs(args);
        var rows = PROJECTS.slice();
        if (p.params.category) {
          rows = rows.filter(function (r) { return r.Category.toLowerCase() === p.params.category.toLowerCase(); });
        }
        if (p.flags.infra) rows = rows.filter(function (r) { return r.Category === 'infra'; });
        if (p.flags.apps) rows = rows.filter(function (r) { return r.Category === 'apps'; });
        if (p.flags.games) rows = rows.filter(function (r) { return r.Category === 'games'; });
        if (p.positional.length) {
          var query = p.positional.join(' ').toLowerCase();
          if (query === 'infra' || query === 'apps' || query === 'games') {
            rows = rows.filter(function (r) { return r.Category === query; });
          } else {
            rows = rows.filter(function (r) { return r.Name.toLowerCase().indexOf(query) > -1; });
          }
        }
        return table([
          { key: 'Name', label: 'Name', required: true, flex: true, min: 16, max: 34 },
          { key: 'Stack', label: 'Stack', required: true, max: 36 },
          { key: 'Category', label: 'Group', priority: 3 }
        ], rows);
      }
    },

    'get-skill': {
      display: 'Get-Skill',
      synopsis: 'Technical stack, grouped by discipline',
      run: function () {
        return table([
          { key: 'Area', label: 'Area', required: true, color: 't-green' },
          { key: 'Stack', label: 'Stack', required: true, flex: true, min: 18 }
        ], SKILLS);
      }
    },

    'get-impact': {
      display: 'Get-Impact',
      synopsis: 'Quantified outcomes from the CV',
      run: function () {
        return table([
          { key: 'Metric', label: 'Metric', required: true, align: 'right', color: 't-green' },
          { key: 'Result', label: 'Result', required: true, flex: true, min: 18 }
        ], IMPACT);
      }
    },

    'get-contact': {
      display: 'Get-Contact',
      synopsis: 'Email, phone, socials and right to work',
      run: function () {
        return table([
          { key: 'Field', label: 'Field', required: true, color: 't-green' },
          { key: 'Value', label: 'Value', required: true, flex: true, min: 18 }
        ], CONTACT, {
          footer: [{ text: 'Open to senior infrastructure, cloud and automation roles.', cls: 't-dim' }]
        });
      }
    },

    'get-githubstats': {
      display: 'Get-GitHubStats',
      synopsis: 'Repository totals from the local snapshot',
      run: function () {
        var stats = window.GH_STATS;
        var rows;
        var footer = [{ text: 'Snapshot cached in data/github-stats.js \u2014 no API calls from this page.', cls: 't-dim' }];

        if (stats && stats.totals && stats.user) {
          rows = [
            { Metric: 'Repositories', Value: stats.user.publicRepos },
            { Metric: 'Stars', Value: stats.totals.stars },
            { Metric: 'Forks', Value: stats.totals.forks },
            { Metric: 'Followers', Value: stats.user.followers }
          ];
          if (Array.isArray(stats.top) && stats.top.length) {
            footer.unshift({
              text: 'Top: ' + stats.top.slice(0, 3).map(function (r) { return r.name + ' (' + r.stars + '\u2605)'; }).join(' \u00b7 '),
              cls: 't-dim'
            });
          }
        } else {
          function staticStat(key) {
            var el = document.querySelector('[data-gh="' + key + '"]');
            var n = el ? parseInt(el.textContent, 10) : NaN;
            return isNaN(n) ? 0 : n;
          }
          rows = [
            { Metric: 'Repositories', Value: staticStat('repos') },
            { Metric: 'Stars', Value: staticStat('stars') },
            { Metric: 'Forks', Value: staticStat('forks') },
            { Metric: 'Followers', Value: staticStat('followers') }
          ];
        }

        return table([
          { key: 'Metric', label: 'Metric', required: true, color: 't-green' },
          { key: 'Value', label: 'Value', required: true, align: 'right' }
        ], rows, { footer: footer });
      }
    },

    'get-content': {
      display: 'Get-Content',
      synopsis: 'Read focus.txt, about.txt or contact.txt',
      run: function (args) {
        var path = (args[0] || '').replace(/^\.\//, '').replace(/^\.\\/, '').toLowerCase();
        if (!path) {
          return lines([{ text: 'Get-Content: provide a file, for example .\\focus.txt', cls: 't-err' }]);
        }
        if (path === 'focus.txt') {
          return lines([
            { text: 'Sixteen years in Microsoft infrastructure, with recent focus on', cls: 't-out' },
            { text: 'Azure, Entra ID and Microsoft 365.', cls: 't-out' }
          ]);
        }
        if (path === 'contact.txt') {
          return lines(CONTACT.map(function (c) { return { text: padEnd(c.Field, 14) + c.Value, cls: 't-out' }; }));
        }
        if (path === 'about.txt') {
          return commands['get-summary'].run();
        }
        return lines([
          { text: 'Get-Content: cannot find path \'' + args[0] + '\' because it does not exist.', cls: 't-err' },
          { text: 'Try .\\focus.txt, .\\about.txt or .\\contact.txt', cls: 't-dim' }
        ]);
      }
    },

    'get-location': {
      display: 'Get-Location',
      synopsis: 'Print the current path',
      run: function () {
        return lines([{ text: cwd, cls: 't-out' }]);
      }
    },

    'get-childitem': {
      display: 'Get-ChildItem',
      synopsis: 'List the portfolio sections',
      run: function () {
        return table([
          { key: 'Name', label: 'Name', required: true, color: 't-link' },
          { key: 'Type', label: 'Type', required: true, flex: true, min: 12 }
        ], SECTIONS.map(function (id) {
          return { Name: id + '/', Type: id === 'contact' ? 'file' : 'section' };
        }));
      }
    },

    'set-location': {
      display: 'Set-Location',
      synopsis: 'Jump to a section: Set-Location exams',
      run: function (args) {
        var raw = (args[0] || '').replace(/\/$/, '').toLowerCase();
        var target = raw.replace(/^~\//, '').replace(/^\\/, '');

        if (!target || target === '~' || target === 'home' || target === 'portfolio') {
          cwd = target === 'portfolio' ? ROOT : HOME;
          paintPrompt();
          go('top');
          return lines([{ text: cwd, cls: 't-dim' }]);
        }

        if (target === '..') {
          if (cwd === ROOT) cwd = HOME;
          else if (cwd.indexOf(ROOT + '\\') === 0) cwd = ROOT;
          paintPrompt();
          go('top');
          return lines([{ text: cwd, cls: 't-dim' }]);
        }

        if (SECTIONS.indexOf(target) > -1) {
          cwd = ROOT + '\\' + target;
          paintPrompt();
          go(target);
          return lines([{ text: '\u2192 ' + target, cls: 't-dim' }]);
        }

        return lines([
          { text: 'Set-Location: cannot find path \'' + args[0] + '\' because it does not exist.', cls: 't-err' },
          { text: 'Sections: ' + SECTIONS.join('  '), cls: 't-dim' }
        ]);
      }
    },

    'set-theme': {
      display: 'Set-Theme',
      synopsis: 'Switch the colour theme: Set-Theme light',
      run: function (args) {
        var p = parseArgs(args);
        var next;
        if (p.flags.light) next = 'light';
        else if (p.flags.dark) next = 'dark';
        else next = root.dataset.theme === 'dark' ? 'light' : 'dark';
        setTheme(next);
        return lines([{ text: 'Theme set to ' + next + '.', cls: 't-dim' }]);
      }
    },

    'get-date': {
      display: 'Get-Date',
      synopsis: 'Print the current date and time',
      run: function () {
        return lines([{ text: new Date().toString(), cls: 't-out' }]);
      }
    },

    'write-output': {
      display: 'Write-Output',
      synopsis: 'Print text: Write-Output hello',
      run: function (args) {
        return lines([{ text: args.join(' '), cls: 't-out' }]);
      }
    },

    'clear-host': {
      display: 'Clear-Host',
      synopsis: 'Clear the terminal',
      run: function () {
        if (capture) {
          capture.length = 0;
          capture.push({ clear: true });
          return null;
        }
        if (out) out.replaceChildren();
        return null;
      }
    },

    'get-cv': {
      display: 'Get-CV',
      synopsis: 'Fireworks, then download the CV',
      run: function () {
        startCvDownload();
        return lines([
          { text: 'Starting fireworks \u2014 the CV downloads in 5 seconds.', cls: 't-dim' },
          { text: 'Christopher Munn - CV.pdf (101 KB)', cls: 't-out' }
        ]);
      }
    },

    'invoke-konami': {
      display: 'Invoke-Konami',
      synopsis: 'You already know what this does',
      run: function () {
        var started = startKonami();
        if (started) {
          return lines([{ text: 'Cheat code activated. Matrix mode for 5 seconds.', cls: 't-dim' }]);
        }
        return lines([
          { text: 'Cheat code found. Motion effects are reduced on this device.', cls: 't-dim' },
          { text: 'Remove the reduced-motion setting to see the matrix.', cls: 't-dim' }
        ]);
      }
    },

    'get-computerinfo': {
      display: 'Get-ComputerInfo',
      synopsis: 'A small neofetch for this machine',
      run: function () {
        return lines([
          { text: '        .--.        chris@munn', cls: 't-out' },
          { text: '       |o_o |       -----------', cls: 't-out' },
          { text: '       |:_/ |       role    infrastructure & identity', cls: 't-out' },
          { text: '      //   \\ \\      exp     16 years', cls: 't-out' },
          { text: '     (|     | )     shell   powershell 7', cls: 't-out' },
          { text: "    /'\\_   _/`\\    focus   entra id \u00b7 azure \u00b7 m365", cls: 't-out' },
          { text: '    \\___)=(___/    status  open to work', cls: 't-out' }
        ]);
      }
    },

    'sudo': {
      display: 'sudo',
      synopsis: 'Not in the sudoers file',
      run: function () {
        return lines([
          { text: 'Start-Process : Access is denied.', cls: 't-err' },
          { text: 'chris is not in the sudoers file. this incident has been reported.', cls: 't-dim' }
        ]);
      }
    },

    'exit': {
      display: 'Exit',
      synopsis: 'Leave the shell (you cannot)',
      run: function () {
        go('contact');
        return lines([
          { text: 'There is no exit. Only Get-Contact.', cls: 't-dim' },
          { text: 'Opening contact...', cls: 't-dim' }
        ]);
      }
    }
  };

  var aliases = {
    help: 'get-help', man: 'get-help',
    whoami: 'get-identity', about: 'get-summary',
    exams: 'get-exam', exam: 'get-exam',
    certs: 'get-certification', cert: 'get-certification',
    credentials: 'get-credential',
    projects: 'get-project', experience: 'get-experience',
    skills: 'get-skill', github: 'get-githubstats',
    contact: 'get-contact', cv: 'get-cv',
    start: 'start-exam', open: 'start-exam',
    ls: 'get-childitem', dir: 'get-childitem', gci: 'get-childitem',
    cd: 'set-location', sl: 'set-location', chdir: 'set-location',
    theme: 'set-theme', date: 'get-date', echo: 'write-output',
    clear: 'clear-host', cls: 'clear-host',
    cat: 'get-content', type: 'get-content',
    pwd: 'get-location', gl: 'get-location',
    neofetch: 'get-computerinfo', konami: 'invoke-konami'
  };

  function resolveCommand(name) {
    var key = String(name || '').toLowerCase();
    if (commands[key]) return commands[key];
    if (aliases[key] && commands[aliases[key]]) return commands[aliases[key]];

    var squashed = key.replace(/-/g, '');
    var found = null;
    Object.keys(commands).some(function (canonical) {
      if (canonical.replace(/-/g, '') === squashed) {
        found = commands[canonical];
        return true;
      }
      return false;
    });
    return found;
  }

  function commandName(name) {
    var cmd = resolveCommand(name);
    return cmd ? cmd.display : name;
  }

  function canonicalKey(cmd) {
    var keys = Object.keys(commands);
    for (var i = 0; i < keys.length; i++) {
      if (commands[keys[i]] === cmd) return keys[i];
    }
    return '';
  }

  function commandHelp(name) {
    var cmd = resolveCommand(name);
    if (!cmd) {
      return lines([
        { text: 'Get-Help : Cannot find help for \'' + name + '\'.', cls: 't-err' },
        { text: 'Run Get-Help for the full list, or Get-Command to list cmdlets.', cls: 't-dim' }
      ]);
    }

    var key = canonicalKey(cmd);
    var detail = HELP_DETAILS[key] || {};
    var items = [
      { text: 'NAME', cls: 't-th' },
      { text: '  ' + cmd.display, cls: 't-out' },
      { text: 'SYNOPSIS', cls: 't-th' },
      { text: '  ' + cmd.synopsis, cls: 't-out' },
      { text: 'SYNTAX', cls: 't-th' },
      { text: '  ' + (detail.usage || cmd.display), cls: 't-out' }
    ];

    var aliasNames = Object.keys(aliases).filter(function (alias) {
      return aliases[alias] === key;
    });
    if (aliasNames.length) {
      items.push({ text: 'ALIASES', cls: 't-th' });
      items.push({ text: '  ' + aliasNames.join(', '), cls: 't-out' });
    }

    if (detail.examples && detail.examples.length) {
      items.push({ text: 'EXAMPLES', cls: 't-th' });
      detail.examples.forEach(function (example) {
        items.push({ text: '  ' + example, cls: 't-out' });
      });
    }

    items.push({ text: 'RELATED', cls: 't-th' });
    items.push({ text: '  Get-Command, Clear-Host', cls: 't-dim' });
    return lines(items);
  }

  function editDistance(a, b) {
    var rows = a.length + 1;
    var cols = b.length + 1;
    var matrix = [];
    for (var i = 0; i < rows; i++) {
      matrix[i] = [i];
      for (var j = 1; j < cols; j++) matrix[i][j] = 0;
    }
    for (var j = 0; j < cols; j++) matrix[0][j] = j;

    for (var r = 1; r < rows; r++) {
      for (var c = 1; c < cols; c++) {
        var cost = a.charAt(r - 1) === b.charAt(c - 1) ? 0 : 1;
        matrix[r][c] = Math.min(
          matrix[r - 1][c] + 1,
          matrix[r][c - 1] + 1,
          matrix[r - 1][c - 1] + cost
        );
      }
    }
    return matrix[rows - 1][cols - 1];
  }

  function closestFrom(wanted, pool) {
    var best = '';
    var bestScore = 99;
    pool.forEach(function (candidate) {
      var score = editDistance(wanted, candidate.toLowerCase());
      if (score < bestScore) {
        bestScore = score;
        best = candidate;
      }
    });

    if (bestScore <= 2 || (wanted.length > 8 && bestScore <= 3)) return best;
    return '';
  }

  function suggestCommand(name) {
    var wanted = String(name || '').toLowerCase();
    if (!wanted) return '';
    var pool = [];
    Object.keys(commands).forEach(function (key) { pool.push(commands[key].display); });
    Object.keys(aliases).forEach(function (key) { pool.push(key); });
    return closestFrom(wanted, pool);
  }

  function suggestPipeline(name) {
    var wanted = String(name || '').toLowerCase();
    if (!wanted) return '';
    return closestFrom(wanted, Object.keys(pipelineCommands));
  }

  /* ---------- pipeline stages ---------- */

  function filterRows(input, tokens) {
    if (!input || input.kind !== 'table') return input;
    var args = tokens.slice();
    if (args[0] && args[0].toLowerCase() === '-property') args.shift();
    var property = args.shift();
    if (!property) return input;
    property = property.replace(/^\$_\./, '');
    var op = (args.shift() || '-eq').toLowerCase();
    var wanted = args.join(' ');
    var wantedLower = wanted.toLowerCase();

    var rows = input.rows.filter(function (row) {
      var actual = row[property] == null ? '' : String(row[property]);
      var value = actual.toLowerCase();
      if (op === '-eq') return value === wantedLower;
      if (op === '-ne') return value !== wantedLower;
      if (op === '-like') return wildcard(value, wantedLower);
      if (op === '-notlike') return !wildcard(value, wantedLower);
      if (op === '-gt') return value > wantedLower;
      if (op === '-lt') return value < wantedLower;
      return value === wantedLower;
    });

    return Object.assign({}, input, { rows: rows });
  }

  function wildcard(value, pattern) {
    var escaped = pattern.replace(/[.+^${}()|[\]\\]/g, '\\$&').replace(/\*/g, '.*').replace(/\?/g, '.');
    return new RegExp('^' + escaped + '$', 'i').test(value);
  }

  var pipelineCommands = {
    'sort-object': function (input, tokens) {
      if (!input || input.kind !== 'table') return input;
      var p = parseArgs(tokens);
      var property = p.positional[0] || p.params.property;
      if (!property) return input;
      var descending = !!p.flags.descending;
      var rows = input.rows.slice().sort(function (a, b) {
        var av = a[property] == null ? '' : String(a[property]);
        var bv = b[property] == null ? '' : String(b[property]);
        var result = av.localeCompare(bv, undefined, { numeric: true, sensitivity: 'base' });
        return descending ? -result : result;
      });
      return Object.assign({}, input, { rows: rows });
    },

    'where-object': function (input, tokens) {
      return filterRows(input, tokens);
    },

    'select-object': function (input, tokens) {
      if (!input || input.kind !== 'table') return input;
      var p = parseArgs(tokens);
      var rows = input.rows.slice();
      if (p.params.first) rows = rows.slice(0, parseInt(p.params.first, 10) || 0);
      if (p.params.last) rows = rows.slice(-(parseInt(p.params.last, 10) || 0));
      var output = Object.assign({}, input, { rows: rows });
      if (p.params.property) {
        var wanted = p.params.property.split(',').map(function (s) { return s.trim(); });
        output.columns = input.columns.filter(function (col) {
          return wanted.some(function (name) { return name.toLowerCase() === col.key.toLowerCase(); });
        });
      }
      return output;
    },

    'measure-object': function (input) {
      var count = input && input.kind === 'table' ? input.rows.length : 0;
      return lines([{ text: 'Count : ' + count, cls: 't-out' }]);
    },

    'format-table': function (input) {
      if (input) input.list = false;
      return input;
    },

    'format-list': function (input) {
      if (input) input.list = true;
      return input;
    },

    'out-string': function (input) {
      return input;
    },

    'convertto-json': function (input) {
      if (!input || input.kind !== 'table') return input;
      return lines([{ text: JSON.stringify(input.rows, null, 2), cls: 't-out' }]);
    }
  };

  var pipelineAliases = {
    sort: 'sort-object',
    where: 'where-object', '?': 'where-object',
    select: 'select-object', measure: 'measure-object',
    ft: 'format-table', fl: 'format-list',
    json: 'convertto-json'
  };

  function resolvePipeline(name) {
    var key = String(name || '').toLowerCase();
    if (pipelineCommands[key]) return pipelineCommands[key];
    if (pipelineAliases[key] && pipelineCommands[pipelineAliases[key]]) {
      return pipelineCommands[pipelineAliases[key]];
    }
    return null;
  }

  /* ---------- tokenizer / runner ---------- */

  function tokenize(text) {
    var tokens = [];
    var current = '';
    var quote = null;

    for (var i = 0; i < text.length; i++) {
      var ch = text.charAt(i);
      if (quote) {
        if (ch === quote) quote = null;
        else current += ch;
      } else if (ch === '"' || ch === "'") {
        quote = ch;
      } else if (ch === '|') {
        if (current) { tokens.push(current); current = ''; }
        tokens.push('|');
      } else if (/\s/.test(ch)) {
        if (current) { tokens.push(current); current = ''; }
      } else {
        current += ch;
      }
    }
    if (current) tokens.push(current);
    return tokens;
  }

  function run(raw) {
    var text = String(raw || '').trim();
    if (!out) return;

    if (bootState) finishBoot();
    if (playback) playback.flush();

    if (!text) {
      out.appendChild(makeEcho('').el);
      scrollBottom();
      return;
    }

    history.push(text);
    hPos = history.length;

    var tokens = tokenize(text);
    var stages = [[]];
    tokens.forEach(function (token) {
      if (token === '|') stages.push([]);
      else stages[stages.length - 1].push(token);
    });

    var value = null;
    var failed = false;

    capture = [];

    stages.forEach(function (stage, index) {
      if (failed) return;
      if (!stage.length) {
        say('ParserError: empty pipeline element.', 't-err');
        failed = true;
        return;
      }

      var name = stage[0];
      var args = stage.slice(1);

      if (index > 0) {
        var pipeFn = resolvePipeline(name);
        if (!pipeFn) {
          say(commandName(name) + ' : The term \'' + name + '\' is not recognized as a pipeline cmdlet.', 't-err');
          var pipeHint = suggestPipeline(name);
          say(pipeHint ? 'Did you mean \'' + pipeHint + '\'?' : 'Pipeline stages: Sort-Object, Where-Object, Select-Object, Measure-Object, Format-Table, Format-List, ConvertTo-Json.', 't-dim');
          failed = true;
          return;
        }
        try {
          value = pipeFn(value, args);
        } catch (err) {
          say(name + ' : ' + err.message, 't-err');
          failed = true;
        }
        return;
      }

      var cmd = resolveCommand(name);
      if (!cmd) {
        say(commandName(name) + ' : The term \'' + name + '\' is not recognized as a name of a cmdlet, function, script file, or executable program.', 't-err');
        var hint = suggestCommand(name);
        if (hint) say('Did you mean \'' + hint + '\'?', 't-dim');
        if (hint && hint.toLowerCase() !== 'get-help') say('Try Get-Help ' + hint + '.', 't-dim');
        if (!hint) say('Check the spelling of the name, or use Get-Command to list the cmdlets in this session.', 't-dim');
        failed = true;
        return;
      }

      try {
        value = cmd.run(args, value);
      } catch (err) {
        say(commandName(name) + ' : ' + err.message, 't-err');
        failed = true;
      }
    });

    if (!failed) render(value);

    var nodes = capture || [];
    capture = null;
    playCommand(text, nodes);
  }

  /* ---------- history, tab completion, chips ---------- */

  var history = [];
  var hPos = 0;

  function completionPool() {
    var pool = [];
    Object.keys(commands).forEach(function (key) { pool.push(commands[key].display); });
    Object.keys(aliases).forEach(function (key) { pool.push(key); });
    return pool.filter(function (item, index) { return pool.indexOf(item) === index; });
  }

  function argumentPool(head) {
    var cmd = resolveCommand(head[0]);
    var key = cmd ? canonicalKey(cmd) : '';

    if (key === 'get-exam' || key === 'start-exam') {
      return EXAMS.map(function (exam) { return exam.Code; }).concat([
        'live', 'building', 'fundamentals', 'associate', 'expert'
      ]);
    }
    if (key === 'set-location') return SECTIONS.concat(['portfolio', '..', '~']);
    if (key === 'get-content') return ['focus.txt', 'about.txt', 'contact.txt'];
    if (key === 'set-theme') return ['light', 'dark'];
    if (key === 'get-project') {
      return ['infra', 'apps', 'games'].concat(PROJECTS.map(function (project) { return project.Name; }));
    }
    if (key === 'get-help') return completionPool();
    return [];
  }

  function handleTab(event) {
    if (playback) playback.flush();
    var value = input.value;
    if (!value) return;

    var endsWithSpace = /\s$/.test(value);
    var tokens = value.trim().split(/\s+/);
    var current = endsWithSpace ? '' : tokens[tokens.length - 1];
    var head = endsWithSpace ? tokens : tokens.slice(0, -1);
    var directoryPrefix = /^\.\\/.test(current) ? '.\\' : '';
    var needle = current.replace(/^\.\\/, '').toLowerCase();
    var pool = head.length ? argumentPool(head) : completionPool();

    var matches = pool.filter(function (item) {
      return item.toLowerCase().indexOf(needle) === 0;
    });
    var seen = {};
    matches = matches.filter(function (item) {
      var key = item.toLowerCase();
      if (seen[key]) return false;
      seen[key] = true;
      return true;
    });

    if (!matches.length) return;
    event.preventDefault();

    if (matches.length === 1) {
      var completion = directoryPrefix + matches[0].replace(/^\.\\/, '');
      if (!head.length) completion += ' ';
      input.value = value.slice(0, value.length - current.length) + completion;
    } else {
      say(matches.join('  '), 't-dim');
      scrollBottom();
    }
  }

  if (input) {
    input.addEventListener('keydown', function (event) {
      var key = String(event.key || '').toLowerCase();

      if ((event.ctrlKey || event.metaKey) && key === 'l') {
        event.preventDefault();
        if (bootState) finishBoot();
        if (playback) playback.flush();
        commands['clear-host'].run();
        return;
      }

      if (event.ctrlKey && !event.metaKey && key === 'c' &&
          input.selectionStart === input.selectionEnd) {
        event.preventDefault();
        input.value = '';
        if (bootState) finishBoot();
        if (playback) playback.flush();
        say('^C', 't-dim');
        scrollBottom();
        return;
      }

      if (event.key === 'Enter') {
        event.preventDefault();
        var value = input.value;
        input.value = '';
        run(value);
      } else if (event.key === 'ArrowUp') {
        if (!history.length) return;
        event.preventDefault();
        hPos = Math.max(0, hPos - 1);
        input.value = history[hPos] || '';
      } else if (event.key === 'ArrowDown') {
        event.preventDefault();
        hPos = Math.min(history.length, hPos + 1);
        input.value = history[hPos] || '';
      } else if (event.key === 'Tab') {
        handleTab(event);
      } else if (event.key === 'Escape') {
        input.blur();
      }
    });
  }

  if (term) {
    term.addEventListener('click', function (event) {
      if (event.target.closest('a, button')) return;
      if (window.getSelection && String(window.getSelection()).length) return;
      if (input) input.focus();
    });
  }

  Array.prototype.forEach.call(document.querySelectorAll('[data-cmd]'), function (btn) {
    btn.addEventListener('click', function () {
      run(btn.getAttribute('data-cmd'));
      if (input) input.focus();
    });
  });

  /* ---------- GitHub snapshot (no API calls) ---------- */

  var stats = window.GH_STATS;

  if (stats && stats.totals && stats.user) {
    function setStat(key, value) {
      var el = document.querySelector('[data-gh="' + key + '"]');
      if (el && typeof value === 'number') el.textContent = value;
    }
    setStat('repos', stats.user.publicRepos);
    setStat('stars', stats.totals.stars);
    setStat('forks', stats.totals.forks);
    setStat('followers', stats.user.followers);

    var list = document.getElementById('gh-top');
    if (list && Array.isArray(stats.top) && stats.top.length) {
      list.replaceChildren();
      stats.top.slice(0, 3).forEach(function (repo) {
        var li = document.createElement('li');
        var a = document.createElement('a');
        a.href = repo.url;
        a.target = '_blank';
        a.rel = 'noopener';

        var name = document.createElement('span');
        name.className = 'rname';
        name.textContent = repo.name;

        var dots = document.createElement('span');
        dots.className = 'dots';
        dots.setAttribute('aria-hidden', 'true');

        var stars = document.createElement('span');
        stars.className = 'stars';
        stars.textContent = repo.stars + ' \u2605';

        a.appendChild(name);
        a.appendChild(dots);
        a.appendChild(stars);
        li.appendChild(a);
        list.appendChild(li);
      });
    }
  }

  var ghNote = document.getElementById('gh-note-count');
  if (ghNote && stats && stats.user && typeof stats.user.publicRepos === 'number') {
    ghNote.textContent = stats.user.publicRepos +
      ' public repositories, mostly PowerShell and mostly built to solve one specific annoyance.';
  }

  /* ---------- nav scrollspy ---------- */

  var navLinks = Array.prototype.slice.call(document.querySelectorAll('.nav a[href^="#"]'));
  var navEl = document.querySelector('.nav');
  var linkById = {};
  navLinks.forEach(function (link) { linkById[link.getAttribute('href').slice(1)] = link; });

  function navEdges() {
    if (!navEl) return;
    navEl.classList.toggle('is-scrollable', navEl.scrollWidth > navEl.clientWidth + 1);
  }
  navEdges();
  window.addEventListener('resize', navEdges);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(navEdges);

  var observed = Object.keys(linkById)
    .map(function (id) { return document.getElementById(id); })
    .filter(Boolean);

  if (observed.length) {
    var ticking = false;
    var currentId = '';

    function spy() {
      ticking = false;
      var current = observed[0];

      observed.forEach(function (el) {
        if (el.getBoundingClientRect().top <= 150) current = el;
      });

      var atBottom = window.innerHeight + window.scrollY >=
        document.documentElement.scrollHeight - 8;
      if (atBottom) current = observed[observed.length - 1];

      var nextId = current.id;
      if (nextId === currentId) return;
      currentId = nextId;

      navLinks.forEach(function (link) { link.removeAttribute('aria-current'); });
      var active = linkById[nextId];
      if (!active) return;
      active.setAttribute('aria-current', 'true');

      if (navEl && navEl.scrollWidth > navEl.clientWidth + 1) {
        var left = active.getBoundingClientRect().left - navEl.getBoundingClientRect().left +
          navEl.scrollLeft - (navEl.clientWidth - active.offsetWidth) / 2;
        navEl.scrollTo({
          left: Math.max(0, left),
          behavior: reduceMotion.matches ? 'auto' : 'smooth'
        });
      }
    }

    function onScroll() {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(spy);
    }

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    spy();
  }

  /* ---------- contact form ---------- */

  var form = document.getElementById('contact-form');
  var note = document.getElementById('form-note');
  var formFallback = document.getElementById('form-fallback');

  if (form) {
    form.addEventListener('submit', function (event) {
      event.preventDefault();
      if (typeof form.reportValidity === 'function' && !form.reportValidity()) return;

      var data = new FormData(form);
      var name = data.get('name') || '';
      var email = data.get('email') || '';
      var message = data.get('message') || '';

      var subject = encodeURIComponent('Portfolio enquiry from ' + name);
      var body = encodeURIComponent(message + '\n\n\u2014 ' + name + ' (' + email + ')');

      if (note) note.textContent = 'opening your mail client\u2026';
      if (formFallback) formFallback.hidden = false;
      window.location.href = 'mailto:chris.munn@outlook.com?subject=' + subject + '&body=' + body;

      window.setTimeout(function () {
        if (note && note.textContent.indexOf('opening') === 0) {
          note.textContent = 'if nothing opened, use the address below';
        }
      }, 2500);
    });
  }

  function legacyCopy(text, done) {
    var area = document.createElement('textarea');
    area.value = text;
    area.setAttribute('readonly', '');
    area.style.position = 'fixed';
    area.style.opacity = '0';
    document.body.appendChild(area);
    area.select();
    try { document.execCommand('copy'); done(); } catch (e) { /* clipboard blocked */ }
    area.remove();
  }

  function copyText(text, done) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done, function () {
        legacyCopy(text, done);
      });
    } else {
      legacyCopy(text, done);
    }
  }

  var copyEmail = document.getElementById('copy-email');
  if (copyEmail) {
    copyEmail.addEventListener('click', function () {
      copyText('chris.munn@outlook.com', function () {
        copyEmail.textContent = 'copied';
        window.setTimeout(function () { copyEmail.textContent = 'copy address'; }, 1600);
      });
    });
  }

  /* ---------- footer year ---------- */

  var year = document.getElementById('year');
  if (year) year.textContent = new Date().getFullYear();

  /* ============================================================
     fireworks -> CV download (5 seconds)
     ============================================================ */

  var fxCanvas = document.getElementById('fireworks');
  var fxCtx = fxCanvas ? fxCanvas.getContext('2d') : null;
  var fxRockets = [];
  var fxSparks = [];
  var fxRaf = 0;
  var fxTimer = 0;
  var fxBusy = false;
  var fxStart = 0;
  var fxLast = 0;
  var fxSpawn = 0;
  var fxW = 0;
  var fxH = 0;
  var fxColors = ['#5ee6a8', '#7cc9ff', '#ffc46b', '#bda4ff', '#ff8f8f', '#f4fbff'];

  function sizeFx() {
    if (!fxCanvas) return;
    var dpr = Math.min(2, window.devicePixelRatio || 1);
    fxW = window.innerWidth;
    fxH = window.innerHeight;
    fxCanvas.width = Math.floor(fxW * dpr);
    fxCanvas.height = Math.floor(fxH * dpr);
    fxCanvas.style.width = fxW + 'px';
    fxCanvas.style.height = fxH + 'px';
    if (fxCtx) fxCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function spawnRocket() {
    var color = fxColors[Math.floor(Math.random() * fxColors.length)];
    fxRockets.push({
      x: fxW * (0.12 + Math.random() * 0.76),
      y: fxH + 10,
      vx: (Math.random() - 0.5) * 1.6,
      vy: -(6.5 + Math.random() * 3.5),
      targetY: fxH * (0.14 + Math.random() * 0.3),
      color: color
    });
  }

  function explode(x, y, color) {
    var count = 54 + Math.floor(Math.random() * 28);
    for (var i = 0; i < count; i++) {
      var angle = Math.random() * Math.PI * 2;
      var speed = 1.6 + Math.random() * 5.4;
      fxSparks.push({
        x: x,
        y: y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        life: 1,
        decay: 0.012 + Math.random() * 0.012,
        color: color,
        size: 1.2 + Math.random() * 2.1
      });
    }
  }

  function fxFrame(now) {
    if (!fxBusy || !fxCtx) return;

    var dt = Math.min(34, now - (fxLast || now));
    fxLast = now;
    var k = dt / 16.7;
    var elapsed = now - fxStart;

    fxCtx.globalCompositeOperation = 'destination-out';
    fxCtx.fillStyle = 'rgba(0,0,0,' + Math.min(0.4, 0.2 * k).toFixed(3) + ')';
    fxCtx.fillRect(0, 0, fxW, fxH);
    fxCtx.globalCompositeOperation = 'lighter';

    if (elapsed < 3900 && now - fxSpawn > 260) {
      fxSpawn = now;
      spawnRocket();
      if (Math.random() > 0.55) spawnRocket();
    }

    fxRockets = fxRockets.filter(function (rocket) {
      rocket.x += rocket.vx * k;
      rocket.y += rocket.vy * k;
      rocket.vy += 0.055 * k;

      fxCtx.strokeStyle = rocket.color;
      fxCtx.lineWidth = 2;
      fxCtx.beginPath();
      fxCtx.moveTo(rocket.x - rocket.vx * 3, rocket.y - rocket.vy * 3);
      fxCtx.lineTo(rocket.x, rocket.y);
      fxCtx.stroke();

      if (rocket.y <= rocket.targetY || rocket.vy >= -0.4) {
        explode(rocket.x, rocket.y, rocket.color);
        return false;
      }
      return true;
    });

    fxSparks = fxSparks.filter(function (spark) {
      spark.x += spark.vx * k;
      spark.y += spark.vy * k;
      spark.vy += 0.045 * k;
      spark.vx *= 0.988;
      spark.vy *= 0.988;
      spark.life -= spark.decay * k;
      if (spark.life <= 0) return false;

      fxCtx.globalAlpha = Math.max(0, spark.life);
      fxCtx.fillStyle = spark.color;
      fxCtx.beginPath();
      fxCtx.arc(spark.x, spark.y, spark.size * spark.life, 0, Math.PI * 2);
      fxCtx.fill();
      fxCtx.globalAlpha = 1;
      return true;
    });

    fxRaf = window.requestAnimationFrame(fxFrame);
  }

  function triggerCvDownload() {
    var a = document.createElement('a');
    a.href = 'Christopher%20Munn%20-%20CV.pdf';
    a.download = 'Christopher Munn - CV.pdf';
    a.rel = 'noopener';
    document.body.appendChild(a);
    a.click();
    a.remove();
    announce('CV download started.');
  }

  function startCvDownload() {
    if (fxBusy) return;

    if (reduceMotion.matches || !fxCanvas || !fxCtx) {
      triggerCvDownload();
      return;
    }

    fxBusy = true;
    fxRockets = [];
    fxSparks = [];
    fxStart = performance.now();
    fxLast = fxStart;
    fxSpawn = 0;
    sizeFx();
    if (fxCtx) fxCtx.clearRect(0, 0, fxW, fxH);
    fxCanvas.hidden = false;
    fxCanvas.classList.add('is-on');
    announce('Fireworks. Your CV will download in five seconds.');
    fxRaf = window.requestAnimationFrame(fxFrame);

    fxTimer = window.setTimeout(function () {
      fxBusy = false;
      window.cancelAnimationFrame(fxRaf);
      fxCanvas.classList.remove('is-on');
      window.setTimeout(function () {
        if (fxCtx) fxCtx.clearRect(0, 0, fxW, fxH);
        fxCanvas.hidden = true;
      }, 420);
      triggerCvDownload();
    }, 5000);
  }

  Array.prototype.forEach.call(document.querySelectorAll('a[data-cv]'), function (link) {
    link.addEventListener('click', function (event) {
      event.preventDefault();
      startCvDownload();
    });
  });

  /* ============================================================
     Konami code -> matrix + spinning controllers + 8-bit audio
     ============================================================ */

  var KONAMI = ['arrowup', 'arrowup', 'arrowdown', 'arrowdown', 'arrowleft', 'arrowright', 'arrowleft', 'arrowright', 'b', 'a'];
  var konamiSeq = [];
  var konamiActive = false;
  var konamiTimer = 0;
  var matrixRaf = 0;
  var ctrlRaf = 0;
  var matrixCtx = null;
  var matrixW = 0;
  var matrixH = 0;
  var matrixDrops = [];
  var matrixSpeeds = [];
  var matrixLast = 0;
  var controllers = [];
  var audio = document.getElementById('konami-audio');
  var konamiOverlay = document.getElementById('konami');
  var matrixCanvas = document.getElementById('matrix');
  var ctrlLayer = document.getElementById('controllers');

  if (matrixCanvas) matrixCtx = matrixCanvas.getContext('2d');

  var GAMEPAD = '<svg viewBox="0 0 64 44" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">' +
    '<path d="M20 11h24c7.2 0 11.4 5.1 12.4 12l2.1 9.3c1.1 5-3.1 8.7-7.4 5.7l-7.2-5.1c-1.2-.9-2.7-1.4-4.2-1.4H24.3c-1.5 0-3 .5-4.2 1.4L12.9 38c-4.3 3-8.5-.7-7.4-5.7l2.1-9.3C8.6 16.1 12.8 11 20 11Z"/>' +
    '<path d="M20 21h9M24.5 16.5v9"/>' +
    '<circle cx="42.5" cy="19.5" r="2.2" fill="currentColor" stroke="none"/>' +
    '<circle cx="48.5" cy="24.5" r="2.2" fill="currentColor" stroke="none"/></svg>';

  function sizeMatrix() {
    if (!matrixCanvas) return;
    var dpr = Math.min(2, window.devicePixelRatio || 1);
    matrixW = window.innerWidth;
    matrixH = window.innerHeight;
    matrixCanvas.width = Math.floor(matrixW * dpr);
    matrixCanvas.height = Math.floor(matrixH * dpr);
    matrixCanvas.style.width = matrixW + 'px';
    matrixCanvas.style.height = matrixH + 'px';
    if (matrixCtx) {
      matrixCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
      matrixCtx.fillStyle = '#030609';
      matrixCtx.fillRect(0, 0, matrixW, matrixH);
    }

    var fontSize = 18;
    var columns = Math.ceil(matrixW / fontSize);
    matrixDrops = [];
    matrixSpeeds = [];
    for (var i = 0; i < columns; i++) {
      matrixDrops.push(Math.random() * (matrixH / fontSize));
      matrixSpeeds.push(0.25 + Math.random() * 0.4);
    }
  }

  function matrixFrame(now) {
    if (!konamiActive || !matrixCtx) return;

    if (now - matrixLast > 55) {
      matrixLast = now;
      matrixCtx.fillStyle = 'rgba(3,6,9,0.13)';
      matrixCtx.fillRect(0, 0, matrixW, matrixH);
      matrixCtx.font = '18px ui-monospace, Consolas, monospace';

      var chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789@#$%^&*';
      for (var i = 0; i < matrixDrops.length; i++) {
        var x = i * 18;
        for (var tail = 0; tail < 3; tail++) {
          var char = chars.charAt(Math.floor(Math.random() * chars.length));
          var y = (matrixDrops[i] - tail) * 18;
          matrixCtx.fillStyle = tail === 0
            ? (Math.random() < 0.07 ? '#c9ffdf' : '#2fbf6f')
            : (tail === 1 ? '#1f8a50' : '#125e36');
          matrixCtx.fillText(char, x, y);
        }

        if (matrixDrops[i] * 18 > matrixH && Math.random() > 0.972) matrixDrops[i] = -2;
        matrixDrops[i] += matrixSpeeds[i];
      }
    }
    matrixRaf = window.requestAnimationFrame(matrixFrame);
  }

  function buildControllers() {
    if (!ctrlLayer) return;
    ctrlLayer.replaceChildren();
    controllers = [];
    var count = window.innerWidth < 620 ? 8 : 14;
    var pad = 34;

    for (var i = 0; i < count; i++) {
      var size = 34 + Math.random() * 42;
      var wrap = document.createElement('div');
      wrap.className = 'ctrl';
      wrap.style.width = size + 'px';
      wrap.style.height = size + 'px';

      var inner = document.createElement('div');
      inner.className = 'ctrl-inner';
      inner.style.animationDuration = (1.3 + Math.random() * 1.7).toFixed(2) + 's';
      inner.style.animationDirection = Math.random() < 0.5 ? 'normal' : 'reverse';
      inner.innerHTML = GAMEPAD;

      wrap.appendChild(inner);
      ctrlLayer.appendChild(wrap);

      controllers.push({
        el: wrap,
        x: pad + Math.random() * Math.max(1, window.innerWidth - size - pad * 2),
        y: pad + Math.random() * Math.max(1, window.innerHeight - size - pad * 2),
        vx: (Math.random() < 0.5 ? -1 : 1) * (0.25 + Math.random() * 0.55),
        vy: (Math.random() < 0.5 ? -1 : 1) * (0.25 + Math.random() * 0.55),
        size: size
      });
    }
    ctrlTick();
  }

  function ctrlTick() {
    if (!konamiActive) return;
    var maxX = window.innerWidth;
    var maxY = window.innerHeight;

    controllers.forEach(function (ctrl) {
      ctrl.x += ctrl.vx;
      ctrl.y += ctrl.vy;

      if (ctrl.x <= 0) { ctrl.x = 0; ctrl.vx *= -1; }
      else if (ctrl.x >= maxX - ctrl.size) { ctrl.x = maxX - ctrl.size; ctrl.vx *= -1; }

      if (ctrl.y <= 0) { ctrl.y = 0; ctrl.vy *= -1; }
      else if (ctrl.y >= maxY - ctrl.size) { ctrl.y = maxY - ctrl.size; ctrl.vy *= -1; }

      ctrl.el.style.transform = 'translate(' + ctrl.x.toFixed(1) + 'px,' + ctrl.y.toFixed(1) + 'px)';
    });

    ctrlRaf = window.requestAnimationFrame(ctrlTick);
  }

  function stopKonami() {
    if (!konamiActive) return;
    konamiActive = false;
    window.clearTimeout(konamiTimer);
    window.cancelAnimationFrame(matrixRaf);
    window.cancelAnimationFrame(ctrlRaf);
    if (konamiOverlay) konamiOverlay.hidden = true;
    if (ctrlLayer) ctrlLayer.replaceChildren();
    controllers = [];
    if (audio) {
      try {
        audio.pause();
        audio.currentTime = 0;
      } catch (e) { /* not loaded */ }
    }
  }

  function startKonami() {
    if (konamiActive || !konamiOverlay) return false;
    if (reduceMotion.matches) {
      announce('Cheat code found. Motion effects are reduced, so the matrix is skipped.');
      return false;
    }
    konamiActive = true;
    konamiOverlay.hidden = false;
    sizeMatrix();
    buildControllers();
    matrixLast = 0;
    matrixRaf = window.requestAnimationFrame(matrixFrame);

    if (audio) {
      if (!audio.getAttribute('src')) {
        audio.setAttribute('src', audio.getAttribute('data-src') || 'the-return-of-the-8-bit-era-301292.mp3');
      }
      audio.volume = 0.5;
      try {
        audio.currentTime = 0;
        var played = audio.play();
        if (played && played.catch) played.catch(function () { /* no track yet */ });
      } catch (e) { /* no track yet */ }
    }

    announce('Cheat code activated. Matrix mode for five seconds. Press Escape to exit.');
    konamiTimer = window.setTimeout(stopKonami, 5000);
  }

  window.addEventListener('keydown', function (event) {
    var target = event.target;
    var tag = target && target.tagName;
    var typing = tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' ||
      (target && target.isContentEditable);

    if (event.key === '/' && !typing && !event.ctrlKey && !event.metaKey && !event.altKey) {
      event.preventDefault();
      if (input) input.focus();
      return;
    }

    if ((event.ctrlKey || event.metaKey) && !typing &&
        String(event.key || '').toLowerCase() === 'l') {
      event.preventDefault();
      if (bootState) finishBoot();
      if (playback) playback.flush();
      commands['clear-host'].run();
      return;
    }

    if (event.key === 'Escape' && konamiActive) {
      stopKonami();
      return;
    }

    var key = String(event.key || '').toLowerCase();
    if (KONAMI.indexOf(key) === -1) {
      konamiSeq = [];
      return;
    }

    konamiSeq.push(key);
    if (konamiSeq.length > KONAMI.length) konamiSeq.shift();

    if (konamiSeq.length === KONAMI.length && konamiSeq.every(function (value, index) {
      return value === KONAMI[index];
    })) {
      konamiSeq = [];
      startKonami();
    }
  });

  window.addEventListener('resize', function () {
    if (konamiActive) {
      sizeMatrix();
      buildControllers();
    }
    if (fxBusy) sizeFx();
  });

  bootTerminal();
})();
