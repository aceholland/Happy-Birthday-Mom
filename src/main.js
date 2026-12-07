import { html, ReactDOM } from './lib/html.js';
import { App } from './App.js';

ReactDOM.createRoot(document.getElementById('root')).render(html`<${App} />`);

