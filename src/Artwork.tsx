import {PowerArt} from "./PowerArt";
import { ExpressiveArt } from "./ExpressiveArt";
import { AiTechArt } from "./AiTechArt";
import {RasterArt} from "./RasterArt";
import {EmojiScene} from "./EmojiScene";
import { ZodiacArt } from "./ZodiacArt";
import { EpicSpaceArt } from "./EpicSpaceArt";
import { InvestmentArt } from "./InvestmentArt";
import { CinemaMysteryArt } from "./CinemaMysteryArt";
import { AscentArt } from "./AscentArt";
import { BrainArt } from "./BrainArt";
import { AncientArt } from "./AncientArt";
import { InkArt } from "./SurfaceArt";
import { VirtualArt } from "./VirtualArt";
import { LandscapeArt } from "./LandscapeArt";
import { SculptureArt } from "./SculptureArt";
import { ClassicMotif } from "./ClassicScene";
import { INITIAL } from "./catalog";
import { RichScene } from "./RichScene";
import { EMOJI_MOTIFS, FAMILIES } from "./catalog";
import { MOTIFS } from "./catalog";
const centerPaths = [
  "M50 15a35 35 0 1 0 0 70a35 35 0 1 0 0-70 M5 70Q50 0 95 30Q50 100 5 70 M20 8Q90 30 80 90",
  "M50 95Q60 55 48 10 M52 65Q10 68 15 28Q55 30 52 65 M52 45Q88 48 90 15Q58 18 52 45 M15 96H85",
  "M0 90L30 30L55 65L75 40L100 90Z M18 55L30 30L43 55 M60 25a15 15 0 1 0 0-30a15 15 0 1 0 0 30",
  "M10 100V50a40 40 0 0 1 80 0v50 M15 80L40 50L65 80L80 65L95 80 M60 40a12 12 0 1 0 0-24a12 12 0 1 0 0 24",
  "M40 30H60L57 48Q85 70 70 95H30Q15 70 43 48Z M40 25H60 M50 25V0 M50 12Q25 15 25 0 M50 20Q80 20 80 5",
  "M50 95L0 40Q50-10 100 40Z M50 95L15 30 M50 95L30 18 M50 95V10 M50 95L70 18 M50 95L85 30",
  "M25 25H75V75H25Z M38 38H62V62H38Z M35 0V25 M50 0V25 M65 0V25 M35 75V100 M50 75V100 M65 75V100 M0 35H25 M0 50H25 M0 65H25 M75 35H100 M75 50H100 M75 65H100",
  "M5 50C5-10 95-10 95 50S5 110 5 50 M50 5C-10 5-10 95 50 95S110 5 50 5 M20 20L80 80 M20 80L80 20",
  "M50 30Q25 12 0 25V85Q25 70 50 90Q75 70 100 85V25Q75 12 50 30V90 M10 40Q30 32 42 40 M10 52Q30 44 42 52 M60 40Q80 32 90 40 M60 52Q80 44 90 52",
  "M20 5H80 M20 95H80 M25 5Q25 35 50 50Q75 65 75 95 M75 5Q75 35 50 50Q25 65 25 95 M30 85L50 65L70 85Z",
  "M10 50a40 40 0 1 0 80 0a40 40 0 1 0-80 0 M25 50a25 25 0 1 0 50 0a25 25 0 1 0-50 0 M0 50H100 M50 0V100",
  "M20 100V85H30V75H40V65H50V55H60V45H70V35H80V25H90V15H100 M15 90Q0 20 60 10Q110 15 85 60Q70 85 50 65",
  "M50 100V60 M50 65Q5 65 10 35Q40 35 50 60Q60 35 90 35Q95 65 50 65 M50 60Q25 20 50 5Q75 20 50 60 M15 92Q50 80 85 92",
  "M20 15Q50 0 80 15L70 90Q50 100 30 90Z M32 18L38 87 M42 15L46 90 M52 15V90 M62 15L60 90 M72 18L65 87 M15 94H85",
  "M15 45H80Q82 80 50 85Q18 80 15 45Z M80 50Q110 45 95 68H78 M5 90H90 M40 38Q25 20 45 5 M60 38Q45 20 65 5",
  "M15 20H85V85H15Z M15 20Q0 5 15 5Q30 5 15 20 M85 85Q100 100 85 100Q70 100 85 85 M30 30V75 M45 30V75 M60 30V75 M75 30V75",
  "M50 10L10 40L25 90L80 85L95 35Z M50 10L50 55L10 40 M50 55L25 90 M50 55L80 85 M50 55L95 35 M10 40L80 85 M25 90L95 35",
  "M35 5H65 M40 5V35L10 85Q5 95 20 95H80Q95 95 90 85L60 35V5 M22 65H78 M30 80H45 M60 72H70",
  "M0 50Q50-10 100 50Q50 110 0 50Z M50 25a25 25 0 1 0 0 50a25 25 0 1 0 0-50 M50 38a12 12 0 1 0 0 24a12 12 0 1 0 0-24",
  "M50 5V95 M5 50H95 M15 15L85 85 M15 85L85 15 M50 20a30 30 0 1 0 0 60a30 30 0 1 0 0-60 M50 15L60 60L50 50L40 40Z",
  "M15 100V40a35 35 0 0 1 70 0V100 M25 100V40a25 25 0 0 1 50 0V100 M5 100H95 M35 100V65H65V100",
  "M50 5a45 45 0 1 0 0 90a45 45 0 1 0 0-90 M50 15a35 35 0 1 0 0 70a35 35 0 1 0 0-70 M50 35a15 15 0 1 0 0 30a15 15 0 1 0 0-30 M50 47a3 3 0 1 0 0 6a3 3 0 1 0 0-6",
  "M38 95L45 35H65L72 95Z M42 35H68V25H42Z M55 10L40 25H70Z M40 27L0 5 M68 27L100 5 M30 95H80",
  "M50 10a40 40 0 1 0 0 80a40 40 0 1 0 0-80 M70 16Q10 50 70 84 M50 0V5 M50 95V100 M0 50H5 M95 50H100",
];
const sidePaths = [
  "M20 100Q80 45 50 0 M45 70Q5 65 15 40Q45 40 45 70 M53 40Q95 40 85 10Q55 10 53 40",
  "M30 100L55 20 M55 50L15 15Q70-5 95 40Z M55 50L30 5 M55 50L70 5",
  "M40 100V0 M40 30L70 10 M40 60L10 40 M40 80L75 60 M30 25H50 M30 55H50 M30 85H50",
  "M10 100Q40 50 90 10 M45 65L20 25 M65 40L100 45 M18 18l10 10m-10 0l10-10 M85 5l10 10m-10 0l10-10 M90 40l10 10m-10 0l10-10",
  "M25 0H75V100H25Z M35 12H65 M35 88H65 M50 25V75 M40 38H60 M40 52H60 M40 66H60",
  "M0 35Q0 0 35 10Q60-10 70 20Q100 10 100 40Q100 60 60 55H10 M10 75Q30 55 50 70Q90 55 95 85H0",
  "M0 10H30L60 40V100 M0 45H20L40 65V100 M0 80H20 M25 5V15 M15 40V50 M15 75V85",
  "M50 100V40 M20 40Q50 0 80 40 M5 25Q50-25 95 25 M40 42a10 10 0 1 0 20 0a10 10 0 1 0-20 0",
  "M10 0H30V100H10Z M35 10H55V100H35Z M65 0L90 5L70 100L50 95Z M15 15H25 M15 22H25 M40 25H50",
  "M20 95L80 5Q100 50 20 95 M20 95L75 15 M40 65L40 35 M52 45L80 45 M0 100H45",
  "M35 5H10V95H35 M65 5H90V95H65 M20 15H30 M70 85H80",
  "M15 0H85V100H15Z M25 20H75V80H25Z M5 5H10V15H5Z M90 5H95V15H90Z M5 85H10V95H5Z M90 85H95V95H90Z",
  "M50 100L40 0 M40 10L5 30 M40 20L90 40 M40 35L0 60 M45 50L100 70 M45 65L0 90",
  "M50 95L60 60L45 40Q40 10 70 15L60 35 M45 45L0 20 M45 45L10 75 M70 15L100 20 M50 95L30 100",
  "M10 0H90V100H10Z M10 50H90 M50 0V100 M10 0L90 100 M90 0L10 100 M10 25L75 100 M25 0L90 75",
  "M20 30Q70 0 90 30Q70 60 20 30L5 15V45Z M80 75Q30 45 10 75Q30 105 80 75L95 60V90Z",
  "M0 10H55V30H100 M0 50H55V70H100 M0 90H55V100 M20 0V20 M30 40V60 M40 80V100",
  "M0 20Q50 20 100 0 M0 40Q50 40 100 20 M0 60Q50 60 100 40 M0 80Q50 80 100 60 M0 100Q50 100 100 80",
  "M10 10H90V90H10Z M50 25a25 25 0 1 0 0 50a25 25 0 1 0 0-50 M25 50H75 M50 25V75 M0 0H100V100H0Z",
  "M0 100V60L30 20L50 50L75 10L100 60V100Z M25 100V70L50 40L80 80V100",
  "M0 0H100Q40 50 100 100H0Q60 50 0 0 M0 25Q30 50 0 75 M100 25Q70 50 100 75",
  "M30 5H70V20H60V40L80 80V95H20V80L40 40V20H30Z M20 80H80 M35 30H65",
  "M50 100Q0 75 50 50Q100 25 50 0 M50 75Q5 90 10 60Q35 55 50 75 M50 25Q95 40 90 10Q65 5 50 25",
  "M50 80Q5 80 0 15L50 45L100 15Q95 80 50 80 M50 45V100 M10 35L40 65 M90 35L60 65",
];
const skyPaths = [
  "M5 15L95 40L30 80L40 45Z M40 45L95 40 M30 80L30 48 M0 90Q40 100 60 80",
  "M25 10a15 15 0 1 0 0 30a15 15 0 1 0 0-30 M75 40a25 25 0 1 0 0 50a25 25 0 1 0 0-50",
  "M0 0L80 60 M20 0L90 50 M70 60H90 M80 50V70 M20 85H30 M25 80V90",
  "M70 5Q25 55 85 70Q15 95 10 35Q20 5 70 5 M85 5V20 M78 12H92 M50 85V100 M43 92H57",
  "M0 50Q30 10 50 50Q70 10 100 50 M40 50L50 80L60 50 M50 80L70 95 M50 50L60 40",
  "M0 60Q-5 20 35 30Q50 0 75 30Q100 20 100 60H0 M15 75H85 M30 90H70",
  "M5 80L25 30L55 50L80 10L95 65L55 50 M0 80H10 M25 25V35 M75 10H85 M90 65H100",
  "M10 10H20V20H10Z M50 5H55V10H50Z M80 30H90V40H80Z M30 60H40V70H30Z M65 80H75V90H65Z",
  "M5 60L20 10L35 60 M10 40H30 M50 10V60Q90 70 90 45Q90 30 50 35Q80 40 80 20Q80 5 50 10 M10 90H90",
  "M0 30Q25 5 50 30Q75 5 100 30 M20 60Q40 40 60 60 M40 90Q60 70 80 90",
  "M10 10L40 20L20 45Z M70 5L95 30L70 55L45 30Z M30 75H60V100H30Z",
  "M50 50L50 0 M50 50L85 15 M50 50H100 M50 50L85 85 M50 50V100 M50 50L15 85 M50 50H0 M50 50L15 15",
  "M50 100V50 M50 50L5 15Q65-5 95 45Z M50 50L25 5 M50 50L70 10",
  "M0 20L50 60L100 20L70 70L80 100L50 85L20 100L30 70Z",
  "M30 5H70L80 60L60 90H40L20 60Z M30 60H70 M40 90V100 M60 90V100 M50 5V60",
  "M10 10Q50 5 35 40Q0 45 10 10 M70 50Q110 55 90 90Q55 85 70 50 M10 80L20 100",
  "M0 85Q50 10 100 15 M55 25L75 45L55 65L35 45Z M25 15L40 0L55 15L40 30Z M75 75L90 60L105 75L90 90Z",
  "M10 0V100 M30 20V40 M30 60V90 M50 0V30 M50 50V100 M70 10V70 M90 30V100",
  "M50 50Q-10-10 5 60Q10 95 50 50Q110-10 95 60Q90 95 50 50 M50 35V90 M50 40L40 20 M50 40L60 20",
  "M50 0V100 M7 25L93 75 M7 75L93 25 M50 10L35 25 M50 10L65 25 M15 30L15 50 M15 30L35 25",
  "M0 50Q10 10 20 50T40 50T60 50T80 50T100 50 M0 75Q10 35 20 75T40 75T60 75T80 75T100 75",
  "M50 30a20 20 0 1 0 0 40a20 20 0 1 0 0-40 M50 0V15 M50 85V100 M0 50H15 M85 50H100 M15 15L25 25 M75 75L85 85",
  "M5 90Q-10-10 95 5 M20 90Q5 5 95 20 M35 90Q20 20 95 35 M50 90Q35 35 95 50",
  "M50 0L60 40L100 50L60 60L50 100L40 60L0 50L40 40Z",
];
const bottomPaths = [
  "M0 100V70H10V50H20V80H30V30H40V60H50V40H60V70H70V10H80V60H90V40H100V100Z",
  "M0 30Q25 0 50 30T100 30 M0 45Q25 15 50 45T100 45 M0 60Q25 30 50 60T100 60 M0 75Q25 45 50 75T100 75 M0 90Q25 60 50 90T100 90",
  "M0 70Q25 20 50 70Q75 30 100 70 M0 95Q50 45 100 95 M60 80L75 40L90 80Z M75 40V80",
  "M0 80L25 15L50 60L70 30L100 80 M0 95L20 50L45 85L75 40L100 95 M0 100H100",
  "M0 70Q25 50 50 70T100 70 M0 90Q25 70 50 90T100 90 M50 65V30 M50 35Q20 35 30 5Q50 5 50 35Q50 5 70 5Q80 35 50 35",
  "M20 70H80L70 85H30Z M50 70V10L80 60H50 M0 95Q25 85 50 95T100 95",
  "M0 100L50 30L100 100 M0 100L50 50L100 100 M0 100L50 70L100 100 M0 80H100 M0 90H100 M25 100L50 30L75 100",
  "M10 45L35 30L60 45L35 60Z M10 45V75L35 90L60 75V45 M35 60V90 M40 15L65 0L90 15L65 30Z M65 30V60L90 45V15",
  "M0 10H100 M0 50H100 M0 90H100 M10 10V50 M20 10V50 M30 20V50 M40 10V50 M55 10V50 M65 10V50 M80 10V50 M90 10V50 M10 50V90 M25 50V90 M40 60V90 M55 50V90 M70 50V90 M85 50V90",
  "M0 100H100V85H15V70H85V55H30V40H70V25H45V10H55",
  "M0 40Q25 0 50 40T100 40 M0 60Q25 20 50 60T100 60 M0 80Q25 40 50 80T100 80 M0 100Q25 60 50 100T100 100",
  "M0 100L50 0L100 100Z M0 25H100 M0 50H100 M0 75H100 M25 100L50 0L75 100",
  "M10 100V40 M0 80L10 50L20 80 M0 60L10 25L20 60 M40 100V20 M25 65L40 20L55 65 M25 85L40 50L55 85 M75 100V0 M60 45L75 0L90 45 M55 80L75 30L95 80",
  "M0 90Q50 20 100 90 M0 75Q50 5 100 75 M20 60V90 M40 45V75 M60 45V75 M80 60V90 M0 100H100",
  "M15 100V60H85V100 M0 60L50 25L100 60Z M10 30L50 0L90 30Z M40 60V100 M60 60V100 M10 100H90",
  "M50 100V0 M50 20L25 0L20 10L50 35L80 10L75 0L50 20 M50 50L25 30L20 40L50 65L80 40L75 30L50 50 M50 80L25 60L20 70L50 95L80 70L75 60L50 80",
  "M0 100V70H30V40H60V10H100 M0 85H45V55H75V25H100 M20 65V75 M50 35V45 M85 5V15",
  "M10 100V65H20V100 M30 100V35H40V100 M50 100V10H60V100 M70 100V45H80V100 M90 100V25H100V100",
  "M0 60Q20 15 45 60Q60 90 80 55Q100 20 100 70 M0 80Q20 35 45 80Q60 110 80 75Q100 40 100 90",
  "M10 100L40 0H60L90 100 M50 100V80 M50 65V45 M50 30V10 M0 100H100",
  "M0 20H100 M0 30H100 M10 30V90 M25 30V90 M45 30V90 M60 30V90 M80 30V90 M95 30V90 M0 90H100 M0 100H100",
  "M0 100L15 60L35 75L45 20L65 55L80 10L100 100Z M0 100H100 M15 60L25 100 M45 20L55 100 M80 10L85 100",
  "M0 80Q0 10 50 10T100 80 M15 80Q15 25 50 25T85 80 M30 80Q30 40 50 40T70 80 M45 80Q45 55 50 55T55 80",
  "M20 100V10 M50 100V0 M80 100V20 M20 40L5 20 M20 60L35 40 M50 25L35 5 M50 50L65 30 M80 50L65 30 M80 75L95 55 M0 95Q50 80 100 95",
];
export function MotifArt({
  id,
  color,
  thumbnail = false,
  mode = "painted",
}: {
  id: string;
  color: string;
  thumbnail?: boolean;
  mode?: string;
}) {
  const motif = MOTIFS.find((m) => m.id === id);
  if (!motif) return null;
  if(id.startsWith("raster:"))return <RasterArt id={id.slice(7)} thumbnail={thumbnail}/>;
  if(id.startsWith("emojiscene:"))return <EmojiScene family={motif.family} accent={color} thumbnail={thumbnail}/>;
  if (id.startsWith("original:"))
    return (
      <div className="original-art-thumb">
        <div>
          <ClassicMotif id={id} design={INITIAL} />
        </div>
      </div>
    );
  if (id.startsWith("scene:"))
    return (
      <RichScene
        family={motif.family}
        accent={color}
        ink={color}
        mode={mode}
        thumbnail={thumbnail}
      />
    );
  if (id.startsWith("emoji:")) {
    const emoji = EMOJI_MOTIFS.find((m) => "emoji:" + m[0] === id)?.[2];
    return (
      <svg
        className={thumbnail ? "" : "motif-art"}
        viewBox={thumbnail ? "0 0 100 100" : "0 0 1000 426"}
        aria-hidden="true"
      >
        <text
          className="emoji-art"
          x={thumbnail ? 50 : 805}
          y={thumbnail ? 79 : 280}
          textAnchor="middle"
          fontSize={thumbnail ? 74 : 155}
        >
          {emoji}
        </text>
      </svg>
    );
  }
  if(id.startsWith("ascent:")) return <AscentArt kind={id.slice(7)} accent={color} thumbnail={thumbnail}/>;
  if(id.startsWith("story:")) return <CinemaMysteryArt kind={id.slice(6)} accent={color} thumbnail={thumbnail}/>;
  if(id.startsWith("power:"))return <PowerArt kind={id.slice(6)} accent={color} thumbnail={thumbnail}/>;
  if(id.startsWith("invest:")) return <InvestmentArt kind={id.slice(7)} accent={color} thumbnail={thumbnail}/>;
  if(id.startsWith("epicspace:")) return <EpicSpaceArt kind={id.slice(10)} accent={color} thumbnail={thumbnail}/>;
  if(id.startsWith("zodiac:")) return <ZodiacArt kind={id.slice(7)} accent={color} thumbnail={thumbnail}/>;
  if(id.startsWith("aitech:")) return <AiTechArt kind={id.slice(7)} accent={color} thumbnail={thumbnail}/>;
  if(id.startsWith("expressive:")) return <ExpressiveArt kind={id.slice(11)} accent={color} thumbnail={thumbnail}/>;
  if(id.startsWith("brain:")) return <BrainArt kind={id.slice(6)} accent={color} thumbnail={thumbnail}/>;
  if(id.startsWith("ancient:")) return <AncientArt kind={id.slice(8)} accent={color} thumbnail={thumbnail}/>;
  if (id.startsWith("ink:"))
    return <InkArt kind={id.slice(4)} thumbnail={thumbnail} />;
  if (id.startsWith("virtual:"))
    return (
      <VirtualArt kind={id.slice(8)} accent={color} thumbnail={thumbnail} />
    );
  if (id.startsWith("sculpt:"))
    return (
      <SculptureArt kind={id.slice(7)} accent={color} thumbnail={thumbnail} />
    );
  if (id.startsWith("landscape:"))
    return (
      <LandscapeArt kind={id.slice(10)} accent={color} thumbnail={thumbnail} />
    );
  const path = {
    center: centerPaths,
    side: sidePaths,
    sky: skyPaths,
    bottom: bottomPaths,
  }[motif.category][motif.shape];
  if (thumbnail)
    return (
      <svg
        viewBox="-5 -5 110 110"
        aria-hidden="true"
        fill="none"
        stroke={color}
        strokeWidth="1.5"
      >
        <path
          d={path}
          fill={mode === "line" ? "none" : color}
          fillOpacity={mode === "line" ? 0 : 0.16}
        />
      </svg>
    );
  const transforms = {
    center: "translate(670 105) scale(2.25)",
    side: "translate(35 115) scale(1.1 1.8)",
    sky: "translate(590 20) scale(1.6 .7)",
    bottom: "translate(0 325) scale(10 1)",
  };
  return (
    <svg
      viewBox="0 0 1000 426"
      className="motif-art"
      aria-hidden="true"
      fill="none"
      style={{
        filter:
          mode === "luminous"
            ? `drop-shadow(0 0 4px ${color})`
            : mode === "painted"
              ? "drop-shadow(0 5px 4px #0004)"
              : undefined,
      }}
      stroke={color}
      strokeWidth={motif.category === "bottom" ? 0.55 : 1.2}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <g transform={transforms[motif.category]}>
        <path
          d={path}
          fill={mode === "line" ? "none" : color}
          fillOpacity={mode === "line" ? 0 : 0.16}
        />
      </g>
      {motif.category === "side" && (
        <g transform="translate(965 115) scale(-1.1 1.8)">
          <path
            d={path}
            fill={mode === "line" ? "none" : color}
            fillOpacity={mode === "line" ? 0 : 0.16}
          />
        </g>
      )}
    </svg>
  );
}
