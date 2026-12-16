# -*- coding: utf-8 -*-
"""Facts used by the site. Everything here comes from the original concept page.
Do not add prices, years, founders, reviews, ratings, awards, stats or new dishes."""

BRAND = "Macita's Restaurant & Bakery"
SHORT = "Macita's"
INSTAGRAM = "https://www.instagram.com/macitasrestaurant/"
IG_HANDLE = "@macitasrestaurant"

# day index: 0=Sunday ... 6=Saturday (matches JS Date.getDay)
LOCS = {
    "kendall": dict(
        key="k", slug="kendall", name="Kendall",
        street="14685 SW 104th St", city="Miami", region="FL", zip="33186",
        tel="+17863726409", tel_h="(786) 372-6409", tel_ld="+1-786-372-6409",
        # (label_en, label_es, days, opens, closes, display)
        hours=[
            ("Mon to Thu", "Lun a Jue", [1, 2, 3, 4], "07:30", "21:00", "7:30 AM – 9:00 PM"),
            ("Fri & Sat", "Vie y Sáb", [5, 6], "07:30", "21:30", "7:30 AM – 9:30 PM"),
            ("Sunday", "Domingo", [0], "08:00", "21:00", "8:00 AM – 9:00 PM"),
        ],
        hours_en="7:30 AM to 9 PM Monday to Thursday, 7:30 AM to 9:30 PM Friday and Saturday, and 8 AM to 9 PM Sunday",
        hours_es="de 7:30 AM a 9 PM de lunes a jueves, de 7:30 AM a 9:30 PM viernes y sábado, y de 8 AM a 9 PM el domingo",
        areas=["Kendall", "The Hammocks", "Miami"],
        order_en="Order pickup", order_es="Ordenar para recoger",
        delivery=False,
        photo="01-hero-patacones-board",
        road_en="on SW 104th St in Kendall", road_es="sobre la SW 104th St en Kendall",
    ),
    "cutler-bay": dict(
        key="c", slug="cutler-bay", name="Cutler Bay",
        street="18533 S Dixie Hwy", city="Miami", region="FL", zip="33157",
        tel="+17864604775", tel_h="(786) 460-4775", tel_ld="+1-786-460-4775",
        hours=[
            ("Mon to Thu", "Lun a Jue", [1, 2, 3, 4], "07:30", "21:00", "7:30 AM – 9:00 PM"),
            ("Fri & Sat", "Vie y Sáb", [5, 6], "07:30", "22:00", "7:30 AM – 10:00 PM"),
            ("Sunday", "Domingo", [0], "08:00", "21:00", "8:00 AM – 9:00 PM"),
        ],
        hours_en="7:30 AM to 9 PM Monday to Thursday, 7:30 AM to 10 PM Friday and Saturday, and 8 AM to 9 PM Sunday",
        hours_es="de 7:30 AM a 9 PM de lunes a jueves, de 7:30 AM a 10 PM viernes y sábado, y de 8 AM a 9 PM el domingo",
        areas=["Cutler Bay", "Palmetto Bay", "Perrine", "Miami"],
        order_en="Order pickup or delivery", order_es="Ordenar: recoger o domicilio",
        delivery=True,
        photo="07-menu-empanada-tray",
        road_en="on S Dixie Hwy (US 1) in Cutler Bay", road_es="sobre la S Dixie Hwy (US 1) en Cutler Bay",
    ),
}

PHOTOS = {
    "01-hero-patacones-board": ("Patacones topped with melted cheese on a wooden board", "Patacones con queso gratinado sobre tabla de madera"),
    "02-menu-bandeja-paisa": ("Bandeja paisa with steak, chicharrón, chorizo, rice, beans, egg, arepa and sweet plantain", "Bandeja paisa con carne, chicharrón, chorizo, arroz, frijoles, huevo, arepa y maduro"),
    "03-menu-seafood-cazuela": ("Creamy seafood cazuela with rice, salad and tostones", "Cazuela cremosa de mariscos con arroz, ensalada y tostones"),
    "04-menu-picada-platter": ("Colombian picada platter with meats, chorizo, potatoes and arepa", "Picada colombiana con carnes, chorizo, papas criollas y arepa"),
    "05-menu-chicharron-lime": ("Crispy chicharrón with lime", "Chicharrón crocante con limón"),
    "06-menu-empanada-cheese-pull": ("A Colombian empanada split open", "Empanada colombiana abierta"),
    "07-menu-empanada-tray": ("Tray of golden Colombian empanadas", "Bandeja de empanadas colombianas doradas"),
    "08-gallery-empanada-closeup": ("Close-up of a freshly made empanada", "Empanada recién hecha, de cerca"),
    "09-hero-waffle-coffee": ("Waffle and coffee in the Macita's dining room", "Waffle y café en el comedor de Macita's"),
    "10-bakery-empanadas-pandebono-spread": ("Pandebono, empanadas, chorizo and chicharrón", "Pandebonos, empanadas, chorizo y chicharrón"),
    "11-bakery-waffle-berry-sauce": ("Waffles with berry sauce", "Waffles con salsa de frutos rojos"),
    "12-gallery-dining-room-cheers": ("Guests raising a toast in the Macita's dining room", "Brindis en el comedor de Macita's"),
    "13-gallery-dining-room-decor": ("The Macita's dining room", "El comedor de Macita's"),
    "14-story-staff-platter": ("The Macita's team with a picada platter", "El equipo de Macita's con una picada"),
    "15-story-staff-group-dining-room": ("The Macita's team in the dining room", "El equipo de Macita's en el comedor"),
}

# Menu groups, in order. (id, en, es, intro_en, intro_es)
GROUPS = [
    ("breakfast", "Breakfast", "Desayuno",
     "Colombian breakfast from 7:30 AM Monday to Saturday and 8 AM on Sunday.",
     "Desayuno colombiano desde las 7:30 AM de lunes a sábado y desde las 8 AM el domingo."),
    ("mains", "Mains", "Platos fuertes",
     "The plates our regulars come back for.",
     "Los platos que nuestra gente siempre pide."),
    ("to-share", "To share", "Para compartir",
     "Plates built for the whole table.",
     "Platos hechos para toda la mesa."),
    ("empanadas", "Empanadas", "Empanadas",
     "Our signature. Golden, crispy and made by hand every morning.",
     "La especialidad de la casa. Doradas, crocantes y hechas a mano cada mañana."),
    ("bakery", "Bakery", "Panadería",
     "Warm from the oven, plus cakes and party trays to order.",
     "Recién salido del horno, además de tortas y bandejas para fiestas por encargo."),
    ("coffee", "Coffee", "Café",
     "Colombian coffee and coladas from the bakery and café.",
     "Café colombiano y coladas de la panadería y café."),
]

# (id, group, name_en, name_es, tag_en, tag_es, desc_en, desc_es, photo or None)
DISHES = [
    ("colombian-breakfast", "breakfast", "Colombian breakfast", "Desayuno colombiano", "From 7:30 AM", "Desde 7:30 AM",
     "Pandebono, empanadas, chorizo and chicharrón, with Colombian coffee.",
     "Pandebono, empanadas, chorizo y chicharrón, con café colombiano.",
     "10-bakery-empanadas-pandebono-spread"),
    ("waffles", "breakfast", "Waffles", "Waffles", "Bakery & café", "Panadería y café",
     "Waffles with berry sauce.",
     "Waffles con salsa de frutos rojos.",
     "11-bakery-waffle-berry-sauce"),
    ("bandeja-paisa", "mains", "Bandeja Paisa", "Bandeja Paisa", "Classic", "Clásico",
     "Steak, chicharrón, chorizo, rice, beans, egg, arepa and sweet plantain.",
     "Carne, chicharrón, chorizo, arroz, frijoles, huevo, arepa y maduro.",
     "02-menu-bandeja-paisa"),
    ("seafood-cazuela", "mains", "Seafood Cazuela", "Cazuela de Mariscos", "From the sea", "Del mar",
     "Creamy seafood stew with rice, salad and tostones.",
     "Cazuela cremosa de mariscos con arroz, ensalada y tostones.",
     "03-menu-seafood-cazuela"),
    ("chicharron", "mains", "Chicharrón", "Chicharrón", "Crispy", "Crocante",
     "Crispy pork belly, with a squeeze of lime.",
     "Chicharrón crocante con un toque de limón.",
     "05-menu-chicharron-lime"),
    ("picada", "to-share", "Picada", "Picada", "To share", "Para compartir",
     "Built to share: meats, chorizo, potatoes, arepa and more.",
     "Para compartir: carnes, chorizo, papas criollas, arepa y más.",
     "04-menu-picada-platter"),
    ("patacones", "to-share", "Patacones", "Patacones", "To start", "Para empezar",
     "Golden fried plantain, loaded and melted.",
     "Patacón dorado, cargado y gratinado.",
     "01-hero-patacones-board"),
    ("empanadas", "empanadas", "Empanadas", "Empanadas", "By the dozen", "Por docena",
     "Golden, crispy, made by hand every morning. Order a dozen for the office, the party or the family.",
     "Doradas, crocantes y hechas a mano cada mañana. Pide una docena para la oficina, la fiesta o la familia.",
     "07-menu-empanada-tray"),
    ("pandebono", "bakery", "Pandebono", "Pandebono", "Warm", "Calientito",
     "Warm from the oven.",
     "Recién salido del horno.",
     "10-bakery-empanadas-pandebono-spread"),
    ("bunuelos", "bakery", "Buñuelos", "Buñuelos", "Warm", "Calientitos",
     "Warm from the oven.",
     "Recién salidos del horno.",
     None),
    ("cakes-party-trays", "bakery", "Cakes and party trays", "Tortas y bandejas para fiestas", "To order", "Por encargo",
     "Made to order for birthdays, offices and celebrations.",
     "Por encargo para cumpleaños, oficinas y celebraciones.",
     None),
    ("cafe-colombiano", "coffee", "Colombian coffee", "Café colombiano", "Café", "Café",
     "Colombian coffee from our bakery and café.",
     "Café colombiano de nuestra panadería y café.",
     "09-hero-waffle-coffee"),
    ("coladas", "coffee", "Coladas", "Coladas", "Café", "Café",
     "Coladas from our bakery and café.",
     "Coladas de nuestra panadería y café.",
     None),
]
