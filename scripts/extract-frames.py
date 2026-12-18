import argparse
import os
import cv2

ROOT_DIR = os.getcwd()

SECTIONS = {
    "section-1": {
        "input": os.path.join(
            ROOT_DIR,
            "src",
            "assets",
            "videos",
            "section_final",
            "sports-cars-section-1.mp4",
        ),
        "output": os.path.join(
            ROOT_DIR, "src", "assets", "images", "frames", "section-1"
        ),
    },
    "section-2": {
        "input": os.path.join(
            ROOT_DIR,
            "src",
            "assets",
            "videos",
            "section_final",
            "sports-cars-section-2.mp4",
        ),
        "output": os.path.join(
            ROOT_DIR, "src", "assets", "images", "frames", "section-2"
        ),
    },
}

TARGET_FPS = 24
TARGET_WIDTH = 1600
WEBP_QUALITY = 82


def extract_section(section_name: str) -> None:
    config = SECTIONS[section_name]
    input_video = config["input"]
    output_dir = config["output"]

    if not os.path.exists(input_video):
        raise FileNotFoundError(f"Input video not found: {input_video}")

    if not os.path.exists(output_dir):
        os.makedirs(output_dir, exist_ok=True)
        print(f"Created directory: {output_dir}")
    else:
        print(f"Using existing directory: {output_dir}")

    cap = cv2.VideoCapture(input_video)
    if not cap.isOpened():
        raise RuntimeError(f"Failed to open video: {input_video}")

    src_fps = cap.get(cv2.CAP_PROP_FPS) or 24.0
    total_src_frames = int(cap.get(cv2.CAP_PROP_FRAME_COUNT))
    duration_sec = total_src_frames / src_fps
    print(
        f"[{section_name}] Source video: {total_src_frames} frames @ {src_fps:.2f} fps ({duration_sec:.2f}s)"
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
            out_path = os.path.join(output_dir, f"frame-{out_idx:04d}.webp")
            cv2.imwrite(
                out_path, frame, [int(cv2.IMWRITE_WEBP_QUALITY), WEBP_QUALITY]
            )
            next_capture += step

        src_idx += 1

    cap.release()
    print(f"[{section_name}] Extracted {out_idx} WebP frames to {output_dir}")


def main() -> None:
    parser = argparse.ArgumentParser(
        description="Extract section video frames into WebP sequences."
    )
    parser.add_argument(
        "--section",
        choices=[*SECTIONS.keys(), "all"],
        default="all",
        help="Which section to extract (default: all)",
    )
    args = parser.parse_args()

    targets = list(SECTIONS.keys()) if args.section == "all" else [args.section]
    for name in targets:
        extract_section(name)


if __name__ == "__main__":
    main()
