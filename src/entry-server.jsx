import { PassThrough } from 'node:stream';
import { renderToPipeableStream } from 'react-dom/server';
import { StaticRouter } from 'react-router-dom/server';
import App from './App';

export { publicRoutes } from './content/seo';
export { SITE_URL } from './config/site';

// onAllReady waits for lazy routes, so the HTML holds the full page.
export const render = (url) => new Promise((resolve, reject) => {
  const { pipe } = renderToPipeableStream(<StaticRouter location={url}><App /></StaticRouter>, {
    onAllReady() {
      const out = new PassThrough();
      const chunks = [];
      out.on('data', (c) => chunks.push(c));
      out.on('end', () => resolve(Buffer.concat(chunks).toString('utf8')));
      pipe(out);
    },
    onError: reject,
  });
});
