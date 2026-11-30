import { Composition } from "remotion";
import { Promo } from "./Promo";
import { DURATION, FPS } from "./timing";
import { fontsLoaded } from "./fonts";

void fontsLoaded;

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition id="Promo" component={Promo} durationInFrames={DURATION} fps={FPS} width={1080} height={1920} defaultProps={{ music: true }} />
      <Composition id="PromoNoMusic" component={Promo} durationInFrames={DURATION} fps={FPS} width={1080} height={1920} defaultProps={{ music: false }} />
    </>
  );
};
