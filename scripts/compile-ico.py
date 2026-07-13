import os
from PIL import Image

def compile_ico():
    print("Compiling multi-resolution favicon.ico...")
    public_dir = os.path.join(os.path.dirname(__file__), "../public")
    icons_dir = os.path.join(public_dir, "icons")

    img_16_path = os.path.join(icons_dir, "icon-16x16.png")
    img_32_path = os.path.join(icons_dir, "icon-32x32.png")
    img_48_path = os.path.join(icons_dir, "icon-48x48.png")
    ico_dest_path = os.path.join(public_dir, "favicon.ico")

    if not os.path.exists(img_16_path) or not os.path.exists(img_32_path) or not os.path.exists(img_48_path):
        raise FileNotFoundError("Required PNG assets for favicon.ico are missing!")

    img_16 = Image.open(img_16_path)
    img_32 = Image.open(img_32_path)
    img_48 = Image.open(img_48_path)

    # Save as ICO with multiple sizes
    img_16.save(
        ico_dest_path,
        format="ICO",
        sizes=[(16, 16), (32, 32), (48, 48)],
        append_images=[img_32, img_48]
    )

    print(f"Successfully compiled multi-resolution favicon.ico at: {ico_dest_path}")

    # Clean up the temporary 48x48 png
    try:
        os.remove(img_48_path)
        print("Removed temporary icon-48x48.png to keep repository clean.")
    except Exception as e:
        print(f"Warning: Could not remove temporary icon-48x48.png: {e}")

if __name__ == "__main__":
    compile_ico()
