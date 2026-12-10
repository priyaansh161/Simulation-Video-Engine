import { Config } from "@remotion/cli/config";
Config.setVideoImageFormat("jpeg");
Config.setConcurrency(4); // laptop: leave 2 of 6 cores free
Config.setOverwriteOutput(true);
