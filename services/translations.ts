
export type Language = 'es' | 'gn';

export const DICTIONARY: Record<string, Record<Language, string>> = {
    // --- MENU & SIDEBAR ---
    'menu.modules': { es: 'Misiones', gn: 'Tembiapo' },
    'menu.profile': { es: 'Perfil', gn: 'Ñe\'ẽanga' },
    'menu.achievements': { es: 'Logros', gn: 'Mba\'ehupyty' },
    'menu.settings': { es: 'Ajustes', gn: 'Mohenda' },
    'menu.language': { es: 'Idioma', gn: 'Ñe\'ẽ' },

    // --- DASHBOARD ---
    'dash.welcome': { es: 'Bienvenido de nuevo', gn: 'Tereguahẽ porã jey' },
    'dash.level': { es: 'Nivel', gn: 'Nivel' }, // Nivel is common in Jopara
    'dash.streak': { es: 'Racha', gn: 'Jepokuaa' },
    'dash.total': { es: 'Total', gn: 'Opaite' },
    'dash.missions_title': { es: 'MISIONES DISPONIBLES', gn: 'TEMBIAPO OĨVA' },
    'dash.progress': { es: 'Progreso', gn: 'Oñemotenondéva' },

    // --- MODULES ---
    'subject.physics': { es: 'Física', gn: 'Física' },
    'subject.math': { es: 'Matemáticas', gn: 'Papapykuaa' },
    'subject.chemistry': { es: 'Química', gn: 'Química' },
    'subject.technology': { es: 'Tecnología', gn: 'Tembiporu Pyahu' },
    'subject.global_perspective': { es: 'Perspectiva Global', gn: 'Arapy Rechaka' },
    'subject.history': { es: 'Historia y Ciudadanía', gn: 'Tembiasakue' },
    'subject.custom': { es: 'Neuro-Link', gn: 'Apytu\'ũ-Link' },
    
    'module.custom_desc': { 
        es: 'Genera una lección personalizada instantánea sobre cualquier tema usando IA.', 
        gn: 'Japopo peteĩ mbo\'epy nde reipotáva IA ndive.' 
    },
    'module.experimental': { es: 'EXPERIMENTAL', gn: 'ÑEHA\'Ã' },

    // --- PROFILE ---
    'profile.id_card': { es: 'ID CARD', gn: 'KUATIARENDA' },
    'profile.upload': { es: '📷 SUBIR FOTO ID', gn: '📷 HUPI TA\'ANGA' },
    'profile.inventory': { es: 'Inventario', gn: 'Tembiporu' },
    'profile.backgrounds': { es: 'Fondos', gn: 'Tapykuere' },
    'profile.helmets': { es: 'Cascos', gn: 'Akãao' },
    'profile.badges': { es: 'Insignias', gn: 'Techaukaha' },
    'profile.box': { es: 'CAJA DE SUMINISTROS', gn: 'MBA\'YRU JOPÓI' },
    'profile.open_box': { es: 'ABRIR CAJA (-1 TOKEN)', gn: 'PE\'A (-1 TOKEN)' },
    'profile.processing': { es: 'PROCESANDO...', gn: 'OJEAPO HÍNA...' },

    // --- SETTINGS ---
    'settings.title': { es: 'AJUSTES', gn: 'MOHENDA' },
    'settings.desc': { es: 'Configuración del sistema Nexus.', gn: 'Nexus Lab rekoha.' },
    'settings.sound': { es: 'Efectos de Sonido', gn: 'Pu' },
    'settings.music': { es: 'Música de Fondo', gn: 'Purahéi' },
    'settings.tts': { es: 'Lectura de Voz (TTS)', gn: 'Ñe\'ẽo' },
    'settings.graphics': { es: 'Gráficos Alta Calidad', gn: 'Ta\'anga Porã' },
    'settings.notifications': { es: 'Notificaciones', gn: 'Marandu' },
    'settings.danger': { es: 'ZONA DE PELIGRO', gn: 'TESAPIRÃ' },
    'settings.reset': { es: '⚠️ RESTABLECER DATOS DE FÁBRICA', gn: '⚠️ MBOHEKO JEY' },

    // --- CUSTOM MODAL ---
    'custom.title': { es: 'NEURO-LINK', gn: 'APYTU\'Ũ-LINK' },
    'custom.desc': { es: 'Conecta con la IA para aprender.', gn: 'Eñembojoaju IA ndive eikuaa hagua.' },
    'custom.placeholder': { es: 'Ej: Agujeros Negros...', gn: 'Techapyrã: Agujeros Negros...' },
    'custom.listening': { es: 'Escuchando...', gn: 'Ohendu hína...' },
    'custom.cancel': { es: 'CANCELAR', gn: 'MBOTOVE' },
    'custom.generate': { es: 'GENERAR ⚡', gn: 'JAPOPO ⚡' },

    // --- LESSON SESSION ---
    'lesson.exit': { es: 'SALIR', gn: 'SẼ' },
    'lesson.phase_verify': { es: 'FASE 2: VERIFICACIÓN', gn: 'JEPORAVO 2: ÑEHA\'Ã' },
    'lesson.next': { es: 'SIGUIENTE DATO →', gn: 'TENONDE →' },
    'lesson.start_eval': { es: 'INICIAR EVALUACIÓN ⚡', gn: 'ÑEHA\'Ã OÑEPYRŨ ⚡' },
    'lesson.question': { es: 'Pregunta', gn: 'Porandu' },
    'lesson.write_answer': { es: 'Escribe tu respuesta...', gn: 'Ehai ne mbohovái...' },
    'lesson.go_lab': { es: 'IR AL LABORATORIO 🔬', gn: 'HO LABORATORIO-PE 🔬' },
    'lesson.mission_failed': { es: 'MISIÓN FALLIDA', gn: 'REMBIAPO NOÑEMBOPU\'AKÁI' },
    'lesson.retry': { es: 'ABORTAR Y REINICIAR', gn: 'HEJAREI HA ÑEPYRŨ JEY' },
    
    'lesson.prof_says': { es: 'Profesor Fabi10 dice:', gn: 'Mbo\'ehára Fabi10 he\'i:' },
    'lesson.video_terminal': { es: 'Terminal de Video', gn: 'Ta\'angamýi Renda' },
    'lesson.complete_analysis': { es: '✅ COMPLETAR ANÁLISIS', gn: '✅ OPAITE' },
};

export const t = (key: string, lang: Language): string => {
    if (DICTIONARY[key] && DICTIONARY[key][lang]) {
        return DICTIONARY[key][lang];
    }
    // Fallback to Spanish if key missing or specific lang missing
    if (DICTIONARY[key] && DICTIONARY[key]['es']) {
        return DICTIONARY[key]['es'];
    }
    return key;
};
