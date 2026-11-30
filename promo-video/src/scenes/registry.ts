import type React from "react";
import type { SceneKey } from "../timing";
import type { Textures } from "./common";
import { Process3D, ProcessText } from "./Process";
import { Logo3DScene, LogoText } from "./Logo";
import { Services3D, ServicesText } from "./Services";
import { Rocket3D, RocketText } from "./Rocket";
import { More3D, MoreText } from "./More";
import { Industries3D, IndustriesText } from "./Industries";
import { Why3D, WhyText } from "./Why";
import { Cta3D, CtaText } from "./Cta";

type Entry = { three?: React.FC<{ lf: number; tex: Textures }>; text?: React.FC<{ lf: number }> };
export const SCENES_EXTRA: Partial<Record<SceneKey, Entry>> = {
  process: { three: Process3D, text: ProcessText },
  logo: { three: Logo3DScene, text: LogoText },
  services: { three: Services3D, text: ServicesText },
  rocket: { three: Rocket3D, text: RocketText },
  more: { three: More3D, text: MoreText },
  industries: { three: Industries3D, text: IndustriesText },
  why: { three: Why3D, text: WhyText },
  cta: { three: Cta3D, text: CtaText },
};
