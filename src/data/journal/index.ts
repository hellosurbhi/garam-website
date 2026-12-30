/**
 * Journal data aggregator.
 * Imports all category files and exports a unified array.
 */
export type {
  PostBlock,
  JournalFaq,
  JournalPost,
  RankedItem,
  AppReview,
} from "./types";
import type { JournalPost } from "./types";
import { isPublished } from "../../utils/date";
import { corePosts } from "./core";
import { appAlternativesPosts } from "./app-alternatives";
import { datingCulturePosts } from "./dating-culture";
import { identityPosts } from "./identity";
import { entertainmentPosts } from "./entertainment";
import { eventsPosts } from "./events";
import { seasonalPosts } from "./seasonal";
import { matrimonyPosts } from "./matrimony";
import { communitySinglesPosts } from "./community-singles";
import { bollywoodPosts } from "./bollywood";
import { crossCulturalPosts } from "./cross-cultural";
import { toxicPatternsPosts } from "./toxic-patterns";
import { casteClassPosts } from "./caste-class";
import { arrangedMarriagePosts } from "./arranged-marriage";
import { communityDeepDivesPosts } from "./community-deep-dives";
import { tipsPosts } from "./tips";
import { liveShowsPosts } from "./live-shows";
import { outsidePerspectivePosts } from "./outside-perspective";
import { mentalHealthDatingPosts } from "./mental-health-dating";
import { diasporaDeepDivesPosts } from "./diaspora-deep-dives";
import { cityDatingGuidesPosts } from "./city-dating-guides";
import { relationshipAdvicePosts } from "./relationship-advice";
import { nycExperiencesPosts } from "./nyc-experiences";
import { desiCultureValuesPosts } from "./desi-culture-values";
import { relationshipMilestonesPosts } from "./relationship-milestones";
import { popCultureDatingPosts } from "./pop-culture-dating";
import { searchAnswersPosts } from "./search-answers";
import { careerLifeDatingPosts } from "./career-life-dating";
import { attachmentPsychologyDesiPosts } from "./attachment-psychology-desi";
import { religionDatingDeepPosts } from "./religion-dating-deep";
import { lifestyleCompatibilityPosts } from "./lifestyle-compatibility";
import { appGuideExtendedPosts } from "./app-guide-extended";
import { socialMediaDesiDatingPosts } from "./social-media-desi-dating";
import { businessPagesPosts } from "./business-pages";
import { celebrationsPosts } from "./celebrations";
import { q1AppGuidesPosts } from "./q1-app-guides";
import { q1CommunityAppsPosts } from "./q1-community-apps";
import { q1MeetingInPersonPosts } from "./q1-meeting-in-person";
import { q1FamilyCulturePosts } from "./q1-family-culture";
import { fmCommunityAppsPosts } from "./fm-community-apps";
import { fmAppGuidesPosts } from "./fm-app-guides";
import { fmCityEventsPosts } from "./fm-city-events";
import { fmMeetingPeoplePosts } from "./fm-meeting-people";
import { fmFamilyPosts } from "./fm-family";
import { fmCulturePosts } from "./fm-culture";

/** One list per category file. */
const categories: JournalPost[][] = [
  corePosts,
  appAlternativesPosts,
  datingCulturePosts,
  identityPosts,
  entertainmentPosts,
  eventsPosts,
  seasonalPosts,
  matrimonyPosts,
  communitySinglesPosts,
  bollywoodPosts,
  crossCulturalPosts,
  toxicPatternsPosts,
  casteClassPosts,
  arrangedMarriagePosts,
  communityDeepDivesPosts,
  tipsPosts,
  liveShowsPosts,
  outsidePerspectivePosts,
  mentalHealthDatingPosts,
  diasporaDeepDivesPosts,
  cityDatingGuidesPosts,
  relationshipAdvicePosts,
  nycExperiencesPosts,
  desiCultureValuesPosts,
  relationshipMilestonesPosts,
  popCultureDatingPosts,
  searchAnswersPosts,
  careerLifeDatingPosts,
  attachmentPsychologyDesiPosts,
  religionDatingDeepPosts,
  lifestyleCompatibilityPosts,
  appGuideExtendedPosts,
  socialMediaDesiDatingPosts,
  businessPagesPosts,
  celebrationsPosts,
  q1AppGuidesPosts,
  q1CommunityAppsPosts,
  q1MeetingInPersonPosts,
  q1FamilyCulturePosts,
  fmCommunityAppsPosts,
  fmAppGuidesPosts,
  fmCityEventsPosts,
  fmMeetingPeoplePosts,
  fmFamilyPosts,
  fmCulturePosts,
];

/** All journal posts combined */
export const journalPosts: JournalPost[] = categories.flat();

/** Which category file each post lives in, to keep related picks on topic. */
export const journalTopics = new Map(
  categories.flatMap((posts, i) => posts.map((p) => [p.slug, String(i)])),
);

/** Sorted newest-first by datePublished. */
export const journalPostsSorted = [...journalPosts].sort(
  (a, b) =>
    new Date(b.datePublished).getTime() - new Date(a.datePublished).getTime(),
);

/** Only posts whose datePublished is today or earlier. */
export const journalPostsPublished = journalPostsSorted.filter((p) =>
  isPublished(p.datePublished),
);

export function getPostBySlug(slug: string): JournalPost | undefined {
  return journalPosts.find((p) => p.slug === slug);
}
