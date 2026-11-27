import os
import numpy as np
from PIL import Image, ImageEnhance, ImageFilter

def enhance_ultra_banner():
    os.makedirs('public/assets/brand', exist_ok=True)
    src_path = 'C:/Users/DELL/.gemini/antigravity/brain/6aec445b-2c16-48fc-b268-b9b56a7ee74a/.user_uploaded/media_1795769996809_67c4637b.jpg'
    
    if not os.path.exists(src_path):
        print(f"Error: Source file {src_path} not found!")
        return
        
    orig = Image.open(src_path).convert('RGB')
    ow, oh = orig.size
    print(f"Source image loaded: {ow} x {oh} (Aspect: {ow/oh:.4f})")
    
    # Target 4K UHD 16:9 Master
    TARGET_W = 3840
    TARGET_H = 2160
    
    # Stage 1: Initial upscale to 1800px with Lanczos + micro-contrast
    w1, h1 = 1800, int(oh * (1800 / ow))
    step1 = orig.resize((w1, h1), Image.Resampling.LANCZOS)
    step1 = step1.filter(ImageFilter.UnsharpMask(radius=1.2, percent=120, threshold=2))
    
    # Stage 2: Secondary upscale to 2800px with edge refinement
    w2, h2 = 2800, int(oh * (2800 / ow))
    step2 = step1.resize((w2, h2), Image.Resampling.LANCZOS)
    step2 = step2.filter(ImageFilter.UnsharpMask(radius=1.5, percent=130, threshold=2))
    
    # Stage 3: Master upscale to 3840px
    w3, h3 = TARGET_W, int(oh * (TARGET_W / ow)) # 3840 x 2141
    step3 = step2.resize((w3, h3), Image.Resampling.LANCZOS)
    
    # High-precision Luminance channel enhancement
    lab = step3.convert('LAB')
    l_chan, a_chan, b_chan = lab.split()
    
    # Apply fine-detail unsharp mask to Luminance
    l_sharp = l_chan.filter(ImageFilter.UnsharpMask(radius=1.2, percent=140, threshold=1))
    # Apply structure-level unsharp mask to bring out text outlines and logo edges
    l_sharp = l_sharp.filter(ImageFilter.UnsharpMask(radius=3.5, percent=60, threshold=3))
    
    lab_enhanced = Image.merge('LAB', (l_sharp, a_chan, b_chan))
    rgb_enhanced = lab_enhanced.convert('RGB')
    
    # Micro-enhance contrast & color vibrancy for studio-grade 8K pop
    color_enhancer = ImageEnhance.Color(rgb_enhanced)
    rgb_enhanced = color_enhancer.enhance(1.06)
    
    contrast_enhancer = ImageEnhance.Contrast(rgb_enhanced)
    rgb_enhanced = contrast_enhancer.enhance(1.04)
    
    # Create canvas 3840 x 2160 matching the deep midnight space tone
    canvas = Image.new('RGB', (TARGET_W, TARGET_H), (2, 3, 7))
    
    # Calculate centering
    paste_x = (TARGET_W - w3) // 2
    paste_y = (TARGET_H - h3) // 2
    
    canvas.paste(rgb_enhanced, (paste_x, paste_y))
    
    # Output paths
    jpg_path = 'public/assets/brand/usolve-banner.jpg'
    ultra_path = 'public/assets/brand/usolve-banner-ultra.jpg'
    webp_path = 'public/assets/brand/usolve-banner.webp'
    
    # Save uncompressed 4K master
    canvas.save(jpg_path, 'JPEG', quality=98, subsampling=0, optimize=True)
    canvas.save(ultra_path, 'JPEG', quality=99, subsampling=0, optimize=True)
    canvas.save(webp_path, 'WEBP', quality=95, method=6)
    
    print(f"Generated {jpg_path} ({os.path.getsize(jpg_path) / 1024:.1f} KB, {TARGET_W}x{TARGET_H})")
    print(f"Generated {ultra_path} ({os.path.getsize(ultra_path) / 1024:.1f} KB, {TARGET_W}x{TARGET_H})")
    print(f"Generated {webp_path} ({os.path.getsize(webp_path) / 1024:.1f} KB, {TARGET_W}x{TARGET_H})")

if __name__ == '__main__':
    enhance_ultra_banner()
