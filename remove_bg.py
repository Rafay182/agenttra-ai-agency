from PIL import Image

def remove_background(input_path, output_path):
    try:
        img = Image.open(input_path)
        img = img.convert("RGBA")
        
        datas = img.getdata()
        
        newData = []
        for item in datas:
            # Change all white (or near-white) pixels to transparent, preserving dark logo colors
            # The logo is a black "AR" on a white background. 
            if item[0] > 200 and item[1] > 200 and item[2] > 200:
                newData.append((255, 255, 255, 0)) # Fully transparent
            else:
                newData.append((255, 255, 255, 255)) # Fully opaque white logo since it's going on dark background!
                
        img.putdata(newData)
        img.save(output_path, "PNG")
        print("Success: logo.png saved.")
    except Exception as e:
        print(f"Error: {e}")

remove_background("logo.jpg", "logo.png")
