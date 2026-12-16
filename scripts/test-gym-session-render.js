const fs = require('node:fs');
const vm = require('node:vm');

const documentStub = {
  documentElement: { style: { setProperty() {}, getPropertyValue() { return ''; } } },
  addEventListener() {},
};
const windowStub = { matchMedia: () => ({ matches: false }) };
globalThis.document = documentStub;
globalThis.window = windowStub;
globalThis.navigator = { userAgent: 'node' };

const React = require('react');
const ReactDOMServer = require('react-dom/server');
const Babel = require('@babel/standalone');
React.useLayoutEffect = React.useEffect;

const source = fs.readFileSync('src/gym/app.jsx', 'utf8')
  .replace(/\nReactDOM\.createRoot\(document\.getElementById\('root'\)\)\.render\(<App\/>\);\s*$/, '\n');
const compiled = Babel.transform(source, { presets: ['env', 'react'] }).code
  + '\nglobalThis.__ActiveSession = ActiveSession;';
const context = {
  React,
  console,
  window: windowStub,
  document: documentStub,
  navigator: globalThis.navigator,
  localStorage: { getItem() { return null; }, setItem() {}, removeItem() {} },
  Date,
  setTimeout,
  clearTimeout,
  requestAnimationFrame: callback => callback(),
};

vm.createContext(context);
vm.runInContext(compiled, context);

const now = new Date();
const date = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
const session = {
  id: 'render-test',
  date,
  day: 'Push',
  startedAt: Date.now(),
  exercises: [{ exercise: 'Bench Press', sets: [{ reps: '', weight: '' }, { reps: '', weight: '' }] }],
};
const html = ReactDOMServer.renderToStaticMarkup(React.createElement(context.__ActiveSession, {
  session,
  weekPlan: { Push: [{ exercise: 'Bench Press', sets: 2, reps: '8', weight: '20' }] },
  sessions: [],
  library: [],
  appPrefs: { restSecs: 90 },
  barKg: 20,
  onBar() {},
  onChange() {},
  onSave() {},
  onDiscard() {},
  onBack() {},
  onCreateExercise() {},
  onSetRest() {},
  onPlanSwap() {},
  toast() {},
}));

if (!html.includes('Bench Press') || !html.includes('set-row focus')) {
  throw new Error('The active session did not render its planned exercise and focused set.');
}
console.log('Active session render passed.');
