export type ApplicationLanguage = "fr" | "en" | "es" | "ar";

const TRANSLATIONS: readonly (readonly [string, string, string, string])[] = [
  [
    "Food Chain Arena",
    "Food Chain Arena",
    "Arena de la cadena alimentaria",
    "ساحة السلسلة الغذائية"
  ],
  [
    "Embuscade et rugissement qui fige",
    "Ambush and freezing roar",
    "Emboscada y rugido paralizante",
    "كمين وزئير يشلّ الحركة"
  ],
  [
    "Le plus rapide, vite épuisé",
    "Fastest, tires quickly",
    "El más veloz, se agota pronto",
    "الأسرع لكنه يتعب بسرعة"
  ],
  [
    "Endurante, esquive en zigzag",
    "Enduring, zigzag dodge",
    "Resistente, esquiva en zigzag",
    "صبورة وتراوغ بشكل متعرج"
  ],
  [
    "Infatigable, guette de loin",
    "Tireless, spots from afar",
    "Incansable, vigila de lejos",
    "لا يتعب ويراقب من بعيد"
  ],
  [
    "Vol, vue perçante, piqué",
    "Flight, sharp sight, dive",
    "Vuelo, vista aguda, picado",
    "طيران ونظر حاد وانقضاض"
  ],
  [
    "Rusé, bond rapide au sol",
    "Cunning, quick pounce",
    "Astuto, salto rápido",
    "ماكر وقفزته سريعة"
  ],
  [
    "Petit, caché dans la moindre herbe",
    "Small, hides in any grass",
    "Pequeño, se oculta en cualquier hierba",
    "صغير يختبئ في أي عشب"
  ],
  [
    "Endurant, traque à l’odeur",
    "Enduring, tracks by scent",
    "Resistente, rastrea por el olor",
    "صبور يتعقب بالرائحة"
  ],
  [
    "Affût et bond éclair",
    "Stalk and lightning pounce",
    "Acecho y salto relámpago",
    "ترصّد وقفزة خاطفة"
  ],
  [
    "Grand, puissant, endurant",
    "Big, strong, enduring",
    "Grande, fuerte, resistente",
    "ضخم وقوي وصبور"
  ],
  [
    "Démarrage foudroyant",
    "Explosive start",
    "Arranque fulminante",
    "انطلاقة خاطفة"
  ],
  [
    "Ouïe fine, très agile",
    "Keen ears, very agile",
    "Oído fino, muy ágil",
    "سمع حاد ورشاقة عالية"
  ],
  [
    "Domine le ciel, pique fort",
    "Rules the sky, hard dive",
    "Domina el cielo, picado potente",
    "سيد السماء وانقضاضه قوي"
  ],
  [
    "Bonds imprévisibles",
    "Unpredictable hops",
    "Saltos imprevisibles",
    "قفزات لا يمكن توقعها"
  ],
  [
    "Approchez au pas. Restez dans les herbes.",
    "Approach slowly. Stay in the grass.",
    "Acércate despacio. Quédate en la hierba.",
    "اقترب ببطء وابقَ بين الأعشاب."
  ],
  [
    "On vous chasse. Rejoignez la lumière.",
    "You are hunted. Reach the light.",
    "Te están cazando. Llega a la luz.",
    "أنت مطارَد. اتجه نحو الضوء."
  ],
  [
    "Attaque ratée.",
    "Attack missed.",
    "Ataque fallido.",
    "فشل الهجوم."
  ],
  [
    "Un cri déchire l’air.",
    "A cry tears the air.",
    "Un grito rasga el aire.",
    "صرخة تشق الهواء."
  ],
  [
    " rugit !",
    " roars!",
    " ruge.",
    " يزأر!"
  ],
  [
    "La proie est prise.",
    "The prey is caught.",
    "La presa ha sido atrapada.",
    "أُمسكت الفريسة."
  ],
  [
    "La proie a rejoint son refuge.",
    "The prey reached its refuge.",
    "La presa llegó a su refugio.",
    "وصلت الفريسة إلى ملجئها."
  ],
  [
    "La proie a survécu.",
    "The prey survived.",
    "La presa ha sobrevivido.",
    "نجت الفريسة."
  ],
  [
    "Le prédateur, affamé, abandonne.",
    "The starving predator gives up.",
    "El depredador, hambriento, abandona.",
    "استسلم المفترس من شدة الجوع."
  ],
  [
    "VICTOIRE",
    "VICTORY",
    "VICTORIA",
    "فوز"
  ],
  [
    "DÉFAITE",
    "DEFEAT",
    "DERROTA",
    "هزيمة"
  ],
  [
    "Durée",
    "Time",
    "Duración",
    "المدة"
  ],
  [
    "au plus près",
    "closest",
    "distancia mínima",
    "أقرب مسافة"
  ],
  [
    "Flair : odeur faible, direction incertaine",
    "Scent: faint, direction unsure",
    "Olfato: rastro débil, dirección incierta",
    "الشم: رائحة ضعيفة واتجاه غير مؤكد"
  ],
  [
    "Flair : odeur nette",
    "Scent: clear",
    "Olfato: rastro claro",
    "الشم: رائحة واضحة"
  ],
  [
    "Instinct : danger",
    "Instinct: danger",
    "Instinto: peligro",
    "الغريزة: خطر"
  ],
  [
    ", tout près",
    ", very close",
    ", muy cerca",
    "، قريب جدًا"
  ],
  [
    ", proche",
    ", near",
    ", cerca",
    "، قريب"
  ],
  [
    ", loin",
    ", far",
    ", lejos",
    "، بعيد"
  ],
  [
    ", vous êtes caché",
    ", hidden",
    ", estás oculto",
    "، أنت مختبئ"
  ],
  [
    ", vous êtes repéré",
    ", spotted",
    ", te han visto",
    "، تم رصدك"
  ],
  [
    "refuge à",
    "refuge at",
    "refugio a",
    "الملجأ على بعد"
  ],
  [
    "Faim du prédateur",
    "Predator hunger",
    "Hambre del depredador",
    "جوع المفترس"
  ],
  [
    "faim",
    "hunger",
    "hambre",
    "الجوع"
  ],
  [
    "Prédateurs",
    "Predators",
    "Depredadores",
    "المفترسات"
  ],
  [
    "Proies",
    "Prey",
    "Presas",
    "الفرائس"
  ],
  [
    "COMBATTRE",
    "FIGHT",
    "LUCHAR",
    "قاتِل"
  ],
  [
    "Vitesse",
    "Speed",
    "Velocidad",
    "السرعة"
  ],
  [
    "Endurance",
    "Stamina",
    "Resistencia",
    "التحمّل"
  ],
  [
    "Perception",
    "Senses",
    "Percepción",
    "الإدراك"
  ],
  [
    "Discrétion",
    "Stealth",
    "Sigilo",
    "التخفي"
  ],
  [
    " contre ",
    " vs ",
    " contra ",
    " ضد "
  ],
  [
    "Savane",
    "Savanna",
    "Sabana",
    "السافانا"
  ],
  [
    "Prairie",
    "Meadow",
    "Pradera",
    "المرج"
  ],
  [
    "Forêt",
    "Forest",
    "Bosque",
    "الغابة"
  ],
  [
    "Désert",
    "Desert",
    "Desierto",
    "الصحراء"
  ],
  [
    "Lionne",
    "Lioness",
    "Leona",
    "اللبؤة"
  ],
  [
    "Guépard",
    "Cheetah",
    "Guepardo",
    "الفهد"
  ],
  [
    "Gazelle",
    "Gazelle",
    "Gacela",
    "الغزالة"
  ],
  [
    "Zèbre",
    "Zebra",
    "Cebra",
    "الحمار الوحشي"
  ],
  [
    "Faucon",
    "Falcon",
    "Halcón",
    "الصقر"
  ],
  [
    "Renard",
    "Fox",
    "Zorro",
    "الثعلب"
  ],
  [
    "Lapin",
    "Rabbit",
    "Conejo",
    "الأرنب"
  ],
  [
    "Loup",
    "Wolf",
    "Lobo",
    "الذئب"
  ],
  [
    "Lynx",
    "Lynx",
    "Lince",
    "الوشق"
  ],
  [
    "Cerf",
    "Deer",
    "Ciervo",
    "الأيل"
  ],
  [
    "Lièvre",
    "Hare",
    "Liebre",
    "الأرنب البري"
  ],
  [
    "Fennec",
    "Fennec",
    "Fénec",
    "الفنك"
  ],
  [
    "Aigle royal",
    "Golden eagle",
    "Águila real",
    "العقاب الذهبي"
  ],
  [
    "Gerboise",
    "Jerboa",
    "Jerbo",
    "اليربوع"
  ],
  [
    "Attaque / esquive",
    "Attack / dodge",
    "Atacar / esquivar",
    "هجوم / مراوغة"
  ],
  [
    "Avancer",
    "Forward",
    "Avanzar",
    "تقدّم"
  ],
  [
    "Reculer",
    "Back",
    "Retroceder",
    "تراجع"
  ],
  [
    "Gauche",
    "Left",
    "Izquierda",
    "يسار"
  ],
  [
    "Droite",
    "Right",
    "Derecha",
    "يمين"
  ],
  [
    "Sprint",
    "Sprint",
    "Correr",
    "ركض سريع"
  ],
  [
    "Flair",
    "Scent",
    "Olfato",
    "شم"
  ],
  [
    "Cri",
    "Call",
    "Grito",
    "صيحة"
  ],
  [
    "Vue",
    "View",
    "Vista",
    "منظور"
  ],
  [
    "Maj",
    "Shift",
    "Mayús",
    "Shift"
  ],
  [
    "Espace",
    "Space",
    "Espacio",
    "المسافة"
  ],
  [
    "Options",
    "Settings",
    "Opciones",
    "الإعدادات"
  ],
  [
    "Jeu",
    "Game",
    "Juego",
    "اللعبة"
  ],
  [
    "Affichage",
    "Display",
    "Pantalla",
    "العرض"
  ],
  [
    "Son",
    "Audio",
    "Sonido",
    "الصوت"
  ],
  [
    "Touches",
    "Controls",
    "Controles",
    "التحكم"
  ],
  [
    "Langue",
    "Language",
    "Idioma",
    "اللغة"
  ],
  [
    "Volume",
    "Volume",
    "Volumen",
    "مستوى الصوت"
  ],
  [
    "Luminosité",
    "Brightness",
    "Brillo",
    "السطوع"
  ],
  [
    "Ambiance",
    "Ambience",
    "Ambiente",
    "الأجواء"
  ],
  [
    "Jour",
    "Day",
    "Día",
    "نهار"
  ],
  [
    "Crépuscule",
    "Dusk",
    "Atardecer",
    "غروب"
  ],
  [
    "Nuit",
    "Night",
    "Noche",
    "ليل"
  ],
  [
    "Ombres",
    "Shadows",
    "Sombras",
    "الظلال"
  ],
  [
    "Qualité",
    "Quality",
    "Calidad",
    "الجودة"
  ],
  [
    "Basse",
    "Low",
    "Baja",
    "منخفضة"
  ],
  [
    "Haute",
    "High",
    "Alta",
    "عالية"
  ],
  [
    "Auto",
    "Auto",
    "Automática",
    "تلقائي"
  ],
  [
    "Sensibilité",
    "Sensitivity",
    "Sensibilidad",
    "الحساسية"
  ],
  [
    "Difficulté",
    "Difficulty",
    "Dificultad",
    "الصعوبة"
  ],
  [
    "Facile",
    "Easy",
    "Fácil",
    "سهل"
  ],
  [
    "Normale",
    "Normal",
    "Normal",
    "عادي"
  ],
  [
    "Difficile",
    "Hard",
    "Difícil",
    "صعب"
  ],
  [
    "Mode développeur",
    "Developer mode",
    "Modo desarrollador",
    "وضع المطوّر"
  ],
  [
    "Oui",
    "On",
    "Sí",
    "تشغيل"
  ],
  [
    "Non",
    "Off",
    "No",
    "إيقاف"
  ],
  [
    "Appuyez sur une touche",
    "Press a key",
    "Pulsa una tecla",
    "اضغط على مفتاح"
  ],
  [
    "Réinitialiser",
    "Reset",
    "Restablecer",
    "إعادة الضبط"
  ],
  [
    "Terminé",
    "Done",
    "Listo",
    "تم"
  ],
  [
    "pousse un cri d’alerte !",
    "sounds the alarm!",
    "da la voz de alarma.",
    "يطلق صيحة إنذار!"
  ],
  [
    "Votre proie",
    "Your prey",
    "Tu presa",
    "فريستك"
  ],
  [
    "Prédateur contrôlé par l'IA",
    "AI-controlled predator",
    "Depredador controlado por IA",
    "مفترس يتحكم به الذكاء الاصطناعي"
  ],
  [
    "Lancer une partie",
    "Start match",
    "Iniciar partida",
    "ابدأ المباراة"
  ],
  [
    "Pause",
    "Pause",
    "Pausa",
    "إيقاف مؤقت"
  ],
  [
    "Retour à la pause",
    "Back to pause",
    "Volver a la pausa",
    "العودة إلى الإيقاف المؤقت"
  ],
  [
    "La simulation est suspendue.",
    "The simulation is paused.",
    "La simulación está en pausa.",
    "المباراة متوقفة مؤقتًا."
  ],
  [
    "Reprendre",
    "Resume",
    "Reanudar",
    "استئناف"
  ],
  [
    "Retour au menu",
    "Back to menu",
    "Volver al menú",
    "العودة إلى القائمة"
  ],
  [
    "Fin de la partie",
    "Match over",
    "Fin de la partida",
    "انتهت المباراة"
  ],
  [
    "La proie a gagné",
    "The prey won",
    "La presa ganó",
    "فازت الفريسة"
  ],
  [
    "Le prédateur a gagné",
    "The predator won",
    "El depredador ganó",
    "فاز المفترس"
  ],
  [
    "Durée : ",
    "Duration: ",
    "Duración: ",
    "المدة: "
  ],
  [
    "Faim du prédateur : ",
    "Predator hunger: ",
    "Hambre del depredador: ",
    "جوع المفترس: "
  ],
  [
    "Distance minimale : ",
    "Closest distance: ",
    "Distancia mínima: ",
    "أقصر مسافة: "
  ],
  [
    "proie",
    "prey",
    "presa",
    "فريسة"
  ],
  [
    "prédateur",
    "predator",
    "depredador",
    "مفترس"
  ],
  [
    "Échelle de rendu : ",
    "Render scale: ",
    "Escala de renderizado: ",
    "مقياس العرض: "
  ],
  [
    "Votre cri révèle votre position au prédateur.",
    "Your call reveals your position to the predator.",
    "Tu grito revela tu posición al depredador.",
    "صيحتك تكشف موقعك للمفترس."
  ],
  [
    "Votre flair est activé.",
    "Your scent is active.",
    "Tu olfato está activado.",
    "تم تفعيل حاسة الشم."
  ],
  [
    "Attaque manquée : le prédateur perd de l'énergie.",
    "Missed attack: the predator loses energy.",
    "Ataque fallido: el depredador pierde energía.",
    "هجوم فاشل: يفقد المفترس طاقته."
  ],
  [
    "Échappez au prédateur et rejoignez le refuge lumineux.",
    "Escape the predator and reach the glowing refuge.",
    "Escapa del depredador y llega al refugio luminoso.",
    "اهرب من المفترس واصل إلى الملجأ المضيء."
  ],
  [
    "Écran tactile : joystick gauche · glissement à droite pour regarder · boutons d'action.",
    "Touchscreen: left joystick · drag right to look · action buttons.",
    "Pantalla táctil: joystick izquierdo · desliza a la derecha para mirar · botones de acción.",
    "الشاشة: عصا تحكم يسار · اسحب يمينًا للنظر · أزرار الحركة."
  ],
  [
    "Clavier : ",
    "Keyboard: ",
    "Teclado: ",
    "لوحة المفاتيح: "
  ],
  [
    "Clavier",
    "Keyboard",
    "Teclado",
    "لوحة المفاتيح"
  ],
  [
    "Commandes",
    "Controls",
    "Controles",
    "أدوات التحكم"
  ],
  [
    "Réinitialiser les préférences",
    "Reset preferences",
    "Restablecer preferencias",
    "إعادة ضبط التفضيلات"
  ],
  [
    "Annuler",
    "Cancel",
    "Cancelar",
    "إلغاء"
  ],
  [
    "Sensibilité caméra",
    "Camera sensitivity",
    "Sensibilidad de cámara",
    "حساسية الكاميرا"
  ],
  [
    "Difficulté de l'IA",
    "AI difficulty",
    "Dificultad de la IA",
    "صعوبة الذكاء الاصطناعي"
  ],
  [
    "Volume sonore",
    "Sound volume",
    "Volumen",
    "مستوى الصوت"
  ],
  [
    "Échelle de rendu",
    "Render scale",
    "Escala de renderizado",
    "مقياس العرض"
  ],
  [
    "ZQSD / flèches",
    "WASD / arrows",
    "WASD / flechas",
    "WASD / الأسهم"
  ],
  [
    "Esquive",
    "Dodge",
    "Esquivar",
    "مراوغة"
  ],
  ["Choisissez les espèces de la savane avant de lancer une partie.","Choose the savanna species before starting a match.","Elige las especies de la sabana antes de empezar una partida.","اختر أنواع السافانا قبل بدء المباراة."],
  ["La simulation est suspendue. Le temps passé dans ce menu n'est pas comptabilisé.","The simulation is paused. Time spent in this menu does not count.","La simulación está en pausa. El tiempo en este menú no cuenta.","المحاكاة متوقفة مؤقتًا. الوقت في هذه القائمة لا يُحتسب."],
  ["Présentation de confrontation","Match introduction","Presentación del enfrentamiento","مقدمة المواجهة"],
  ["Joystick de déplacement","Movement joystick","Joystick de movimiento","عصا التحكم للحركة"],
  ["Commandes tactiles","Touch controls","Controles táctiles","أدوات التحكم باللمس"],
  ["clic dans la scène puis souris pour regarder","click the scene, then move the mouse to look","haz clic en la escena y mueve el ratón para mirar","انقر على المشهد ثم حرّك الفأرة للنظر"],
  ["refuge : ","refuge: ","refugio: ","الملجأ: "],
  ["cachée dans les herbes","hidden in the grass","oculta en la hierba","مختبئة في العشب"],
  ["a capturé ","caught ","capturó a ","أمسك "],
  ["a rejoint le refuge.","reached the refuge.","llegó al refugio.","وصل إلى الملجأ."],
  ["a survécu jusqu'à la fin du temps.","survived until time ran out.","sobrevivió hasta que se agotó el tiempo.","نجا حتى انتهاء الوقت."],
  ["a abandonné, à bout de forces.","gave up, exhausted.","se rindió, agotado.","استسلم بعد نفاد طاقته."],
  ["Appuyez sur un bouton de commande puis sur la touche souhaitée. Échap annule la saisie.","Choose a control, then press the desired key. Escape cancels.","Elige un control y pulsa la tecla deseada. Escape cancela.","اختر عنصر تحكم ثم اضغط المفتاح المطلوب. Escape للإلغاء."],
  ["La simulation est suspendue.","The simulation is paused.","La simulación está en pausa.","المحاكاة متوقفة مؤقتًا."],
  ["proie","prey","presa","فريسة"],
  ["prédateur","predator","depredador","مفترس"],
  ["Maj","Shift","Mayús","Shift"],
  ["Espace","Space","Espacio","مسافة"],
  ["Échelle de rendu : ","Render scale: ","Escala de renderizado: ","مقياس العرض: "],
  ["Activées","Enabled","Activadas","مفعّلة"],
  ["Désactivées","Disabled","Desactivadas","معطّلة"],
  ["Échap pause","Escape: pause","Escape: pausa","Escape: إيقاف مؤقت"],
  ["Instinct — Matche navigateur","Instinct — Browser match","Instinct — Matcho de navegador","Instinct — تجربة المتصفح"],
  ["Choisissez un biome et ses espèces avant de lancer une partie.","Choose a biome and its species before starting a match.","Elige un bioma y sus especies antes de empezar una partida.","اختر منطقة حيوية وأنواعها قبل بدء المباراة."],
  ["Biome","Biome","Bioma","المنطقة الحيوية"],
  ["Savane","Savanna","Sabana","السافانا"],
  ["Prairie","Prairie","Pradera","المرج"],
  ["Lapin","Rabbit","Conejo","أرنب"],
  ["Faucon","Falcon","Halcón","صقر"],
  ["Votre camp","Your side","Tu bando","طرفك"],
  ["Votre prédateur","Your predator","Tu depredador","مفترسك"],
  ["Proie contrôlée par l'IA","AI-controlled prey","Presa controlada por IA","فريسة يتحكم بها الذكاء الاصطناعي"],
  ["Adversaire contrôlé par l'IA","AI-controlled opponent","Rival controlado por IA","خصم يتحكم به الذكاء الاصطناعي"],
  ["Prédateur","Predator","Depredador","مفترس"],
  ["Traquez la proie et empêchez-la d'atteindre le refuge.","Hunt the prey and stop it reaching the refuge.","Persigue a la presa e impide que llegue al refugio.","طارد الفريسة وامنعها من الوصول إلى الملجأ."],
  ["Votre cri révèle votre position à votre adversaire.","Your call reveals your position to your opponent.","Tu grito revela tu posición a tu rival.","صيحتك تكشف موقعك لخصمك."],
  ["Choisissez votre camp, un biome et les espèces du match.","Choose your side, a biome and the match species.","Elige tu bando, un bioma y las especies del encuentro.","اختر طرفك والمنطقة الحيوية وأنواع الحيوانات في المباراة."],
  ["Instinct : danger","Instinct: danger","Instinto: peligro","الغريزة: خطر"],
  ["Désactivé","Off","Desactivado","متوقف"],
  ["Activé","On","Activado","مفعّل"],
  ["Diagnostic développeur","Developer diagnostics","Diagnóstico de desarrollador","تشخيص المطوّر"],
  ["Journal","Event log","Registro de eventos","سجل الأحداث"],
  ["FPS","FPS","FPS","إطار/ث"],
  ["image","frame","imagen","إطار"],
  ["pire","worst","peor","الأسوأ"],
  ["rendus","draw calls","llamadas de dibujo","عمليات الرسم"],
  ["maillages","meshes","mallas","شبكات هندسية"],
  ["sommets","vertices","vértices","رؤوس"],
  ["triangles","triangles","triángulos","مثلثات"],
  ["géométries","geometries","geometrías","أشكال هندسية"],
  ["textures","textures","texturas","أنسجة"],
  ["shaders","shaders","shaders","مظللات"],
  ["résolution","resolution","resolución","الدقة"],
  ["mémoire JS","JS memory","memoria JS","ذاكرة JS"],
  ["distance","distance","distancia","المسافة"],
  ["IA : vous piste","AI: tracking you","IA: te rastrea","الذكاء الاصطناعي: يتعقبك"],
  ["IA : cherche","AI: searching","IA: buscando","الذكاء الاصطناعي: يبحث"],
  ["endurance IA","AI stamina","resistencia de IA","تحمّل الذكاء الاصطناعي"],
  ["Combat","Match","Combate","المواجهة"],
  ["Fin","End","Fin","النهاية"],
  ["Flair : odeur nette","Scent: clear signal","Olfato: rastro claro","الشم: رائحة واضحة"],
  ["Flair : odeur faible, direction incertaine","Scent: faint, direction uncertain","Olfato: rastro débil, dirección incierta","الشم: رائحة ضعيفة والاتجاه غير مؤكد"],
  [", tout près",", very close",", muy cerca","، قريب جدًا"],
  [", proche",", nearby",", cerca","، قريب"],
  [", loin",", far away",", lejos","، بعيد"],

  ["Choisissez votre terrain","Choose your arena","Elige tu terreno","اختر ساحة اللعب"],
  ["JOUEUR","PLAYER","JUGADOR","اللاعب"],
  ["Choisissez votre camp et votre animal","Choose your side and animal","Elige tu bando y tu animal","اختر طرفك وحيوانك"],
  ["VOUS","YOU","TÚ","أنت"],
  ["Votre animal","Your animal","Tu animal","حيوانك"],
  ["INTELLIGENCE ARTIFICIELLE","ARTIFICIAL INTELLIGENCE","INTELIGENCIA ARTIFICIAL","الذكاء الاصطناعي"],
  ["Votre adversaire","Your opponent","Tu rival","خصمك"],
  ["Animal adverse","Opponent animal","Animal rival","حيوان الخصم"],
  ["DUEL","DUEL","DUELO","مواجهة"],
  ["Changer de camp","Switch sides","Cambiar de bando","تبديل الطرف"],
  ["contre","against","contra","ضد"],
  ["Proie","Prey","Presa","فريسة"],
  ["Choisir votre camp","Choose your side","Elige tu bando","اختر طرفك"],
  ["Votre sélection","Your selection","Tu selección","اختيارك"],
  ["Votre adversaire contrôlé par l'IA","Your AI-controlled opponent","Tu rival controlado por IA","خصمك الذي يتحكم به الذكاء الاصطناعي"],

  ["ZQSD bouger · Souris regarder · Maj sprint · Espace attaquer / esquiver · F flair · E cri · V vue","WASD move · Mouse look · Shift sprint · Space attack / dodge · F scent · E call · V view","WASD mover · Ratón mirar · Mayús correr · Espacio atacar / esquivar · F olfato · E grito · V vista","WASD للحركة · الفأرة للنظر · Shift للركض · المسافة للهجوم أو المراوغة · F للشم · E للصيحة · V للمنظور"],

];

const translationMap = new Map(TRANSLATIONS.map((row) => [row[0], row]));
const translationKeys = [...translationMap.keys()].sort((left,right)=>right.length-left.length);
const escapedKeys = translationKeys.map((key)=>key.replace(/[.*+?^${}()|[\]\\]/g,"\\$&"));
const translationPattern = new RegExp(escapedKeys.join("|"),"g");
const originalText = new WeakMap<Text,string>();
const originalAttributes = new WeakMap<Element, Map<string,string>>();

export function translateText(value: string, language: ApplicationLanguage): string {
  if (language === "fr") return value;
  return value.replace(translationPattern,(key)=>{
    const row=translationMap.get(key);
    if (!row) return key;
    return row[["fr","en","es","ar"].indexOf(language)] ?? key;
  });
}

export function applyDocumentLanguage(root: HTMLElement, language: ApplicationLanguage): void {
  const documentElement=root.ownerDocument.documentElement;
  documentElement.lang=language;
  documentElement.dir=language==="ar"?"rtl":"ltr";
  const walker=root.ownerDocument.createTreeWalker(root,NodeFilter.SHOW_TEXT);
  let node: Node | null;
  while((node=walker.nextNode())){
    const textNode=node as Text;
    if (textNode.parentElement?.closest("script,style,pre")) continue;
    const original=originalText.get(textNode) ?? textNode.nodeValue ?? "";
    originalText.set(textNode,original);
    const translated=translateText(original,language);
    if(textNode.nodeValue!==translated) textNode.nodeValue=translated;
  }
  for (const element of root.querySelectorAll("[aria-label], [title]")) {
    let attributes = originalAttributes.get(element);
    if (!attributes) {
      attributes = new Map<string,string>();
      originalAttributes.set(element, attributes);
    }
    for (const name of ["aria-label", "title"]) {
      const current = element.getAttribute(name);
      if (current === null) continue;
      const original = attributes.get(name) ?? current;
      attributes.set(name, original);
      element.setAttribute(name, translateText(original, language));
    }
  }
}
