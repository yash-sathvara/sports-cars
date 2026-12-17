const section1Modules = import.meta.glob<{ default: string }>(
  '../assets/images/frames/section-1/*.webp',
  { eager: true },
)

const SECTION_1_FRAME_URLS = Object.keys(section1Modules)
  .sort()
  .map((key) => section1Modules[key].default)

export const SECTION_1_TOTAL_FRAMES = SECTION_1_FRAME_URLS.length

export const SECTION_1_FRAME_PATH = (index: number): string =>
  SECTION_1_FRAME_URLS[index] ?? ''
