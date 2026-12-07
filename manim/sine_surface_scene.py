from __future__ import annotations

import numpy as np
from manim import (
    DEGREES,
    Create,
    FadeIn,
    Line,
    ManimColor,
    ParametricFunction,
    Surface,
    ThreeDAxes,
    ThreeDScene,
    Transform,
    VGroup,
    config,
    interpolate_color,
    smooth,
)

# ---------------------------------------------------------------------------
# Editorial Warm-Paper Palette (matched to Remotion src/design/tokens.ts)
# ---------------------------------------------------------------------------
PAPER = "#F7F3EB"
INK = "#1F2421"
INK_MUTED = "#535B55"
SLATE_BLUE = "#4E657A"
SAGE = "#5E7A6B"
AMBER = "#C58B2A"
BRICK_RED = "#B84A39"
GRID_SUBTLE = "#B8B3A6"

config.background_color = PAPER

# Domain & wave constants
DOMAIN_MIN = -3.3
DOMAIN_MAX = 3.3
MESH_RES = (28, 28)

SLATE_C = ManimColor(SLATE_BLUE)
SAGE_C = ManimColor(SAGE)
AMBER_C = ManimColor(AMBER)
BRICK_C = ManimColor(BRICK_RED)
INK_C = ManimColor(INK)


def eval_waves(x: float, y: float, w1: float, w2: float, w3: float) -> float:
    """Superposition of three distinct-frequency smooth sine waves."""
    z1 = 0.55 * np.sin(0.9 * x)
    z2 = 0.35 * np.sin(1.7 * y + 0.6)
    z3 = 0.25 * np.sin(2.4 * x - 1.5 * y)
    return float(w1 * z1 + w2 * z2 + w3 * z3)


def height_to_palette(z_val: float, z_min: float = -1.05, z_max: float = 1.05) -> ManimColor:
    """Map surface height smoothly across slateBlue -> sage -> amber -> brickRed."""
    t = float(np.clip((z_val - z_min) / (z_max - z_min), 0.0, 1.0))
    if t < 1.0 / 3.0:
        return interpolate_color(SLATE_C, SAGE_C, t * 3.0)
    if t < 2.0 / 3.0:
        return interpolate_color(SAGE_C, AMBER_C, (t - 1.0 / 3.0) * 3.0)
    return interpolate_color(AMBER_C, BRICK_C, (t - 2.0 / 3.0) * 3.0)


def build_wave_surface(
    axes: ThreeDAxes,
    w1: float,
    w2: float,
    w3: float,
    color_mix: float,
    resolution: tuple[int, int] = MESH_RES,
) -> Surface:
    """Build the 3D parametric wave surface with smooth height-graded editorial fill."""

    def param_func(u: float, v: float) -> np.ndarray:
        return axes.c2p(u, v, eval_waves(u, v, w1, w2, w3))

    surface = Surface(
        param_func,
        u_range=[DOMAIN_MIN, DOMAIN_MAX],
        v_range=[DOMAIN_MIN, DOMAIN_MAX],
        resolution=resolution,
        checkerboard_colors=False,
        fill_color=SLATE_BLUE,
        fill_opacity=0.52,
        stroke_color=SLATE_BLUE,
        stroke_width=0.85,
        stroke_opacity=0.72,
    )

    fill_opacity = 0.50 + 0.16 * color_mix
    for piece in surface.family_members_with_points():
        z_coord = float(axes.p2c(piece.get_center())[2])
        graded = height_to_palette(z_coord)
        blended_fill = interpolate_color(SLATE_C, graded, color_mix)
        blended_stroke = interpolate_color(blended_fill, INK_C, 0.30 + 0.10 * color_mix)
        piece.set_fill(color=blended_fill, opacity=fill_opacity)
        piece.set_stroke(color=blended_stroke, width=0.85, opacity=0.76)

    return surface


def build_reference_floor_grid(axes: ThreeDAxes, z_floor: float = -1.28) -> VGroup:
    """Create a subtle warm-gray reference grid beneath the wave troughs."""
    grid = VGroup()
    ticks = np.linspace(DOMAIN_MIN, DOMAIN_MAX, 7)
    for t in ticks:
        line_x = Line(
            axes.c2p(DOMAIN_MIN, t, z_floor),
            axes.c2p(DOMAIN_MAX, t, z_floor),
            color=GRID_SUBTLE,
            stroke_width=0.9,
            stroke_opacity=0.38,
        )
        line_y = Line(
            axes.c2p(t, DOMAIN_MIN, z_floor),
            axes.c2p(t, DOMAIN_MAX, z_floor),
            color=GRID_SUBTLE,
            stroke_width=0.9,
            stroke_opacity=0.38,
        )
        grid.add(line_x, line_y)
    return grid


def build_local_patch_highlight(
    axes: ThreeDAxes,
    cx: float = 1.25,
    cy: float = 0.70,
    half_span: float = 0.55,
) -> VGroup:
    """Build a crisp surface-hugging local smooth mesh patch outline + fine inner crosshairs."""
    eps = 0.015  # Slight lift above surface so strokes remain cleanly unoccluded

    def pt(x: float, y: float) -> np.ndarray:
        return axes.c2p(x, y, eval_waves(x, y, 1.0, 1.0, 1.0) + eps)

    x0, x1 = cx - half_span, cx + half_span
    y0, y1 = cy - half_span, cy + half_span

    edges = [
        ParametricFunction(lambda t: pt(x0 + t * (x1 - x0), y0), t_range=[0, 1], color=INK, stroke_width=2.8),
        ParametricFunction(lambda t: pt(x1, y0 + t * (y1 - y0)), t_range=[0, 1], color=INK, stroke_width=2.8),
        ParametricFunction(lambda t: pt(x1 - t * (x1 - x0), y1), t_range=[0, 1], color=INK, stroke_width=2.8),
        ParametricFunction(lambda t: pt(x0, y1 - t * (y1 - y0)), t_range=[0, 1], color=INK, stroke_width=2.8),
    ]

    sub_lines = []
    for frac in (0.333, 0.667):
        xi = x0 + frac * (x1 - x0)
        yi = y0 + frac * (y1 - y0)
        sub_lines.append(
            ParametricFunction(
                lambda t, _yi=yi: pt(x0 + t * (x1 - x0), _yi),
                t_range=[0, 1],
                color=INK,
                stroke_width=1.3,
                stroke_opacity=0.68,
            )
        )
        sub_lines.append(
            ParametricFunction(
                lambda t, _xi=xi: pt(_xi, y0 + t * (y1 - y0)),
                t_range=[0, 1],
                color=INK,
                stroke_width=1.3,
                stroke_opacity=0.68,
            )
        )

    return VGroup(*edges, *sub_lines)


class SineSuperposition3D(ThreeDScene):
    """17.20s 3D Manim scene illustrating multi-frequency sine superposition on warm paper."""

    def construct(self) -> None:
        # Upward framing offset keeps the bottom 15% clear for Remotion subtitles.
        base_frame_center = np.array([0.0, 0.0, -0.45])
        self.set_camera_orientation(
            phi=62 * DEGREES,
            theta=-48 * DEGREES,
            zoom=0.88,
            frame_center=base_frame_center,
        )

        axes = ThreeDAxes(
            x_range=[-3.7, 3.7, 1],
            y_range=[-3.7, 3.7, 1],
            z_range=[-1.4, 1.4, 0.5],
            x_length=7.0,
            y_length=7.0,
            z_length=2.9,
            axis_config={
                "color": INK_MUTED,
                "stroke_width": 1.6,
                "stroke_opacity": 0.45,
                "include_ticks": False,
                "include_tip": True,
                "tip_width": 0.14,
                "tip_height": 0.16,
            },
        )
        floor_grid = build_reference_floor_grid(axes)
        axes_group = VGroup(floor_grid, axes)

        surface = build_wave_surface(axes, w1=0.0, w2=0.0, w3=0.0, color_mix=0.0)
        surface.set_opacity(0.0)
        wave1_surface = build_wave_surface(axes, w1=1.0, w2=0.0, w3=0.0, color_mix=0.0)
        wave12_surface = build_wave_surface(axes, w1=1.0, w2=1.0, w3=0.0, color_mix=0.55)
        wave123_surface = build_wave_surface(axes, w1=1.0, w2=1.0, w3=1.0, color_mix=1.0)

        # -------------------------------------------------------------------
        # Segment 1 (0.00 - 4.20s): Single-frequency sine wave z1(x, y)
        # -------------------------------------------------------------------
        self.add(surface)
        self.play(
            FadeIn(axes_group, run_time=0.90),
            Transform(surface, wave1_surface, run_time=1.20),
            run_time=1.20,
            rate_func=smooth,
        )
        # Gentle drift holding single-frequency slateBlue surface clearly at t=2.0s
        self.move_camera(
            phi=62 * DEGREES,
            theta=-41 * DEGREES,
            run_time=3.00,
            rate_func=smooth,
        )

        # -------------------------------------------------------------------
        # Segment 2 (4.20 - 9.20s): Superpose 2nd & 3rd sine waves smoothly
        # -------------------------------------------------------------------
        self.move_camera(
            phi=62 * DEGREES,
            theta=-33 * DEGREES,
            added_anims=[Transform(surface, wave12_surface, run_time=2.50)],
            run_time=2.50,
            rate_func=smooth,
        )
        self.move_camera(
            phi=62 * DEGREES,
            theta=-24 * DEGREES,
            added_anims=[Transform(surface, wave123_surface, run_time=2.50)],
            run_time=2.50,
            rate_func=smooth,
        )

        # -------------------------------------------------------------------
        # Segment 3 (9.20 - 17.20s): Macro 3D orbit -> calm local smooth patch
        # -------------------------------------------------------------------
        self.move_camera(
            phi=64 * DEGREES,
            theta=26 * DEGREES,
            zoom=0.90,
            frame_center=base_frame_center,
            run_time=4.40,
            rate_func=smooth,
        )

        # Calm local crest/plateau around (x=1.25, y=0.70, z=1.07, |grad|=0.013)
        patch_cx, patch_cy = 1.25, 0.70
        patch_focus = axes.c2p(0.65, 0.35, -0.05)
        patch_overlay = build_local_patch_highlight(axes, cx=patch_cx, cy=patch_cy, half_span=0.60)

        self.move_camera(
            phi=54 * DEGREES,
            theta=46 * DEGREES,
            zoom=1.04,
            frame_center=patch_focus,
            added_anims=[Create(patch_overlay, run_time=2.2)],
            run_time=3.40,
            rate_func=smooth,
        )
        self.wait(0.20)
