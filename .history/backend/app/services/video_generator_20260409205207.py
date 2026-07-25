"""
Video generation service (Phase 2).

Planned approach:
- Generate a slide script from analysis using Gemini
- Use a TTS service (e.g. Google Cloud TTS) to narrate
- Combine slides (rendered HTML -> PNG via headless Chromium) with audio
  using moviepy / ffmpeg
- Return a downloadable .mp4

For now, returns a placeholder response.
"""

def generate_video(session_id: str, analysis: dict, output_dir: str) -> str:
    """
    Placeholder – video generation coming in Phase 2.
    Returns path to a generated video file.
    """
    raise NotImplementedError(
        "Video generation is planned for Phase 2. "
        "It will use slide generation + TTS + ffmpeg."
    )