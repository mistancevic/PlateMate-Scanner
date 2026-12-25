// The reference table: basic foods that carry no label and no barcode. Vegetables, fruit, eggs, meat, fish, dairy by
// its generic name, grains, legumes, nuts, oils, basics. Values per 100 g from USDA FoodData Central (SR Legacy) unless
// the source says otherwise; carbohydrate stored excluding fibre, the app's convention. Names in English, German and
// Serbian (Latin and Cyrillic), and Greek for the Cypriot foods, so "tikvice" finds the courgette and "χαλλούμι" the halloumi. A courgette is a courgette in every city.
import type { Food } from "./pilot";
import { getLang, type Lang } from "./lang";

export type RefFood = { id: string; en: string; de: string; sr: string; cyr: string; el?: string; kcal: number; protein: number; fats: number; carbsTotal: number; fiber: number; ready: boolean; source?: string };
const U = "USDA FoodData Central, SR Legacy";
const T = "typical values, producers vary";
// id, en, de, sr, cyr, kcal, protein, fats, carbs (total, as USDA prints), fibre, ready to eat
const R: [string, string, string, string, string, number, number, number, number, number, boolean, string?][] = [
  // vegetables, raw unless said
  ["courgette", "Courgette (zucchini), raw", "Zucchini, roh", "Tikvice, sveže", "Тиквице, свеже", 17, 1.2, 0.3, 3.1, 1.0, false],
  ["tomato", "Tomato, raw", "Tomate, roh", "Paradajz", "Парадајз", 18, 0.9, 0.2, 3.9, 1.2, true],
  ["cucumber", "Cucumber, raw", "Gurke, roh", "Krastavac", "Краставац", 15, 0.7, 0.1, 3.6, 0.5, true],
  ["pepper-red", "Bell pepper, red, raw", "Paprika, rot, roh", "Paprika, crvena", "Паприка, црвена", 31, 1.0, 0.3, 6.0, 2.1, true],
  ["onion", "Onion, raw", "Zwiebel, roh", "Crni luk", "Црни лук", 40, 1.1, 0.1, 9.3, 1.7, true],
  ["garlic", "Garlic, raw", "Knoblauch, roh", "Beli luk", "Бели лук", 149, 6.4, 0.5, 33.1, 2.1, true],
  ["carrot", "Carrot, raw", "Karotte, roh", "Šargarepa", "Шаргарепа", 41, 0.9, 0.2, 9.6, 2.8, true],
  ["potato", "Potato, raw", "Kartoffel, roh", "Krompir, sirov", "Кромпир, сиров", 77, 2.0, 0.1, 17.5, 2.2, false],
  ["potato-boiled", "Potato, boiled", "Kartoffel, gekocht", "Krompir, kuvan", "Кромпир, куван", 87, 1.9, 0.1, 20.1, 1.8, true],
  ["sweet-potato", "Sweet potato, raw", "Süßkartoffel, roh", "Batat", "Батат", 86, 1.6, 0.1, 20.1, 3.0, false],
  ["broccoli", "Broccoli, raw", "Brokkoli, roh", "Brokoli", "Броколи", 34, 2.8, 0.4, 6.6, 2.6, true],
  ["cauliflower", "Cauliflower, raw", "Blumenkohl, roh", "Karfiol", "Карфиол", 25, 1.9, 0.3, 5.0, 2.0, true],
  ["cabbage", "Cabbage, raw", "Weißkohl, roh", "Kupus", "Купус", 25, 1.3, 0.1, 5.8, 2.5, true],
  ["sauerkraut", "Sauerkraut", "Sauerkraut", "Kiseli kupus", "Кисели купус", 19, 0.9, 0.1, 4.3, 2.9, true],
  ["spinach", "Spinach, raw", "Spinat, roh", "Spanać", "Спанаћ", 23, 2.9, 0.4, 3.6, 2.2, true],
  ["lettuce", "Lettuce, raw", "Kopfsalat", "Zelena salata", "Зелена салата", 15, 1.4, 0.2, 2.9, 1.3, true],
  ["kale", "Kale, raw", "Grünkohl, roh", "Kelj", "Кељ", 49, 4.3, 0.9, 8.8, 3.6, true],
  ["mushrooms", "Mushrooms, white, raw", "Champignons, roh", "Šampinjoni", "Шампињони", 22, 3.1, 0.3, 3.3, 1.0, true],
  ["aubergine", "Aubergine, raw", "Aubergine, roh", "Plavi patlidžan", "Плави патлиџан", 25, 1.0, 0.2, 5.9, 3.0, false],
  ["green-beans", "Green beans, raw", "Grüne Bohnen, roh", "Boranija", "Боранија", 31, 1.8, 0.2, 7.0, 2.7, false],
  ["peas", "Peas, green, raw", "Erbsen, roh", "Grašak", "Грашак", 81, 5.4, 0.4, 14.5, 5.7, false],
  ["corn", "Sweetcorn, kernels", "Zuckermais", "Kukuruz šećerac", "Кукуруз шећерац", 86, 3.3, 1.2, 19.0, 2.7, true],
  ["beetroot", "Beetroot, raw", "Rote Bete, roh", "Cvekla", "Цвекла", 43, 1.6, 0.2, 9.6, 2.8, false],
  ["celery", "Celery, raw", "Staudensellerie", "Celer, stabljika", "Целер, стабљика", 16, 0.7, 0.2, 3.0, 1.6, true],
  ["leek", "Leek, raw", "Lauch, roh", "Praziluk", "Празилук", 61, 1.5, 0.3, 14.2, 1.8, false],
  ["pumpkin", "Pumpkin, raw", "Kürbis, roh", "Bundeva", "Бундева", 26, 1.0, 0.1, 6.5, 0.5, false],
  ["avocado", "Avocado", "Avocado", "Avokado", "Авокадо", 160, 2.0, 14.7, 8.5, 6.7, true],
  ["olives", "Olives, green, pickled", "Oliven, grün", "Masline, zelene", "Маслине, зелене", 145, 1.0, 15.3, 3.8, 3.3, true],
  ["sweet-corn-cob", "Corn on the cob, boiled", "Maiskolben, gekocht", "Kukuruz, kuvan klip", "Кукуруз, куван клип", 96, 3.4, 1.5, 21.0, 2.4, true],
  // fruit
  ["apple", "Apple, raw", "Apfel", "Jabuka", "Јабука", 52, 0.3, 0.2, 13.8, 2.4, true],
  ["banana", "Banana, raw", "Banane", "Banana", "Банана", 89, 1.1, 0.3, 22.8, 2.6, true],
  ["orange", "Orange, raw", "Orange", "Pomorandža", "Поморанџа", 47, 0.9, 0.1, 11.8, 2.4, true],
  ["mandarin", "Mandarin, raw", "Mandarine", "Mandarina", "Мандарина", 53, 0.8, 0.3, 13.3, 1.8, true],
  ["grapes", "Grapes, raw", "Weintrauben", "Grožđe", "Грожђе", 69, 0.7, 0.2, 18.1, 0.9, true],
  ["strawberries", "Strawberries, raw", "Erdbeeren", "Jagode", "Јагоде", 32, 0.7, 0.3, 7.7, 2.0, true],
  ["blueberries", "Blueberries, raw", "Heidelbeeren", "Borovnice", "Боровнице", 57, 0.7, 0.3, 14.5, 2.4, true],
  ["raspberries", "Raspberries, raw", "Himbeeren", "Maline", "Малине", 52, 1.2, 0.7, 11.9, 6.5, true],
  ["watermelon", "Watermelon, raw", "Wassermelone", "Lubenica", "Лубеница", 30, 0.6, 0.2, 7.6, 0.4, true],
  ["melon", "Melon, cantaloupe, raw", "Melone", "Dinja", "Диња", 34, 0.8, 0.2, 8.2, 0.9, true],
  ["peach", "Peach, raw", "Pfirsich", "Breskva", "Бресква", 39, 0.9, 0.3, 9.5, 1.5, true],
  ["pear", "Pear, raw", "Birne", "Kruška", "Крушка", 57, 0.4, 0.1, 15.2, 3.1, true],
  ["plum", "Plum, raw", "Pflaume", "Šljiva", "Шљива", 46, 0.7, 0.3, 11.4, 1.4, true],
  ["cherries", "Cherries, sweet, raw", "Kirschen", "Trešnje", "Трешње", 63, 1.1, 0.2, 16.0, 2.1, true],
  ["kiwi", "Kiwi, raw", "Kiwi", "Kivi", "Киви", 61, 1.1, 0.5, 14.7, 3.0, true],
  ["pineapple", "Pineapple, raw", "Ananas", "Ananas", "Ананас", 50, 0.5, 0.1, 13.1, 1.4, true],
  ["mango", "Mango, raw", "Mango", "Mango", "Манго", 60, 0.8, 0.4, 15.0, 1.6, true],
  ["lemon", "Lemon, raw", "Zitrone", "Limun", "Лимун", 29, 1.1, 0.3, 9.3, 2.8, true],
  ["dates", "Dates, dried", "Datteln, getrocknet", "Urme, sušene", "Урме, сушене", 277, 1.8, 0.2, 75.0, 6.7, true],
  ["raisins", "Raisins", "Rosinen", "Suvo grožđe", "Суво грожђе", 299, 3.1, 0.5, 79.2, 3.7, true],
  ["figs", "Figs, raw", "Feigen", "Smokve, sveže", "Смокве, свеже", 74, 0.8, 0.3, 19.2, 2.9, true],
  ["pomegranate", "Pomegranate, raw", "Granatapfel", "Nar", "Нар", 83, 1.7, 1.2, 18.7, 4.0, true],
  ["apricot", "Apricot, raw", "Aprikose", "Kajsija", "Кајсија", 48, 1.4, 0.4, 11.1, 2.0, true],
  // eggs, meat, fish
  ["egg", "Egg, whole, raw", "Ei, ganz", "Jaje, celo", "Јаје, цело", 143, 12.6, 9.5, 0.7, 0, false],
  ["egg-boiled", "Egg, boiled", "Ei, gekocht", "Jaje, kuvano", "Јаје, кувано", 155, 12.6, 10.6, 1.1, 0, true],
  ["egg-white", "Egg white, raw", "Eiklar", "Belance", "Беланце", 52, 10.9, 0.2, 0.7, 0, false],
  ["chicken-breast-raw", "Chicken breast, raw", "Hähnchenbrust, roh", "Pileća prsa, sirova", "Пилећа прса, сирова", 120, 22.5, 2.6, 0, 0, false],
  ["chicken-breast", "Chicken breast, cooked", "Hähnchenbrust, gegart", "Pileća prsa, pečena", "Пилећа прса, печена", 165, 31.0, 3.6, 0, 0, true],
  ["chicken-thigh-raw", "Chicken thigh, raw, skinless", "Hähnchenschenkel, roh", "Pileći batak, sirov", "Пилећи батак, сиров", 121, 19.7, 4.1, 0, 0, false],
  ["turkey-breast-raw", "Turkey breast, raw", "Putenbrust, roh", "Ćureća prsa, sirova", "Ћурећа прса, сирова", 114, 23.7, 1.5, 0, 0, false],
  ["beef-mince", "Beef mince, 15 % fat, raw", "Rinderhack, roh", "Mlevena junetina", "Млевена јунетина", 215, 18.6, 15.0, 0, 0, false],
  ["beef-lean-raw", "Beef, lean cut, raw", "Rind, mager, roh", "Junetina, nemasna", "Јунетина, немасна", 137, 21.0, 5.4, 0, 0, false],
  ["pork-loin-raw", "Pork loin, raw", "Schweinelende, roh", "Svinjski kare", "Свињски каре", 143, 21.0, 6.0, 0, 0, false],
  ["pork-mince", "Pork mince, raw", "Schweinehack, roh", "Mlevena svinjetina", "Млевена свињетина", 263, 16.9, 21.2, 0, 0, false],
  ["veal-raw", "Veal, lean, raw", "Kalb, mager, roh", "Teletina", "Телетина", 112, 20.3, 2.9, 0, 0, false],
  ["lamb-raw", "Lamb, raw", "Lamm, roh", "Jagnjetina", "Јагњетина", 258, 16.6, 20.9, 0, 0, false],
  ["ham", "Ham, cooked, sliced", "Kochschinken", "Šunka, kuvana", "Шунка, кувана", 145, 20.9, 5.5, 1.5, 0, true, T],
  ["chicken-liver", "Chicken liver, raw", "Hühnerleber, roh", "Pileća džigerica", "Пилећа џигерица", 119, 16.9, 4.8, 0.7, 0, false],
  ["salmon-raw", "Salmon, raw", "Lachs, roh", "Losos, sirov", "Лосос, сиров", 208, 20.4, 13.4, 0, 0, false],
  ["tuna-canned", "Tuna, canned in water, drained", "Thunfisch in Wasser", "Tunjevina u sopstvenom soku", "Туњевина у сопственом соку", 116, 25.5, 0.8, 0, 0, true],
  ["cod-raw", "Cod, raw", "Kabeljau, roh", "Bakalar, sirov", "Бакалар, сиров", 82, 17.8, 0.7, 0, 0, false],
  ["trout-raw", "Trout, raw", "Forelle, roh", "Pastrmka, sirova", "Пастрмка, сирова", 119, 20.5, 3.5, 0, 0, false],
  ["sardines-canned", "Sardines, canned in oil, drained", "Sardinen in Öl", "Sardine u ulju", "Сардине у уљу", 208, 24.6, 11.5, 0, 0, true],
  ["shrimp", "Shrimp, raw", "Garnelen, roh", "Škampi, sirovi", "Шкампи, сирови", 85, 20.1, 0.5, 0, 0, false],
  // dairy, by its generic name
  ["milk-whole", "Milk, whole 3.5 %", "Vollmilch 3,5 %", "Mleko, 3,2 %", "Млеко, 3,2 %", 61, 3.2, 3.3, 4.8, 0, true],
  ["milk-15", "Milk, 1.5 %", "Milch 1,5 %", "Mleko, 1,5 %", "Млеко, 1,5 %", 46, 3.4, 1.5, 4.9, 0, true],
  ["kefir", "Kefir", "Kefir", "Kefir", "Кефир", 41, 3.3, 1.0, 4.5, 0, true, T],
  ["yogurt-plain", "Yogurt, plain, whole", "Naturjoghurt, 3,5 %", "Jogurt, 2,8 %", "Јогурт, 2,8 %", 61, 3.5, 3.3, 4.7, 0, true],
  ["yogurt-greek", "Greek yogurt, 2 %", "Griechischer Joghurt 2 %", "Grčki jogurt, 2 %", "Грчки јогурт, 2 %", 73, 9.9, 1.9, 3.9, 0, true],
  // DT76 (0.2.76): skyr, for Chef Mealan's starters; not in SR Legacy, so typical values of plain skyr
  ["skyr", "Skyr, natural", "Skyr, natur", "Skyr", "Скир", 63, 11.0, 0.2, 4.0, 0, true, T],
  ["quark-lowfat", "Quark, low fat", "Magerquark", "Posni sir (kvark)", "Посни сир (кварк)", 67, 12.0, 0.2, 4.0, 0, true],
  ["cottage", "Cottage cheese", "Hüttenkäse", "Svež sir, zrnasti", "Свеж сир, зрнасти", 98, 11.1, 4.3, 3.4, 0, true],
  ["white-cheese", "White cheese, brined (feta type)", "Feta / Weißkäse in Lake", "Beli sir, sitni", "Бели сир, ситни", 264, 14.2, 21.3, 4.1, 0, true],
  ["mozzarella", "Mozzarella", "Mozzarella", "Mocarela", "Моцарела", 280, 28.0, 17.0, 3.1, 0, true],
  ["gouda", "Gouda", "Gouda", "Gauda", "Гауда", 356, 24.9, 27.4, 2.2, 0, true],
  ["parmesan", "Parmesan", "Parmesan", "Parmezan", "Пармезан", 431, 38.5, 28.6, 4.1, 0, true],
  ["cream-cheese", "Cream cheese", "Frischkäse", "Krem sir", "Крем сир", 342, 5.9, 34.2, 4.1, 0, true],
  ["sour-cream", "Sour cream, 20 %", "Saure Sahne 20 %", "Pavlaka, 20 %", "Павлака, 20 %", 190, 2.5, 20.0, 3.0, 0, true, T],
  ["kajmak", "Kajmak", "Kajmak", "Kajmak", "Кајмак", 285, 4.0, 29.0, 2.0, 0, true, T],
  ["butter", "Butter", "Butter", "Maslac", "Маслац", 717, 0.9, 81.1, 0.1, 0, true],
  // grains, bread, legumes
  ["rice-white-cooked", "Rice, white, cooked", "Reis, weiß, gekocht", "Pirinač, kuvan", "Пиринач, куван", 130, 2.7, 0.3, 28.2, 0.4, true],
  ["rice-white-raw", "Rice, white, raw", "Reis, weiß, roh", "Pirinač, sirov", "Пиринач, сиров", 365, 7.1, 0.7, 80.0, 1.3, false],
  ["rice-brown-raw", "Rice, brown, raw", "Vollkornreis, roh", "Integralni pirinač, sirov", "Интегрални пиринач, сиров", 370, 7.9, 2.9, 77.2, 3.5, false],
  ["rice-brown-cooked", "Rice, brown, cooked", "Vollkornreis, gekocht", "Integralni pirinač, kuvan", "Интегрални пиринач, куван", 112, 2.3, 0.9, 23.5, 1.8, true],
  ["pasta-cooked", "Pasta, cooked", "Nudeln, gekocht", "Testenina, kuvana", "Тестенина, кувана", 158, 5.8, 0.9, 30.9, 1.8, true],
  ["pasta-dry", "Pasta, dry", "Nudeln, trocken", "Testenina, suva", "Тестенина, сува", 371, 13.0, 1.5, 74.7, 3.2, false],
  ["oats", "Oats, rolled", "Haferflocken", "Ovsene pahuljice", "Овсене пахуљице", 379, 13.2, 6.5, 67.7, 10.1, true],
  ["bulgur-cooked", "Bulgur, cooked", "Bulgur, gekocht", "Bulgur, kuvan", "Булгур, куван", 83, 3.1, 0.2, 18.6, 4.5, true],
  ["bulgur-dry", "Bulgur, dry", "Bulgur, trocken", "Bulgur, suv", "Булгур, сув", 342, 12.3, 1.3, 75.9, 18.3, false],
  ["couscous-cooked", "Couscous, cooked", "Couscous, gekocht", "Kuskus, kuvan", "Кускус, куван", 112, 3.8, 0.2, 23.2, 1.4, true],
  ["couscous-dry", "Couscous, dry", "Couscous, trocken", "Kuskus, suv", "Кускус, сув", 376, 12.8, 0.6, 77.4, 5.0, false],
  ["quinoa-cooked", "Quinoa, cooked", "Quinoa, gekocht", "Kinoa, kuvana", "Киноа, кувана", 120, 4.4, 1.9, 21.3, 2.8, true],
  ["quinoa-raw", "Quinoa, raw", "Quinoa, roh", "Kinoa, sirova", "Киноа, сирова", 368, 14.1, 6.1, 64.2, 7.0, false],
  ["polenta-cooked", "Polenta, cooked", "Polenta, gekocht", "Palenta, kuvana", "Палента, кувана", 70, 1.6, 0.2, 15.0, 1.0, true, T],
  ["bread-white", "Bread, white", "Weißbrot", "Beli hleb", "Бели хлеб", 265, 8.9, 3.2, 49.4, 2.7, true],
  ["bread-wholegrain", "Bread, wholegrain", "Vollkornbrot", "Integralni hleb", "Интегрални хлеб", 247, 12.5, 3.4, 41.3, 6.0, true],
  ["tortilla", "Tortilla, wheat", "Weizentortilla", "Tortilja", "Тортиља", 312, 8.0, 8.0, 52.0, 3.0, true, T],
  ["flour-wheat", "Wheat flour, white", "Weizenmehl", "Brašno, belo", "Брашно, бело", 364, 10.3, 1.0, 76.3, 2.7, false],
  ["lentils-cooked", "Lentils, cooked", "Linsen, gekocht", "Sočivo, kuvano", "Сочиво, кувано", 116, 9.0, 0.4, 20.1, 7.9, true],
  ["lentils-dry", "Lentils, dry", "Linsen, trocken", "Sočivo, suvo", "Сочиво, суво", 352, 24.6, 1.1, 63.4, 10.7, false],
  ["chickpeas-cooked", "Chickpeas, cooked", "Kichererbsen, gekocht", "Leblebije, kuvane", "Леблебије, куване", 164, 8.9, 2.6, 27.4, 7.6, true],
  ["chickpeas-dry", "Chickpeas, dry", "Kichererbsen, trocken", "Leblebije, suve", "Леблебије, суве", 378, 20.5, 6.0, 63.0, 12.2, false],
  ["beans-white-cooked", "White beans, cooked", "Weiße Bohnen, gekocht", "Pasulj, kuvan", "Пасуљ, куван", 139, 9.7, 0.4, 25.1, 6.3, true],
  ["beans-white-dry", "White beans, dry", "Weiße Bohnen, trocken", "Pasulj, suv", "Пасуљ, сув", 333, 23.4, 0.9, 60.3, 15.2, false],
  ["beans-kidney-cooked", "Kidney beans, cooked", "Kidneybohnen, gekocht", "Crveni pasulj, kuvan", "Црвени пасуљ, куван", 127, 8.7, 0.5, 22.8, 6.4, true],
  ["tofu", "Tofu, firm", "Tofu, fest", "Tofu", "Тофу", 144, 17.3, 8.7, 2.8, 2.3, true],
  ["hummus", "Hummus", "Hummus", "Humus", "Хумус", 166, 7.9, 9.6, 14.3, 6.0, true],
  // nuts, seeds, oils
  ["almonds", "Almonds", "Mandeln", "Bademi", "Бадеми", 579, 21.2, 49.9, 21.6, 12.5, true],
  ["walnuts", "Walnuts", "Walnüsse", "Orasi", "Ораси", 654, 15.2, 65.2, 13.7, 6.7, true],
  ["hazelnuts", "Hazelnuts", "Haselnüsse", "Lešnici", "Лешници", 628, 15.0, 60.8, 16.7, 9.7, true],
  ["peanuts", "Peanuts", "Erdnüsse", "Kikiriki", "Кикирики", 567, 25.8, 49.2, 16.1, 8.5, true],
  ["peanut-butter", "Peanut butter", "Erdnussbutter", "Kikiriki puter", "Кикирики путер", 588, 25.1, 50.4, 20.0, 6.0, true],
  ["sunflower-seeds", "Sunflower seeds", "Sonnenblumenkerne", "Suncokret, semenke", "Сунцокрет, семенке", 584, 20.8, 51.5, 20.0, 8.6, true],
  ["pumpkin-seeds", "Pumpkin seeds", "Kürbiskerne", "Golica, semenke bundeve", "Голица, семенке бундеве", 559, 30.2, 49.1, 10.7, 6.0, true],
  ["chia", "Chia seeds", "Chiasamen", "Čija semenke", "Чија семенке", 486, 16.5, 30.7, 42.1, 34.4, true],
  ["flax", "Flax seeds", "Leinsamen", "Laneno seme", "Ланено семе", 534, 18.3, 42.2, 28.9, 27.3, true],
  ["tahini", "Tahini", "Tahin", "Tahini", "Тахини", 595, 17.0, 53.8, 21.2, 9.3, true],
  ["olive-oil", "Olive oil", "Olivenöl", "Maslinovo ulje", "Маслиново уље", 884, 0, 100, 0, 0, true],
  ["sunflower-oil", "Sunflower oil", "Sonnenblumenöl", "Suncokretovo ulje", "Сунцокретово уље", 884, 0, 100, 0, 0, true],
  // basics
  ["sugar", "Sugar, white", "Zucker", "Šećer", "Шећер", 387, 0, 0, 100, 0, true],
  ["honey", "Honey", "Honig", "Med", "Мед", 304, 0.3, 0, 82.4, 0.2, true],
  ["jam", "Jam", "Marmelade", "Džem", "Џем", 278, 0.4, 0.1, 68.9, 1.1, true, T],
  ["dark-chocolate", "Dark chocolate, 70 %", "Zartbitterschokolade 70 %", "Crna čokolada, 70 %", "Црна чоколада, 70 %", 598, 7.8, 42.6, 45.9, 10.9, true],
  ["cocoa", "Cocoa powder, unsweetened", "Kakaopulver", "Kakao prah", "Какао прах", 228, 19.6, 13.7, 57.9, 33.2, true],
  ["ketchup", "Ketchup", "Ketchup", "Kečap", "Кечап", 101, 1.0, 0.1, 27.4, 0.3, true],
  ["mustard", "Mustard", "Senf", "Senf", "Сенф", 66, 4.4, 4.0, 5.8, 3.3, true],
  ["mayonnaise", "Mayonnaise", "Mayonnaise", "Majonez", "Мајонез", 680, 1.0, 74.9, 0.6, 0, true],
  ["ajvar", "Ajvar", "Ajvar", "Ajvar", "Ајвар", 80, 1.5, 5.0, 8.0, 2.0, true, T],
  ["tomato-passata", "Tomato passata", "Passierte Tomaten", "Pasirani paradajz", "Пасирани парадајз", 38, 1.6, 0.2, 7.0, 1.5, true, T],
  // DT391 (0.4.26): what the steps of a recipe use and Add to Foods puts into Foods. A pinch of pepper has no numbers that count
  ["water", "Water", "Wasser", "Voda", "Вода", 0, 0, 0, 0, 0, true],
  ["salt", "Salt", "Salz", "So", "Со", 0, 0, 0, 0, 0, true],
  ["black-pepper", "Black pepper", "Schwarzer Pfeffer", "Crni biber", "Црни бибер", 0, 0, 0, 0, 0, true, "a seasoning, counted as 0"],
];
// the groups, by the first id of each: the table is written in this order
// Cyprus, for Limassol (0.2.58): fifty foods from Cypriot shops, grills, tavernas and home kitchens. Same columns, plus the
// Greek name the shop or menu prints. Cheeses, cured meats and breads are typical label values; dishes are a typical home
// recipe per 100 g as served, so the estimate says so; plain produce is USDA.
const D = "typical home recipe, an estimate, recipes vary";
// id, en, el, de, sr, cyr, kcal, protein, fats, carbs (total), fibre, ready to eat, source
const CY: [string, string, string, string, string, string, number, number, number, number, number, boolean, string][] = [
  // cheese and dairy
  ["cy-halloumi", "Halloumi", "Χαλλούμι", "Halloumi", "Halumi", "Халуми", 321, 21.5, 25, 1.8, 0, true, T],
  ["cy-anari-fresh", "Anari, fresh whey cheese", "Αναρή, φρέσκια", "Anari, frischer Molkenkäse", "Anari, sveži sir od surutke", "Анари, свежи сир од сурутке", 170, 11, 12.5, 3, 0, true, T],
  ["cy-anari-dry", "Anari, dried, for grating", "Αναρή, ξερή", "Anari, getrocknet, zum Reiben", "Anari, suvi, za rendanje", "Анари, суви, за рендање", 370, 32, 26, 3, 0, true, T],
  ["cy-kefalotyri", "Kefalotyri, hard cheese", "Κεφαλοτύρι", "Kefalotyri, Hartkäse", "Kefalotiri, tvrdi sir", "Кефалотири, тврди сир", 400, 26, 33, 1, 0, true, T],
  ["cy-yoghurt-sheep", "Sheep's milk yoghurt, Cypriot", "Πρόβειο γιαούρτι", "Schafsjoghurt, zyprisch", "Ovčiji jogurt, kiparski", "Овчији јогурт, кипарски", 105, 5.5, 6.5, 5, 0, true, T],
  ["cy-trahanas", "Trahanas, dried (cracked wheat and sour milk)", "Τραχανάς", "Trahanas, getrocknet (Weizenschrot und Sauermilch)", "Tarana, suva (prekrupa i kiselo mleko)", "Тарана, сува (прекрупа и кисело млеко)", 360, 14, 4, 70, 4, false, T],
  // grill, meat dishes and charcuterie
  ["cy-souvla", "Souvla, pork, spit grilled", "Σούβλα χοιρινή", "Souvla, Schwein, am Spieß gegrillt", "Suvla, svinjetina sa ražnja", "Сувла, свињетина са ражња", 250, 26, 16, 0, 0, true, T],
  ["cy-souvlaki-pork", "Souvlaki, pork, grilled", "Σουβλάκι χοιρινό", "Souvlaki, Schwein, gegrillt", "Suvlaki, svinjski, sa roštilja", "Сувлаки, свињски, са роштиља", 230, 27, 13.5, 0, 0, true, T],
  ["cy-souvlaki-chicken", "Souvlaki, chicken, grilled", "Σουβλάκι κοτόπουλο", "Souvlaki, Hähnchen, gegrillt", "Suvlaki, pileći, sa roštilja", "Сувлаки, пилећи, са роштиља", 175, 29, 6.5, 0, 0, true, T],
  ["cy-sheftalia", "Sheftalia, grilled (pork sausage in caul fat)", "Σεφταλιά", "Sheftalia, gegrillt (Schweinewurst im Netz)", "Šeftalija, sa roštilja (u maramici)", "Шефталија, са роштиља (у марамици)", 290, 17, 23, 4, 0.5, true, D],
  ["cy-loukaniko", "Loukaniko, Cypriot village sausage", "Λουκάνικο χωριάτικο", "Loukaniko, zyprische Wurst", "Lukaniko, kiparska kobasica", "Луканико, кипарска кобасица", 400, 20, 35, 1, 0, true, T],
  ["cy-lountza", "Lountza, smoked pork loin", "Λούντζα", "Lountza, geräuchertes Schweinefilet", "Lundza, dimljeni svinjski file", "Лунџа, димљени свињски филе", 200, 26, 10, 1, 0, true, T],
  ["cy-hiromeri", "Hiromeri, cured ham", "Χοιρομέρι", "Hiromeri, Rohschinken", "Hiromeri, sušena šunka", "Хиромери, сушена шунка", 280, 30, 18, 0.5, 0, true, T],
  ["cy-pastourmas", "Pastourmas, Cypriot spiced sausage", "Παστουρμάς", "Pastourmas, würzige Wurst", "Pastrma kobasica, kiparska", "Пастрма кобасица, кипарска", 330, 25, 25, 2, 0, true, T],
  ["cy-kleftiko", "Kleftiko, slow baked lamb", "Κλέφτικο", "Kleftiko, langsam gebackenes Lamm", "Kleftiko, sporo pečena jagnjetina", "Клефтико, споро печена јагњетина", 270, 23, 19, 1, 0, true, D],
  ["cy-stifado", "Stifado, beef with onions", "Στιφάδο", "Stifado, Rind mit Zwiebeln", "Stifado, junetina sa lukom", "Стифадо, јунетина са луком", 160, 14, 9, 7, 1, true, D],
  ["cy-afelia", "Afelia, pork in red wine and coriander", "Αφέλια", "Afelia, Schwein in Rotwein und Koriander", "Afelija, svinjetina u crnom vinu i korijanderu", "Афелија, свињетина у црном вину и коријандеру", 230, 20, 15, 3, 0.3, true, D],
  ["cy-koupepia", "Koupepia, vine leaves stuffed with mince and rice", "Κουπέπια", "Koupepia, Weinblätter mit Hack und Reis", "Kupepija, sarma od vinovog lista", "Купепија, сарма од виновог листа", 170, 8, 9, 15.5, 1.5, true, D],
  ["cy-keftedes", "Keftedes, Cypriot fried meatballs", "Κεφτέδες", "Keftedes, frittierte Fleischbällchen", "Keftedes, pržene kiparske ćufte", "Кефтедес, пржене кипарске ћуфте", 290, 15, 20, 14, 1, true, D],
  ["cy-makaronia-fournou", "Makaronia tou fournou, baked pasta with mince", "Μακαρόνια του φούρνου", "Makaronia tou fournou, Nudelauflauf mit Hack", "Makaronija tu furnu, pečene makarone sa mlevenim mesom", "Макаронија ту фурну, печене макароне са млевеним месом", 210, 10, 11, 19, 1, true, D],
  ["cy-tavas", "Tavas, lamb baked with onions and cumin", "Ταβάς", "Tavas, Lamm mit Zwiebeln und Kreuzkümmel", "Tavas, jagnjetina sa lukom i kuminom", "Тавас, јагњетина са луком и кумином", 170, 13, 10, 8, 1, true, D],
  // fish and seafood
  ["cy-octopus", "Octopus, grilled", "Χταπόδι ψητό", "Oktopus, gegrillt", "Hobotnica, sa roštilja", "Хоботница, са роштиља", 164, 29.8, 2.1, 4.4, 0, true, U],
  ["cy-kalamari", "Kalamari, fried", "Καλαμάρι τηγανητό", "Calamari, frittiert", "Lignje, pržene", "Лигње, пржене", 175, 17.9, 7.5, 7.8, 0, true, U],
  ["cy-tsipoura", "Sea bream (tsipoura), grilled", "Τσιπούρα ψητή", "Dorade, gegrillt", "Orada, sa roštilja", "Орада, са роштиља", 135, 24, 4.4, 0, 0, true, T],
  ["cy-marides", "Marides, small fried fish", "Μαρίδες τηγανητές", "Marides, kleine frittierte Fische", "Maride, sitna pržena riba", "Мариде, ситна пржена риба", 270, 19, 19, 6, 0.3, true, D],
  // vegetables, beans, salads and dips
  ["cy-kolokasi", "Kolokasi (taro root), raw", "Κολοκάσι", "Kolokasi (Taro), roh", "Kolokasi (taro), sirov", "Колокаси (таро), сиров", 112, 1.5, 0.2, 26.5, 4.1, false, U],
  ["cy-kolokasi-pork", "Kolokasi with pork, stew", "Κολοκάσι με χοιρινό", "Kolokasi mit Schwein, Eintopf", "Kolokasi sa svinjetinom, varivo", "Колокаси са свињетином, вариво", 130, 7, 6, 13.5, 1.8, true, D],
  ["cy-louvi", "Louvi (black eyed beans), boiled", "Λουβί βραστό", "Augenbohnen, gekocht", "Crnooki pasulj, kuvan", "Црнооки пасуљ, куван", 116, 7.7, 0.5, 20.8, 6.5, true, U],
  ["cy-fasolada", "Fasolada, bean soup", "Φασολάδα", "Fasolada, Bohnensuppe", "Fasolada, čorba od pasulja", "Фасолада, чорба од пасуља", 90, 4.5, 3.5, 11, 4, true, D],
  ["cy-glistrida", "Glistrida (purslane), raw", "Γλιστρίδα", "Portulak, roh", "Tušt, svež", "Тушт, свеж", 20, 2, 0.4, 3.4, 0, true, U],
  ["cy-capers", "Capers, pickled", "Κάπαρη", "Kapern", "Kapar", "Капар", 23, 2.4, 0.9, 4.9, 3.2, true, U],
  ["cy-patates-antinaktes", "Patates antinaktes, crushed potatoes with coriander", "Πατάτες αντινάχτες", "Patates antinaktes, Kartoffeln mit Koriander", "Patates antinaktes, krompir sa korijanderom", "Пататес антинактес, кромпир са коријандером", 150, 2, 7, 21, 2, true, D],
  ["cy-village-salad", "Village salad with feta", "Χωριάτικη σαλάτα", "Bauernsalat mit Feta", "Seoska salata sa fetom", "Сеоска салата са фетом", 120, 3.5, 10, 5, 1.3, true, D],
  ["cy-talattouri", "Talattouri, yoghurt with cucumber and mint", "Ταλαττούρι", "Talattouri, Joghurt mit Gurke und Minze", "Talaturi, jogurt sa krastavcem i nanom", "Талатури, јогурт са краставцем и наном", 90, 4, 6, 5, 0.3, true, D],
  ["cy-tahini-dip", "Tahini dip", "Ταχινοσαλάτα", "Tahini Dip", "Tahini sos", "Тахини сос", 300, 8.5, 27, 9, 4.5, true, D],
  ["cy-taramosalata", "Taramosalata", "Ταραμοσαλάτα", "Taramosalata", "Taramosalata", "Тарамосалата", 480, 3, 50, 8, 0.5, true, T],
  // bread, grains and pastry
  ["cy-pourgouri", "Pourgouri, bulgur pilaf", "Πουργούρι πιλάφι", "Pourgouri, Bulgur Pilaw", "Purguri, pilav od bulgura", "Пургури, пилав од булгура", 160, 4, 4.5, 28, 4, true, D],
  ["cy-koulouri", "Koulouri, village bread with sesame", "Κουλούρι χωριάτικο", "Koulouri, Landbrot mit Sesam", "Kuluri, seoski hleb sa susamom", "Кулури, сеоски хлеб са сусамом", 290, 9, 5, 54, 3, true, T],
  ["cy-pitta", "Pitta bread, Cypriot", "Πίττα", "Pitta, zyprisch", "Pita hleb, kiparski", "Пита хлеб, кипарски", 275, 9.1, 1.2, 55.7, 2.2, true, U],
  ["cy-flaouna", "Flaouna, cheese pastry", "Φλαούνα", "Flaouna, Käsegebäck", "Flauna, pecivo sa sirom", "Флауна, пециво са сиром", 360, 15, 19, 33.5, 1.5, true, T],
  ["cy-koupes", "Koupes, bulgur shells with mince, fried", "Κούπες", "Koupes, Bulgurtaschen mit Hack, frittiert", "Kupes, bulgur sa mlevenim mesom, pržen", "Купес, булгур са млевеним месом, пржен", 280, 10, 16, 27, 3, true, D],
  ["cy-bourekia", "Bourekia with anari, fried", "Πουρέκια με αναρή", "Bourekia mit Anari, frittiert", "Burekija sa anarijem, pržena", "Бурекија са анаријем, пржена", 360, 9, 20, 37, 1, true, D],
  ["cy-tahinopitta", "Tahinopitta, tahini pie", "Ταχινόπιττα", "Tahinopitta, Tahini Gebäck", "Tahinopita, pita sa tahinijem", "Тахинопита, пита са тахинијем", 430, 8, 18, 61, 3, true, T],
  ["cy-elioti", "Elioti, olive bread", "Ελιωτή", "Elioti, Olivenbrot", "Elioti, hleb sa maslinama", "Елиоти, хлеб са маслинама", 300, 7, 10, 47.5, 2.5, true, T],
  // sweets and fruit
  ["cy-mahallepi", "Mahallepi with rose syrup", "Μαχαλλεπί", "Mahallepi mit Rosensirup", "Mahalepi sa sirupom od ruže", "Махалепи са сирупом од руже", 110, 0.2, 0.1, 27, 0, true, D],
  ["cy-soutzoukos", "Soutzoukos, grape must with almonds", "Σουτζιούκος", "Soutzoukos, Traubenmost mit Mandeln", "Sudžuk od šire sa bademima", "Суџук од шире са бадемима", 380, 5, 9, 73, 3, true, T],
  ["cy-loukoumades", "Loukoumades, honey puffs", "Λουκουμάδες", "Loukoumades, Honigbällchen", "Lukumades, uštipci sa medom", "Лукумадес, уштипци са медом", 330, 4.5, 14, 48, 1, true, D],
  ["cy-carob-syrup", "Carob syrup", "Χαρουπόμελο", "Johannisbrotsirup", "Sirup od rogača", "Сируп од рогача", 290, 0.9, 0.2, 73, 0.5, true, T],
  ["cy-prickly-pear", "Prickly pear, raw", "Παπουτσόσυκο", "Kaktusfeige", "Kaktusova smokva", "Кактусова смоква", 41, 0.7, 0.5, 9.6, 3.6, true, U],
  ["cy-loquat", "Loquat, raw", "Μούσμουλο", "Mispel (Loquat)", "Mušmula japanska", "Мушмула јапанска", 47, 0.4, 0.2, 12.1, 1.7, true, U],
];
const GROUP_STARTS: [string, string][] = [["courgette", "Vegetables"], ["apple", "Fruit"], ["egg", "Eggs, meat and fish"], ["milk-whole", "Dairy"], ["rice-white-cooked", "Grains, bread and legumes"], ["almonds", "Nuts, seeds and oils"], ["sugar", "Basics"]];
export function groupOf(id: string): string {
  let g = GROUP_STARTS[0][1];
  for (const r of R) { const hit = GROUP_STARTS.find((x) => x[0] === r[0]); if (hit) g = hit[1]; if (r[0] === id) return g; }
  return id.startsWith("cy-") ? "Cyprus" : g;
}
export const GROUPS = [...GROUP_STARTS.map((x) => x[1]), "Cyprus"];
export const REFERENCE: RefFood[] = [
  ...R.map(([id, en, de, sr, cyr, kcal, protein, fats, carbsTotal, fiber, ready, source]) => ({ id, en, de, sr, cyr, kcal, protein, fats, carbsTotal, fiber, ready, source: source ?? U })),
  ...CY.map(([id, en, el, de, sr, cyr, kcal, protein, fats, carbsTotal, fiber, ready, source]) => ({ id, en, el, de, sr, cyr, kcal, protein, fats, carbsTotal, fiber, ready, source })),
];
// 0.2.100: Greek for the staple foods too, so Tester 3's scans in Cyprus are found by the English word and back; the Cypriot
// dishes carry their own Greek name above. Head words, the way people type them.
const EL: Record<string, string> = { "tuna-canned": "Τόνος σε νερό", "chicken-breast-raw": "Κοτόπουλο στήθος, ωμό", "chicken-breast": "Κοτόπουλο στήθος, μαγειρεμένο", "rice-white-cooked": "Ρύζι, βρασμένο", "rice-white-raw": "Ρύζι, ωμό", "egg": "Αυγό", "egg-boiled": "Αυγό βραστό", "milk-whole": "Γάλα πλήρες", "milk-15": "Γάλα 1,5 %", "yogurt-plain": "Γιαούρτι", "yogurt-greek": "Γιαούρτι στραγγιστό 2 %", "apple": "Μήλο", "banana": "Μπανάνα", "potato": "Πατάτα, ωμή", "potato-boiled": "Πατάτα, βραστή", "tomato": "Ντομάτα", "cucumber": "Αγγούρι", "beef-mince": "Κιμάς μοσχαρίσιος", "pork-loin-raw": "Χοιρινό φιλέτο", "salmon-raw": "Σολομός", "cottage": "Τυρί κότατζ", "skyr": "Skyr", "quark-lowfat": "Κουάρκ" };
export const namesOf = (r: RefFood) => [r.en, r.de, r.sr, r.cyr, ...(r.el ? [r.el] : EL[r.id] ? [EL[r.id]] : [])];

const fold = (s: string) => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/g, "d").replace(/ć/g, "c").replace(/č/g, "c").replace(/š/g, "s").replace(/ž/g, "z");
// find by any name: a word start beats a substring; two characters minimum
export function findReference(query: string, limit = 6, wordStartOnly = false): RefFood[] {
  const q = fold(query.trim());
  if (q.length < 2) return [];
  const score = (r: RefFood) => {
    const names = namesOf(r).map(fold);
    let best = 0;
    for (const n of names) {
      if (n === q) best = Math.max(best, 100);
      else if (n.startsWith(q)) best = Math.max(best, 80);
      else if (n.split(/[\s,()]+/).some((w) => w.startsWith(q))) best = Math.max(best, 60);
      else if (!wordStartOnly && n.includes(q)) best = Math.max(best, 30);
      // DT81 (Milan 23 October 15:51): words in any order, "raw rice" finds Rice, white, raw; every word starts a word of the name
      else if (/\s/.test(q)) { const ws = n.split(/[\s,()]+/); if (q.split(/\s+/).filter(Boolean).every((t) => ws.some((w) => w.startsWith(t)))) best = Math.max(best, 50); }
    }
    return best;
  };
  // ties keep the table's order: the plain form is listed before the cooked one, so "egg, whole" comes before "egg, boiled"
  return REFERENCE.map((r, i) => ({ r, s: score(r), i })).filter((x) => x.s > 0).sort((a, b) => b.s - a.s || a.i - b.i).slice(0, limit).map((x) => x.r);
}
// DT204 (0.3.47, board Stories151; Coach Milan 1 November 18:10): a food takes the app's language as its name, English for
// now, wherever the person shops; the name on the shop shelf of their market stays with it (marketName) and shows under it.
// When the app speaks Serbian, the two swap. Until 0.3.46 Serbia got the Serbian name and German-speaking shops the German
// (DT136), and a photo's foods came back half in English. The region is kept for that day.
export function localName(r: RefFood, _region?: string | null): string { return r.en; }
// the country of a market, for the line under a food: In shops in Serbia
export function marketCountry(region: string | null | undefined): string | null {
  if (!region) return null;
  if (/^(belgrade|serbia)$/.test(region)) return "Serbia";
  if (/^(munich|germany)$/.test(region)) return "Germany";
  if (region === "austria") return "Austria";
  if (region === "switzerland") return "Switzerland";
  if (/^(limassol|cyprus)$/.test(region)) return "Cyprus";
  return null;
}
// the name on the shop shelf in that market, when it is not the name the app shows
export function marketName(r: RefFood, region: string | null | undefined): string | null {
  const c = marketCountry(region);
  const n = c === "Serbia" ? r.sr : c === "Germany" || c === "Austria" || c === "Switzerland" ? r.de : c === "Cyprus" ? (r.el ?? EL[r.id] ?? null) : null;
  return n && n !== localName(r, region) ? n : null;
}
// a market's own foods, added with the starter foods for that place: Cyprus has fifty
export function marketFoods(tags: Iterable<string>): RefFood[] {
  const t = new Set(tags);
  return t.has("cy") ? REFERENCE.filter((r) => r.id.startsWith("cy-")) : [];
}
// the two names shown under the app's one: the market's first (the Greek a Cypriot shop prints, the Serbian in Belgrade), then
// the others
export function otherNames(r: RefFood, region: string | null | undefined): string[] {
  const here = localName(r, region);
  return [...new Set([marketName(r, region), r.el ?? EL[r.id], r.en, r.sr, r.de].filter((x): x is string => !!x && x !== here))].slice(0, 2);
}
// DT204: the line under a food of the table: Spanać. Foods and the food's card know the food by its id (a packed product or
// an estimate that shares a name gets no line); the shopping list has the name only, and asks by name.
export function shelfName(f: { refId?: string; name: string }, region: string | null | undefined, byName = false): { country: string; name: string } | null {
  const r = f.refId ? REFERENCE.find((x) => x.id === f.refId) : byName ? REFERENCE.find((x) => x.en === f.name) : null;
  if (!r) return null;
  const n = marketName(r, region), c = marketCountry(region);
  return n && c && n !== f.name ? { country: c, name: n } : null;
}
// a reference food as a library food, values per 100 g, carbohydrate without fibre
export function referenceFood(r: RefFood, region: string | null | undefined, uid: () => string): Food {
  const name = localName(r, region);
  return {
    id: uid(), name, brand: "", basis: "100g", refId: r.id, aliases: namesOf(r).filter((x) => x !== name), calories: r.kcal, protein: r.protein, fats: r.fats, carbs: Math.max(0, Math.round((r.carbsTotal - r.fiber) * 10) / 10), fiber: r.fiber,
    readyToEat: r.ready, notes: `Reference table: ${r.source}. Per 100 g${/raw|sirov|roh|sveže/i.test(name) ? ", raw" : ""}. Carbohydrate without fibre. Also: ${namesOf(r).filter((x) => x !== name).join(" · ")}.`,
    source: "Reference table", reviewedAt: new Date().toISOString(), ...(r.id === "water" || r.id === "salt" ? { zeroKind: r.id } : {}),
  } as Food;
}

// SL7 (0.2.66, Milan 21:00 and 21:20): what you buy is raw. A food counted cooked whose raw form is in this table is bought
// raw: same food, different water, so the raw grams are the cooked grams times cooked kcal over raw kcal (rice 130 over 365:
// 450 g cooked is 160 g raw). The plan and the numbers keep counting what you eat; only the shopping list says what you buy.
const COOKED = /(cooked|boiled|gekocht|gegart|kuvan|kuvana|kuvano|kuvane|pecen|pecena)/;
const RAW_OF: [RegExp, string][] = [
  [/(brown|vollkorn|integral).*(rice|reis|pirinac)|(rice|reis|pirinac).*brown/, "rice-brown-raw"],
  [/(rice|reis|pirinac)/, "rice-white-raw"],
  [/(pasta|nudel|testenin|spaghetti|penne|fusilli|macaroni)/, "pasta-dry"],
  [/bulgur/, "bulgur-dry"], [/(couscous|kuskus)/, "couscous-dry"], [/(quinoa|kinoa)/, "quinoa-raw"],
  [/(lentil|linsen|socivo)/, "lentils-dry"], [/(chickpea|kichererbse|leblebij)/, "chickpeas-dry"],
  [/(white beans|weisse bohnen|pasulj)/, "beans-white-dry"],
  [/(potato|kartoffel|krompir)/, "potato"],
  [/(chicken breast|hahnchenbrust|pileca prsa|pileci file)/, "chicken-breast-raw"],
];
export function rawOf(name: string, kcalCooked: number | null | undefined): { raw: RefFood; factor: number } | null {
  const n = fold(name).replace(/ß/g, "ss");
  if (!COOKED.test(n) || !kcalCooked || kcalCooked <= 0) return null;
  const hit = RAW_OF.find(([re]) => re.test(n));
  const raw = hit ? REFERENCE.find((r) => r.id === hit[1]) : null;
  if (!raw) return null;
  const factor = kcalCooked / raw.kcal;
  return factor > 0.15 && factor < 1.6 ? { raw, factor } : null;
}

// 0.2.100 (Milan 25 October 11:57: "tuna" found nothing of Tester 2's tunjevina): the words a word stands for in the other
// languages the pilot sees, from this table. tuna -> tunjevina, thunfisch, туњевина, τόνος, and the other way round. The
// first word of each name, lower case, accents kept as written; the caller matches without accents.
const head = (n: string) => n.toLowerCase().split(/[\s,(]+/).filter((w) => w.length >= 3)[0] ?? n.toLowerCase();
export function synonymsOf(word: string): string[] {
  const w = word.toLowerCase();
  const out = new Set<string>();
  for (const r of REFERENCE) {
    const heads = namesOf(r).map(head);
    if (heads.some((h) => h.includes(w) || w.includes(h) && h.length >= 4)) heads.forEach((h) => out.add(h));
  }
  out.delete(w);
  return [...out];
}

// DT203 release 2 (0.3.77, board Stories176): a food of the table shows its Serbian name when Srpski is chosen, unless you renamed
// it; your own foods and packs keep their names
export function foodNameIn(l: Lang, f: { refId?: string; name: string }): string {
  if (l === "en") return f.name;
  const r = f.refId ? REFERENCE.find((x) => x.id === f.refId) : REFERENCE.find((x) => x.en === f.name);
  // DT238 (0.3.92): in Deutsch the table's German name
  const t = r ? (l === "de" ? r.de : r.sr) : "";
  return r && t && r.en === f.name ? t : f.name;
}
export const foodName = (f: { refId?: string; name: string }) => foodNameIn(getLang(), f);
export const foodV = (f: { refId?: string; name: string }, short = false) => (l: Lang) => { const n = foodNameIn(l, f); return short ? n.split(",")[0].trim() : n; };
