import axios from 'axios';
import middleware from './_common/middleware.js';

const redirectsHandler = async (url) => {
  const redirects = [url];
  try {
    await axios.get(url, {
      maxRedirects: 12,
      beforeRedirect: (options, response) => {
        redirects.push(response.headers.location);
      },
    });

    return {
      redirects: redirects,
    };
  } catch (error) {
    throw new Error(`Error: ${error.message}`);
  }
};

export const handler = middleware(redirectsHandler);
export default handler;
