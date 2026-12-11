// Generates one image with ImagineArt from the command line, to check the key works.
//   bun run imagine:test "a sleepy cat on a stack of books"
// Bun reads IMAGINE_API_KEY from .env.local automatically.
import { ImagineError, generateImage } from "../convex/imagineArt";

const prompt = process.argv.slice(2).join(" ").trim() || "a small potted succulent, hand-drawn ink sketch with watercolour washes";
console.log(`Generating: ${prompt}`);
try {
  const { id, images } = await generateImage(prompt);
  console.log(`Done (generation ${id}):`);
  for (const url of images) console.log(url);
} catch (err) {
  console.error(err instanceof ImagineError ? `${err.code}: ${err.message}` : err);
  process.exit(1);
}
