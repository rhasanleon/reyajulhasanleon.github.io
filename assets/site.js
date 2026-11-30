'use strict';

function enableNavigation() {
  const header = document.querySelector('.site-header');
  const menu = header.querySelector('.menu-toggle');
  const navigation = header.querySelector('.main-nav');
  const narrow = window.matchMedia('(max-width: 720px)');

  function setOpen(isOpen) {
    navigation.classList.toggle('is-open', isOpen);
    menu.setAttribute('aria-expanded', String(isOpen));
  }
  menu.addEventListener('click', () => setOpen(menu.getAttribute('aria-expanded') === 'false'));
  header.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') {
      setOpen(false);
      menu.focus();
    }
  });
  document.addEventListener('click', (event) => {
    if (!header.contains(event.target)) setOpen(false);
  });
  header.addEventListener('focusout', (event) => {
    if (event.relatedTarget && !header.contains(event.relatedTarget)) setOpen(false);
  });
  narrow.addEventListener('change', () => setOpen(false));
  header.classList.add('nav-ready');
}

function enablePaperFilters() {
  const controls = document.getElementById('paper-tools');
  if (!controls) return;
  const buttons = [...controls.querySelectorAll('[data-filter]')];
  const papers = [...document.querySelectorAll('.publication')];
  const status = document.getElementById('filter-count');

  function showTopic(topic) {
    let count = 0;
    papers.forEach((paper) => {
      paper.hidden = topic !== 'all' && paper.dataset.category !== topic;
      if (!paper.hidden) count++;
    });
    buttons.forEach((button) => button.setAttribute('aria-pressed', String(button.dataset.filter === topic)));
    status.textContent = count === 1 ? 'Showing 1 paper.' : 'Showing ' + count + ' papers.';
  }
  function openLinkedPaper() {
    const paper = papers.find((item) => '#' + item.id === location.hash);
    if (!paper) return;
    if (paper.hidden) showTopic('all');
    paper.querySelector('details').open = true;
  }
  buttons.forEach((button) => button.addEventListener('click', () => showTopic(button.dataset.filter)));
  window.addEventListener('hashchange', openLinkedPaper);
  controls.hidden = false;
  openLinkedPaper();
}

function enableCourseTerms() {
  const tabs = document.getElementById('term-picker');
  if (!tabs) return;
  const buttons = [...tabs.querySelectorAll('[data-panel]')];
  const panels = buttons.map((button) => document.getElementById(button.dataset.panel));

  function select(index, updateAddress = false) {
    buttons.forEach((button, i) => {
      const active = i === index;
      button.tabIndex = active ? 0 : -1;
      button.setAttribute('aria-selected', String(active));
      panels[i].hidden = !active;
    });
    if (updateAddress) history.replaceState(history.state, '', '#' + panels[index].id);
  }
  function indexFromAddress() {
    return panels.findIndex((panel) => '#' + panel.id === location.hash);
  }
  tabs.setAttribute('role', 'tablist');
  buttons.forEach((button, i) => {
    button.setAttribute('role', 'tab');
    button.setAttribute('aria-controls', panels[i].id);
    panels[i].setAttribute('role', 'tabpanel');
    panels[i].setAttribute('aria-labelledby', button.id);
    panels[i].tabIndex = 0;
    button.addEventListener('click', () => select(i, true));
    button.addEventListener('keydown', (event) => {
      const nextIndex = {
        ArrowRight: (i + 1) % buttons.length,
        ArrowDown: (i + 1) % buttons.length,
        ArrowLeft: (i - 1 + buttons.length) % buttons.length,
        ArrowUp: (i - 1 + buttons.length) % buttons.length,
        Home: 0,
        End: buttons.length - 1
      }[event.key];
      if (nextIndex === undefined) return;
      event.preventDefault();
      select(nextIndex, true);
      buttons[nextIndex].focus();
    });
  });
  window.addEventListener('hashchange', () => {
    const index = indexFromAddress();
    if (index !== -1) select(index);
  });
  const requested = indexFromAddress();
  const springOrLater = new Date() >= new Date(2027, 0, 1);
  select(requested !== -1 ? requested : Number(springOrLater));
  tabs.hidden = false;
}

function enableCalculusGraph() {
  const graph = document.getElementById('calculus-plot');
  if (!graph) return;
  const slider = document.getElementById('step-size');
  const output = document.getElementById('step-output');
  const description = document.getElementById('lab-graph-desc');
  const line = document.getElementById('comparison-line');
  const movingPoint = document.getElementById('moving-point');
  const kind = document.getElementById('line-kind');
  const slopeLabel = document.getElementById('slope-value');
  const [left, top, width, height] = graph.dataset.plot.split(' ').map(Number);
  const [xmin, xmax, ymin, ymax] = graph.dataset.bounds.split(' ').map(Number);
  const toX = (x) => left + width * (x - xmin) / (xmax - xmin);
  const toY = (y) => top + height * (ymax - y) / (ymax - ymin);

  function update() {
    const h = Number(slider.value);
    const x = 1 + h;
    const slope = 2 + h;
    const tangent = h === 0;
    const lineType = tangent ? 'Tangent' : 'Secant';
    output.textContent = h.toFixed(2).replace('-', '−');
    line.setAttribute('x1', toX(xmin));
    line.setAttribute('x2', toX(xmax));
    line.setAttribute('y1', toY(1 + slope * (xmin - 1)));
    line.setAttribute('y2', toY(1 + slope * (xmax - 1)));
    movingPoint.setAttribute('cx', toX(x));
    movingPoint.setAttribute('cy', toY(x * x));
    movingPoint.style.display = tangent ? 'none' : '';
    kind.textContent = lineType;
    slopeLabel.textContent = 'Slope = ' + slope.toFixed(2);
    slider.setAttribute('aria-valuetext', 'h equals ' + h + '. ' + lineType + ' slope equals ' + slope.toFixed(2) + '.');
    description.textContent = tangent
      ? 'At h = 0, the limiting line is the tangent to the parabola at (1, 1). Its slope is 2.'
      : 'The secant connects (1, 1) and (' + Number(x.toFixed(2)) + ', ' + Number((x * x).toFixed(4)) + '). Its slope is ' + slope.toFixed(2) + '.';
  }
  slider.addEventListener('input', update);
  update();
  document.getElementById('lab-controls').hidden = false;
}

enableNavigation();
enablePaperFilters();
enableCourseTerms();
enableCalculusGraph();
