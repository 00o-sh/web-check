import url from 'url';
import middleware from './_common/middleware.js';
import { trace } from './_common/traceroute.js';

const traceRouteHandler = async (urlString, context) => {
  // Parse the URL and get the hostname
  const urlObject = url.parse(urlString);
  const host = urlObject.hostname;

  if (!host) {
    throw new Error('Invalid URL provided');
  }

  const result = await trace(host);

  return {
    message: "Traceroute completed!",
    result,
  };
};

export const handler = middleware(traceRouteHandler);
export default handler;
