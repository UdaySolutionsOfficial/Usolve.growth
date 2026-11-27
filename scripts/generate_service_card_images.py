import os
import urllib.request
from PIL import Image, ImageDraw, ImageFont, ImageFilter

os.makedirs('public/assets/services', exist_ok=True)

# 1. Load USolve Logo
logo_3d_path = 'public/assets/brand/usolve-3d-metallic-cyan.png'
logo_img = Image.open(logo_3d_path).convert('RGBA')

# Target card dimensions: 800 x 1000 (aspect ratio 1 : 1.25, matching Hallway CSS lw:lh = 330*1.6 : 330*2 = 528 : 660)
TARGET_W = 800
TARGET_H = 1000

SERVICES = [
    {
        'id': 'service-web-development',
        'url': 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=1200&q=80',
        'badge_title': 'USOLVE',
        'badge_sub': 'WEB ARCHITECTURE',
        'color': (59, 130, 246, 255), # Blue
    },
    {
        'id': 'service-software-development',
        'url': 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&w=1200&q=80',
        'badge_title': 'USOLVE',
        'badge_sub': 'SAAS INFRASTRUCTURE',
        'color': (99, 102, 241, 255), # Indigo
    },
    {
        'id': 'service-digital-marketing',
        'url': 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=1200&q=80',
        'badge_title': 'USOLVE',
        'badge_sub': 'ORGANIC ACQUISITION',
        'color': (168, 85, 247, 255), # Purple
    },
    {
        'id': 'service-content-creation',
        'url': 'https://images.unsplash.com/photo-1574717024653-61fd2cf4d44d?auto=format&fit=crop&w=1200&q=80',
        'badge_title': 'USOLVE',
        'badge_sub': 'COMMERCIAL STUDIO',
        'color': (245, 158, 11, 255), # Amber
    },
    {
        'id': 'service-meta-advertising',
        'url': 'https://images.unsplash.com/photo-1611162617213-7d7a39e9b1d7?auto=format&fit=crop&w=1200&q=80',
        'badge_title': 'USOLVE',
        'badge_sub': 'META ADS TELEMETRY',
        'color': (16, 185, 129, 255), # Emerald
    },
]

def crop_and_resize(img, target_w, target_h):
    w, h = img.size
    target_ratio = target_w / target_h
    current_ratio = w / h
    
    if current_ratio > target_ratio:
        # Crop width
        new_w = int(h * target_ratio)
        left = (w - new_w) // 2
        img = img.crop((left, 0, left + new_w, h))
    else:
        # Crop height
        new_h = int(w / target_ratio)
        top = (h - new_h) // 2
        img = img.crop((0, top, w, top + new_h))
        
    return img.resize((target_w, target_h), Image.Resampling.LANCZOS)

# Try to load Windows system fonts
def get_fonts():
    try:
        font_title = ImageFont.truetype("arialbd.ttf", 20)
        font_sub = ImageFont.truetype("arial.ttf", 13)
        font_tag = ImageFont.truetype("arialbd.ttf", 11)
    except:
        font_title = ImageFont.load_default()
        font_sub = ImageFont.load_default()
        font_tag = ImageFont.load_default()
    return font_title, font_sub, font_tag

font_title, font_sub, font_tag = get_fonts()

for s in SERVICES:
    print(f"Downloading base for {s['id']}...")
    req = urllib.request.Request(s['url'], headers={'User-Agent': 'Mozilla/5.0'})
    with urllib.request.urlopen(req) as resp:
        base_img = Image.open(resp).convert('RGB')
    
    # 1. Resize and crop
    card = crop_and_resize(base_img, TARGET_W, TARGET_H)
    
    # 2. Add subtle vignette/shadow in the corners for clean badge contrast
    vignette = Image.new('RGBA', (TARGET_W, TARGET_H), (0, 0, 0, 0))
    d_vig = ImageDraw.Draw(vignette)
    
    # Gradient in top area for the badge
    for y in range(160):
        alpha = int(140 * (1 - y / 160))
        d_vig.line([(0, y), (TARGET_W, y)], fill=(5, 6, 10, alpha))
    
    card = Image.alpha_composite(card.convert('RGBA'), vignette)
    
    # 3. Create Sleek Corporate Glass Badge in Top Right Corner
    badge_w = 260
    badge_h = 58
    badge_x = TARGET_W - badge_w - 32
    badge_y = 32
    
    # Badge backdrop (dark frosted pill with 1px border)
    badge_layer = Image.new('RGBA', (TARGET_W, TARGET_H), (0, 0, 0, 0))
    d_badge = ImageDraw.Draw(badge_layer)
    
    # Rounded badge box
    d_badge.rounded_rectangle(
        [badge_x, badge_y, badge_x + badge_w, badge_y + badge_h],
        radius=14,
        fill=(10, 12, 18, 220),
        outline=(255, 255, 255, 38),
        width=1
    )
    
    # Small accent glow dot
    accent_color = s['color']
    d_badge.ellipse(
        [badge_x + badge_w - 20, badge_y + 16, badge_x + badge_w - 12, badge_y + 24],
        fill=accent_color
    )
    
    # Composite badge layer
    card = Image.alpha_composite(card, badge_layer)
    
    # 4. Paste USolve 3D Logo on badge
    logo_size = 40
    logo_scaled = logo_img.resize((logo_size, logo_size), Image.Resampling.LANCZOS)
    card.paste(logo_scaled, (badge_x + 10, badge_y + (badge_h - logo_size) // 2), logo_scaled)
    
    # 5. Draw text
    draw = ImageDraw.Draw(card)
    text_x = badge_x + logo_size + 18
    text_y = badge_y + 11
    
    draw.text((text_x, text_y), s['badge_title'], fill=(255, 255, 255, 255), font=font_title)
    draw.text((text_x, text_y + 23), s['badge_sub'], fill=(160, 175, 200, 240), font=font_sub)
    
    # Save final JPG
    out_path = f"public/assets/services/{s['id']}.jpg"
    card.convert('RGB').save(out_path, quality=94, optimize=True)
    print(f"Saved: {out_path} ({os.path.getsize(out_path)} bytes)")

print("All 5 service card images successfully created!")
