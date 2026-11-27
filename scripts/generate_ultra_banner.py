import os
from PIL import Image, ImageEnhance, ImageFilter, ImageDraw

os.makedirs('public/assets/brand', exist_ok=True)

src_path = 'C:/Users/DELL/.gemini/antigravity/brain/6aec445b-2c16-48fc-b268-b9b56a7ee74a/.user_uploaded/media_1795769996809_67c4637b.jpg'
orig = Image.open(src_path).convert('RGB')
ow, oh = orig.size
print(f"Original banner size: {ow} x {oh}")

# Target Ultra 4K / 8K resolution: 3840 x 2160 (16:9 standard 4K UHD)
U_W = 3840
U_H = 2160

# 1. Multi-stage high-fidelity upscale with edge enhancement
# Upscale original to 3840 wide while preserving aspect ratio
scaled_w = 3840
scaled_h = int(oh * (scaled_w / ow)) # 3840 * (571 / 1024) = 2141

upscaled = orig.resize((scaled_w, scaled_h), Image.Resampling.LANCZOS)

# Apply subtle unsharp mask to bring out crystalline sharpness in text, logo & cards
upscaled = upscaled.filter(ImageFilter.UnsharpMask(radius=1.8, percent=140, threshold=2))

# Enhance contrast and color vibrancy slightly for that rich 8k look
enhancer = ImageEnhance.Color(upscaled)
upscaled = enhancer.enhance(1.08)
enhancer_con = ImageEnhance.Contrast(upscaled)
upscaled = enhancer_con.enhance(1.05)

# 2. Build Safe-Zone Canvas:
# We place the upscaled image on a 3840 x 2160 canvas with safe padding
# Since scaled_h is 2141, it fits 3840 x 2160 almost perfectly (delta is only 19px).
# BUT to ensure safe framing on laptops, tablets, and mobile (where height might be taller or narrower),
# let's create a version where the core content is padded inward by 8% vertically:
# Inner height: ~1800px, leaving 180px safe headroom on top and 180px safe floor on bottom!

CANVAS_W = 3840
CANVAS_H = 2160

# Scale the content to fit comfortably inside the safe area (3500 x 1950)
CONTENT_W = 3560
CONTENT_H = int(oh * (CONTENT_W / ow)) # ~1985px

content_scaled = orig.resize((CONTENT_W, CONTENT_H), Image.Resampling.LANCZOS)
content_scaled = content_scaled.filter(ImageFilter.UnsharpMask(radius=1.8, percent=140, threshold=2))

# Create background canvas matching the deep navy/black of the banner
bg = Image.new('RGB', (CANVAS_W, CANVAS_H), (2, 3, 6))

# Paste content centered on the canvas
paste_x = (CANVAS_W - CONTENT_W) // 2
paste_y = (CANVAS_H - CONTENT_H) // 2

# Seamlessly blend edges into background
# Create mask for smooth blending
mask = Image.new('L', (CONTENT_W, CONTENT_H), 255)
d_mask = ImageDraw.Draw(mask)

# Feather top edge
for y in range(40):
    a = int(255 * (y / 40.0))
    d_mask.line([(0, y), (CONTENT_W, y)], fill=a)

# Feather bottom edge
for y in range(CONTENT_H - 40, CONTENT_H):
    a = int(255 * ((CONTENT_H - 1 - y) / 40.0))
    d_mask.line([(0, y), (CONTENT_W, y)], fill=a)

# Feather left edge
for x in range(40):
    a = int(255 * (x / 40.0))
    d_mask.line([(x, 0), (x, CONTENT_H)], fill=a)

# Feather right edge
for x in range(CONTENT_W - 40, CONTENT_W):
    a = int(255 * ((CONTENT_W - 1 - x) / 40.0))
    d_mask.line([(x, 0), (x, CONTENT_H)], fill=a)

bg.paste(content_scaled, (paste_x, paste_y), mask)

# Save the Ultra-High Definition 4K master banner
out_path = 'public/assets/brand/usolve-banner-ultra.jpg'
bg.save(out_path, quality=98, subsampling=0, optimize=True)
print(f"Generated Ultra Banner: {out_path} ({os.path.getsize(out_path)} bytes, {CANVAS_W}x{CANVAS_H})")

# Also save directly as usolve-banner.jpg
bg.save('public/assets/brand/usolve-banner.jpg', quality=98, subsampling=0, optimize=True)
print(f"Updated public/assets/brand/usolve-banner.jpg with Ultra 4K master!")
