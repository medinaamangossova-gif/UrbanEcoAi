import {
  handleGenerateImage,
  type ServerlessRequest,
  type ServerlessResponse,
} from "./_lib/geminiHandlers.ts";

export default async function handler(
  req: ServerlessRequest,
  res: ServerlessResponse
) {
  await handleGenerateImage(req, res);
}
