import { HardestShot, HARDEST_SHOT_FRAMES } from "./series/arena3d/hardest_shot";
import { ShootoutForever, SHOOTOUT_FRAMES } from "./series/shootout/shootout_forever";
import { CinemaTest, CINEMA_TEST_FRAMES } from "./series/cinema/CinemaTest";
import { WhyIceWhite, WHY_ICE_FRAMES } from "./series/cinema/why_ice_white";
import { WhyShifts, WHY_SHIFTS_FRAMES } from "./series/cinema/why_shifts";
import { XmasSpecial, XMAS_SPECIAL_FRAMES } from "./series/cinema/xmas_special";
import { FootballBW, FOOTBALL_BW_FRAMES } from "./episodes/football_bw";
import { FootballKeeper, FOOTBALL_KEEPER_FRAMES } from "./episodes/football_keeper";
import { ArenaDrop3D, ARENA_DROP_FRAMES } from "./series/arena3d/ArenaDrop3D";
import React from "react";
import { Composition, Still } from "remotion";
import { HockeyMascots } from "./mascots/Sketch";
import { AgentyCard } from "./mascots/AgentyCard";
import { HockeyLifeCast, HockeyLifeFrame } from "./mascots/HockeyLifeCard";
import { Proto25DLow, Proto25DOTS, Proto25DWide } from "./hl3d/Proto25D";
import { GangCard2, GangScene2 } from "./mascots/GangCard2";
import { DioramaCrowd, DioramaFaceoff, DioramaHero, DioramaTest } from "./hl3d/Diorama";
import { ExpressionReel, ExpressionSheet } from "./mascots/ExpressionSheet";
import { CupPilot25D, CUP_FRAMES } from "./episodes/cup_pilot_25d";
import { SummerCamp25D, CAMP25_FRAMES } from "./episodes/summer_camp_25d";
import { ZamGoalie25D, ZGOAL_FRAMES } from "./episodes/zam_goalie_25d";
import { BiscuitMask25D, BMASK_FRAMES } from "./episodes/biscuit_mask_25d";
import { SpecialOctopus25D, OCTO_FRAMES } from "./episodes/special_octopus_25d";
import { SpecialAgentyStory25D, AGST_FRAMES } from "./episodes/special_agenty_story_25d";
import { PuckyKidnapped25D, KID_FRAMES } from "./episodes/pucky_kidnapped_25d";
import { PuckyGlow25D, GLOW_FRAMES } from "./episodes/pucky_glow_25d";
import { PuckyGrandpa25D, GPA_FRAMES } from "./episodes/pucky_grandpa_25d";
import { Pucky3DTest } from "./hl3d/Pucky3D";
import { PuckyPro25D, PRO_FRAMES } from "./episodes/pucky_pro_25d";
import { InkTest } from "./ink/Ink";
import { FlatStill, FlatMotion, FLAT_MOTION_FRAMES } from "./flat/Flat";
import { FlatFive, FLAT_FIVE_FRAMES } from "./episodes/flat_five";
import { HeadsReel, HeadsSheet, HeadsNeonStill, HEADS_REEL_FRAMES } from "./heads/Heads";
import { FootballLineup, FootballExpressions } from "./heads/FootballHeads";
import { HeadsFrozen, HEADS_FROZEN_FRAMES } from "./episodes/heads_frozen";
import { HeadsCupDay, HEADS_CUPDAY_FRAMES } from "./episodes/heads_cupday";
import { HeadsCupDayNeon, HEADS_CUPDAY_NEON_FRAMES } from "./episodes/heads_cupday_neon";
import { HeadsCupDayDog, HEADS_CUPDOG_FRAMES } from "./episodes/heads_cupday_dog";
import { CastSheet, PuckySheet } from "./episodes/pucky_sheet";
import { RetroGangSheet, RetroSheet } from "./episodes/retro_sheet";
import { RetroTinyCup, RETRO_TINYCUP_FRAMES } from "./episodes/retro_tinycup";
import { RetroPuckyDay, RETRO_PUCKYDAY_FRAMES } from "./episodes/retro_puckyday";
import { RetroZamNight, RETRO_ZAMNIGHT_FRAMES } from "./episodes/retro_zamnight";
import { RetroPuckyBounce, RETRO_PUCKY_BOUNCE_FRAMES } from "./episodes/retro_pucky_bounce";
import { RetroPuckySlapShot, RETRO_PUCKY_SLAPSHOT_FRAMES } from "./episodes/retro_pucky_slapshot";
import { RetroPuckyIron, RETRO_PUCKY_IRON_FRAMES } from "./episodes/retro_pucky_iron";
import { RetroZamDrift, RETRO_ZAM_DRIFT_FRAMES } from "./episodes/retro_zam_drift";
import { RetroPuckyMade, RETRO_PUCKY_MADE_FRAMES } from "./episodes/retro_pucky_made";
import { LongestGame, LONGEST_GAME_FRAMES } from "./episodes/longest_game";
import { RetroClubbyTaped, RETRO_CLUBBY_TAPED_FRAMES } from "./episodes/retro_clubby_taped";
import { RetroOopsFell, RETRO_OOPS_FELL_FRAMES } from "./episodes/retro_oops_fell";
import { RetroPuckyFrozen, RETRO_PUCKY_FROZEN_FRAMES } from "./episodes/retro_pucky_frozen";
import { RetroPuckOMatic, RETRO_PUCK_O_MATIC_FRAMES } from "./episodes/retro_puck_o_matic";
import { RetroHatsOff, RETRO_HATS_OFF_FRAMES } from "./episodes/retro_hats_off";
import { RetroFiveSeconds, RETRO_FIVE_SECONDS_FRAMES } from "./episodes/retro_five_seconds";
import { LifeTwo, LIFE_TWO_FRAMES } from "./episodes/life_two";
import { PuckRace1, PUCK_RACE_1_FRAMES } from "./series/puckrace/puck_race_1";
import { NoIce, NO_ICE_FRAMES } from "./episodes/no_ice";
import { PilotCupStyles, PILOT_CUP_STYLES_FRAMES } from "./episodes/pilot_cup_styles";
import { PilotCupStyles2, PILOT_CUP_STYLES2_FRAMES } from "./episodes/pilot_cup_styles2";
import { CupEp0, CUP_EP0_FRAMES } from "./episodes/cup/ep0";
import { CupEp7, CUP_EP7_FRAMES } from "./episodes/cup/ep7";
import { CupEp6, CUP_EP6_FRAMES } from "./episodes/cup/ep6";
import { CupEp5, CUP_EP5_FRAMES } from "./episodes/cup/ep5";
import { CupEp4, CUP_EP4_FRAMES } from "./episodes/cup/ep4";
import { CupEp3, CUP_EP3_FRAMES } from "./episodes/cup/ep3";
import { CupEp2, CUP_EP2_FRAMES } from "./episodes/cup/ep2";
import { CupEp1, CUP_EP1_FRAMES } from "./episodes/cup/ep1";
import { HeadsPetRock, HEADS_PETROCK_FRAMES } from "./episodes/heads_petrock";
import { HeadsPetRockRetro, HEADS_PETROCK_RETRO_FRAMES } from "./episodes/heads_petrock_retro";
import { PuckyCam360 } from "./hl3d/PuckyCam360";
import { HockeyLife01, HL01_FRAMES } from "./episodes/hockey_life_01";
import { HockeyLifeRef, HLREF_FRAMES } from "./episodes/hockey_life_ref";
import { Wild05HL, WILD05_FRAMES } from "./episodes/wild05_hl";
import { Wild06HL, WILD06_FRAMES } from "./episodes/wild06_hl";
import { HockeyLife01_25D, HL01_25D_FRAMES } from "./episodes/hockey_life_01_25d";
import { HockeyLifePhoto, PHOTO_FRAMES } from "./episodes/hockey_life_photo";
import { HockeyLifeMascot, MASCOT_FRAMES } from "./episodes/hockey_life_mascot";
import { PuckyBTS25D, PBTS_FRAMES } from "./episodes/pucky_bts_25d";
import { BabyCard } from "./mascots/BabyCard";
import { ChannelAvatarA, ChannelAvatarB, ChannelBanner } from "./brand/Channel";
import { IconWildest, IconDailyFacts, IconSpecial } from "./brand/SeriesIcons";
import { MeetGang, MEET_FRAMES, FPS } from "./MeetGang";
import { Wild01, WILD01_FRAMES } from "./episodes/wild01";
import { Wild02, WILD02_FRAMES } from "./episodes/wild02";
import { Wild03, WILD03_FRAMES } from "./episodes/wild03";
import { Wild04, WILD04_FRAMES } from "./episodes/wild04";
import { PuckyDay, PUCKYDAY_FRAMES } from "./episodes/pucky_day";
import { PuckyDayToon, TOON_FRAMES } from "./episodes/pucky_day_toon";
import { BiscuitDay, BISCUITDAY_FRAMES } from "./episodes/biscuit_day_toon";
import { ClubbyDay, CLUBBYDAY_FRAMES } from "./episodes/clubby_day_toon";
import { ZamNight, ZAMNIGHT_FRAMES } from "./episodes/zam_night_toon";
import { HelmyLab, HELMYLAB_FRAMES } from "./episodes/helmy_lab_toon";
import { AgentyTop5, AGENTYTOP5_FRAMES } from "./episodes/agenty_top5_toon";
import { ProspectWatch01, PROSPECTWATCH01_FRAMES } from "./episodes/prospect_watch_01_toon";
import { SummerCamp, SUMMERCAMP_FRAMES } from "./episodes/summer_camp_toon";
import { SnowballFight, SNOWBALL_FRAMES } from "./episodes/snowball_toon";
import { Child01, CHILD01_FRAMES } from "./episodes/child01_toon";
import { Child02, CHILD02_FRAMES } from "./episodes/child02_toon";
import { Child03Long, CHILD03_FRAMES, FPS30 } from "./episodes/child03_long";

export const Root: React.FC = () => (
  <>
    <Composition id="MeetGang" component={MeetGang} durationInFrames={MEET_FRAMES} fps={FPS} width={1080} height={1920} />
    <Composition id="Wild01" component={Wild01} durationInFrames={WILD01_FRAMES} fps={FPS} width={1080} height={1920} />
    <Composition id="Wild02" component={Wild02} durationInFrames={WILD02_FRAMES} fps={FPS} width={1080} height={1920} />
    <Composition id="PuckyDay" component={PuckyDay} durationInFrames={PUCKYDAY_FRAMES} fps={FPS} width={1080} height={1920} />
    <Composition id="PuckyDayToon" component={PuckyDayToon} durationInFrames={TOON_FRAMES} fps={FPS} width={1080} height={1920} />
    <Composition id="BiscuitDay" component={BiscuitDay} durationInFrames={BISCUITDAY_FRAMES} fps={FPS} width={1080} height={1920} />
    <Composition id="ClubbyDay" component={ClubbyDay} durationInFrames={CLUBBYDAY_FRAMES} fps={FPS} width={1080} height={1920} />
    <Composition id="ZamNight" component={ZamNight} durationInFrames={ZAMNIGHT_FRAMES} fps={FPS} width={1080} height={1920} />
    <Composition id="HelmyLab" component={HelmyLab} durationInFrames={HELMYLAB_FRAMES} fps={FPS} width={1080} height={1920} />
    <Composition id="Wild03" component={Wild03} durationInFrames={WILD03_FRAMES} fps={FPS} width={1080} height={1920} />
    <Composition id="AgentyTop5" component={AgentyTop5} durationInFrames={AGENTYTOP5_FRAMES} fps={FPS} width={1080} height={1920} />
    <Composition id="ProspectWatch01" component={ProspectWatch01} durationInFrames={PROSPECTWATCH01_FRAMES} fps={FPS} width={1080} height={1920} />
    <Composition id="SummerCamp" component={SummerCamp} durationInFrames={SUMMERCAMP_FRAMES} fps={FPS} width={1080} height={1920} />
    <Composition id="ChannelAvatarA" component={ChannelAvatarA} durationInFrames={60} fps={FPS} width={800} height={800} />
    <Composition id="ChannelAvatarB" component={ChannelAvatarB} durationInFrames={60} fps={FPS} width={800} height={800} />
    <Composition id="ChannelBanner" component={ChannelBanner} durationInFrames={60} fps={FPS} width={2560} height={1440} />
    <Composition id="ChannelBannerGuides" component={() => <ChannelBanner guides />} durationInFrames={60} fps={FPS} width={2560} height={1440} />
    <Composition id="Wild04" component={Wild04} durationInFrames={WILD04_FRAMES} fps={FPS} width={1080} height={1920} />
    <Still id="IconWildest" component={IconWildest} width={1080} height={1080} />
    <Still id="IconDailyFacts" component={IconDailyFacts} width={1080} height={1080} />
    <Still id="IconSpecial" component={IconSpecial} width={1080} height={1080} />
    <Composition id="SnowballFight" component={SnowballFight} durationInFrames={SNOWBALL_FRAMES} fps={FPS} width={1080} height={1920} />
    <Composition id="Child01" component={Child01} durationInFrames={CHILD01_FRAMES} fps={FPS} width={1080} height={1920} />
    <Composition id="Child02" component={Child02} durationInFrames={CHILD02_FRAMES} fps={FPS} width={1080} height={1920} />
    <Composition id="Child03Long" component={Child03Long} durationInFrames={CHILD03_FRAMES} fps={FPS30} width={1920} height={1080} />
    <Still id="BabyCard" component={BabyCard} width={1080} height={1920} />
    <Still id="AgentyCard" component={AgentyCard} width={1080} height={1920} />
    <Composition id="HockeyLife01" component={HockeyLife01} durationInFrames={HL01_FRAMES} fps={FPS} width={1080} height={1920} />
    <Composition id="HockeyLifeRef" component={HockeyLifeRef} durationInFrames={HLREF_FRAMES} fps={FPS} width={1080} height={1920} />
    <Composition id="Wild05HL" component={Wild05HL} durationInFrames={WILD05_FRAMES} fps={FPS} width={1080} height={1920} />
    <Composition id="Wild06HL" component={Wild06HL} durationInFrames={WILD06_FRAMES} fps={FPS} width={1080} height={1920} />
    <Still id="Proto25DWide" component={Proto25DWide} width={1080} height={1920} />
    <Still id="Proto25DOTS" component={Proto25DOTS} width={1080} height={1920} />
    <Still id="Proto25DLow" component={Proto25DLow} width={1080} height={1920} />
    <Composition id="HockeyLife01-25D" component={HockeyLife01_25D} durationInFrames={HL01_25D_FRAMES} fps={FPS} width={1080} height={1920} />
    <Composition id="HockeyLifePhoto" component={HockeyLifePhoto} durationInFrames={PHOTO_FRAMES} fps={FPS} width={1080} height={1920} />
    <Still id="GangCard2" component={GangCard2} width={1080} height={1920} />
    <Still id="GangScene2" component={GangScene2} width={1080} height={1920} />
    <Composition id="HockeyLifeMascot" component={HockeyLifeMascot} durationInFrames={MASCOT_FRAMES} fps={FPS} width={1080} height={1920} />
    <Composition id="PuckyBTS25D" component={PuckyBTS25D} durationInFrames={PBTS_FRAMES} fps={FPS} width={1080} height={1920} />
    <Still id="DioramaHero" component={DioramaHero} width={1080} height={1920} />
    <Still id="DioramaFaceoff" component={DioramaFaceoff} width={1080} height={1920} />
    <Still id="DioramaCrowd" component={DioramaCrowd} width={1080} height={1920} />
    <Composition id="DioramaTest" component={DioramaTest} durationInFrames={480} fps={FPS} width={1080} height={1920} />
    <Still id="ExpressionSheet" component={ExpressionSheet} width={1080} height={1920} />
    <Composition id="ExpressionReel" component={ExpressionReel} durationInFrames={420} fps={FPS} width={1080} height={1920} />
    <Composition id="CupPilot25D" component={CupPilot25D} durationInFrames={CUP_FRAMES} fps={FPS} width={1080} height={1920} />
    <Composition id="SummerCamp25D" component={SummerCamp25D} durationInFrames={CAMP25_FRAMES} fps={FPS} width={1080} height={1920} />
    <Composition id="ZamGoalie25D" component={ZamGoalie25D} durationInFrames={ZGOAL_FRAMES} fps={FPS} width={1080} height={1920} />
    <Composition id="BiscuitMask25D" component={BiscuitMask25D} durationInFrames={BMASK_FRAMES} fps={FPS} width={1080} height={1920} />
    <Composition id="SpecialOctopus25D" component={SpecialOctopus25D} durationInFrames={OCTO_FRAMES} fps={FPS} width={1080} height={1920} />
    <Composition id="SpecialAgentyStory25D" component={SpecialAgentyStory25D} durationInFrames={AGST_FRAMES} fps={FPS} width={1080} height={1920} />
    <Composition id="PuckyKidnapped25D" component={PuckyKidnapped25D} durationInFrames={KID_FRAMES} fps={FPS} width={1080} height={1920} />
    <Composition id="PuckyGlow25D" component={PuckyGlow25D} durationInFrames={GLOW_FRAMES} fps={FPS} width={1080} height={1920} />
    <Composition id="PuckyGrandpa25D" component={PuckyGrandpa25D} durationInFrames={GPA_FRAMES} fps={FPS} width={1080} height={1920} />
    <Composition id="Pucky3DTest" component={Pucky3DTest} durationInFrames={360} fps={FPS} width={1080} height={1920} />
    <Composition id="PuckyPro25D" component={PuckyPro25D} durationInFrames={PRO_FRAMES} fps={FPS} width={1080} height={1920} />
    <Composition id="InkTest" component={InkTest} durationInFrames={720} fps={FPS} width={1080} height={1920} />
    <Still id="FlatStill" component={FlatStill} width={1080} height={1920} />
    <Composition id="FlatMotion" component={FlatMotion} durationInFrames={FLAT_MOTION_FRAMES} fps={60} width={1080} height={1920} />
    <Composition id="FlatFive" component={FlatFive} durationInFrames={FLAT_FIVE_FRAMES} fps={60} width={1080} height={1920} />
    <Composition id="HeadsReel" component={HeadsReel} durationInFrames={HEADS_REEL_FRAMES} fps={60} width={1080} height={1920} />
    <Composition id="HeadsFrozen" component={HeadsFrozen} durationInFrames={HEADS_FROZEN_FRAMES} fps={60} width={1080} height={1920} />
    <Composition id="HeadsCupDay" component={HeadsCupDay} durationInFrames={HEADS_CUPDAY_FRAMES} fps={60} width={1080} height={1920} />
    <Composition id="HeadsCupDayNeon" component={HeadsCupDayNeon} durationInFrames={HEADS_CUPDAY_NEON_FRAMES} fps={60} width={1080} height={1920} />
    <Composition id="RetroPuckyDay" component={RetroPuckyDay} durationInFrames={RETRO_PUCKYDAY_FRAMES} fps={60} width={1080} height={1920} />
    <Composition id="RetroZamNight" component={RetroZamNight} durationInFrames={RETRO_ZAMNIGHT_FRAMES} fps={60} width={1080} height={1920} />
    <Composition id="RetroPuckyBounce" component={RetroPuckyBounce} durationInFrames={RETRO_PUCKY_BOUNCE_FRAMES} fps={60} width={1080} height={1920} />
    <Composition id="RetroPuckySlapShot" component={RetroPuckySlapShot} durationInFrames={RETRO_PUCKY_SLAPSHOT_FRAMES} fps={60} width={1080} height={1920} />
    <Composition id="RetroPuckyIron" component={RetroPuckyIron} durationInFrames={RETRO_PUCKY_IRON_FRAMES} fps={60} width={1080} height={1920} />
    <Composition id="RetroZamDrift" component={RetroZamDrift} durationInFrames={RETRO_ZAM_DRIFT_FRAMES} fps={60} width={1080} height={1920} />
    <Composition id="RetroPuckyMade" component={RetroPuckyMade} durationInFrames={RETRO_PUCKY_MADE_FRAMES} fps={60} width={1080} height={1920} />
    <Composition id="LongestGame" component={LongestGame} durationInFrames={LONGEST_GAME_FRAMES} fps={60} width={1080} height={1920} />
    <Composition id="RetroClubbyTaped" component={RetroClubbyTaped} durationInFrames={RETRO_CLUBBY_TAPED_FRAMES} fps={60} width={1080} height={1920} />
    <Composition id="RetroOopsFell" component={RetroOopsFell} durationInFrames={RETRO_OOPS_FELL_FRAMES} fps={60} width={1080} height={1920} />
    <Composition id="RetroPuckyFrozen" component={RetroPuckyFrozen} durationInFrames={RETRO_PUCKY_FROZEN_FRAMES} fps={60} width={1080} height={1920} />
    <Composition id="RetroPuckOMatic" component={RetroPuckOMatic} durationInFrames={RETRO_PUCK_O_MATIC_FRAMES} fps={60} width={1080} height={1920} />
    <Composition id="RetroHatsOff" component={RetroHatsOff} durationInFrames={RETRO_HATS_OFF_FRAMES} fps={60} width={1080} height={1920} />
    <Composition id="RetroFiveSeconds" component={RetroFiveSeconds} durationInFrames={RETRO_FIVE_SECONDS_FRAMES} fps={60} width={1080} height={1920} />
    <Composition id="LifeTwo" component={LifeTwo} durationInFrames={LIFE_TWO_FRAMES} fps={60} width={1080} height={1920} />
    <Composition id="PuckRace1" component={PuckRace1} durationInFrames={PUCK_RACE_1_FRAMES} fps={60} width={1080} height={1920} />
    <Composition id="NoIce" component={NoIce} durationInFrames={NO_ICE_FRAMES} fps={60} width={1080} height={1920} />
    <Composition id="PilotCupStyles" component={PilotCupStyles} durationInFrames={PILOT_CUP_STYLES_FRAMES} fps={60} width={1080} height={1920} />
    <Composition id="PilotCupStyles2" component={PilotCupStyles2} durationInFrames={PILOT_CUP_STYLES2_FRAMES} fps={60} width={1080} height={1920} />
    <Composition id="CupEp0" component={CupEp0} durationInFrames={CUP_EP0_FRAMES} fps={60} width={1080} height={1920} />
    <Composition id="CupEp7" component={CupEp7} durationInFrames={CUP_EP7_FRAMES} fps={60} width={1080} height={1920} />
    <Composition id="CupEp6" component={CupEp6} durationInFrames={CUP_EP6_FRAMES} fps={60} width={1080} height={1920} />
    <Composition id="CupEp5" component={CupEp5} durationInFrames={CUP_EP5_FRAMES} fps={60} width={1080} height={1920} />
    <Composition id="CupEp4" component={CupEp4} durationInFrames={CUP_EP4_FRAMES} fps={60} width={1080} height={1920} />
    <Composition id="CupEp3" component={CupEp3} durationInFrames={CUP_EP3_FRAMES} fps={60} width={1080} height={1920} />
    <Composition id="CupEp2" component={CupEp2} durationInFrames={CUP_EP2_FRAMES} fps={60} width={1080} height={1920} />
    <Composition id="CupEp1" component={CupEp1} durationInFrames={CUP_EP1_FRAMES} fps={60} width={1080} height={1920} />
    <Composition id="HeadsPetRock" component={HeadsPetRock} durationInFrames={HEADS_PETROCK_FRAMES} fps={60} width={1080} height={1920} />
    <Composition id="HeadsPetRockRetro" component={HeadsPetRockRetro} durationInFrames={HEADS_PETROCK_RETRO_FRAMES} fps={60} width={1080} height={1920} />
    <Composition id="RetroTinyCup" component={RetroTinyCup} durationInFrames={RETRO_TINYCUP_FRAMES} fps={60} width={1080} height={1920} />
    <Composition id="HeadsCupDayDog" component={HeadsCupDayDog} durationInFrames={HEADS_CUPDOG_FRAMES} fps={60} width={1080} height={1920} />
    <Still id="HeadsSheet" component={HeadsSheet} width={1080} height={1920} />
    <Still id="FootballLineup" component={FootballLineup} width={1080} height={1920} />
    <Still id="FootballExpressions" component={FootballExpressions} width={1080} height={1920} />
    <Still id="Retro-pucky" component={RetroSheet} defaultProps={{ who: "pucky" as const }} width={1080} height={1920} />
    <Still id="Retro-zam" component={RetroSheet} defaultProps={{ who: "zam" as const }} width={1080} height={1920} />
    <Still id="Retro-biscuit" component={RetroSheet} defaultProps={{ who: "biscuit" as const }} width={1080} height={1920} />
    <Still id="Retro-helmy" component={RetroSheet} defaultProps={{ who: "helmy" as const }} width={1080} height={1920} />
    <Still id="Retro-clubby" component={RetroSheet} defaultProps={{ who: "clubby" as const }} width={1080} height={1920} />
    <Still id="Retro-agenty" component={RetroSheet} defaultProps={{ who: "agenty" as const }} width={1080} height={1920} />
    <Still id="RetroGang-pucky" component={RetroGangSheet} defaultProps={{ who: "pucky" as const }} width={1080} height={1920} />
    <Still id="RetroGang-zam" component={RetroGangSheet} defaultProps={{ who: "zam" as const }} width={1080} height={1920} />
    <Still id="RetroGang-biscuit" component={RetroGangSheet} defaultProps={{ who: "biscuit" as const }} width={1080} height={1920} />
    <Still id="RetroGang-helmy" component={RetroGangSheet} defaultProps={{ who: "helmy" as const }} width={1080} height={1920} />
    <Still id="RetroGang-clubby" component={RetroGangSheet} defaultProps={{ who: "clubby" as const }} width={1080} height={1920} />
    <Still id="RetroGang-agenty" component={RetroGangSheet} defaultProps={{ who: "agenty" as const }} width={1080} height={1920} />
    <Still id="PuckySheet" component={PuckySheet} width={1080} height={1920} />
    <Still id="Sheet-zam" component={CastSheet} defaultProps={{ who: "zam" as const }} width={1080} height={1920} />
    <Still id="Sheet-biscuit" component={CastSheet} defaultProps={{ who: "biscuit" as const }} width={1080} height={1920} />
    <Still id="Sheet-helmy" component={CastSheet} defaultProps={{ who: "helmy" as const }} width={1080} height={1920} />
    <Still id="Sheet-clubby" component={CastSheet} defaultProps={{ who: "clubby" as const }} width={1080} height={1920} />
    <Still id="Sheet-agenty" component={CastSheet} defaultProps={{ who: "agenty" as const }} width={1080} height={1920} />
    <Still id="HeadsNeonStill" component={HeadsNeonStill} width={1080} height={1920} />
    <Composition id="PuckyCam360" component={PuckyCam360} durationInFrames={683} fps={30} width={3840} height={1920} />
    <Composition id="ArenaDrop3D" component={ArenaDrop3D} durationInFrames={ARENA_DROP_FRAMES} fps={60} width={1080} height={1920} />
    <Composition id="HardestShot" component={HardestShot} durationInFrames={HARDEST_SHOT_FRAMES} fps={60} width={1080} height={1920} />
    <Composition id="ShootoutForever" component={ShootoutForever} durationInFrames={SHOOTOUT_FRAMES} fps={60} width={1080} height={1920} />
    <Composition id="CinemaTest" component={CinemaTest} durationInFrames={CINEMA_TEST_FRAMES} fps={60} width={1080} height={1920} />
    <Composition id="WhyIceWhite" component={WhyIceWhite} durationInFrames={WHY_ICE_FRAMES} fps={60} width={1080} height={1920} />
    <Composition id="WhyShifts" component={WhyShifts} durationInFrames={WHY_SHIFTS_FRAMES} fps={60} width={1080} height={1920} />
    <Composition id="XmasSpecial" component={XmasSpecial} durationInFrames={XMAS_SPECIAL_FRAMES} fps={60} width={1080} height={1920} />
      <Composition id="FootballBW" component={FootballBW} durationInFrames={FOOTBALL_BW_FRAMES} fps={60} width={1080} height={1920} />
      <Composition id="FootballKeeper" component={FootballKeeper} durationInFrames={FOOTBALL_KEEPER_FRAMES} fps={60} width={1080} height={1920} />
    <Still id="HockeyLifeCast" component={HockeyLifeCast} width={1080} height={1920} />
    <Still id="HockeyLifeFrame" component={HockeyLifeFrame} width={1080} height={1920} />
    <Still id="ZamGang" component={HockeyMascots} width={1080} height={1240} />
  </>
);
