import math
import os
from PIL import Image, ImageDraw

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


def draw_friends_icon(size=1024):
    # 4x supersampling for crisp anti-aliased curves
    scale = 4
    s = size * scale
    img = Image.new("RGBA", (s, s), (0, 0, 0, 0))
    draw = ImageDraw.Draw(img)

    bg_color = (250, 249, 245, 255)      # #FAF9F5 Claude warm parchment
    border_color = (227, 222, 210, 255)  # #E3DED2
    ring_bg = (217, 119, 87, 36)

    margin = int(s * 0.03)
    radius = int(s * 0.22)
    draw.rounded_rectangle(
        [margin, margin, s - margin, s - margin],
        radius=radius,
        fill=bg_color,
        outline=border_color,
        width=int(s * 0.012),
    )

    cx, cy = s / 2, s / 2
    r_glow = s * 0.30
    draw.ellipse([cx - r_glow, cy - r_glow, cx + r_glow, cy + r_glow], fill=ring_bg)

    # 4 stylized arms/hands joining one over another in a circle
    colors = [
        ((217, 119, 87, 255), (47, 45, 42, 255)),     # #D97757 + charcoal cuff
        ((227, 142, 112, 255), (94, 90, 84, 255)),    # #E38E70 + slate cuff
        ((199, 99, 66, 255), (47, 45, 42, 255)),      # #C76342 + charcoal cuff
        ((234, 164, 139, 255), (94, 90, 84, 255)),    # #EAA48B + slate cuff
    ]

    def rot_pt(px, py, deg):
        rad = math.radians(deg)
        c, sn = math.cos(rad), math.sin(rad)
        return (cx + px * c - py * sn, cy + px * sn + py * c)

    u = s / 512.0
    for idx, (hand_col, cuff_col) in enumerate(colors):
        angle = idx * 90
        # Hand/forearm polygon reaching clockwise to clasp next wrist
        hand_pts_local = [
            (-52 * u, -134 * u),
            (-10 * u, -148 * u),
            (32 * u, -130 * u),
            (84 * u, -72 * u),
            (92 * u, -44 * u),
            (72 * u, -24 * u),
            (40 * u, -28 * u),
            (-10 * u, -82 * u),
            (-26 * u, -74 * u),
            (10 * u, -26 * u),
            (-2 * u, -4 * u),
            (-28 * u, -16 * u),
            (-64 * u, -72 * u),
            (-72 * u, -110 * u),
        ]
        poly = [rot_pt(x, y, angle) for (x, y) in hand_pts_local]
        draw.polygon(poly, fill=hand_col)
        # Outline separator so overlapping hands read clearly
        draw.line(poly + [poly[0]], fill=bg_color, width=max(2, int(6 * u)), joint="curve")

        # Cuff
        cuff_local = [
            (-54 * u, -162 * u),
            (-4 * u, -172 * u),
            (4 * u, -144 * u),
            (-46 * u, -134 * u),
        ]
        cuff_poly = [rot_pt(x, y, angle) for (x, y) in cuff_local]
        draw.polygon(cuff_poly, fill=cuff_col)
        draw.line(cuff_poly + [cuff_poly[0]], fill=bg_color, width=max(2, int(5 * u)), joint="curve")

    # Center unity circle
    rc = 24 * u
    draw.ellipse(
        [cx - rc, cy - rc, cx + rc, cy + rc],
        fill=bg_color,
        outline=(217, 119, 87, 255),
        width=max(2, int(7 * u)),
    )

    return img.resize((size, size), Image.Resampling.LANCZOS)


def main():
    master = draw_friends_icon(1024)
    assets_dir = os.path.join(ROOT, "assets")
    os.makedirs(assets_dir, exist_ok=True)

    master.resize((512, 512), Image.Resampling.LANCZOS).save(os.path.join(assets_dir, "icon.png"))
    master.save(
        os.path.join(assets_dir, "icon.ico"),
        format="ICO",
        sizes=[(16, 16), (32, 32), (48, 48), (64, 64), (128, 128), (256, 256)],
    )

    # Android mipmaps
    android_res = os.path.join(ROOT, "android", "app", "src", "main", "res")
    mipmaps = {
        "mipmap-mdpi": 48,
        "mipmap-hdpi": 72,
        "mipmap-xhdpi": 96,
        "mipmap-xxhdpi": 144,
        "mipmap-xxxhdpi": 192,
    }
    for folder, px in mipmaps.items():
        out_dir = os.path.join(android_res, folder)
        if os.path.isdir(out_dir):
            resized = master.resize((px, px), Image.Resampling.LANCZOS)
            resized.save(os.path.join(out_dir, "ic_launcher.png"))
            resized.save(os.path.join(out_dir, "ic_launcher_round.png"))
            resized.save(os.path.join(out_dir, "ic_launcher_foreground.png"))

    # iOS AppIcon
    ios_icon_dir = os.path.join(ROOT, "ios", "App", "App", "Assets.xcassets", "AppIcon.appiconset")
    if os.path.isdir(ios_icon_dir):
        master.convert("RGB").save(os.path.join(ios_icon_dir, "AppIcon-512@2x.png"))

    print("Icons generated successfully.")


if __name__ == "__main__":
    main()
