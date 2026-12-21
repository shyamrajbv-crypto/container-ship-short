import { Config } from '@remotion/cli/config';

// swangle (ANGLE + SwiftShader) provides full WebGL2 on headless Linux CI runners without a GPU.
Config.setChromiumOpenGlRenderer('swangle');
Config.setVideoImageFormat('jpeg');
Config.setJpegQuality(92);
Config.setConcurrency(2);
Config.setDelayRenderTimeoutInMilliseconds(120000);
