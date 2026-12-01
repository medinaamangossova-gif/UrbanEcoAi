import {
  handleAnalyzeTerritory,
  type ServerlessRequest,
  type ServerlessResponse,
} from "./_lib/geminiHandlers.ts";

export default async function handler(
  req: ServerlessRequest,
  res: ServerlessResponse
) {
  await handleAnalyzeTerritory(req, res);
}
