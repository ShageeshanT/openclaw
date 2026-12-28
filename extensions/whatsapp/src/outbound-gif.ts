import { runFfmpeg } from "openclaw/plugin-sdk/media-runtime";
import { writeExternalFileWithinRoot } from "openclaw/plugin-sdk/security-runtime";
import { resolvePreferredOpenClawTmpDir, withTempWorkspace } from "openclaw/plugin-sdk/temp-path";

const OUTPUT_FILE_NAME = "animation.mp4";

export async function transcodeGifToMp4(gif: Buffer): Promise<Buffer> {
  return await withTempWorkspace(
    { rootDir: resolvePreferredOpenClawTmpDir(), prefix: "whatsapp-gif-" },
    async (workspace) => {
      const inputPath = await workspace.store.write("input.gif", gif, { durable: false });
      await writeExternalFileWithinRoot({
        rootDir: workspace.dir,
        path: OUTPUT_FILE_NAME,
        write: async (outputPath) => {
          await runFfmpeg([
            "-hide_banner",
            "-loglevel",
            "error",
            "-y",
            "-i",
            inputPath,
            "-an",
            "-vf",
            "scale=ceil(iw/2)*2:ceil(ih/2)*2",
            "-c:v",
            "libx264",
            "-pix_fmt",
            "yuv420p",
            "-movflags",
            "+faststart",
            "-f",
            "mp4",
            outputPath,
          ]);
        },
      });
      return await workspace.read(OUTPUT_FILE_NAME);
    },
  );
}
