import os
import cv2

ROOT_DIR = os.getcwd()
INPUT_VIDEO = os.path.join(
    ROOT_DIR,
    "src",
    "assets",
    "videos",
    "section_final",
    "sports-cars-section-1.mp4",
)
OUTPUT_DIR = os.path.join(
    ROOT_DIR, "src", "assets", "images", "frames", "section-1"
)

TARGET_FPS = 24
TARGET_WIDTH = 1600
WEBP_QUALITY = 82


def main() -> None:
    if not os.path.exists(INPUT_VIDEO):
        raise FileNotFoundError(f"Input video not found: {INPUT_VIDEO}")

    if not os.path.exists(OUTPUT_DIR):
        os.makedirs(OUTPUT_DIR, exist_ok=True)
        print(f"Created directory: {OUTPUT_DIR}")
    else:
        print(f"Using existing directory: {OUTPUT_DIR}")

    cap = cv2.VideoCapture(INPUT_VIDEO)
    if not cap.isOpened():
        raise RuntimeError(f"Failed to open video: {INPUT_VIDEO}")

    src_fps = cap.get(cv2.CAP_PROP_FPS) or 24.0
    total_src_frames = int(cap.get(cv2.CAP_PROP_FRAME_COUNT))
    duration_sec = total_src_frames / src_fps
    print(
        f"Source video: {total_src_frames} frames @ {src_fps:.2f} fps ({duration_sec:.2f}s)"
    )

    step = max(1.0, src_fps / TARGET_FPS)
    next_capture = 0.0
    src_idx = 0
    out_idx = 0

    while True:
        ret, frame = cap.read()
        if not ret:
            break

        if src_idx + 1e-6 >= next_capture:
            h, w = frame.shape[:2]
            if w > TARGET_WIDTH:
                new_h = int(round(h * (TARGET_WIDTH / w)))
                frame = cv2.resize(
                    frame, (TARGET_WIDTH, new_h), interpolation=cv2.INTER_AREA
                )

            out_idx += 1
            out_path = os.path.join(OUTPUT_DIR, f"frame-{out_idx:04d}.webp")
            cv2.imwrite(
                out_path, frame, [int(cv2.IMWRITE_WEBP_QUALITY), WEBP_QUALITY]
            )
            next_capture += step

        src_idx += 1

    cap.release()
    print(f"Extracted {out_idx} WebP frames to {OUTPUT_DIR}")


if __name__ == "__main__":
    main()
