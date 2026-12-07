from __future__ import annotations

import numpy as np
from manim import (
    DEGREES,
    Cone,
    Create,
    Dot3D,
    FadeIn,
    FadeOut,
    LaggedStart,
    Line,
    ManimColor,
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

DOMAIN_MIN = -3.0
DOMAIN_MAX = 3.0
MESH_RES = (20, 20)
WIRE_RES = (24, 24)

SLATE_C = ManimColor(SLATE_BLUE)
SAGE_C = ManimColor(SAGE)
AMBER_C = ManimColor(AMBER)
BRICK_C = ManimColor(BRICK_RED)
INK_C = ManimColor(INK)


# ---------------------------------------------------------------------------
# Mathematical Surface Definitions
# ---------------------------------------------------------------------------
def eval_approx_surface(x: float, y: float) -> float:
    """Open-source approximate encryption surface (smooth global trend, slightly below official)."""
    return float(
        -0.36
        + 0.34 * np.sin(0.85 * x + 0.2) * np.cos(0.70 * y)
        + 0.14 * np.cos(0.65 * x - 0.55 * y)
    )


def eval_official_surface(x: float, y: float) -> float:
    """Official true encryption surface with regional nonlinear harmonics."""
    regional_gap = (
        0.48
        + 0.24 * np.sin(1.45 * x - 1.15 * y + 0.3)
        + 0.16 * np.cos(2.05 * x + 1.55 * y)
    )
    return float(eval_approx_surface(x, y) + regional_gap)


def eval_terrain_z(x: float, y: float) -> float:
    """Sculpted 3D terrain elevation field z(x, y) lifted from the flat (x, y) plane."""
    ridge = 0.52 * np.exp(-((x - 0.7) ** 2 + (y - 0.4) ** 2) / 3.2)
    valley = -0.32 * np.exp(-((x + 1.1) ** 2 + (y + 0.8) ** 2) / 2.4)
    undulation = 0.22 * np.sin(0.85 * x + 0.3) * np.cos(0.75 * y - 0.2)
    return float(-0.26 + ridge + valley + undulation)


def eval_delta_z(x: float, y: float) -> float:
    """Official 3D elevation encryption offset Δz(x, y), bounded cleanly >= 0.18."""
    return float(
        0.42
        + 0.16 * np.sin(1.25 * x + 0.75 * y)
        + 0.08 * np.cos(1.85 * x - 1.35 * y)
    )


def height_to_terrain_palette(z_val: float, z_min: float = -0.70, z_max: float = 0.95) -> ManimColor:
    """Map terrain elevation smoothly across slateBlue -> sage -> amber -> brickRed."""
    t = float(np.clip((z_val - z_min) / (z_max - z_min), 0.0, 1.0))
    if t < 0.38:
        return interpolate_color(SLATE_C, SAGE_C, t / 0.38)
    if t < 0.74:
        return interpolate_color(SAGE_C, AMBER_C, (t - 0.38) / 0.36)
    return interpolate_color(AMBER_C, BRICK_C, (t - 0.74) / 0.26)


# ---------------------------------------------------------------------------
# Surface & Geometry Builders
# ---------------------------------------------------------------------------
def build_reference_floor_grid(axes: ThreeDAxes, z_floor: float = -1.25) -> VGroup:
    """Create a subtle warm-gray reference grid beneath the surfaces."""
    grid = VGroup()
    ticks = np.linspace(DOMAIN_MIN, DOMAIN_MAX, 7)
    for t in ticks:
        grid.add(
            Line(
                axes.c2p(DOMAIN_MIN, t, z_floor),
                axes.c2p(DOMAIN_MAX, t, z_floor),
                color=GRID_SUBTLE,
                stroke_width=0.9,
                stroke_opacity=0.38,
            ),
            Line(
                axes.c2p(t, DOMAIN_MIN, z_floor),
                axes.c2p(t, DOMAIN_MAX, z_floor),
                color=GRID_SUBTLE,
                stroke_width=0.9,
                stroke_opacity=0.38,
            ),
        )
    return grid


def build_official_surface(axes: ThreeDAxes) -> Surface:
    """Solid translucent slateBlue mesh representing official true encryption."""
    surface = Surface(
        lambda u, v: axes.c2p(u, v, eval_official_surface(u, v)),
        u_range=[DOMAIN_MIN, DOMAIN_MAX],
        v_range=[DOMAIN_MIN, DOMAIN_MAX],
        resolution=MESH_RES,
        checkerboard_colors=False,
        fill_color=SLATE_BLUE,
        fill_opacity=0.52,
        stroke_color=interpolate_color(SLATE_C, INK_C, 0.28),
        stroke_width=0.80,
        stroke_opacity=0.70,
    )
    return surface


def build_approx_wireframe(axes: ThreeDAxes) -> Surface:
    """Finer amber wireframe mesh representing the open-source approximate formula."""
    surface = Surface(
        lambda u, v: axes.c2p(u, v, eval_approx_surface(u, v)),
        u_range=[DOMAIN_MIN, DOMAIN_MAX],
        v_range=[DOMAIN_MIN, DOMAIN_MAX],
        resolution=WIRE_RES,
        checkerboard_colors=False,
        fill_color=AMBER,
        fill_opacity=0.06,
        stroke_color=AMBER,
        stroke_width=1.45,
        stroke_opacity=0.90,
    )
    return surface


def build_residual_needles(axes: ThreeDAxes) -> list[VGroup]:
    """Crisp vertical brickRed residual needles spanning approx -> official across a 5x5 grid."""
    needles: list[VGroup] = []
    coords = np.linspace(-2.4, 2.4, 5)
    for xi in coords:
        for yj in coords:
            z_app = eval_approx_surface(float(xi), float(yj))
            z_off = eval_official_surface(float(xi), float(yj))
            gap = z_off - z_app
            frac = float(np.clip((gap - 0.10) / 0.78, 0.0, 1.0))

            p_bot = axes.c2p(float(xi), float(yj), z_app)
            p_top = axes.c2p(float(xi), float(yj), z_off)

            shaft = Line(
                p_bot,
                p_top,
                color=BRICK_RED,
                stroke_width=2.4 + 2.0 * frac,
                stroke_opacity=0.94,
            )
            dot_top = Dot3D(
                point=p_top,
                radius=0.044 + 0.018 * frac,
                color=BRICK_RED,
                resolution=(4, 4),
            )
            needles.append(VGroup(shaft, dot_top))
    return needles


def build_terrain_surface(axes: ThreeDAxes, mode: str) -> Surface:
    """Build flat (x,y), sculpted terrain (x,y,z), or encrypted (x,y,z+Δz) surface with identical topology."""
    if mode == "flat":
        z_fn = lambda u, v: -0.40
    elif mode == "base":
        z_fn = lambda u, v: eval_terrain_z(u, v)
    else:
        z_fn = lambda u, v: eval_terrain_z(u, v) + eval_delta_z(u, v)

    surface = Surface(
        lambda u, v: axes.c2p(u, v, z_fn(u, v)),
        u_range=[DOMAIN_MIN, DOMAIN_MAX],
        v_range=[DOMAIN_MIN, DOMAIN_MAX],
        resolution=MESH_RES,
        checkerboard_colors=False,
        fill_color=SLATE_BLUE,
        fill_opacity=0.52,
        stroke_color=SLATE_BLUE,
        stroke_width=0.90,
        stroke_opacity=0.74,
    )

    if mode == "flat":
        for piece in surface.family_members_with_points():
            piece.set_fill(color=SLATE_C, opacity=0.22)
            piece.set_stroke(color=SLATE_C, width=1.15, opacity=0.80)
    elif mode == "base":
        for piece in surface.family_members_with_points():
            z_coord = float(axes.p2c(piece.get_center())[2])
            t = float(np.clip((z_coord + 0.65) / 1.05, 0.0, 1.0))
            col = interpolate_color(SLATE_C, SAGE_C, t)
            piece.set_fill(color=col, opacity=0.52)
            piece.set_stroke(color=interpolate_color(col, INK_C, 0.28), width=0.85, opacity=0.72)
    else:
        for piece in surface.family_members_with_points():
            z_coord = float(axes.p2c(piece.get_center())[2])
            col = height_to_terrain_palette(z_coord)
            piece.set_fill(color=col, opacity=0.58)
            piece.set_stroke(color=interpolate_color(col, INK_C, 0.30), width=0.88, opacity=0.78)

    return surface


def build_terrain_reference_wireframe(axes: ThreeDAxes) -> Surface:
    """Subtle wireframe reference of unencrypted (x, y, z) terrain beneath encrypted (x, y, z + Δz)."""
    return Surface(
        lambda u, v: axes.c2p(u, v, eval_terrain_z(u, v)),
        u_range=[DOMAIN_MIN, DOMAIN_MAX],
        v_range=[DOMAIN_MIN, DOMAIN_MAX],
        resolution=(18, 18),
        checkerboard_colors=False,
        fill_color=SLATE_BLUE,
        fill_opacity=0.03,
        stroke_color=SLATE_BLUE,
        stroke_width=1.05,
        stroke_opacity=0.50,
    )


def build_delta_z_arrows(axes: ThreeDAxes) -> list[VGroup]:
    """Build vertical Δz perturbation arrows (amber -> brickRed) from z to z + Δz across a 5x5 grid."""
    arrows: list[VGroup] = []
    coords = np.linspace(-2.2, 2.2, 5)
    for xi in coords:
        for yj in coords:
            z0 = eval_terrain_z(float(xi), float(yj))
            dz = eval_delta_z(float(xi), float(yj))
            z1 = z0 + dz
            frac = float(np.clip((dz - 0.18) / 0.48, 0.0, 1.0))

            p_start = axes.c2p(float(xi), float(yj), z0)
            p_end = axes.c2p(float(xi), float(yj), z1)
            vec = p_end - p_start
            length = float(np.linalg.norm(vec))
            tip_h = min(0.14, 0.42 * length)
            shaft_len = max(0.02, length - tip_h)

            tip_base = p_start + np.array([0.0, 0.0, shaft_len])

            shaft_col = interpolate_color(AMBER_C, BRICK_C, 0.35 * frac)
            tip_col = interpolate_color(AMBER_C, BRICK_C, 0.60 + 0.40 * frac)

            shaft = Line(
                p_start,
                tip_base,
                color=shaft_col,
                stroke_width=3.2 + 1.0 * frac,
                stroke_opacity=0.95,
            )

            tip = Cone(
                base_radius=0.052,
                height=tip_h,
                direction=np.array([0.0, 0.0, 1.0]),
                resolution=6,
                fill_color=tip_col,
                fill_opacity=0.96,
                stroke_width=0,
            )
            tip.shift(tip_base)

            arrows.append(VGroup(shaft, tip))
    return arrows


# ---------------------------------------------------------------------------
# Main 17.60s Scene
# ---------------------------------------------------------------------------
class ResidualAndElevation3D(ThreeDScene):
    """17.60s 3D Manim scene: regional approximation residuals -> 3D elevation encryption (z + Δz)."""

    def construct(self) -> None:
        # Upward framing offset keeps the bottom 15% completely clear for Remotion subtitles.
        base_frame_center = np.array([0.0, 0.0, -0.46])
        self.set_camera_orientation(
            phi=62 * DEGREES,
            theta=-48 * DEGREES,
            zoom=0.86,
            frame_center=base_frame_center,
        )

        axes = ThreeDAxes(
            x_range=[-3.4, 3.4, 1],
            y_range=[-3.4, 3.4, 1],
            z_range=[-1.4, 1.5, 0.5],
            x_length=6.6,
            y_length=6.6,
            z_length=2.8,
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

        official_surf = build_official_surface(axes)
        approx_wire = build_approx_wireframe(axes)
        needles = build_residual_needles(axes)
        needles_group = VGroup(*needles)
        part1_group = VGroup(official_surf, approx_wire, needles_group)

        # -------------------------------------------------------------------
        # Segment 1 (0.00 - 10.00s): Official vs Approx Surface + Residual Needles
        # -------------------------------------------------------------------
        # 0.00 - 1.20s
        self.play(
            FadeIn(axes_group, run_time=0.85),
            FadeIn(official_surf, run_time=1.20),
            run_time=1.20,
            rate_func=smooth,
        )

        # 1.20 - 3.20s: Bring in finer amber wireframe open-source surface beneath
        self.move_camera(
            phi=62 * DEGREES,
            theta=-38 * DEGREES,
            added_anims=[FadeIn(approx_wire, run_time=1.60)],
            run_time=2.00,
            rate_func=smooth,
        )

        # 3.20 - 7.20s: Grow crisp brickRed residual needles across the 6x6 grid
        needle_anims = [Create(n[0], run_time=0.55) for n in needles]
        dot_anims = [
            FadeIn(n[1], run_time=0.35)
            for n in needles
        ]
        self.move_camera(
            phi=60 * DEGREES,
            theta=-22 * DEGREES,
            added_anims=[
                LaggedStart(*needle_anims, lag_ratio=0.05, run_time=3.40),
                LaggedStart(*dot_anims, lag_ratio=0.05, run_time=3.40),
            ],
            run_time=4.00,
            rate_func=smooth,
        )

        # 7.20 - 10.00s: Orbit smoothly showcasing regional residual gaps (t = 9s check)
        self.move_camera(
            phi=58 * DEGREES,
            theta=-8 * DEGREES,
            run_time=2.80,
            rate_func=smooth,
        )

        # -------------------------------------------------------------------
        # Segment 2 (10.00 - 17.60s): Morph to 3D Elevation Encryption (z + Δz)
        # -------------------------------------------------------------------
        flat_grid_surf = build_terrain_surface(axes, mode="flat")
        terrain_base_surf = build_terrain_surface(axes, mode="base")
        terrain_enc_surf = build_terrain_surface(axes, mode="encrypted")
        terrain_ref_wire = build_terrain_reference_wireframe(axes)
        delta_z_arrows = build_delta_z_arrows(axes)

        # 10.00 - 11.30s: Transition to flat (x, y) coordinate grid
        self.move_camera(
            phi=61 * DEGREES,
            theta=2 * DEGREES,
            added_anims=[
                FadeOut(part1_group, run_time=0.75),
                FadeIn(flat_grid_surf, run_time=1.05),
            ],
            run_time=1.30,
            rate_func=smooth,
        )

        # 11.30 - 13.30s: Lift flat (x, y) grid into sculpted 3D terrain (x, y, z)
        self.move_camera(
            phi=62 * DEGREES,
            theta=14 * DEGREES,
            added_anims=[Transform(flat_grid_surf, terrain_base_surf, run_time=1.80)],
            run_time=2.00,
            rate_func=smooth,
        )

        # 13.30 - 16.00s: Perturb into (x, y, z + Δz) + vertical Δz arrows (amber -> brickRed)
        self.move_camera(
            phi=60 * DEGREES,
            theta=26 * DEGREES,
            added_anims=[
                FadeIn(terrain_ref_wire, run_time=0.70),
                Transform(flat_grid_surf, terrain_enc_surf, run_time=2.00),
                LaggedStart(
                    *[FadeIn(arr, shift=np.array([0.0, 0.0, 0.16]), run_time=0.65) for arr in delta_z_arrows],
                    lag_ratio=0.05,
                    run_time=2.20,
                ),
            ],
            run_time=2.70,
            rate_func=smooth,
        )

        # 16.00 - 17.40s: Settle camera calmly
        self.move_camera(
            phi=58 * DEGREES,
            theta=32 * DEGREES,
            zoom=0.87,
            run_time=1.40,
            rate_func=smooth,
        )

        # 17.40 - 17.60s: Calm final hold (total = 17.60s = 528 frames @ 30fps)
        self.wait(0.20)
