import { Config } from "@remotion/cli/config";
Config.setVideoImageFormat("jpeg");
Config.setConcurrency(4); // laptop: leave 2 of 6 cores free (see render notes)
Config.setOverwriteOutput(true);
Config.setChromiumOpenGlRenderer("angle"); // use the laptop GPU for 3D
