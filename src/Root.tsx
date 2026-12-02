import React from "react";
import { Composition } from "remotion";
import { PopUpBookV1 } from "./PopUpBookV1";
import { PopUpBookV2 } from "./PopUpBookV2";
import { PopUpBookV3 } from "./PopUpBookV3";
import { PopUpBookV4 } from "./PopUpBookV4";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="PopUpBookV1"
        component={PopUpBookV1}
        durationInFrames={1140}
        fps={30}
        width={1920}
        height={1080}
        defaultProps={{}}
      />
      <Composition
        id="PopUpBookV2"
        component={PopUpBookV2}
        durationInFrames={1140}
        fps={30}
        width={1920}
        height={1080}
        defaultProps={{}}
      />
      <Composition
        id="PopUpBookV3"
        component={PopUpBookV3}
        durationInFrames={1140}
        fps={30}
        width={1920}
        height={1080}
        defaultProps={{}}
      />
      <Composition
        id="PopUpBookV4"
        component={PopUpBookV4}
        durationInFrames={1140}
        fps={30}
        width={1920}
        height={1080}
        defaultProps={{}}
      />
    </>
  );
};
