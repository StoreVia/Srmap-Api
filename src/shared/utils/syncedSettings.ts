export const ALLOWED_SYNC_KEYS = [
  "showSidebar",
  "timeTableViewMode",
  "attendanceSortOption",
  "sidebarTutorialDone",
  "facultyGuidelinesSeen",
  "mobileNavigationLayout",
  "startupPage",
] as const;

export type SyncedSettingsKey = typeof ALLOWED_SYNC_KEYS[number];
