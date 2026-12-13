import { getEnv, getStoreName } from './lib/rag.ts';

export default async (): Promise<Response> => {
  const configured = Boolean(getEnv('GEMINI_API_KEY'));
  return Response.json(
    {
      status: configured ? 'ok' : 'missing_api_key',
      edge: true,
      configured,
      rag_store: getStoreName(),
    },
    { status: configured ? 200 : 503 }
  );
};
