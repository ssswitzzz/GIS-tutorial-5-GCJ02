from __future__ import annotations

import numpy as np
from manim import (
    DEGREES,
    DOWN,
    LEFT,
    OUT,
    RIGHT,
    DashedLine,
    Dot,
    FadeIn,
    FadeOut,
    Line,
    Polygon,
    RoundedRectangle,
    ThreeDAxes,
    ThreeDScene,
    Transform,
    VGroup,
    VMobject,
    config,
    smooth,
)

# ---------------------------------------------------------------------------
# Editorial Warm-Paper Palette (matched to Remotion src/design/tokens.ts)
# ---------------------------------------------------------------------------
PAPER = "#F7F3EB"
PAPER_EDGE = "#EDE5D6"
PARCEL_WARM = "#E4DBC8"
PARCEL_ALT = "#DDD3BE"
PARCEL_PARK = "#D3DDD2"
ROADBED_FILL = "#CBC2B0"
ROADBED_EDGE = "#A69E8E"
INK = "#1F2421"
INK_MUTED = "#535B55"
SLATE_BLUE = "#4E657A"
SAGE = "#5E7A6B"
AMBER = "#C58B2A"
BRICK_RED = "#B84A39"
GRID_SUBTLE = "#B8B3A6"

config.background_color = PAPER

MAP_HALF = 2.85
Z_IMAGERY = -0.55
Z_LOCK_GLOW = -0.51
Z_VECTOR_HIGH = 0.65
Z_VECTOR_LOW = -0.46


def gcj_delta(x: float, y: float) -> tuple[float, float]:
    """Smooth, topology-preserving nonlinear GCJ-02 warp field with unmistakable bowing."""
    dx = 0.56 + 0.34 * np.sin(0.82 * x + 0.52 * y) + 0.22 * np.cos(1.08 * y - 0.35)
    dy = 0.36 + 0.32 * np.cos(0.76 * x - 0.58 * y) + 0.20 * np.sin(1.02 * x + 0.45)
    return float(dx), float(dy)


def warp_xy(x: float, y: float, warp_s: float) -> tuple[float, float]:
    """Interpolated coordinate transformation from WGS-84 (s=0) to GCJ-02 (s=1)."""
    if warp_s == 0.0:
        return float(x), float(y)
    dx, dy = gcj_delta(x, y)
    return float(x + warp_s * dx), float(y + warp_s * dy)


def map_pt(x: float, y: float, z: float, warp_s: float) -> np.ndarray:
    """Convert logical (x, y) map coordinate to warped 3D world point."""
    wx, wy = warp_xy(x, y, warp_s)
    return np.array([wx, wy, z], dtype=float)


def sample_polyline(
    pts_2d: list[tuple[float, float]],
    z: float,
    warp_s: float,
    samples_per_seg: int = 24,
) -> list[np.ndarray]:
    """Densely sample a 2D polyline so nonlinear warping produces smooth curves."""
    out: list[np.ndarray] = []
    for idx in range(len(pts_2d) - 1):
        x0, y0 = pts_2d[idx]
        x1, y1 = pts_2d[idx + 1]
        ts = np.linspace(0.0, 1.0, samples_per_seg, endpoint=(idx == len(pts_2d) - 2))
        for t in ts:
            out.append(map_pt(x0 + t * (x1 - x0), y0 + t * (y1 - y0), z, warp_s))
    return out


def make_warped_curve(
    pts_2d: list[tuple[float, float]],
    z: float,
    warp_s: float,
    color: str,
    stroke_width: float,
    stroke_opacity: float = 1.0,
    samples_per_seg: int = 24,
) -> VMobject:
    """Create a smooth multi-point VMobject curve in logical map coordinates."""
    pts = sample_polyline(pts_2d, z, warp_s, samples_per_seg=samples_per_seg)
    curve = VMobject(
        stroke_color=color,
        stroke_width=stroke_width,
        stroke_opacity=stroke_opacity,
    )
    curve.set_points_as_corners(pts)
    return curve


def make_warped_rect_parcel(
    x0: float,
    y0: float,
    x1: float,
    y1: float,
    z: float,
    warp_s: float,
    fill_color: str,
    fill_opacity: float = 0.85,
    stroke_color: str = GRID_SUBTLE,
    stroke_width: float = 1.0,
    edge_samples: int = 10,
) -> Polygon:
    """Create a subdivided rectangular terrain parcel that bends cleanly under warp."""
    corners = [(x0, y0), (x1, y0), (x1, y1), (x0, y1), (x0, y0)]
    pts = sample_polyline(corners, z, warp_s, samples_per_seg=edge_samples)[:-1]
    return Polygon(
        *pts,
        fill_color=fill_color,
        fill_opacity=fill_opacity,
        stroke_color=stroke_color,
        stroke_width=stroke_width,
    )


def river_centerline(t: float) -> tuple[float, float]:
    """Smooth meandering river channel crossing the southern/eastern sector."""
    x = -MAP_HALF + 2.0 * MAP_HALF * t
    y = -1.35 + 0.52 * np.sin(1.25 * np.pi * t + 0.4) - 0.12 * x
    return float(x), float(y)


def build_river_ribbon(z: float, warp_s: float) -> VGroup:
    """Build a translucent slateBlue river ribbon with crisp bank lines."""
    ts = np.linspace(0.0, 1.0, 48)
    left_bank: list[np.ndarray] = []
    right_bank: list[np.ndarray] = []
    half_w = 0.22

    centers = [river_centerline(float(t)) for t in ts]
    for i, (cx, cy) in enumerate(centers):
        i0 = max(0, i - 1)
        i1 = min(len(centers) - 1, i + 1)
        tx = centers[i1][0] - centers[i0][0]
        ty = centers[i1][1] - centers[i0][1]
        norm = max(1e-6, float(np.hypot(tx, ty)))
        nx, ny = -ty / norm, tx / norm
        left_bank.append(map_pt(cx + half_w * nx, cy + half_w * ny, z + 0.008, warp_s))
        right_bank.append(map_pt(cx - half_w * nx, cy - half_w * ny, z + 0.008, warp_s))

    ribbon_pts = left_bank + list(reversed(right_bank))
    ribbon = Polygon(
        *ribbon_pts,
        fill_color=SLATE_BLUE,
        fill_opacity=0.28,
        stroke_width=0.0,
    )
    bank_l = VMobject(stroke_color=SLATE_BLUE, stroke_width=1.4, stroke_opacity=0.65)
    bank_l.set_points_as_corners(left_bank)
    bank_r = VMobject(stroke_color=SLATE_BLUE, stroke_width=1.4, stroke_opacity=0.65)
    bank_r.set_points_as_corners(right_bank)
    return VGroup(ribbon, bank_l, bank_r)


# Logical road geometry shared between imagery roadbed and GCJ-02 vector layer
ROAD_AVENUE = [(-MAP_HALF, -0.14), (MAP_HALF, 0.26)]
ROAD_CROSS = [(-0.42, -MAP_HALF), (-0.16, MAP_HALF)]
ROAD_LOOP = [(1.06, -MAP_HALF), (1.22, 0.10), (1.46, 1.34), (MAP_HALF, 1.68)]


def build_imagery_layer(warp_s: float, z: float = Z_IMAGERY) -> VGroup:
    """Build the orthogonal or resampled 3D satellite imagery plane (base, parcels, river, roadbed, grid)."""
    is_warped = warp_s > 0.5
    border_color = AMBER if is_warped else SLATE_BLUE
    border_width = 2.4 if is_warped else 2.2
    grid_color = AMBER if is_warped else SLATE_BLUE
    grid_width = 1.45 if is_warped else 1.25
    grid_opacity = 0.62 if is_warped else 0.45

    # 1. Base imagery substrate slab
    base = make_warped_rect_parcel(
        -MAP_HALF,
        -MAP_HALF,
        MAP_HALF,
        MAP_HALF,
        z - 0.015,
        warp_s,
        fill_color=PAPER_EDGE,
        fill_opacity=0.95,
        stroke_color=border_color,
        stroke_width=border_width,
        edge_samples=16,
    )

    # 2. Terrain parcel blocks
    parcels = VGroup(
        make_warped_rect_parcel(-2.52, 0.66, -0.68, 2.34, z, warp_s, PARCEL_WARM),
        make_warped_rect_parcel(0.22, 0.60, 1.06, 2.26, z, warp_s, PARCEL_PARK),
        make_warped_rect_parcel(1.62, 0.32, 2.54, 1.30, z, warp_s, PARCEL_ALT),
        make_warped_rect_parcel(-2.44, -2.44, -0.78, -1.70, z, warp_s, PARCEL_ALT),
        make_warped_rect_parcel(0.14, -2.36, 0.86, -0.42, z, warp_s, PARCEL_WARM),
        make_warped_rect_parcel(1.62, -2.36, 2.56, -0.60, z, warp_s, PARCEL_PARK),
    )

    # 3. River channel
    river = build_river_ribbon(z, warp_s)

    # 4. Painted imagery roadbeds (showing where roads physically sit on the photograph)
    roadbeds = VGroup()
    for road in (ROAD_AVENUE, ROAD_CROSS, ROAD_LOOP):
        roadbeds.add(
            make_warped_curve(
                road,
                z + 0.014,
                warp_s,
                color=ROADBED_FILL,
                stroke_width=11.5,
                stroke_opacity=0.92,
            ),
            make_warped_curve(
                road,
                z + 0.016,
                warp_s,
                color=ROADBED_EDGE,
                stroke_width=1.8,
                stroke_opacity=0.72,
            ),
        )

    # 5. Regular orthogonal imagery grid (11x11 lines so rubber-sheet warp is unmistakable)
    grid = VGroup()
    coords = np.linspace(-MAP_HALF, MAP_HALF, 11)
    for c in coords:
        grid.add(
            make_warped_curve(
                [(-MAP_HALF, float(c)), (MAP_HALF, float(c))],
                z + 0.020,
                warp_s,
                color=grid_color,
                stroke_width=grid_width,
                stroke_opacity=grid_opacity,
                samples_per_seg=22,
            ),
            make_warped_curve(
                [(float(c), -MAP_HALF), (float(c), MAP_HALF)],
                z + 0.020,
                warp_s,
                color=grid_color,
                stroke_width=grid_width,
                stroke_opacity=grid_opacity,
                samples_per_seg=22,
            ),
        )

    return VGroup(base, parcels, river, roadbeds, grid)


def build_vector_road_layer(z: float, warp_s: float = 1.0) -> VGroup:
    """Build the floating GCJ-02 amber vector road overlay."""
    outer_frame = make_warped_curve(
        [
            (-MAP_HALF, -MAP_HALF),
            (MAP_HALF, -MAP_HALF),
            (MAP_HALF, MAP_HALF),
            (-MAP_HALF, MAP_HALF),
            (-MAP_HALF, -MAP_HALF),
        ],
        z,
        warp_s,
        color=AMBER,
        stroke_width=1.6,
        stroke_opacity=0.45,
        samples_per_seg=14,
    )
    roads = VGroup()
    for road in (ROAD_AVENUE, ROAD_CROSS, ROAD_LOOP):
        roads.add(
            make_warped_curve(
                road,
                z + 0.004,
                warp_s,
                color=PAPER,
                stroke_width=7.2,
                stroke_opacity=0.72,
            ),
            make_warped_curve(
                road,
                z + 0.008,
                warp_s,
                color=AMBER,
                stroke_width=4.2,
                stroke_opacity=0.98,
            ),
        )
    return VGroup(outer_frame, roads)


def build_sage_lock_glow(z: float = Z_LOCK_GLOW) -> VGroup:
    """Build crisp sage alignment lock glow along the warped GCJ-02 road alignment."""
    glow = VGroup()
    for road in (ROAD_AVENUE, ROAD_CROSS, ROAD_LOOP):
        glow.add(
            make_warped_curve(
                road,
                z,
                1.0,
                color=SAGE,
                stroke_width=14.0,
                stroke_opacity=0.42,
            )
        )
    # Corner registration ticks in sage
    for sx in (-1.0, 1.0):
        for sy in (-1.0, 1.0):
            cx, cy = sx * (MAP_HALF - 0.15), sy * (MAP_HALF - 0.15)
            p_corner = map_pt(cx, cy, z + 0.01, 1.0)
            p_x = map_pt(cx - sx * 0.45, cy, z + 0.01, 1.0)
            p_y = map_pt(cx, cy - sy * 0.45, z + 0.01, 1.0)
            tick = VMobject(stroke_color=SAGE, stroke_width=3.2, stroke_opacity=0.9)
            tick.set_points_as_corners([p_x, p_corner, p_y])
            glow.add(tick)
    return glow


def build_orbital_satellite(z_sat: float = 1.85) -> VGroup:
    """Build an editorial geometric orbital satellite above the terrain."""
    body = RoundedRectangle(
        width=0.42,
        height=0.28,
        corner_radius=0.05,
        fill_color=SLATE_BLUE,
        fill_opacity=0.95,
        stroke_color=INK,
        stroke_width=1.8,
    )
    dish = Polygon(
        np.array([-0.10, -0.14, 0.0]),
        np.array([0.10, -0.14, 0.0]),
        np.array([0.0, -0.26, 0.0]),
        fill_color=AMBER,
        fill_opacity=0.9,
        stroke_color=INK,
        stroke_width=1.4,
    )
    wing_l = RoundedRectangle(
        width=0.72,
        height=0.22,
        corner_radius=0.03,
        fill_color=SLATE_BLUE,
        fill_opacity=0.55,
        stroke_color=INK,
        stroke_width=1.4,
    ).shift(LEFT * 0.62)
    wing_r = wing_l.copy().shift(RIGHT * 1.24)
    sat = VGroup(wing_l, wing_r, body, dish)
    # Tilt slightly so it reads crisply in 3D space
    sat.rotate(62 * DEGREES, axis=RIGHT)
    sat.rotate(-22 * DEGREES, axis=OUT)
    sat.move_to(np.array([0.0, 0.0, z_sat]))
    return sat


def build_scan_cone(sat_pos: np.ndarray, z_ground: float = Z_IMAGERY) -> VGroup:
    """Build soft conical scan lines from the satellite down to the WGS-84 ground plane."""
    corners = [
        np.array([-MAP_HALF, -MAP_HALF, z_ground]),
        np.array([MAP_HALF, -MAP_HALF, z_ground]),
        np.array([MAP_HALF, MAP_HALF, z_ground]),
        np.array([-MAP_HALF, MAP_HALF, z_ground]),
    ]
    cone = VGroup()
    for c in corners:
        cone.add(
            DashedLine(
                sat_pos,
                c,
                color=SLATE_BLUE,
                stroke_width=1.5,
                stroke_opacity=0.42,
                dash_length=0.14,
            )
        )
    # Soft translucent side triangles on front/side faces for volumetric feel
    for idx in range(4):
        c0 = corners[idx]
        c1 = corners[(idx + 1) % 4]
        cone.add(
            Polygon(
                sat_pos,
                c0,
                c1,
                fill_color=SLATE_BLUE,
                fill_opacity=0.05,
                stroke_width=0.0,
            )
        )
    return cone


def make_flat_arrow(
    p_start: np.ndarray,
    p_end: np.ndarray,
    color: str,
    stroke_width: float = 4.0,
    tip_size: float = 0.18,
    dot_color: str = SLATE_BLUE,
    dot_radius: float = 0.075,
) -> VGroup:
    """Build a crisp 3D-plane displacement arrow with start dot and triangular head."""
    delta = p_end - p_start
    horiz_len = float(np.hypot(delta[0], delta[1]))
    if horiz_len < 1e-5:
        return VGroup(Dot(p_start, radius=dot_radius, color=dot_color))
    ux, uy = delta[0] / horiz_len, delta[1] / horiz_len
    px, py = -uy, ux
    tip_base = p_end - np.array([ux * tip_size, uy * tip_size, 0.0])
    shaft = Line(p_start, tip_base, color=color, stroke_width=stroke_width)
    head = Polygon(
        p_end,
        tip_base + np.array([px * tip_size * 0.48, py * tip_size * 0.48, 0.0]),
        tip_base - np.array([px * tip_size * 0.48, py * tip_size * 0.48, 0.0]),
        fill_color=color,
        fill_opacity=1.0,
        stroke_width=0.0,
    )
    dot = Dot(p_start, radius=dot_radius, color=dot_color)
    return VGroup(shaft, head, dot)


def build_wgs_ghost_frame(z: float = Z_IMAGERY - 0.025) -> VGroup:
    """Build a stationary dashed WGS-84 reference frame to anchor the rubber-sheet stretch."""
    ghost = VGroup()
    outer_corners = [
        np.array([-MAP_HALF, -MAP_HALF, z]),
        np.array([MAP_HALF, -MAP_HALF, z]),
        np.array([MAP_HALF, MAP_HALF, z]),
        np.array([-MAP_HALF, MAP_HALF, z]),
    ]
    for idx in range(4):
        ghost.add(
            DashedLine(
                outer_corners[idx],
                outer_corners[(idx + 1) % 4],
                color=SLATE_BLUE,
                stroke_width=2.4,
                stroke_opacity=0.72,
                dash_length=0.16,
            )
        )
    inner_coords = np.linspace(-MAP_HALF, MAP_HALF, 5)[1:-1]
    for c in inner_coords:
        ghost.add(
            DashedLine(
                np.array([-MAP_HALF, float(c), z]),
                np.array([MAP_HALF, float(c), z]),
                color=SLATE_BLUE,
                stroke_width=1.0,
                stroke_opacity=0.35,
                dash_length=0.14,
            ),
            DashedLine(
                np.array([float(c), -MAP_HALF, z]),
                np.array([float(c), MAP_HALF, z]),
                color=SLATE_BLUE,
                stroke_width=1.0,
                stroke_opacity=0.35,
                dash_length=0.14,
            ),
        )
    return ghost


def build_pull_vectors(z: float = Z_IMAGERY + 0.05) -> VGroup:
    """Build 12 brickRed pull vectors showing the GCJ-02 rubber-sheet stretch field."""
    anchors = [
        (-MAP_HALF, -MAP_HALF),
        (MAP_HALF, -MAP_HALF),
        (MAP_HALF, MAP_HALF),
        (-MAP_HALF, MAP_HALF),
        (0.0, -MAP_HALF),
        (MAP_HALF, 0.0),
        (0.0, MAP_HALF),
        (-MAP_HALF, 0.0),
        (-1.14, -1.14),
        (1.14, -1.14),
        (1.14, 1.14),
        (-1.14, 1.14),
    ]
    vectors = VGroup()
    for x, y in anchors:
        p0 = map_pt(x, y, z, 0.0)
        p1 = map_pt(x, y, z, 1.0)
        vectors.add(make_flat_arrow(p0, p1, color=BRICK_RED, stroke_width=4.2, tip_size=0.19))
    return vectors


def build_corner_diff_arrows(z: float = Z_LOCK_GLOW + 0.03) -> VGroup:
    """Build 4 clean corner arrows highlighting final WGS-84 -> GCJ-02 boundary displacement."""
    corners = [
        (-MAP_HALF, -MAP_HALF),
        (MAP_HALF, -MAP_HALF),
        (MAP_HALF, MAP_HALF),
        (-MAP_HALF, MAP_HALF),
    ]
    arrows = VGroup()
    for x, y in corners:
        p0 = map_pt(x, y, z, 0.0)
        p1 = map_pt(x, y, z, 1.0)
        arrows.add(make_flat_arrow(p0, p1, color=BRICK_RED, stroke_width=4.4, tip_size=0.20))
        arrows.add(Dot(p1, radius=0.075, color=BRICK_RED))
    return arrows


def build_mismatch_indicators() -> VGroup:
    """Build brickRed mismatch vectors & rings connecting WGS-84 roadbed to shifted GCJ-02 roads."""
    sample_pts = [
        (-1.70, -0.05),
        (-0.30, 0.12),
        (1.26, 0.18),
        (-0.24, 1.52),
        (1.30, -1.52),
    ]
    indicators = VGroup()
    for x, y in sample_pts:
        p_true = map_pt(x, y, Z_IMAGERY + 0.04, 0.0)
        p_gcj = map_pt(x, y, Z_VECTOR_LOW + 0.02, 1.0)
        vec = Line(p_true, p_gcj, color=BRICK_RED, stroke_width=4.0)
        dot_true = Dot(p_true, radius=0.085, color=SLATE_BLUE)
        dot_gcj = Dot(p_gcj, radius=0.095, color=BRICK_RED)
        ring = Polygon(
            p_gcj + np.array([-0.21, -0.21, 0.01]),
            p_gcj + np.array([0.21, -0.21, 0.01]),
            p_gcj + np.array([0.21, 0.21, 0.01]),
            p_gcj + np.array([-0.21, 0.21, 0.01]),
            stroke_color=BRICK_RED,
            stroke_width=2.4,
            fill_opacity=0.0,
        )
        indicators.add(vec, dot_true, dot_gcj, ring)
    return indicators


class SatelliteResample3D(ThreeDScene):
    """40.50s Manim 3D scene showing WGS-84 imagery vs GCJ-02 vector mismatch and resampling."""

    def construct(self) -> None:
        # Static initial perspective camera; zero continuous spinning.
        base_frame_center = np.array([0.0, 0.0, -0.58])
        self.set_camera_orientation(
            phi=56 * DEGREES,
            theta=-76 * DEGREES,
            zoom=0.84,
            frame_center=base_frame_center,
        )

        axes = ThreeDAxes(
            x_range=[-3.4, 3.4, 1],
            y_range=[-3.4, 3.4, 1],
            z_range=[-0.4, 2.2, 0.5],
            x_length=6.8,
            y_length=6.8,
            z_length=2.6,
            axis_config={
                "color": INK_MUTED,
                "stroke_width": 1.2,
                "stroke_opacity": 0.28,
                "include_ticks": False,
                "include_tip": True,
                "tip_width": 0.12,
                "tip_height": 0.14,
            },
        )
        # Seat X/Y axes cleanly beneath the WGS-84 imagery plane
        axes.shift(OUT * (Z_IMAGERY - 0.03 - axes.c2p(0, 0, 0)[2]))

        imagery = build_imagery_layer(warp_s=0.0, z=Z_IMAGERY)
        imagery_warped = build_imagery_layer(warp_s=1.0, z=Z_IMAGERY)
        wgs_ghost = build_wgs_ghost_frame(z=Z_IMAGERY - 0.025)
        pull_vectors = build_pull_vectors(z=Z_IMAGERY + 0.05)
        corner_diff_arrows = build_corner_diff_arrows(z=Z_LOCK_GLOW + 0.03)

        satellite = build_orbital_satellite(z_sat=1.85)
        scan_cone = build_scan_cone(satellite.get_center(), z_ground=Z_IMAGERY)

        # Sweeping scan bar across the WGS-84 imagery plane
        scan_bar_start = Line(
            np.array([-MAP_HALF, -MAP_HALF, Z_IMAGERY + 0.03]),
            np.array([-MAP_HALF, MAP_HALF, Z_IMAGERY + 0.03]),
            color=SLATE_BLUE,
            stroke_width=4.5,
            stroke_opacity=0.85,
        )
        scan_bar_end = Line(
            np.array([MAP_HALF, -MAP_HALF, Z_IMAGERY + 0.03]),
            np.array([MAP_HALF, MAP_HALF, Z_IMAGERY + 0.03]),
            color=SLATE_BLUE,
            stroke_width=4.5,
            stroke_opacity=0.85,
        )

        # -------------------------------------------------------------------
        # Segment 1 (0.00 - 5.00s): Overhead satellite scans WGS-84 imagery (STATIC camera)
        # -------------------------------------------------------------------
        self.play(
            FadeIn(axes, run_time=0.90),
            FadeIn(imagery, run_time=1.10),
            FadeIn(satellite, shift=DOWN * 0.25, run_time=1.10),
            FadeIn(scan_cone, run_time=1.10),
            run_time=1.10,
            rate_func=smooth,
        )
        self.add(scan_bar_start)
        self.play(
            Transform(scan_bar_start, scan_bar_end),
            run_time=3.30,
            rate_func=smooth,
        )
        self.play(
            FadeOut(scan_bar_start),
            run_time=0.60,
            rate_func=smooth,
        )
        self.remove(scan_bar_start)

        # -------------------------------------------------------------------
        # Segment 2 (5.00 - 12.20s): Satellite exits; GCJ-02 vector descends vertically
        # -------------------------------------------------------------------
        vector_layer = build_vector_road_layer(z=Z_VECTOR_HIGH, warp_s=1.0)
        vector_landed = build_vector_road_layer(z=Z_VECTOR_LOW, warp_s=1.0)

        self.play(
            FadeOut(satellite, shift=OUT * 0.9, run_time=1.60),
            FadeOut(scan_cone, run_time=1.40),
            FadeIn(vector_layer, shift=DOWN * 0.15, run_time=1.80),
            run_time=2.20,
            rate_func=smooth,
        )

        # Descend floating GCJ-02 road layer onto WGS-84 imagery (camera STATIC)
        self.play(
            Transform(vector_layer, vector_landed),
            run_time=5.00,
            rate_func=smooth,
        )

        # -------------------------------------------------------------------
        # One purposeful pitch-up (12.20 - 14.20s) to upright top-down inspection view
        # -------------------------------------------------------------------
        self.move_camera(
            phi=18 * DEGREES,
            theta=-88 * DEGREES,
            zoom=0.88,
            frame_center=np.array([0.28, 0.08, -0.50]),
            run_time=2.00,
            rate_func=smooth,
        )

        # -------------------------------------------------------------------
        # Segment 3 (14.20 - 19.70s): Misalignment beat (STATIC camera)
        # -------------------------------------------------------------------
        mismatch = build_mismatch_indicators()
        self.play(
            FadeIn(mismatch, lag_ratio=0.06),
            run_time=1.10,
            rate_func=smooth,
        )
        self.wait(4.40)

        # -------------------------------------------------------------------
        # Segment 4 (19.70 - 27.90s): Rubber-sheet stretch against stationary WGS-84 ghost
        # -------------------------------------------------------------------
        self.play(
            FadeOut(mismatch),
            FadeIn(wgs_ghost),
            FadeIn(pull_vectors, lag_ratio=0.05),
            run_time=1.50,
            rate_func=smooth,
        )
        self.play(
            Transform(imagery, imagery_warped),
            run_time=5.20,
            rate_func=smooth,
        )
        lock_glow = build_sage_lock_glow(z=Z_LOCK_GLOW)
        self.play(
            FadeOut(pull_vectors),
            FadeIn(lock_glow),
            run_time=1.50,
            rate_func=smooth,
        )

        # -------------------------------------------------------------------
        # Segment 5 (27.90 - 40.50s): Gentle zoom-out & corner comparison hold (ZERO rotation)
        # -------------------------------------------------------------------
        self.move_camera(
            phi=18 * DEGREES,
            theta=-88 * DEGREES,
            zoom=0.82,
            frame_center=np.array([0.28, 0.05, -0.50]),
            run_time=2.20,
            rate_func=smooth,
        )
        self.wait(3.50)
        self.play(
            FadeIn(corner_diff_arrows, lag_ratio=0.12),
            run_time=1.00,
            rate_func=smooth,
        )
        self.wait(5.90)
