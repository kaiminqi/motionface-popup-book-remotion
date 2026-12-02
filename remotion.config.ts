import { Config } from "@remotion/cli/config";

Config.setVideoImageFormat("jpeg");
Config.setOverwriteOutput(true);
Config.setChromiumOpenGlRenderer("angle");
Config.setBrowserExecutable("./.browser/chrome-headless-shell-linux64/chrome-headless-shell");
// WebGL (Three.js) needs software GL fallback in headless shell (Chrome 128+)
Config.setChromiumFlags({
  "enable-unsafe-swiftshader": true,
});
