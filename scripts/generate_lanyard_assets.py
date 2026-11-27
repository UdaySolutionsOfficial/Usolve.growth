import os
import math
import random
from PIL import Image, ImageDraw, ImageFont, ImageFilter

OUTPUT_DIR = r"C:\Users\DELL\.gemini\antigravity\scratch\usolve-growth-platform\public\assets\lanyard"
os.makedirs(OUTPUT_DIR, exist_ok=True)

# Generate at 2x resolution and downsample with Lanczos for razor-sharp antialiased typography
SCALE = 2
W, H = 1024 * SCALE, 1440 * SCALE

def get_font(name, size):
    paths = [
        f"C:/Windows/Fonts/{name}",
        f"C:/Windows/Fonts/{name.lower()}",
        name
    ]
    for p in paths:
        if os.path.exists(p):
            try:
                return ImageFont.truetype(p, size * SCALE)
            except Exception:
                pass
    try:
        return ImageFont.truetype("arialbd.ttf", size * SCALE)
    except Exception:
        return ImageFont.load_default()

def create_card_front():
    im = Image.new("RGBA", (W, H), (8, 10, 16, 255))
    draw = ImageDraw.Draw(im)

    # 1. Obsidian Titanium Background Gradient
    for y in range(H):
        t = y / H
        # Deep obsidian at top (7, 9, 15) to royal dark slate (12, 16, 28)
        r = int(7 * (1 - t) + 12 * t)
        g = int(9 * (1 - t) + 16 * t)
        b = int(15 * (1 - t) + 28 * t)
        draw.line([(0, y), (W, y)], fill=(r, g, b, 255))

    # 2. Geometric Hex / Micro-Grid Security Pattern
    grid_spacing = 40 * SCALE
    grid_color = (35, 48, 85, 30)
    for x in range(0, W, grid_spacing):
        draw.line([(x, 0), (x, H)], fill=grid_color, width=1 * SCALE)
    for y in range(0, H, grid_spacing):
        draw.line([(0, y), (W, y)], fill=grid_color, width=1 * SCALE)

    # Subtle ambient concentric security arcs in upper right
    arc_center = (W - 120 * SCALE, 380 * SCALE)
    for r in range(150 * SCALE, 600 * SCALE, 70 * SCALE):
        draw.ellipse(
            [arc_center[0] - r, arc_center[1] - r, arc_center[0] + r, arc_center[1] + r],
            outline=(56, 71, 255, 35),
            width=2 * SCALE
        )

    # 3. Outer Dual Security Borders with Rounded Corners
    card_inset_1 = 30 * SCALE
    draw.rounded_rectangle(
        [card_inset_1, card_inset_1, W - card_inset_1, H - card_inset_1],
        radius=44 * SCALE,
        outline=(56, 120, 255, 180),
        width=3 * SCALE
    )
    card_inset_2 = 40 * SCALE
    draw.rounded_rectangle(
        [card_inset_2, card_inset_2, W - card_inset_2, H - card_inset_2],
        radius=36 * SCALE,
        outline=(255, 255, 255, 35),
        width=1 * SCALE
    )

    # (Leave top slot area around center x=W//2, y=100*SCALE clear for physical lanyard punched slot)

    # 4. Header: Logo Spark & Brand Typography
    font_logo = get_font("segoeuib.ttf", 52)
    font_sub = get_font("segoeui.ttf", 18)
    font_badge = get_font("segoeuib.ttf", 19)

    # Official USolve 4-point Diamond Star Emblem
    cx, cy = 90 * SCALE, 230 * SCALE
    # Outer diamond
    draw.polygon(
        [(cx, cy - 32 * SCALE), (cx + 24 * SCALE, cy), (cx, cy + 32 * SCALE), (cx - 24 * SCALE, cy)],
        fill=(56, 71, 255, 255)
    )
    # Mid diamond
    draw.polygon(
        [(cx, cy - 18 * SCALE), (cx + 14 * SCALE, cy), (cx, cy + 18 * SCALE), (cx - 14 * SCALE, cy)],
        fill=(129, 140, 248, 255)
    )
    # Core diamond
    draw.polygon(
        [(cx, cy - 8 * SCALE), (cx + 6 * SCALE, cy), (cx, cy + 8 * SCALE), (cx - 6 * SCALE, cy)],
        fill=(255, 255, 255, 255)
    )

    draw.text((130 * SCALE, 200 * SCALE), "USOLVE", fill=(255, 255, 255, 255), font=font_logo)
    draw.text(
        (130 * SCALE, 256 * SCALE),
        "GROWTH PLATFORM • ASSOCIATE PROTOCOL",
        fill=(147, 197, 253, 240),
        font=font_sub
    )

    # Top Right Status Badge: VERIFIED PARTNER
    badge_w, badge_h = 240 * SCALE, 50 * SCALE
    badge_x = W - badge_w - 70 * SCALE
    badge_y = 210 * SCALE
    draw.rounded_rectangle(
        [badge_x, badge_y, badge_x + badge_w, badge_y + badge_h],
        radius=14 * SCALE,
        fill=(16, 185, 129, 28),
        outline=(16, 185, 129, 220),
        width=2 * SCALE
    )
    # Pulsing status dot
    dot_cx = badge_x + 22 * SCALE
    dot_cy = badge_y + badge_h // 2
    draw.ellipse(
        [dot_cx - 6 * SCALE, dot_cy - 6 * SCALE, dot_cx + 6 * SCALE, dot_cy + 6 * SCALE],
        fill=(16, 185, 129, 255)
    )
    draw.text(
        (badge_x + 40 * SCALE, badge_y + 12 * SCALE),
        "VERIFIED PARTNER",
        fill=(16, 185, 129, 255),
        font=font_badge
    )

    # 5. Smart EMV Chip (Metallic Gold) & NFC Waves
    chip_x, chip_y = 75 * SCALE, 330 * SCALE
    chip_w, chip_h = 120 * SCALE, 92 * SCALE
    # Base gold body
    draw.rounded_rectangle(
        [chip_x, chip_y, chip_x + chip_w, chip_y + chip_h],
        radius=12 * SCALE,
        fill=(218, 165, 32, 255),
        outline=(255, 225, 120, 255),
        width=2 * SCALE
    )
    # Circuit contacts etching
    gold_dark = (140, 105, 20, 255)
    mid_y = chip_y + chip_h // 2
    draw.line([(chip_x, mid_y), (chip_x + chip_w, mid_y)], fill=gold_dark, width=2 * SCALE)
    draw.line([(chip_x + chip_w // 3, chip_y), (chip_x + chip_w // 3, chip_y + chip_h)], fill=gold_dark, width=2 * SCALE)
    draw.line([(chip_x + (chip_w * 2) // 3, chip_y), (chip_x + (chip_w * 2) // 3, chip_y + chip_h)], fill=gold_dark, width=2 * SCALE)
    draw.rounded_rectangle(
        [chip_x + chip_w // 3, chip_y + chip_h // 4, chip_x + (chip_w * 2) // 3, chip_y + (chip_h * 3) // 4],
        radius=6 * SCALE,
        outline=gold_dark,
        width=2 * SCALE
    )

    # Contactless NFC Frequency Waves
    wave_cx, wave_cy = chip_x + chip_w + 35 * SCALE, chip_y + chip_h // 2
    for r in [16 * SCALE, 28 * SCALE, 40 * SCALE]:
        draw.arc(
            [wave_cx - r, wave_cy - r, wave_cx + r, wave_cy + r],
            start=-65,
            end=65,
            fill=(186, 230, 253, 220),
            width=3 * SCALE
        )

    # 6. Executive Cardholder Portrait Frame
    avatar_x, avatar_y = 75 * SCALE, 470 * SCALE
    avatar_w, avatar_h = 240 * SCALE, 300 * SCALE
    # Frame container
    draw.rounded_rectangle(
        [avatar_x, avatar_y, avatar_x + avatar_w, avatar_y + avatar_h],
        radius=20 * SCALE,
        fill=(13, 17, 30, 255),
        outline=(56, 120, 255, 160),
        width=2 * SCALE
    )
    # Head & Shoulders Silhouette
    sil_cx = avatar_x + avatar_w // 2
    head_cy = avatar_y + 90 * SCALE
    head_r = 44 * SCALE
    draw.ellipse(
        [sil_cx - head_r, head_cy - head_r, sil_cx + head_r, head_cy + head_r],
        fill=(100, 116, 139, 255)
    )
    # Shoulders
    draw.chord(
        [sil_cx - 85 * SCALE, avatar_y + 150 * SCALE, sil_cx + 85 * SCALE, avatar_y + 310 * SCALE],
        start=180,
        end=360,
        fill=(71, 85, 105, 255)
    )
    # Business tie & collar
    draw.polygon(
        [(sil_cx - 10 * SCALE, avatar_y + 175 * SCALE), (sil_cx + 10 * SCALE, avatar_y + 175 * SCALE), (sil_cx, avatar_y + 240 * SCALE)],
        fill=(56, 189, 248, 255)
    )
    draw.polygon(
        [(sil_cx - 24 * SCALE, avatar_y + 165 * SCALE), (sil_cx, avatar_y + 185 * SCALE), (sil_cx - 8 * SCALE, avatar_y + 165 * SCALE)],
        fill=(255, 255, 255, 255)
    )
    draw.polygon(
        [(sil_cx + 24 * SCALE, avatar_y + 165 * SCALE), (sil_cx, avatar_y + 185 * SCALE), (sil_cx + 8 * SCALE, avatar_y + 165 * SCALE)],
        fill=(255, 255, 255, 255)
    )

    # Frame bottom tag: OFFICIAL CREDENTIAL
    tag_h = 32 * SCALE
    tag_y = avatar_y + avatar_h - tag_h - 10 * SCALE
    draw.rounded_rectangle(
        [avatar_x + 16 * SCALE, tag_y, avatar_x + avatar_w - 16 * SCALE, tag_y + tag_h],
        radius=8 * SCALE,
        fill=(56, 71, 255, 180)
    )
    font_tag_lbl = get_font("segoeuib.ttf", 11)
    draw.text(
        (avatar_x + 30 * SCALE, tag_y + 8 * SCALE),
        "★ OFFICIAL CREDENTIAL",
        fill=(255, 255, 255, 255),
        font=font_tag_lbl
    )

    # 7. Cardholder Metadata Fields (BOLD, CRISP, HIGH-CONTRAST)
    meta_x = avatar_x + avatar_w + 35 * SCALE
    curr_y = avatar_y + 6 * SCALE

    font_lbl = get_font("segoeui.ttf", 15)
    font_val_bold = get_font("segoeuib.ttf", 26)
    font_val_mono = get_font("consola.ttf", 24)
    font_val_tier = get_font("segoeuib.ttf", 22)
    font_val_small = get_font("segoeuib.ttf", 19)

    # Field 1: Name
    draw.text((meta_x, curr_y), "CARDHOLDER NAME", fill=(148, 163, 184, 255), font=font_lbl)
    curr_y += 24 * SCALE
    draw.text((meta_x, curr_y), "ALEXANDER SHARMA", fill=(255, 255, 255, 255), font=font_val_bold)
    curr_y += 46 * SCALE

    # Field 2: Associate ID
    draw.text((meta_x, curr_y), "ASSOCIATE PARTNER ID", fill=(148, 163, 184, 255), font=font_lbl)
    curr_y += 24 * SCALE
    draw.text((meta_x, curr_y), "US-GA-88419", fill=(56, 189, 248, 255), font=font_val_mono)
    curr_y += 46 * SCALE

    # Field 3: Performance Tier
    draw.text((meta_x, curr_y), "PERFORMANCE TIER", fill=(148, 163, 184, 255), font=font_lbl)
    curr_y += 24 * SCALE
    draw.text((meta_x, curr_y), "TIER 2 (₹2,000 / DEAL)", fill=(52, 211, 153, 255), font=font_val_tier)
    curr_y += 46 * SCALE

    # Field 4: Settlement
    draw.text((meta_x, curr_y), "COMMISSION SETTLEMENT", fill=(148, 163, 184, 255), font=font_lbl)
    curr_y += 24 * SCALE
    draw.text((meta_x, curr_y), "WEEKLY DIRECT DEPOSIT", fill=(251, 191, 36, 255), font=font_val_small)
    curr_y += 46 * SCALE

    # Field 5: Status
    draw.text((meta_x, curr_y), "SECURITY CLEARANCE", fill=(148, 163, 184, 255), font=font_lbl)
    curr_y += 24 * SCALE
    draw.text((meta_x, curr_y), "ACTIVE • VERIFIED 2026", fill=(16, 185, 129, 255), font=font_val_small)

    # 8. Authorized Scope Section (Clean bullet items)
    scope_y = 810 * SCALE
    draw.line([(card_inset_2 + 20 * SCALE, scope_y), (W - card_inset_2 - 20 * SCALE, scope_y)], fill=(40, 55, 100, 150), width=1 * SCALE)
    scope_y += 22 * SCALE

    font_scope_title = get_font("segoeuib.ttf", 15)
    font_scope_item = get_font("segoeui.ttf", 16)
    draw.text((75 * SCALE, scope_y), "AUTHORIZED CLIENT ACQUISITION SCOPE:", fill=(147, 197, 253, 255), font=font_scope_title)
    scope_y += 32 * SCALE

    scope_items = [
        "◈  Web Platforms & Enterprise SaaS Solutions",
        "◈  Custom Software & Internal Operations Tools",
        "◈  Corporate Digital Marketing & SEO Acquisition",
        "◈  High-ROI Meta & Google Lead Generation Funnels"
    ]
    for item in scope_items:
        draw.text((75 * SCALE, scope_y), item, fill=(226, 232, 240, 240), font=font_scope_item)
        scope_y += 28 * SCALE

    # 9. Bottom Section: Security Barcode, Token & Hologram Seal
    bottom_y = 1010 * SCALE
    draw.line([(card_inset_2 + 20 * SCALE, bottom_y), (W - card_inset_2 - 20 * SCALE, bottom_y)], fill=(40, 55, 100, 150), width=1 * SCALE)

    # Clean High-Precision Barcode
    bar_x = 75 * SCALE
    bar_y = bottom_y + 35 * SCALE
    bar_w = 680 * SCALE
    bar_h = 75 * SCALE

    # Draw crisp barcode lines
    import random
    rng = random.Random(88419)
    bx = bar_x
    while bx < bar_x + bar_w:
        line_w = rng.choice([2, 3, 5, 8]) * SCALE
        gap = rng.choice([2, 3, 4, 6]) * SCALE
        draw.rectangle([bx, bar_y, bx + line_w, bar_y + bar_h], fill=(241, 245, 249, 255))
        bx += line_w + gap

    font_code = get_font("consola.ttf", 14)
    draw.text(
        (bar_x, bar_y + bar_h + 12 * SCALE),
        "SECURITY HASH: 8841-USX-GROWTH-2026-VERIFIED",
        fill=(148, 163, 184, 255),
        font=font_code
    )

    # Embossed Gold Circular USolve Seal
    seal_cx = W - 140 * SCALE
    seal_cy = bar_y + bar_h // 2
    seal_r = 55 * SCALE
    # Outer gold circle
    draw.ellipse(
        [seal_cx - seal_r, seal_cy - seal_r, seal_cx + seal_r, seal_cy + seal_r],
        outline=(218, 165, 32, 255),
        width=3 * SCALE
    )
    draw.ellipse(
        [seal_cx - seal_r + 6 * SCALE, seal_cy - seal_r + 6 * SCALE, seal_cx + seal_r - 6 * SCALE, seal_cy + seal_r - 6 * SCALE],
        outline=(245, 215, 110, 200),
        width=1 * SCALE
    )
    # Inner star
    draw.polygon(
        [(seal_cx, seal_cy - 20 * SCALE), (seal_cx + 14 * SCALE, seal_cy), (seal_cx, seal_cy + 20 * SCALE), (seal_cx - 14 * SCALE, seal_cy)],
        fill=(218, 165, 32, 255)
    )
    font_seal = get_font("segoeuib.ttf", 10)
    draw.text((seal_cx - 30 * SCALE, seal_cy + 25 * SCALE), "OFFICIAL", fill=(245, 215, 110, 255), font=font_seal)

    # 10. Downsample with Lanczos to 1024 x 1440 for perfect anti-aliased sharpness
    im_final = im.resize((1024, 1440), Image.Resampling.LANCZOS)
    out_path = os.path.join(OUTPUT_DIR, "card-front.png")
    im_final.save(out_path, "PNG", optimize=True)
    print("Clean card-front.png saved to", out_path)

def create_card_back():
    im = Image.new("RGBA", (W, H), (6, 8, 14, 255))
    draw = ImageDraw.Draw(im)

    # 1. Background Gradient
    for y in range(H):
        t = y / H
        r = int(6 * (1 - t) + 10 * t)
        g = int(8 * (1 - t) + 12 * t)
        b = int(14 * (1 - t) + 22 * t)
        draw.line([(0, y), (W, y)], fill=(r, g, b, 255))

    # Outer Borders
    card_inset_1 = 30 * SCALE
    draw.rounded_rectangle(
        [card_inset_1, card_inset_1, W - card_inset_1, H - card_inset_1],
        radius=44 * SCALE,
        outline=(56, 120, 255, 150),
        width=3 * SCALE
    )

    # 2. Black Magnetic Stripe across top
    mag_y = 190 * SCALE
    mag_h = 130 * SCALE
    draw.rectangle([card_inset_1, mag_y, W - card_inset_1, mag_y + mag_h], fill=(15, 17, 24, 255))
    # Magnetic track highlights
    draw.line([(card_inset_1, mag_y + 8 * SCALE), (W - card_inset_1, mag_y + 8 * SCALE)], fill=(40, 45, 60, 255), width=2 * SCALE)
    draw.line([(card_inset_1, mag_y + mag_h - 8 * SCALE), (W - card_inset_1, mag_y + mag_h - 8 * SCALE)], fill=(40, 45, 60, 255), width=2 * SCALE)

    # 3. Signature & Verification Strip
    sig_y = mag_y + mag_h + 40 * SCALE
    sig_h = 70 * SCALE
    draw.rectangle([75 * SCALE, sig_y, W - 75 * SCALE, sig_y + sig_h], fill=(235, 238, 245, 255))
    font_sig = get_font("consola.ttf", 16)
    draw.text((95 * SCALE, sig_y + 20 * SCALE), "AUTHORIZED SIGNATURE — NOT TRANSFERABLE", fill=(71, 85, 105, 255), font=font_sig)
    # Security CVC Code Box
    draw.rectangle([W - 190 * SCALE, sig_y, W - 75 * SCALE, sig_y + sig_h], fill=(220, 226, 238, 255))
    draw.text((W - 165 * SCALE, sig_y + 20 * SCALE), "884", fill=(15, 23, 42, 255), font=get_font("consola.ttf", 22))

    # 4. Authenticity QR Code Box
    qr_x = 75 * SCALE
    qr_y = sig_y + sig_h + 60 * SCALE
    qr_size = 220 * SCALE
    draw.rounded_rectangle(
        [qr_x, qr_y, qr_x + qr_size, qr_y + qr_size],
        radius=14 * SCALE,
        fill=(255, 255, 255, 255)
    )
    # Draw realistic QR code matrix patterns
    rng = random.Random(42)
    step = 11 * SCALE
    for qx in range(qr_x + 16 * SCALE, qr_x + qr_size - 16 * SCALE, step):
        for qy in range(qr_y + 16 * SCALE, qr_y + qr_size - 16 * SCALE, step):
            if rng.random() > 0.45:
                draw.rectangle([qx, qy, qx + step - 2 * SCALE, qy + step - 2 * SCALE], fill=(15, 23, 42, 255))
    # 3 corner locator squares
    for lx, ly in [(qr_x + 14 * SCALE, qr_y + 14 * SCALE), (qr_x + qr_size - 64 * SCALE, qr_y + 14 * SCALE), (qr_x + 14 * SCALE, qr_y + qr_size - 64 * SCALE)]:
        draw.rectangle([lx, ly, lx + 50 * SCALE, ly + 50 * SCALE], fill=(15, 23, 42, 255))
        draw.rectangle([lx + 10 * SCALE, ly + 10 * SCALE, lx + 40 * SCALE, ly + 40 * SCALE], fill=(255, 255, 255, 255))
        draw.rectangle([lx + 18 * SCALE, ly + 18 * SCALE, lx + 32 * SCALE, ly + 32 * SCALE], fill=(15, 23, 42, 255))

    # QR Info on right of QR code
    font_terms_h = get_font("segoeuib.ttf", 20)
    font_terms_p = get_font("segoeui.ttf", 16)
    tx = qr_x + qr_size + 35 * SCALE
    ty = qr_y + 10 * SCALE
    draw.text((tx, ty), "INSTANT CRYPTOGRAPHIC VERIFICATION", fill=(255, 255, 255, 255), font=font_terms_h)
    ty += 34 * SCALE
    draw.text((tx, ty), "Scan with any smartphone camera to verify active", fill=(148, 163, 184, 255), font=font_terms_p)
    ty += 24 * SCALE
    draw.text((tx, ty), "Growth Partner standing and direct payout ledger.", fill=(148, 163, 184, 255), font=font_terms_p)
    ty += 34 * SCALE
    draw.text((tx, ty), "TOKEN: US-GA-88419-AUTH-SEC256", fill=(56, 189, 248, 255), font=get_font("consola.ttf", 15))

    # 5. Official Commercial Terms & Instructions
    terms_y = qr_y + qr_size + 60 * SCALE
    draw.line([(card_inset_1 + 20 * SCALE, terms_y), (W - card_inset_1 - 20 * SCALE, terms_y)], fill=(40, 55, 100, 150), width=1 * SCALE)
    terms_y += 30 * SCALE

    draw.text((75 * SCALE, terms_y), "COMMERCIAL TERMS & OPERATING GUIDELINES:", fill=(241, 245, 249, 255), font=font_terms_h)
    terms_y += 38 * SCALE

    terms = [
        "1. This credential certifies the bearer as an official USolve Growth Associate.",
        "2. Commissions are disbursed strictly every Friday via verified direct bank transfer.",
        "3. Milestone bonuses apply automatically upon verified closure of 5th commercial deal.",
        "4. Unauthorized reproduction or transfer of this credential immediately voids registration.",
        "5. For verification inquiries or partner assistance, visit usolve.in/portal."
    ]
    for term in terms:
        draw.text((75 * SCALE, terms_y), term, fill=(148, 163, 184, 240), font=font_terms_p)
        terms_y += 32 * SCALE

    # 6. Downsample with Lanczos
    im_final = im.resize((1024, 1440), Image.Resampling.LANCZOS)
    out_path = os.path.join(OUTPUT_DIR, "card-back.png")
    im_final.save(out_path, "PNG", optimize=True)
    print("Clean card-back.png saved to", out_path)

def create_card_strap():
    SW, SH = 1024 * SCALE, 192 * SCALE
    im = Image.new("RGBA", (SW, SH), (10, 12, 18, 255))
    draw = ImageDraw.Draw(im)

    # Woven strap texture
    for x in range(0, SW, 6 * SCALE):
        draw.line([(x, 0), (x, SH)], fill=(16, 20, 32, 255), width=2 * SCALE)

    # Stitched border lines in cyan/electric blue
    draw.line([(0, 10 * SCALE), (SW, 10 * SCALE)], fill=(56, 189, 248, 220), width=3 * SCALE)
    draw.line([(0, SH - 10 * SCALE), (SW, SH - 10 * SCALE)], fill=(56, 189, 248, 220), width=3 * SCALE)

    # Repeated text along strap
    font_strap = get_font("segoeuib.ttf", 26)
    text_segment = "  ★  USOLVE GROWTH NETWORK  •  ASSOCIATE CREDENTIAL  •  VERIFIED PARTNER  "
    draw.text((30 * SCALE, (SH - 36 * SCALE) // 2), text_segment, fill=(241, 245, 249, 255), font=font_strap)
    draw.text((SW // 2 + 30 * SCALE, (SH - 36 * SCALE) // 2), text_segment, fill=(241, 245, 249, 255), font=font_strap)

    im_final = im.resize((1024, 192), Image.Resampling.LANCZOS)
    out_path = os.path.join(OUTPUT_DIR, "card-strap.png")
    im_final.save(out_path, "PNG", optimize=True)
    print("Clean card-strap.png saved to", out_path)

if __name__ == "__main__":
    create_card_front()
    create_card_back()
    create_card_strap()
    print("All lanyard assets generated with crystal-clear high-DPI quality.")
