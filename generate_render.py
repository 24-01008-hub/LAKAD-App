import math
from PIL import Image, ImageDraw, ImageFont

W, H = 1200, 1600
img = Image.new("RGB", (W, H), (247, 246, 243))
d = ImageDraw.Draw(img)

# Background site area (irregular organic shape like original)
d.polygon([
    (150, 60), (750, 40), (1050, 120), (1150, 420), (1100, 850),
    (980, 1180), (800, 1450), (400, 1520), (200, 1380), (120, 1080),
    (90, 720), (130, 300)
], fill=(230, 234, 228), outline=(190, 200, 185))

# Helpers
def font(sz):
    for p in ["C:/Windows/Fonts/segoeuib.ttf", "C:/Windows/Fonts/arialbd.ttf", "C:/Windows/Fonts/arial.ttf"]:
        try:
            return ImageFont.truetype(p, sz)
        except Exception:
            continue
    return ImageFont.load_default()

F_SM = font(14)
F_MD = font(18)
F_LG = font(22)

# Colors
ROAD = (200, 202, 198)
BUILDING = (178, 95, 66)          # terracotta
BUILDING_HIGHLIGHT = (205, 110, 80)
BUILDING_LIGHT = (224, 220, 214)
GREEN = (117, 158, 110)
GREEN_LIGHT = (165, 200, 160)
WATER = (174, 202, 210)
TEXT = (60, 60, 60)
WHITE = (255, 255, 255)

def rect(pts, fill, outline=None, width=2):
    d.polygon(pts, fill=fill, outline=outline, width=width)

def label(cx, cy, text, f=F_SM, color=TEXT):
    bb = d.textbbox((0, 0), text, font=f)
    tw = bb[2] - bb[0]
    th = bb[3] - bb[1]
    d.text((cx - tw / 2, cy - th / 2), text, font=f, fill=color)

# ---- Road network ----
# main spine roads
d.rectangle([430, 100, 780, 760], fill=ROAD)   # upper vertical road
d.rectangle([520, 600, 840, 1460], fill=ROAD)  # lower vertical road
d.rectangle([180, 460, 1050, 560], fill=ROAD)  # horizontal connector

# roundabout at center
cx, cy, r = 610, 470, 70
d.ellipse([cx - r, cy - r, cx + r, cy + r], fill=ROAD, outline=(160, 162, 158), width=3)

# curved connectors
d.arc([430, 400, 790, 560], start=180, end=360, fill=ROAD, width=24)

# ---- Top cluster buildings ----
# 26
rect([180, 100, 340, 240], BUILDING); label(260, 170, "26")
# 28
rect([410, 150, 610, 260], BUILDING); label(510, 205, "28")
# 24
rect([410, 280, 610, 400], BUILDING_LIGHT); label(510, 340, "24")
# 27
rect([780, 130, 1000, 290], BUILDING); label(890, 210, "27")
# 25 circular
d.ellipse([790, 290, 970, 470], fill=BUILDING_HIGHLIGHT, outline=TEXT, width=2)
label(880, 380, "25")
# 22
rect([460, 420, 760, 500], BUILDING); label(610, 460, "22")
# 23
rect([620, 510, 830, 600], BUILDING); label(725, 555, "23")
# 20
rect([200, 520, 360, 600], BUILDING_LIGHT); label(280, 560, "20")
# 21
rect([170, 450, 290, 530], BUILDING_LIGHT); label(230, 490, "21")

# ---- Middle cluster ----
# 18
rect([210, 560, 430, 640], BUILDING_LIGHT); label(320, 600, "18")
# 17
rect([190, 630, 250, 690], BUILDING_LIGHT); label(220, 660, "17")
# 13
rect([680, 500, 760, 620], BUILDING); label(720, 560, "13")
# 15
rect([500, 480, 660, 620], BUILDING); label(580, 550, "15")

# ---- Lower main cluster ----
# 8
rect([200, 650, 430, 850], BUILDING_HIGHLIGHT); label(315, 750, "8")
# 11
rect([500, 660, 750, 800], BUILDING); label(625, 730, "11")
# 12
rect([755, 660, 940, 780], BUILDING_LIGHT); label(847, 720, "12")
# 10
rect([540, 800, 700, 900], BUILDING_LIGHT); label(620, 850, "10")
# 9
rect([700, 800, 840, 880], BUILDING_LIGHT); label(770, 840, "9")

# ---- Bottom cluster ----
# 6
rect([520, 900, 620, 1000], BUILDING); label(570, 950, "6")
# 7
rect([630, 900, 730, 1000], BUILDING); label(680, 950, "7")
# 4
rect([740, 920, 840, 1040], BUILDING_HIGHLIGHT); label(790, 980, "4")
# 5
rect([845, 930, 940, 1050], BUILDING); label(892, 990, "5")
# 1 (highlighted focal)
rect([540, 1020, 620, 1120], BUILDING_HIGHLIGHT); label(580, 1070, "1")
# 3
rect([630, 1020, 710, 1120], BUILDING); label(670, 1070, "3")
# 2
rect([720, 1030, 800, 1110], BUILDING_LIGHT); label(760, 1070, "2")

# ---- landscaping patches ----
d.ellipse([50, 800, 200, 1100], fill=GREEN_LIGHT)
d.ellipse([950, 700, 1150, 1000], fill=GREEN_LIGHT)
d.ellipse([150, 1200, 450, 1500], fill=GREEN_LIGHT)
d.rectangle([800, 1100, 1120, 1480], fill=GREEN_LIGHT)

# ---- compass rose ----
ccx, ccy = 200, 1340
cr = 55
d.ellipse([ccx - cr, ccy - cr, ccx + cr, ccy + cr], fill=(255, 255, 255), outline=(100, 100, 100), width=2)
# arrow up
d.polygon([(ccx, ccy - cr + 8), (ccx - 14, ccy - 18), (ccx + 14, ccy - 18)], fill=TEXT)
label(ccx, ccy + cr + 22, "N", F_MD, TEXT)

# ---- Title ----
label(W / 2, 32, "LAKAD SITE PLAN", F_LG, TEXT)

img.save("C:/Users/gkuri/Downloads/LAKAD APP/site-plan-render.png")
print("saved site-plan-render.png", img.size)