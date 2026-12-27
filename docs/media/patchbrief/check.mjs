import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
const read = (name) => readFileSync(name, "utf8").trim();
assert.equal(
  execFileSync("bash", ["measure.sh"], { encoding: "utf8" }).trim(),
  read("proof.txt"),
);
const {
  streams: [video, audio, sub],
} = JSON.parse(
  execFileSync("ffprobe", [
    "-v",
    "error",
    "-show_streams",
    "-of",
    "json",
    "PatchBrief.mp4",
  ]),
);
assert.equal(video.nb_frames, "720");
assert.equal(video.width, 1920);
assert.equal(video.height, 1080);
assert.equal(video.avg_frame_rate, "24/1");
assert.equal(audio.channels, 2);
assert.equal(+audio.duration, 30);
assert.equal(sub.codec_name, "mov_text");
const caps = execFileSync(
  "ffmpeg",
  ["-v", "error", "-i", "PatchBrief.mp4", "-map", "0:s", "-f", "srt", "-"],
  { encoding: "utf8" },
).trim();
const cues = JSON.parse(read("script.json")).cues;
assert.equal(caps, read("captions.srt"));
assert.equal(caps.split("\n\n").length, cues.length);
caps
  .split("\n\n")
  .forEach((cap, i) =>
    assert.equal(cap.split("\n").slice(2).join(" "), cues[i].text),
  );
console.log(
  "Verified mixed-state handoff, comparison, export and embedded captions.",
);
