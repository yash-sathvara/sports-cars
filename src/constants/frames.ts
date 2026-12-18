const section1Modules = import.meta.glob<{ default: string }>(
  '../assets/images/frames/section-1/*.webp',
  { eager: true },
)

const section2Modules = import.meta.glob<{ default: string }>(
  '../assets/images/frames/section-2/*.webp',
  { eager: true },
)

function resolveFrameUrls(
  modules: Record<string, { default: string }>,
): string[] {
  return Object.keys(modules)
    .sort()
    .map((key) => modules[key].default)
}

const SECTION_1_FRAME_URLS = resolveFrameUrls(section1Modules)
const SECTION_2_FRAME_URLS = resolveFrameUrls(section2Modules)

export const SECTION_1_TOTAL_FRAMES = SECTION_1_FRAME_URLS.length
export const SECTION_1_FRAME_PATH = (index: number): string =>
  SECTION_1_FRAME_URLS[index] ?? ''

export const SECTION_2_TOTAL_FRAMES = SECTION_2_FRAME_URLS.length
export const SECTION_2_FRAME_PATH = (index: number): string =>
  SECTION_2_FRAME_URLS[index] ?? ''
