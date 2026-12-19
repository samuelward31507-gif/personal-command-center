# -*- coding: utf-8 -*-
"""Facts used by the site. Source of truth: _source/macitas-facts.md (researched Dec 16, 2026).
Only add what that fact sheet supports: no invented prices, years, founders, stats, offers or reviews."""

BRAND = "Macita's Restaurant & Bakery"
SHORT = "Macita's"
INSTAGRAM = "https://www.instagram.com/macitasrestaurant/"
IG_HANDLE = "@macitasrestaurant"
WEBSITE = "https://macitasrestaurants.com/"
PRICES_AS_OF = ("Prices from Macita's online ordering, Dec 2026", "Precios del pedido en línea de Macita's, dic. 2026")

# day index: 0=Sunday ... 6=Saturday (matches JS Date.getDay)
LOCS = {
    "kendall": dict(
        key="k", slug="kendall", name="Kendall",
        street="14685 SW 104th St", city="Miami", region="FL", zip="33186",
        tel="+17863726409", tel_h="(786) 372-6409", tel_ld="+1-786-372-6409",
        hours=[
            ("Mon to Thu", "Lun a Jue", [1, 2, 3, 4], "07:30", "21:00", "7:30 AM – 9:00 PM"),
            ("Fri & Sat", "Vie y Sáb", [5, 6], "07:30", "21:30", "7:30 AM – 9:30 PM"),
            ("Sunday", "Domingo", [0], "08:00", "21:00", "8:00 AM – 9:00 PM"),
        ],
        hours_en="7:30 AM to 9 PM Monday to Thursday, 7:30 AM to 9:30 PM Friday and Saturday, and 8 AM to 9 PM Sunday",
        hours_es="de 7:30 AM a 9 PM de lunes a jueves, de 7:30 AM a 9:30 PM viernes y sábado, y de 8 AM a 9 PM el domingo",
        order_url="https://weborder.swipeby.ai/macitaskendall",
        order_en="Order online for pickup", order_es="Ordenar en línea para recoger",
        modes_en="Pickup", modes_es="Para recoger",
        delivery=False, reservations=True,
        rating=(4.1, 1227), reviews_url="https://www.google.com/maps/search/Macita%27s+Restaurant+%26+Bakery+14685+SW+104th+St+Miami+FL",
        photo="24-site-grilled-meats-skillet",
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
        order_url="https://weborder.swipeby.ai/macitasus1",
        order_en="Order online: pickup or delivery", order_es="Ordenar en línea: recoger o domicilio",
        modes_en="Pickup or delivery", modes_es="Para recoger o a domicilio",
        delivery=True, reservations=None,
        rating=(4.1, 2297), reviews_url="https://www.google.com/maps/search/Macita%27s+18533+S+Dixie+Hwy+Cutler+Bay+FL",
        photo="13-parrillada-platter",
        road_en="on S Dixie Hwy (US 1) in Cutler Bay", road_es="sobre la S Dixie Hwy (US 1) en Cutler Bay",
    ),
}

# Alt text (en, es). Describes only what the photo shows.
PHOTOS = {
    "01-bunuelos-tray": ("Golden Colombian buñuelos on a paper-lined tray with serving tongs", "Buñuelos colombianos dorados en una bandeja con pinzas"),
    "04-empanadas-pandebono-bakery-tray": ("Bakery spread: empanadas, pandebonos, chorizo, chicharrón, bread and a cup of coffee", "Panadería: empanadas, pandebonos, chorizo, chicharrón, pan y una taza de café"),
    "05-empanadas-tray-drink-case": ("A Macita's team member holding a tray of golden empanadas in front of the drinks cooler", "Una integrante del equipo de Macita's con una bandeja de empanadas doradas frente a la nevera de bebidas"),
    "06-empanada-held-up": ("A Macita's team member holding up a golden empanada in the dining room", "Una integrante del equipo de Macita's muestra una empanada dorada en el comedor"),
    "07-empanada-bitten": ("A Macita's team member holding a bitten empanada", "Una integrante del equipo de Macita's con una empanada mordida"),
    "08-patacones-board": ("Loaded patacones topped with shredded meat, cheese, red onion and herbs on a wooden board", "Patacones cargados con carne desmechada, queso, cebolla morada y hierbas sobre una tabla de madera"),
    "09-waffle-coffee-dining-room": ("A guest with a waffle, ice cream and fruit and a cup of coffee in the dining room", "Una clienta con un waffle, helado y frutas y una taza de café en el comedor"),
    "10-waffle-berry-sauce": ("Berry sauce poured over a waffle with ice cream and banana", "Salsa de frutos rojos sobre un waffle con helado y banano"),
    "11-seafood-cream": ("A Macita's team member holding a bowl of creamy seafood stew", "Una integrante del equipo de Macita's con un plato de crema de mariscos"),
    "12-breakfast-plate-egg": ("Grilled steak with a fried egg, arepa and rice", "Carne asada con huevo frito, arepa y arroz"),
    "13-parrillada-platter": ("Mixed grill platter with meats, chicharrón, sausage, potatoes and arepa", "Parrillada con carnes, chicharrón, chorizo, papas y arepa"),
    "15-chicharron-lime": ("Lime squeezed over pieces of crispy chicharrón", "Limón sobre trozos de chicharrón crocante"),
    "16-staff-platter-dining-room": ("A Macita's team member holding a large platter in the dining room", "Una integrante del equipo de Macita's con una bandeja grande en el comedor"),
    "17-staff-group-dining-room": ("The Macita's team together in the dining room under hanging lights", "El equipo de Macita's en el comedor bajo las luces colgantes"),
    "18-storefront-window": ("A Macita's team member in front of the Macita's Restaurant & Bakery storefront window", "Una integrante del equipo frente a la vitrina de Macita's Restaurant & Bakery"),
    "19-dining-room-staff-plate": ("A Macita's team member at a table with a plate and a glass of wine, dining room behind", "Una integrante del equipo de Macita's en una mesa con un plato y una copa de vino"),
    "20-mazamorra-paisa": ("A bowl of mazamorra with crumbled panela being poured on top", "Un tazón de mazamorra con panela por encima"),
    "21-site-chicharron-skillet": ("Crispy chicharrón with red onion in a cast-iron skillet, with a patacón", "Chicharrón crocante con cebolla morada en sartén de hierro, con patacón"),
    "22-site-bandeja-platter": ("Bandeja paisa: grilled steak with a fried egg, chorizo, chicharrón, arepa, rice and sweet plantains", "Bandeja paisa: carne asada con huevo frito, chorizo, chicharrón, arepa, arroz y maduros"),
    "23-site-whole-fried-fish": ("Whole fried fish with patacones, red onion and a cup of seafood broth", "Pescado entero frito con patacones, cebolla morada y una taza de caldo de mariscos"),
    "24-site-grilled-meats-skillet": ("Grilled steak, chicken and potatoes on a sizzling platter", "Carne, pollo y papas a la parrilla en una plancha caliente"),
    "25-site-rolled-cake": ("Slice of rolled cake glazed with caramel sauce", "Porción de brazo de reina bañado en caramelo"),
    "x03-seafood-cazuela": ("Creamy seafood cazuela with rice, salad and patacones", "Cazuela de mariscos con arroz, ensalada y patacones"),
    "x06-empanada-split": ("A Colombian empanada split open", "Una empanada colombiana abierta"),
    "x08-empanada-closeup": ("A guest holding a golden empanada", "Una clienta con una empanada dorada"),
    "x12-dining-room-toast": ("Guests raising a toast in the Macita's dining room", "Brindis en el comedor de Macita's"),
}

# ------------------------------------------------------------------ menu
# Online ordering (SwipeBy) menu, both locations. k = Kendall price, c = Cutler Bay price (None = not listed).
# Duplicate asterisked churrasco items and $0.00 items are left out. Same-dish name variants are merged.
def I(n, en, es, k, c, when=None, note=None):
    return dict(n=n, en=en, es=es, k=k, c=c, when=when, note=note)

WIA = "With arepa, cheese and chocolate or coffee."

MENU = [
    ("breakfast", "Breakfast", "Desayuno",
     "Breakfast menu: weekdays 7:30–11:30 AM, Saturday 7:30 AM–12 PM, Sunday 8 AM–12 PM.",
     "Menú de desayuno: entre semana de 7:30 a 11:30 AM, sábado de 7:30 AM a 12 PM y domingo de 8 AM a 12 PM.",
     None, [
        I("Desayuno Americano", "Two fried or scrambled eggs with ham, bacon or sausage, French fries or house potatoes, and pancakes.",
          "Dos huevos fritos o revueltos con jamón, tocineta o salchicha, papas fritas o papas de la casa, y pancakes.", 11.25, 11.25),
        I("Desayuno Special", "Two fried or scrambled eggs with ham, bacon or sausage, French fries or house potatoes, coffee with milk and toast.",
          "Dos huevos fritos o revueltos con jamón, tocineta o salchicha, papas fritas o papas de la casa, café con leche y tostadas.", 10.30, 10.30),
    ]),
    ("colombian-breakfast", "Colombian Breakfast", "Desayuno colombiano",
     "Breakfast hours. Every plate comes with arepa, cheese and chocolate or coffee.",
     "En horario de desayuno. Todos los platos vienen con arepa, queso y chocolate o café.",
     "12-breakfast-plate-egg", [
        I("Carne Asada con Hogao", "Grilled steak with tomato and onion sauce.", "Carne asada con hogao (salsa de tomate y cebolla).", 19.99, 19.99),
        I("Lomo de Cerdo a la Plancha", "Grilled pork loin with tomato and onion sauce.", "Lomo de cerdo a la plancha con hogao.", 14.95, 11.95),
        I("Calentado con Chorizo", "Colombian sausage with a mix of rice and red beans.", "Chorizo colombiano con calentado de arroz y fríjoles rojos.", 11.95, 11.95),
        I("Calentado con Carne o Lomo", "Grilled steak or pork loin with a mix of rice and red beans.", "Carne asada o lomo de cerdo con calentado de arroz y fríjoles rojos.", 18.99, 18.99),
        I("Calentado con Huevos Pericos", "Scrambled eggs with tomato and onions, and red beans mixed with rice.", "Huevos revueltos con tomate y cebolla, con fríjoles rojos y arroz.", 13.50, 13.50),
        I("Calentado con Chicharrón", "Pork rinds with a mix of rice and red beans.", "Chicharrón con calentado de arroz y fríjoles rojos.", 12.35, 12.35),
        I("Calentado con Morcilla", "Blood sausage with a mix of rice and red beans.", "Morcilla con calentado de arroz y fríjoles rojos.", 11.95, 11.95),
        I("Macitas Super Calentado", "Calentado with steak, pork loin, pork rinds, Colombian sausage, blood sausage and scrambled eggs with tomato and onions. At Kendall, choose 2.",
          "Calentado con carne, lomo, chicharrón, chorizo, morcilla y huevos pericos. En Kendall, escoge 2.", 21.99, 21.99),
        I("Huevos Pericos", "Scrambled eggs with tomato and onions.", "Huevos revueltos con tomate y cebolla.", 10.45, 10.45),
        I("Huevos Pericos con Arroz", "Scrambled eggs with tomato, onions and rice.", "Huevos pericos con arroz.", 11.25, 11.25),
    ]),
    ("omelets", "Omelets", "Omeletes",
     "Breakfast hours. Stuffed omelets.",
     "En horario de desayuno. Omeletes rellenos.",
     None, [
        I("Omelete Paisa", "Tomato, onions, Colombian sausage, pork rinds, house potatoes and American cheese. With toast and chocolate or coffee.",
          "Tomate, cebolla, chorizo, chicharrón, papas de la casa y queso americano. Con tostadas y chocolate o café.", 13.95, 13.95),
        I("Omelete Macita", "Steak, pork rinds, hogao, sausage, house potatoes and American cheese. With toast and chocolate or coffee.",
          "Carne, chicharrón, hogao, salchicha, papas de la casa y queso americano. Con tostadas y chocolate o café.", 14.45, 15.45),
        I("Prepare su Propio Omelete", "Make your own: 1 side (bacon, ham or sausage) and 3 ingredients (onion, tomato, green pepper, red pepper, mushrooms).",
          "Arma el tuyo: 1 acompañante (tocineta, jamón o salchicha) y 3 ingredientes (cebolla, tomate, pimentón verde, pimentón rojo, champiñones).", 14.45, 13.95),
    ]),
    ("soups", "Soups", "Sopas",
     "Served with a side of rice or salad.",
     "Con arroz o ensalada.",
     None, [
        I("Sancocho de Costilla de Res", "Beef rib soup.", "Sancocho de costilla de res.", 18.95, 18.95),
        I("Sancocho de Carne de Res", "Beef soup.", "Sancocho de carne de res.", 16.99, 16.99),
        I("Sopa de Pollo", "Chicken soup.", "Sopa de pollo.", 11.99, 11.99),
        I("Sopa de Mondongo", "Tripe soup.", "Sopa de mondongo.", 16.25, 16.25, when="weekend"),
        I("Sancocho de Gallina", "Big hen soup.", "Sancocho de gallina.", 18.95, 18.95, when="sunday"),
        I("Ajiaco", "", "", 16.99, None, when="sunday"),
    ]),
    ("seafood", "Fish & Seafood", "Pescados y mariscos",
     "From the lunch and dinner menu.",
     "Del menú de almuerzo y cena.",
     "23-site-whole-fried-fish", [
        I("Sopón Marinero", "Seafood soup, with 3 sides.", "Sopa de mariscos, con 3 acompañantes.", 23.95, 23.95),
        I("Cazuela de Mariscos", "Seafood casserole, with 3 sides.", "Cazuela de mariscos, con 3 acompañantes.", 23.95, 23.95),
        I("Mojarra Frita", "Fried porgy, with 3 sides.", "Mojarra frita, con 3 acompañantes.", 23.75, 23.75),
        I("Filete a la Marinera", "Fish fillet in seafood sauce, with 3 sides.", "Filete de pescado en salsa de mariscos, con 3 acompañantes.", 23.95, 23.95),
        I("Arroz con Mariscos", "Seafood rice, with 2 sides.", "Arroz con mariscos, con 2 acompañantes.", 22.95, 23.95),
        I("Arroz con Camarones", "Shrimp with rice, with 2 sides.", "Arroz con camarones, con 2 acompañantes.", 19.99, 19.99),
        I("Camarones al Ajillo", "Shrimp in garlic sauce, with 3 sides.", "Camarones en salsa de ajo, con 3 acompañantes.", 20.95, 20.95),
        I("Salmón a la Plancha", "8 oz grilled salmon, with 3 sides.", "Salmón a la plancha de 8 oz, con 3 acompañantes.", 20.95, 20.95),
        I("Salmón con Camarones al Ajillo", "Salmon with shrimp in garlic sauce, with 3 sides.", "Salmón con camarones al ajillo, con 3 acompañantes.", 24.95, 23.95),
    ]),
    ("breaded", "Breaded Meats", "Apanados",
     "Served with 3 sides.",
     "Con 3 acompañantes.",
     None, [
        I("Chuleta de Cerdo", "Breaded pork loin.", "Lomo de cerdo apanado.", 19.99, 19.99),
        I("Chuleta de Pollo", "Breaded chicken breast.", "Pechuga de pollo apanada.", 19.99, 19.99),
        I("Pescado Empanizado", "Breaded fish.", "Pescado apanado.", 19.99, 19.99),
    ]),
    ("specialties", "House Specialties", "Especialidades de la casa",
     "Bandeja paisa, steaks, grilled plates and fried snapper.",
     "Bandeja paisa, carnes, platos a la plancha y pargo frito.",
     "22-site-bandeja-platter", [
        I("Bandeja Paisa con Carne Asada", "Grilled steak with sausage, pork rind, rice, sweet plantains, fried egg, arepita and red beans.",
          "Carne asada con chorizo, chicharrón, arroz, maduros, huevo frito, arepita y fríjoles rojos.", 25.99, 26.95),
        I("Bandeja Paisa con Carne Molida", "Ground beef with sausage, pork rind, rice, sweet plantains, fried egg, arepita and red beans.",
          "Carne molida con chorizo, chicharrón, arroz, maduros, huevo frito, arepita y fríjoles rojos.", 25.99, 26.95),
        I("Cazuela Paisa", "Red bean casserole with maduros, chorizo, chicharrón and tomato and onion sauce. With rice, arepita and 3 sides.",
          "Cazuela de fríjoles rojos con maduros, chorizo, chicharrón y hogao. Con arroz, arepita y 3 acompañantes.", 19.95, 19.95),
        I("Carne Asada", "Grilled flap steak, with 3 sides.", "Carne asada, con 3 acompañantes.", 24.99, 24.99),
        I("Bistec a Caballo", "Grilled flap steak with fried eggs and sauce, with 3 sides.", "Carne asada con huevos fritos y salsa, con 3 acompañantes.", 28.99, 28.99),
        I("Pollo a la Plancha", "Grilled chicken with grilled onions, with 3 sides.", "Pollo a la plancha con cebolla asada, con 3 acompañantes.", 18.99, 20.95),
        I("Pollo en Salsa de Champiñones", "Grilled chicken with mushroom sauce, with 3 sides.", "Pollo a la plancha en salsa de champiñones, con 3 acompañantes.", 20.99, 22.99),
        I("Carne en Salsa de Champiñones", "Grilled steak with mushroom sauce, with 3 sides.", "Carne asada en salsa de champiñones, con 3 acompañantes.", 26.99, 26.99),
        I("Lomo de Cerdo", "Grilled pork loin with onions, with 3 sides.", "Lomo de cerdo a la plancha con cebolla, con 3 acompañantes.", 18.99, 18.99),
        I("Sobrebarriga a la Criolla", "Colombian-style brisket with potato, yuca and 2 sides.", "Sobrebarriga a la criolla con papa, yuca y 2 acompañantes.", 19.55, None),
        I("Mixed Grill", "Pork, chicken, beef and sausage with split fried potato and 2 sides.", "Cerdo, pollo, carne y chorizo con papa frita y 2 acompañantes.", 32.99, 41.95),
        I("Churrasco de Entraña", "Grilled outside skirt steak.", "Entraña a la parrilla.", 37.95, 47.95),
        I("Churrasco Colombiano", "NY strip steak.", "Churrasco de NY strip.", 31.95, 40.98),
        I("Pargo Frito", "Fried snapper, with 3 sides.", "Pargo frito, con 3 acompañantes.", 29.99, 29.99),
    ]),
    ("sandwiches", "Sandwiches", "Sándwiches",
     "With French fries.",
     "Con papas fritas.",
     None, [
        I("Pan con Bistec y Papas Fritas", "Steak sandwich with tomato, garlic aioli and onions.", "Sándwich de carne con tomate, alioli de ajo y cebolla.", 13.99, 13.99),
        I("Sándwich de Pollo con Papas Fritas", "Grilled chicken breast sandwich with tomato, lettuce, cilantro aioli and onions.", "Sándwich de pechuga a la plancha con tomate, lechuga, alioli de cilantro y cebolla.", 13.99, 13.99),
    ]),
    ("salads", "Salads", "Ensaladas",
     "House salads.",
     "Ensaladas de la casa.",
     None, [
        I("Ensalada con Pollo", "Chicken salad.", "Ensalada con pollo.", 13.99, 13.99),
        I("Ensalada con Carne", "Grilled steak salad.", "Ensalada con carne asada.", 14.99, 14.99),
        I("Ensalada Mixta con Carne y Pollo", "Mixed salad with steak and chicken.", "Ensalada mixta con carne y pollo.", 15.99, 15.99),
    ]),
    ("kids", "Kids", "Niños",
     "The kids menu.",
     "El menú de niños.",
     None, [
        I("Dedos de Pollo con Papas Fritas", "Chicken fingers with French fries.", "Dedos de pollo con papas fritas.", 10.95, 10.95),
        I("Carne Molida con Arroz", "Ground beef with rice.", "Carne molida con arroz.", 10.95, 10.95),
        I("Macarrones con Queso", "Mac and cheese.", "Macarrones con queso.", 9.95, 9.95),
    ]),
    ("appetizers", "Appetizers", "Entradas",
     "To share.",
     "Para compartir.",
     "08-patacones-board", [
        I("Tostones con Carne (3)", "With tomato and onion sauce, mozzarella cheese and homemade sauce on the side.", "Con hogao, queso mozzarella y salsa de la casa aparte.", 13.99, 13.99),
        I("3 Arepitas Fritas con Carne", "With tomato and onion sauce, mozzarella cheese and homemade sauce on the side.", "Con hogao, queso mozzarella y salsa de la casa aparte.", 13.99, 13.99),
        I("Camarones con Chorizo", "Shrimp and chorizo with house sauce.", "Camarones y chorizo con salsa de la casa.", 11.99, 11.99),
        I("Calamares Fritos con Salsa de Chile Dulce", "Fried calamari with sweet chili sauce.", "Calamares fritos con salsa de chile dulce.", 10.95, 10.95),
        I("Chicharrón con Arepa", "Chicharrón with arepa.", "Chicharrón con arepa.", 7.99, 7.99),
        I("Chorizo con Arepa", "Colombian sausage with arepa.", "Chorizo colombiano con arepa.", 6.95, 6.95),
        I("Arepa de Choclo con Queso o Quesito", "Sweet corn arepa with cheese or house cheese.", "Arepa de choclo con queso o quesito.", 6.25, 6.25),
    ]),
    ("sides", "Sides", "Acompañantes",
     "Side orders.",
     "Porciones adicionales.",
     None, [
        I("Arroz", "Rice.", "Arroz blanco.", 4.95, 4.95),
        I("Maduros", "Sweet plantains.", "Plátano maduro.", 4.95, 4.95),
        I("Papas Fritas", "French fries.", "Papas fritas.", 4.95, 4.95),
        I("Ensalada", "Salad.", "Ensalada.", 4.95, 4.95),
        I("Tostones", "Fried green plantains.", "Patacones de plátano verde.", 7.95, 7.95),
        I("Yuca", "Yuca.", "Yuca.", 6.25, 6.25),
        I("Puré de Papas", "Mashed potatoes.", "Puré de papas.", 5.95, 5.95),
        I("Verduras", "Vegetables.", "Verduras.", 4.95, 4.95),
    ]),
    ("desserts", "Desserts", "Postres",
     "From the dessert menu.",
     "Del menú de postres.",
     None, [
        I("Tres Leches", "", "", 5.25, 5.25),
        I("Postres Natas", "", "", 5.25, 5.25),
        I("Capricho", "", "", 5.25, 5.25),
        I("Macita's Flan Cake", "", "", 5.50, 5.50),
    ]),
    ("drinks", "Drinks & Juices", "Bebidas y jugos",
     "Juices come in water or milk.",
     "Los jugos vienen en agua o en leche.",
     "20-mazamorra-paisa", [
        I("Jugo de Lulo", "Lulo juice, in water or milk.", "Jugo de lulo, en agua o en leche.", 5.00, 5.00),
        I("Jugo de Maracuyá", "Passion fruit, in water or milk.", "Maracuyá, en agua o en leche.", 5.00, 5.00),
        I("Jugo de Mora", "Blackberry, in water or milk.", "Mora, en agua o en leche.", 5.00, 5.00),
        I("Jugo de Guanábana", "Soursop, in water or milk.", "Guanábana, en agua o en leche.", 5.00, 5.00),
        I("Piña con Yerbabuena", "Mint pineapple.", "Piña con yerbabuena.", 5.99, 5.99),
        I("Limonada Natural", "Natural lemonade.", "Limonada natural.", 5.99, 5.99),
        I("Limonada con Yerbabuena", "Mint lemonade.", "Limonada con yerbabuena.", 5.99, 5.99),
        I("Limonada de Coco", "Coconut lemonade.", "Limonada de coco.", 6.99, 6.50),
        I("Mazamorra", "", "", None, 8.00, note="cb-price"),
        I("Avena", "Oatmeal drink.", "Avena.", None, 5.20),
        I("Pony Malta", "", "", 2.99, 2.99),
        I("Sodas Colombianas", "Colombian sodas.", "Gaseosas colombianas.", 2.25, 2.75),
        I("Sodas Nacionales", "U.S. sodas.", "Gaseosas nacionales.", None, 2.00),
    ]),
]

ITEMS = {it["n"]: it for s in MENU for it in s[6]}

# Lunch specials (Instagram). Weekly menu image, "Sede Kendall" and "Sede US1".
LUNCH = dict(
    price="$11", hours="until 2:30 PM",  # start time unconfirmed: sources say 11:00 and 11:30
    src=["https://www.instagram.com/p/DfADTerReld/", "https://www.instagram.com/reel/DehNCDFx-cS/"],
    src_alt="https://www.instagram.com/reel/Ddl_8uHRhx7/",
    rotation_src="https://www.instagram.com/p/Df5XcU1lJwE/",
    kendall=[
        ("Monday", "Lunes", ["Carne en salsa de champiñones", "Fettuccine con pollo empanizado", "Sopa de lenteja"]),
        ("Tuesday", "Martes", ["Pollo hawaiano", "Fajitas de carne", "Crema de pescado"]),
        ("Wednesday", "Miércoles", ["Plato paisa", "Pollo en salsa de champiñones", "Sopa de albóndigas"]),
        ("Thursday", "Jueves", ["Sobrebarriga a la criolla", "Lomo encebollado", "Sopa de vegetales"]),
        ("Friday", "Viernes", ["Pescado empanizado", "Macitas de cerdo", "Sopa de plátano"]),
    ],
    **{"cutler-bay": [
        ("Monday", "Lunes", ["Carne al horno", "Pollo champiñones", "Sopa de lentejas"]),
        ("Tuesday", "Martes", ["Pescado a la plancha", "Arroz con pollo", "Crema de pescado"]),
        ("Wednesday", "Miércoles", ["Pollo empanizado", "Lomo saltado", "Sopa campesina"]),
        ("Thursday", "Jueves", ["Pollo al curry", "Lomo a la plancha", "Sopa de plátano"]),
        ("Friday", "Viernes", ["Penne pasta con carne", "Pescado a la romana", "Sopa de garbanzos"]),
    ]},
)

# Christmas 2026 menu (Instagram post Dg8dlP1kSsO, slides 2 and 3)
XMAS_SRC = "https://www.instagram.com/p/Dg8dlP1kSsO/"
XMAS_ORDER_SRC = "https://www.instagram.com/reel/DhBCXapx1NX/"
# (name, serves or None, price alone, price with 3 sides)
XMAS = [
    ("Muchacho relleno", 12, 150, 260),
    ("Cordon bleu", 12, 180, 290),
    ("Gallina rellena", 10, 95, 185),
    ("Lomo de cerdo agridulce", 12, 120, 230),
    ("Pernil", 20, 140, 290),
    ("Paleta", 10, 90, 180),
    ("Jamón ahumado", None, 70, 150),
]
XMAS_RICE = [("Arroz blanco", 40), ("Arroz almendrado", 50), ("Arroz jardinero", 45), ("Arroz verde", 45), ("Arroz moro", 45)]
XMAS_SALADS = [("Ensalada verde", 40), ("Ensalada rusa", 70), ("Ensalada de pasta", 70)]
XMAS_DESSERTS = ["Natilla", "Flan"]

# Reviews, word for word (fact sheet section 5)
REVIEWS = [
    dict(name="Douglas", loc="kendall", platform="Google", stars=5,
         text="Portions are generous, prices are fair, and I've never left here unsatisfied."),
    dict(name="Daniel", loc="kendall", platform="Google", stars=5,
         text="The service was amazing, the food excellent I will recommend everyone to visit this place .. I’m in love with the customer service offered ."),
    dict(name="Alejandro", loc="cutler-bay", platform="Google", stars=5,
         text="The food is excellent, the service is always friendly and attentive, and the atmosphere is very nice."),
    dict(name="Stan", loc="cutler-bay", platform="Google", stars=5,
         text="We drive from Key Largo to eat here.Always Great Service, Delicious Food, Chill Atmosphere."),
    dict(name="Rachel", loc="cutler-bay", platform="Yelp", stars=5,
         text="This was such a wholesome breakfast. The food came nice and hot and tasted delicious."),
]
YELP_CB = "https://www.yelp.com/biz/macitas-restaurant-miami"

# Macita's own published words (fact sheet section 3). (text, lang, translation, where_en, where_es, url)
QUOTES = [
    ("Porque más que un restaurante, somos una familia.", "es",
     "Because more than a restaurant, we're a family.",
     "Macita's on Instagram", "Macita's en Instagram", "https://www.instagram.com/reel/Dgh_GGHxaRT/"),
    ("En Macitas seguimos cocinando como nos enseñaron en casa, con mucho amor, buena sazón y platos para todos los gustos.", "es",
     "At Macitas we keep cooking the way we were taught at home, with lots of love, good seasoning and dishes for every taste.",
     "Macita's on Instagram", "Macita's en Instagram", "https://www.instagram.com/p/Df5XcU1lJwE/"),
    ("Detrás de cada pedido hay manos que cocinan, sonrisas que reciben y un equipo que trabaja para hacerte sentir como en casa.", "es",
     "Behind every order there are hands that cook, smiles that welcome you and a team that works to make you feel at home.",
     "Macita's on Instagram", "Macita's en Instagram", "https://www.instagram.com/reel/Dgh_GGHxaRT/"),
    ("Hoy damos gracias por las familias que se reúnen, los amigos que comparten y todas esas personas que hacen parte de nuestra historia.", "es",
     "Today we give thanks for the families who gather, the friends who share and everyone who is part of our story.",
     "Macita's on Instagram", "Macita's en Instagram", "https://www.instagram.com/p/DgNosYXxtmS/"),
    ("Welcome to our Colombian restaurant, where the fusion of flavors and tradition creates a unique dining experience! With two Miami locations, we’re your gateway to the vibrant tastes of Colombia.", "en",
     "¡Bienvenidos a nuestro restaurante colombiano, donde la fusión de sabores y tradición crea una experiencia única! Con dos ubicaciones en Miami, somos tu puerta a los sabores vibrantes de Colombia.",
     "Macita's website", "Sitio web de Macita's", "https://macitasrestaurants.com/"),
    ("Macita's restaurant Es un negocio donde puedes obtener buenos precios y calidad en su comida, siempre con la calidez de sus propietarios y trabajadores.", "es",
     "Macita's restaurant is a place where you can get good prices and quality food, always with the warmth of its owners and workers.",
     "Macita's Yelp business page (Kendall)", "Página de Macita's en Yelp (Kendall)", "https://www.yelp.com/biz/macitas-restaurant-and-bakery-miami-3"),
]
